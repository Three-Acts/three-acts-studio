import { useCallback, useEffect, useRef, useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Field } from "@base-ui/react/field";
import { Form } from "@base-ui/react/form";
import { CheckboxGroup } from "@base-ui/react/checkbox-group";
import { Checkbox } from "@base-ui/react/checkbox";

type Props = {
  email: string;
  endpoint?: string;
  topics: readonly string[];
};

type Status = "idle" | "submitting" | "sent" | "mailto" | "error";

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

/** Fire a conversion event to GTM (dataLayer) and as a DOM event for any other analytics. */
function track(event: string, detail: Record<string, unknown> = {}) {
  window.dataLayer?.push({ event, ...detail });
  window.dispatchEvent(new CustomEvent(`threeacts:${event}`, { detail }));
}

const steps = [
  { title: "We read it", body: "A real person reads every enquiry and replies within two working days." },
  { title: "We clarify", body: "A few short questions by email — or a 20-minute call if that’s easier." },
  { title: "You get a plan", body: "Scope, timeline and a fixed quote. No obligation." },
];

const HASH = "#start-project";

/**
 * The "Start a project" dialog. Mounted once per page; any element with `data-enquiry`
 * opens it (those elements are plain mailto: links, so everything still works without JS).
 * Deep link: /#start-project.
 */
