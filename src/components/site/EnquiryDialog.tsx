import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Field } from "@base-ui/react/field";
import { Form } from "@base-ui/react/form";
import { CheckboxGroup } from "@base-ui/react/checkbox-group";
import { Checkbox } from "@base-ui/react/checkbox";

import { getEnquirySource, trackEnquiry } from "../../lib/enquiry-tracking";

type Props = {
  inline?: boolean;
  email: string;
  endpoint?: string;
  topics: readonly string[];
  serviceTopics?: { slug: string; title: string }[];
};

type Status = "idle" | "submitting" | "sent" | "mailto" | "error";

const steps = [
  { title: "We read it", body: "A real person reads every enquiry and replies within two working days." },
  { title: "We clarify", body: "A few short questions by email — or a 20-minute call if that’s easier." },
  { title: "You get a plan", body: "Scope, timeline and a fixed quote. No obligation." },
];

const HASH = "#start-project";

/**
 * The "Start a project" form. Two modes:
 * - `inline` — the Contact page form (Figma Contact 634:4669, columns 3–5). Prefills the
 *   topic from `?service=<slug>` and the analytics source from `?from=<source>`.
 * - dialog (default) — mounted once on Home; any element with `data-enquiry` opens it
 *   (the links lead to /contact when JS is unavailable). Deep link: /#start-project.
 *
 * Fields follow the Figma form components: Form/Input (435:43), Form/Textarea (435:49)
 * and Form/Topic chip (435:59); the submit is Button/Large primary (28:9).
 * Submits JSON to `endpoint`; without one it opens a pre-filled email draft instead.
 */
