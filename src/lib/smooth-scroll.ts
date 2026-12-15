import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";

gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

/**
 * Site-wide smooth scrolling with GSAP ScrollSmoother (BaseLayout's
 * #smooth-wrapper / #smooth-content).
 *
 * The window still scrolls natively, so the keyboard, find-in-page, the back
 * button and scroll position behave as usual; the page eases after it. Off
 * with reduced motion and on touch-only devices, where native scrolling feels
 * right; the layout is identical either way.
 *
 * The header's `position: sticky` can't stick inside the moving content, so
 * while smoothing is on it's pinned with ScrollTrigger instead. Same-page
 * links (the skip link, anchors) glide to their target and move focus to it,
 * as a native jump would. Links another script already handles (the enquiry
 * overlay's #enquiry and #book-a-call) are left alone.
 */
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let smoother: ScrollSmoother | undefined;
let headerPin: ScrollTrigger | undefined;
// A link target we're gliding to: ScrollSmoother mustn't jump to it on focus.
let arriving: EventTarget | undefined;

function start() {
  if (smoother || reducedMotion.matches || ScrollTrigger.isTouch === 1) return;
  if (!document.getElementById("smooth-wrapper")) return;
  // Native smooth scrolling would fight ScrollSmoother's own easing.
  document.documentElement.classList.add("has-smooth-scroll");
  smoother = ScrollSmoother.create({
    wrapper: "#smooth-wrapper",
    content: "#smooth-content",
    smooth: 1,
    onFocusIn: (_self, event) => event.target !== arriving,
  });
  const header = document.querySelector("#smooth-content header");
  if (header) headerPin = ScrollTrigger.create({ trigger: header, start: "top top", end: "max", pin: true, pinSpacing: false });
}

function stop() {
  headerPin?.kill(true);
  headerPin = undefined;
  smoother?.kill();
  smoother = undefined;
  document.documentElement.classList.remove("has-smooth-scroll");
}

function onClick(event: MouseEvent) {
  if (!smoother || event.defaultPrevented || event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = (event.target as Element | null)?.closest<HTMLAnchorElement>("a[href*='#']");
  if (!link || link.origin !== location.origin || link.pathname !== location.pathname || link.search !== location.search) return;
  const target = link.hash.length > 1 ? document.getElementById(decodeURIComponent(link.hash.slice(1))) : null;
  if (!target || !smoother.content()?.contains(target)) return;

  event.preventDefault();
  // Land where a native jump would: html's scroll-padding-top clears the header.
  const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  smoother.scrollTo(Math.max(0, smoother.offset(target, "top top") - padding), true);
  history.pushState(history.state, "", link.hash);
  if (!target.matches("a[href], button, input, select, textarea, [tabindex]")) target.setAttribute("tabindex", "-1");
  arriving = target;
  target.focus({ preventScroll: true });
  arriving = undefined;
}

start();
reducedMotion.addEventListener("change", () => (reducedMotion.matches ? stop() : start()));
document.addEventListener("click", onClick);