export default function EnquiryDialog({ email, endpoint, topics }: Props) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [selected, setSelected] = useState<string[]>([]);
  const [firstName, setFirstName] = useState("");
  const returnFocus = useRef<HTMLElement | null>(null);
  const source = useRef("unknown");

  const openFrom = useCallback((el: HTMLElement | null, from: string) => {
    returnFocus.current = el;
    source.current = from;
    setStatus((s) => (s === "sent" || s === "mailto" ? "idle" : s));
    setOpen(true);
    track("enquiry_open", { source: from });
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const trigger = (e.target as Element | null)?.closest<HTMLElement>("[data-enquiry]");
      if (!trigger) return;
      e.preventDefault();
      openFrom(trigger, trigger.dataset.enquirySource ?? "link");
    };
    const onHash = () => {
      if (window.location.hash === HASH) openFrom(null, "deep-link");
    };
    document.addEventListener("click", onClick);
    window.addEventListener("hashchange", onHash);
    onHash();
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("hashchange", onHash);
    };
  }, [openFrom]);

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next && window.location.hash === HASH) {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  };

  const submit = async (values: Record<string, unknown>) => {
    // Honeypot: bots fill every field.
    if (values.website_url) {
      setStatus("sent");
      return;
    }
    const name = String(values.name ?? "").trim();
    const payload = {
      name,
      email: String(values.email ?? "").trim(),
      company: String(values.company ?? "").trim(),
      topics: selected,
      message: String(values.message ?? "").trim(),
      source: source.current,
      page: window.location.href,
    };
    setFirstName(name.split(/\s+/)[0] ?? "");

    if (!endpoint) {
      const body = [
        payload.message,
        "",
        payload.topics.length ? `Looking for: ${payload.topics.join(", ")}` : "",
        payload.company ? `Company / website: ${payload.company}` : "",
        "",
        `— ${payload.name} (${payload.email})`,
      ]
        .filter((line, i, arr) => line !== "" || arr[i - 1] !== "")
        .join("\n");
      const href = `mailto:${email}?subject=${encodeURIComponent(`New project — ${payload.name}`)}&body=${encodeURIComponent(body)}`;
      track("enquiry_submit", { source: source.current, topics: selected, method: "mailto" });
      setStatus("mailto");
      window.location.href = href;
      return;
    }

    setStatus("submitting");
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(String(res.status));
      track("enquiry_submit", { source: source.current, topics: selected, method: "form" });
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };

  const done = status === "sent" || status === "mailto";

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[90] bg-[rgb(12_16_20/0.48)] backdrop-blur-[2px] transition-opacity duration-200 ease-out data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 motion-reduce:transition-none" />
        <Dialog.Popup
          finalFocus={returnFocus}
          className="fixed inset-x-0 bottom-0 z-[91] flex max-h-[92dvh] flex-col overflow-y-auto rounded-t-md bg-canvas text-fg shadow-2xl outline-none transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] data-[ending-style]:translate-y-6 data-[ending-style]:opacity-0 data-[starting-style]:translate-y-6 data-[starting-style]:opacity-0 motion-reduce:transition-none sm:inset-x-auto sm:top-1/2 sm:bottom-auto sm:left-1/2 sm:max-h-[min(760px,92dvh)] sm:w-[min(880px,calc(100vw-48px))] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-md sm:data-[ending-style]:-translate-y-[calc(50%-12px)] sm:data-[starting-style]:-translate-y-[calc(50%-12px)]"
        >
          <div className="grid grid-cols-1 md:grid-cols-[1fr_300px]">
            <div className="flex flex-col gap-6 p-6 sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div className="flex flex-col gap-2">
                  <Dialog.Title className="text-h3">{done ? "Thank you." : "Start a project"}</Dialog.Title>
                  <Dialog.Description className="text-body-sm text-fg-muted">
                    {status === "sent" &&
                      `${firstName ? `Thanks, ${firstName} — ` : ""}your enquiry is with us. We’ll reply within two working days.`}
                    {status === "mailto" && (
                      <>
                        Your email app should have opened with your message ready to send. If it didn’t, email us at{" "}
                        <a className="text-fg underline underline-offset-4" href={`mailto:${email}`}>
                          {email}
                        </a>
                        .
                      </>
                    )}
                    {!done &&
                      "Tell us a little about what you’re imagining. A few lines is plenty — we’ll ask the right questions next."}
                  </Dialog.Description>
                </div>
                <Dialog.Close
                  aria-label="Close"
                  className="-mt-1 -mr-2 flex size-10 shrink-0 items-center justify-center rounded-md text-fg-muted transition-colors hover:bg-surface-subtle hover:text-fg"
                >
                  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                    <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </Dialog.Close>
              </div>

              {done ? (
                <ol className="flex flex-col gap-5 md:hidden">
                  {steps.map((s, i) => (
                    <Step key={s.title} index={i + 1} {...s} />
                  ))}
                </ol>
              ) : (
                <Form className="flex flex-col gap-5" onFormSubmit={(values) => submit(values as Record<string, unknown>)}>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <Field.Root name="name" className="flex flex-col gap-1.5">
                      <Field.Label className="text-label">Your name</Field.Label>
                      <Field.Control required autoComplete="name" className={inputClass} />
                      <Field.Error match="valueMissing" className={errorClass}>
                        Please add your name.
                      </Field.Error>
                    </Field.Root>
                    <Field.Root name="email" className="flex flex-col gap-1.5">
                      <Field.Label className="text-label">Email</Field.Label>
                      <Field.Control required type="email" autoComplete="email" inputMode="email" className={inputClass} />
                      <Field.Error match="valueMissing" className={errorClass}>
                        We need an email to reply to.
                      </Field.Error>
                      <Field.Error match="typeMismatch" className={errorClass}>
                        That email doesn’t look quite right.
                      </Field.Error>
                    </Field.Root>
                  </div>

                  <Field.Root name="company" className="flex flex-col gap-1.5">
                    <Field.Label className="text-label">
                      Company or current website <span className="font-normal text-fg-muted">(optional)</span>
                    </Field.Label>
                    <Field.Control autoComplete="organization" className={inputClass} />
                  </Field.Root>

                  <div className="flex flex-col gap-2">
                    <p id="enquiry-topics" className="text-label">
                      What can we help with? <span className="font-normal text-fg-muted">(optional)</span>
                    </p>
                    <CheckboxGroup
                      aria-labelledby="enquiry-topics"
                      value={selected}
                      onValueChange={setSelected}
                      className="flex flex-wrap gap-2"
                    >
                      {topics.map((t) => (
                        <Checkbox.Root
                          key={t}
                          value={t}
                          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 text-body-sm text-fg transition-colors hover:border-line-strong data-[checked]:border-fg data-[checked]:bg-fg data-[checked]:text-canvas"
                        >
                          <Checkbox.Indicator className="flex data-[unchecked]:hidden">
                            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                              <path d="M2 6.5l2.5 2.5L10 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </Checkbox.Indicator>
                          {t}
                        </Checkbox.Root>
                      ))}
                    </CheckboxGroup>
                  </div>

                  <Field.Root name="message" className="flex flex-col gap-1.5">
                    <Field.Label className="text-label">Tell us about it</Field.Label>
                    <Field.Control
                      required
                      render={<textarea rows={4} />}
                      placeholder="What are you building, and when would you like it live?"
                      className={`${inputClass} h-auto min-h-28 resize-y py-2.5`}
                    />
                    <Field.Error match="valueMissing" className={errorClass}>
                      A sentence or two is enough.
                    </Field.Error>
                  </Field.Root>

                  {/* Honeypot — hidden from people, irresistible to bots. */}
                  <Field.Root name="website_url" className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
                    <Field.Label>Leave this empty</Field.Label>
                    <Field.Control tabIndex={-1} autoComplete="off" />
                  </Field.Root>

                  {status === "error" && (
                    <p role="alert" className="rounded-md bg-[#fef2f2] px-3 py-2 text-body-sm text-[#991b1b]">
                      Something went wrong sending that. Please try again, or email us at{" "}
                      <a className="underline" href={`mailto:${email}`}>
                        {email}
                      </a>
                      .
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-3 pt-1">
                    <button
                      type="submit"
                      disabled={status === "submitting"}
                      className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-accent px-5 text-label text-on-accent shadow-button transition-colors hover:bg-accent-hover disabled:opacity-70"
                    >
                      {status === "submitting" ? "Sending…" : "Send enquiry"}
                      <span aria-hidden="true">→</span>
                    </button>
                    <p className="text-body-sm text-fg-muted">No obligation. We never share your details.</p>
                  </div>
                </Form>
              )}
            </div>

            <aside
              aria-label="What happens next"
              className="hidden flex-col gap-5 border-l border-line bg-surface-subtle p-6 sm:p-8 md:flex"
            >
              <p className="text-eyebrow text-fg-muted uppercase">What happens next</p>
              <ol className="flex flex-col gap-5">
                {steps.map((s, i) => (
                  <Step key={s.title} index={i + 1} {...s} />
                ))}
              </ol>
            </aside>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Step({ index, title, body }: { index: number; title: string; body: string }) {
  return (
    <li className="flex gap-3">
      <span
        aria-hidden="true"
        className="flex size-[22px] shrink-0 items-center justify-center rounded-full border border-line-strong/40 font-mono text-[11px] text-fg"
      >
        {index}
      </span>
      <span className="flex flex-col gap-1">
        <span className="text-label">{title}</span>
        <span className="text-body-sm text-fg-muted">{body}</span>
      </span>
    </li>
  );
}

const inputClass =
  "h-10 w-full rounded-md border border-line bg-surface px-3 text-body text-fg shadow-xs outline-none transition-[border-color,box-shadow] placeholder:text-fg-muted/70 hover:border-line-strong/60 focus:border-accent focus:ring-3 focus:ring-accent/15 data-[invalid]:border-[#b91c1c]";
const errorClass = "text-body-sm text-[#b91c1c]";