export default function EnquiryDialog({ email, endpoint, topics, serviceTopics, inline = false }: Props) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [selected, setSelected] = useState<string[]>([]);
  const [firstName, setFirstName] = useState("");
  const returnFocus = useRef<HTMLElement | null>(null);
  const statusRef = useRef<HTMLParagraphElement | null>(null);
  const source = useRef(inline ? "contact" : "unknown");
  const topicsId = useId();
  const submissionPending = useRef(false);
  const started = useRef(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (inline) {
      const query = new URLSearchParams(location.search);
      source.current = getEnquirySource(query.get("from"), "contact");
      const service = serviceTopics?.find(({ slug }) => slug === query.get("service"));
      if (service && topics.includes(service.title)) setSelected([service.title]);
    }
    setReady(true);
  }, [inline, serviceTopics, topics]);

  const openFrom = useCallback((el: HTMLElement | null, from: string) => {
    returnFocus.current = el;
    source.current = getEnquirySource(from);
    started.current = false;
    setStatus((s) => (s === "sent" || s === "mailto" ? "idle" : s));
    setOpen(true);
    trackEnquiry("enquiry_open", source.current);
  }, []);

  useEffect(() => {
    if (inline) return;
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
  }, [openFrom, inline]);

  const done = status === "sent" || status === "mailto";

  // Inline: the form is replaced by the confirmation, so move focus to it.
  useEffect(() => {
    if (inline && done) statusRef.current?.focus();
  }, [inline, done]);

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next && window.location.hash === HASH) {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  };

  const submit = async (values: Record<string, unknown>) => {
    if (submissionPending.current) return;
    // Honeypot: bots fill every field.
    if (values.website_url) {
      setStatus("sent");
      return;
    }
    const name = String(values.name ?? "").trim();
    const payload = {
      name,
      email: String(values.email ?? "").trim(),
      company: "", // field removed from the form; kept so the endpoint contract is unchanged
      topics: selected,
      message: String(values.message ?? "").trim(),
      source: source.current,
      page: window.location.origin + window.location.pathname,
    };
    if (!payload.name || !payload.email || !payload.message) return;
    setFirstName(name.split(/\s+/)[0] ?? "");

    if (!endpoint) {
      const body = [
        payload.message,
        "",
        payload.topics.length ? `Looking for: ${payload.topics.join(", ")}` : "",
        "",
        `— ${payload.name} (${payload.email})`,
      ]
        .filter((line, i, arr) => line !== "" || arr[i - 1] !== "")
        .join("\n");
      const href = `mailto:${email}?subject=${encodeURIComponent(`New project — ${payload.name}`)}&body=${encodeURIComponent(body)}`;
      trackEnquiry("enquiry_email_click", source.current, "draft");
      setStatus("mailto");
      window.location.href = href;
      return;
    }

    submissionPending.current = true;
    setStatus("submitting");
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.status !== 201) throw new Error(String(res.status));
      const receipt = await res.json() as { ok?: boolean; id?: string };
      if (receipt.ok !== true || typeof receipt.id !== "string" || !receipt.id) {
        throw new Error("Enquiry acceptance not confirmed");
      }
      trackEnquiry("generate_lead", source.current, "form");
      setStatus("sent");
    } catch {
      setStatus("error");
    } finally {
      submissionPending.current = false;
    }
  };

  const fields = (
    <>
      {done ? (
        <ol className={inline ? "flex flex-col gap-4" : "flex flex-col gap-4 md:hidden"}>
          {steps.map((s) => (
            <Step key={s.title} {...s} />
          ))}
        </ol>
      ) : (
        <Form method="post" onFormSubmit={(values) => submit(values as Record<string, unknown>)}>
          <fieldset disabled={!ready} className="flex min-w-0 flex-col gap-6" onFocusCapture={() => {
            if (started.current) return;
            started.current = true;
            trackEnquiry("enquiry_form_start", source.current);
          }}>
            {/* Form/Input × 2 — Your name | Email */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-x-(--grid-gutter)">
              <Field.Root name="name" className={fieldClass}>
                <Field.Label className={labelClass}>Your name</Field.Label>
                <Field.Control required autoComplete="name" maxLength={120} className={inputClass} />
                <Field.Error match="valueMissing" className={errorClass}>
                  Please add your name.
                </Field.Error>
              </Field.Root>
              <Field.Root name="email" className={fieldClass}>
                <Field.Label className={labelClass}>Email</Field.Label>
                <Field.Control required type="email" autoComplete="email" maxLength={254} inputMode="email" className={inputClass} />
                <Field.Error match="valueMissing" className={errorClass}>
                  We need an email to reply to.
                </Field.Error>
                <Field.Error match="typeMismatch" className={errorClass}>
                  That email doesn’t look quite right.
                </Field.Error>
              </Field.Root>
            </div>

            {/* Form/Topic chip — optional, several can be selected */}
            <div className="flex flex-col gap-2">
              <p id={topicsId} className={labelClass}>What can we help with?</p>
              <CheckboxGroup
                aria-labelledby={topicsId}
                value={selected}
                onValueChange={setSelected}
                className="flex flex-wrap gap-2"
              >
                {topics.map((t) => (
                  <Checkbox.Root key={t} value={t} className={chipClass}>
                    {t}
                  </Checkbox.Root>
                ))}
              </CheckboxGroup>
            </div>

            {/* Form/Textarea */}
            <Field.Root name="message" className={fieldClass}>
              <Field.Label className={labelClass}>Tell us about it</Field.Label>
              <Field.Control
                required
                render={<textarea rows={4} />}
                maxLength={4000}
                placeholder="What would you like to build or change?"
                className={`${inputClass} h-30 min-h-30 resize-y py-3`}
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
              <p role="alert" className="rounded-md bg-danger-subtle px-4 py-3 text-body-sm text-danger">
                Something went wrong sending that. Please try again, or email us at{" "}
                <a className="underline underline-offset-2" href={`mailto:${email}`} data-enquiry-email={source.current}>
                  {email}
                </a>
                .
              </p>
            )}

            <div>
              {/* Button/Large primary. Without an endpoint the label says what happens. */}
              <button type="submit" disabled={status === "submitting"} className={submitClass}>
                {status === "submitting" ? "Sending…" : endpoint ? "Send enquiry" : "Open email draft"}
              </button>
            </div>
          </fieldset>
        </Form>
      )}
    </>
  );

  if (inline) {
    return (
      <div className="flex flex-col gap-6">
        <p
          ref={statusRef}
          role="status"
          tabIndex={-1}
          className={done ? "text-h5 text-fg outline-hidden" : "sr-only"}
        >
          {status === "sent" && `${firstName ? `Thanks, ${firstName}. ` : ""}Your enquiry is with us.`}
          {status === "mailto" && (
            <>
              Your email draft is ready. Send it from your email app, or email us at{" "}
              <a className="underline underline-offset-4" href={`mailto:${email}`} data-enquiry-email={source.current}>
                {email}
              </a>
              .
            </>
          )}
        </p>
        {fields}
      </div>
    );
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[90] bg-[rgb(12_16_20/0.48)] backdrop-blur-[2px] transition-opacity duration-200 ease-out data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 motion-reduce:transition-none" />
        <Dialog.Popup
          finalFocus={returnFocus}
          className="fixed inset-x-0 bottom-0 z-[91] flex max-h-[92dvh] flex-col overflow-y-auto rounded-t-md bg-canvas text-fg shadow-2xl outline-none transition-[transform,opacity] duration-300 ease-wipe data-[ending-style]:translate-y-6 data-[ending-style]:opacity-0 data-[starting-style]:translate-y-6 data-[starting-style]:opacity-0 motion-reduce:transition-none sm:inset-x-auto sm:top-1/2 sm:bottom-auto sm:left-1/2 sm:max-h-[min(760px,92dvh)] sm:w-[min(880px,calc(100vw-48px))] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-md sm:data-[ending-style]:-translate-y-[calc(50%-12px)] sm:data-[starting-style]:-translate-y-[calc(50%-12px)]"
        >
          <div className="grid grid-cols-1 md:grid-cols-[1fr_300px]">
            <div className="flex flex-col gap-6 p-6 sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div className="flex flex-col gap-2">
                  <Dialog.Title className="text-h3">{done ? "Thank you." : "Start a project."}</Dialog.Title>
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
                  className="-mt-1 -mr-2 flex size-10 shrink-0 items-center justify-center rounded-md text-fg-muted transition-colors hover:bg-surface-subtle hover:text-fg focus-visible:outline-hidden focus-visible:shadow-focus"
                >
                  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                    <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </Dialog.Close>
              </div>

              {fields}
            </div>

            <aside
              aria-labelledby={`${topicsId}-next`}
              className="hidden flex-col gap-4 border-l border-line bg-surface-subtle p-6 sm:p-8 md:flex"
            >
              <h3 id={`${topicsId}-next`} className="text-h6 text-fg">What happens next</h3>
              <ol className="flex flex-col gap-4">
                {steps.map((s) => (
                  <Step key={s.title} {...s} />
                ))}
              </ol>
            </aside>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Step({ title, body }: { title: string; body: string }) {
  return (
    <li className="flex flex-col gap-1">
      <span className="text-label text-fg">{title}</span>
      <span className="text-body-sm text-fg-muted">{body}</span>
    </li>
  );
}

/* Figma form components (435:43 / 435:49 / 435:59): label row 8px above a 40px field. */
const fieldClass = "flex min-w-0 flex-col gap-2";
const labelClass = "text-label text-fg";
const inputClass =
  "h-10 w-full rounded-md border border-line-field bg-surface px-4 text-body text-fg shadow-xs outline-hidden transition-[border-color,box-shadow] duration-150 ease-out placeholder:text-fg-muted hover:border-line-strong focus:border-accent focus:shadow-focus data-[invalid]:border-danger motion-reduce:transition-none";
const errorClass = "text-body-sm text-danger";
const chipClass =
  "inline-flex h-8 cursor-pointer items-center rounded-full bg-surface-field px-3 text-body-sm whitespace-nowrap text-fg transition-colors duration-150 ease-out select-none hover:bg-surface-strong focus-visible:outline-hidden focus-visible:shadow-focus data-[checked]:bg-fg data-[checked]:text-fg-inverse motion-reduce:transition-none";
/* Mirrors ui/Button.astro size="lg" variant="primary" (Button/Large primary). */
const submitClass =
  "inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-md bg-accent px-5 text-label whitespace-nowrap text-on-accent shadow-button transition-[background-color,box-shadow] duration-150 ease-out select-none hover:bg-accent-hover focus-visible:outline-hidden focus-visible:shadow-focus active:bg-accent-pressed disabled:cursor-progress disabled:opacity-70";
