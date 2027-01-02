import { SCROLL_DEPTHS } from "@three-acts/sdk/analytics";
import { track } from "./enquiry-tracking";

/**
 * What visitors do besides enquiring: which content they open, which questions
 * and sections they read, and how much of the showreel and voice message they play.
 * It listens on the document, so components need no tracking code of their own.
 */
const contentTypes: Record<string, string> = { services: "service", work: "project", blog: "article" };

function placementOf(element: Element) {
  if (element.closest("dialog")) return "menu";
  if (element.closest("header") && !element.closest("main")) return "header";
  if (element.closest("footer")) return "footer";
  return element.closest("section[id]")?.id ?? "page";
}

document.addEventListener("click", (event) => {
  const target = event.target as Element | null;

  // A click on a closed question opens it. Keyboard use fires a click too.
  const question = target?.closest?.("summary");
  if (question) {
    const details = question.parentElement as HTMLDetailsElement;
    const item_name = question.querySelector("h3")?.textContent?.trim();
    if (!details.open && item_name) track("faq_open", { item_name, placement: placementOf(question) });
    return;
  }

  const link = target?.closest?.<HTMLAnchorElement>("a[href]");
  if (!link || link.origin !== location.origin || link.dataset.enquiryLink) return;
  const [folder, slug] = link.pathname.split("/").filter(Boolean);
  if (slug && Object.hasOwn(contentTypes, folder)) {
    track("select_content", { item_type: contentTypes[folder], item_name: slug, placement: placementOf(link) });
  }
});

const seen = new Set<string>();
const sections = new IntersectionObserver(
  (entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting || seen.has(target.id)) continue;
      if (track("section_view", { item_type: "section", item_name: target.id })) seen.add(target.id);
    }
  },
  { rootMargin: "-50% 0px -50% 0px" },
);
document.querySelectorAll("main section[id]").forEach((section) => sections.observe(section));

const reached = new WeakMap<HTMLMediaElement, Set<string>>();
function onMedia(event: Event) {
  const media = event.target;
  // Looping clips are decoration: the hero reel and the showreel's cover.
  if (!(media instanceof HTMLMediaElement) || media.loop) return;
  const audio = media instanceof HTMLAudioElement;
  const done = reached.get(media) ?? new Set<string>();
  reached.set(media, done);

  const once = (key: string, name: "media_start" | "media_progress" | "media_complete", percent: number) => {
    if (done.has(key)) return;
    const item_name = media.getAttribute("aria-label") ?? (audio ? "Voice testimonial" : "Video");
    if (track(name, { item_type: audio ? "audio" : "video", item_name, percent })) done.add(key);
  };
  if (event.type === "play") once("start", "media_start", 0);
  else if (event.type === "ended") once("complete", "media_complete", 100);
  else if (media.duration && !media.paused) {
    const percent = (media.currentTime / media.duration) * 100;
    for (const mark of [25, 50, 75]) if (percent >= mark) once(String(mark), "media_progress", mark);
  }
}
// Media events don't bubble, so catch them on the way down.
for (const type of ["play", "timeupdate", "ended"]) document.addEventListener(type, onMedia, true);

// Scroll depth and clicks, under the names and details that Source's Analytics reports read.
let depth = 0;
function onScroll() {
  // What fits on the screen has been reached without scrolling, so a short page counts as read.
  const seen = ((window.scrollY + window.innerHeight) / document.documentElement.scrollHeight) * 100;
  while (seen >= SCROLL_DEPTHS[depth] && track("scroll", { percent_scrolled: SCROLL_DEPTHS[depth] })) depth++;
}
for (const type of ["load", "scroll"]) window.addEventListener(type, onScroll, { passive: true });

document.addEventListener("click", ({ target }) => {
  const control = (target as Element | null)?.closest?.<HTMLElement>("a[href], button, summary");
  if (!control || control.closest("[data-analytics-options], [data-analytics-toggle]")) return;
  const link = control instanceof HTMLAnchorElement ? control : undefined;
  track("click", {
    link_text: ((control.querySelector("h2, h3") ?? control).textContent?.trim() || control.getAttribute("aria-label") || "").replace(/\s+/g, " ").slice(0, 100),
    // Without its query, which can hold a drafted email or someone's details.
    link_url: link?.href.split(/[?#]/, 1)[0] ?? "",
    outbound: String(Boolean(link?.host) && link?.host !== location.host),
  });
}, { capture: true });
