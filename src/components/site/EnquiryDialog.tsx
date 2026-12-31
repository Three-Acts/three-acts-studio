import { useEffect, useRef, useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { getEnquirySource, trackEnquiry } from "../../lib/enquiry-tracking";
import CallPicker from "../contact/CallPicker";
import EnquiryForm from "../contact/EnquiryForm";
import clock from "../../assets/contact/clock.svg";
import video from "../../assets/contact/step-video-camera.svg";
import file from "../../assets/contact/file-text.svg";

type Props = {
  email: string;
  endpoint?: string;
  topics: readonly string[];
  serviceTopics?: { slug: string; title: string }[];
};

// Figma overlays: "Send your project" (909:3508), "Book a call" (909:3066) and its
// "Your details" step (1465:44002); phones 1454:78337, 1454:78083 and 1465:44620.
const copy = {
  project: {
    title: "Send us your project",
    intro: "Tell us what you’d like to build or change. A few lines are enough.",
    duration: "Reply within two working days",
    detail: "No finished brief needed",
    icon: file,
    prompt: "Rather talk?",
    link: "Book a 20-minute call.",
  },
  call: {
    // U+2011 (non-breaking hyphen), as in Figma, keeps "20‑minute" on one line.
    title: "Book a 20\u2011minute call",
    intro: "A short video call with the developer about your site and what you’d like to change. Bring a brief, a rough idea or just a question.",
    duration: "20 minutes",
    detail: "Video call, link sent with the invite",
    icon: video,
    prompt: "Rather write first?",
    link: "Send us your project.",
  },
};

type Mode = keyof typeof copy;

const squareButton = "grid size-11 shrink-0 cursor-pointer place-items-center rounded-sm border border-line-default bg-surface";

export default function EnquiryDialog({ email, endpoint, topics, serviceTopics }: Props) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<Mode>("project");
  const [slot, setSlot] = useState<Date>();
  const [source, setSource] = useState("unknown");
  const [topic, setTopic] = useState<string>();
  const [sending, setSending] = useState(false);
  const returnFocus = useRef<HTMLElement | null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const isCall = mode === "call";
  const content = copy[mode];

  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const service = serviceTopics?.find(({ slug }) => slug === query.get("service"));
    setTopic(service?.title);

    function show(next: Mode, trigger: HTMLElement | null, from: string) {
      // A link inside the (now closed) mobile menu can't take focus back; the menu toggle can.
      returnFocus.current = trigger?.closest("dialog") ? document.querySelector<HTMLElement>("[data-menu-open]") : trigger;
      setSource(from);
      setMode(next);
      setSlot(undefined);
      setOpen(true);
    }

    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const selector = serviceTopics ? 'a[href="#enquiry"], a[href="#book-a-call"]' : "[data-enquiry]";
      const trigger = (event.target as Element | null)?.closest<HTMLAnchorElement>(selector);
      // The overlay's own "Rather talk?" switch is handled in place.
      if (!trigger || trigger.closest("[data-enquiry-switch]")) return;
      event.preventDefault();
      const linked = trigger.dataset.enquiryLink ?? trigger.dataset.enquirySource ?? null;
      // Contact's own cards keep the source the visitor arrived with (?from=header, menu…).
      const from = linked === "contact" ? getEnquirySource(query.get("from"), "contact") : getEnquirySource(linked);
      const next = trigger.hash === "#book-a-call" ? "call" : "project";
      show(next, trigger, from);
      trackEnquiry("enquiry_open", from, next);
    }

    function onHashChange() {
      if (serviceTopics && (location.hash === "#enquiry" || location.hash === "#book-a-call")) {
        show(location.hash === "#book-a-call" ? "call" : "project", null, getEnquirySource(query.get("from"), "contact"));
      } else if (location.hash === "#start-project") {
        show("project", null, "deep-link");
        trackEnquiry("enquiry_open", "deep-link", "project");
      }
    }

    if (service && !location.hash) show("project", null, getEnquirySource(query.get("from"), "contact"));
    onHashChange();
    // Intercept before the document-level link tracker to count each open once.
    document.addEventListener("click", onClick, true);
    window.addEventListener("hashchange", onHashChange);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("hashchange", onHashChange);
    };
  }, [serviceTopics]);

  useEffect(() => {
    if (!open) return;
    popup.current?.scrollTo(0, 0);
    title.current?.focus({ preventScroll: true });
  }, [open, mode, slot]);

  function onOpenChange(next: boolean) {
    if (sending) return;
    setOpen(next);
    if (next) return;

    const url = new URL(location.href);
    if (["#start-project", "#enquiry", "#book-a-call"].includes(url.hash)) url.hash = "";
    if (topic) url.searchParams.delete("service");
    history.replaceState(history.state, "", url);
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        {/* Full screen, no card. Below md: one column with the switch link at the foot.
            From xl: intro (280), then the booker or form, centred in the window. */}
        <Dialog.Popup
          ref={popup}
          initialFocus={title}
          finalFocus={returnFocus}
          className="fixed inset-0 z-[91] overflow-y-auto overscroll-contain bg-surface text-fg outline-none"
        >
          <div className="relative mx-auto flex min-h-full max-w-[calc(var(--container-content)+2*var(--gutter))] flex-col gap-6 px-(--gutter) pt-4 pb-6 md:gap-12 md:pt-8 md:pb-14 xl:grid xl:min-h-0 xl:grid-cols-[280px_minmax(0,1fr)] xl:grid-rows-[1fr_auto] xl:gap-x-24 xl:gap-y-6 xl:pt-[max(108px,calc((100dvh-508px)/2))]">
            <Dialog.Close
              aria-label="Close"
              disabled={sending}
              className={`${squareButton} absolute top-4 right-(--gutter) md:top-8`}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M4 4L12 12M12 4L4 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Dialog.Close>
            <div className="flex flex-col gap-3 md:gap-6">
              {slot && (
                <button
                  type="button"
                  aria-label="Change time"
                  disabled={sending}
                  onClick={() => setSlot(undefined)}
                  className={`${squareButton} md:hidden`}
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M10 3.5L5.5 8L10 12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              )}
              <div className="flex flex-col gap-3 md:gap-2">
                <Dialog.Title
                  ref={title}
                  tabIndex={-1}
                  className={`text-h3 text-balance outline-none md:pr-13 xl:pr-0 ${slot ? "" : "flex min-h-11 items-center pr-13 md:block md:min-h-0"}`}
                >
                  {slot ? (
                    <>
                      <span className="md:hidden">Your details</span>
                      <span className="max-md:hidden">{content.title}</span>
                    </>
                  ) : content.title}
                </Dialog.Title>
                <Dialog.Description className={`max-w-[560px] text-body text-fg-muted ${isCall ? "max-md:hidden" : ""}`}>
                  {content.intro}
                  {!isCall && <span className="md:hidden"> We reply within two working days.</span>}
                </Dialog.Description>
              </div>
              <div className={`flex flex-col gap-2 text-body-sm text-pretty md:gap-3 ${isCall && !slot ? "" : "max-md:hidden"}`}>
                <p className="flex items-center gap-2">
                  <img alt="" width="20" height="20" src={clock.src} className="shrink-0" />
                  {content.duration}
                </p>
                <p className="flex items-center gap-2">
                  <img alt="" width="20" height="20" src={content.icon.src} className="shrink-0" />
                  {content.detail}
                </p>
              </div>
            </div>
            <div className="min-w-0 xl:col-start-2 xl:row-span-2 xl:row-start-1">
              {/* Preserve a draft while the visitor checks call times. */}
              <div hidden={isCall}>
                <EnquiryForm {...{ email, endpoint, topics, source, topic, setSending }} />
              </div>
              {isCall && (
                <>
                  <div hidden={!!slot}>
                    <CallPicker
                      onSelect={(start) => {
                        setSlot(start);
                        trackEnquiry("call_time_select", source, "call");
                      }}
                    />
                  </div>
                  {slot && (
                    <EnquiryForm
                      {...{ email, endpoint, topics, source, slot, setSending }}
                      changeTime={() => setSlot(undefined)}
                    />
                  )}
                </>
              )}
            </div>
            <p className={`mt-auto text-body-sm text-pretty text-fg-muted xl:mt-0 ${slot ? "max-md:hidden" : ""}`}>
              {content.prompt}{" "}
              {/* A link (not a button) so it wraps mid-phrase as Figma draws it. */}
              <a
                href={isCall ? "#enquiry" : "#book-a-call"}
                data-enquiry-switch
                aria-disabled={sending || undefined}
                className="text-fg underline decoration-from-font [text-underline-position:from-font]"
                onClick={(event) => {
                  event.preventDefault();
                  if (sending) return;
                  setSlot(undefined);
                  setMode(isCall ? "project" : "call");
                }}
              >
                {content.link}
              </a>
            </p>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
