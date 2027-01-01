import { useEffect, useRef, useState, type SubmitEvent } from "react";
import { recording, sendInquiry, sourceEndpoint } from "../../lib/studio-inquiry";
import { trackEnquiry, trackInquiryForm } from "../../lib/enquiry-tracking";

type Props = {
  email: string;
  endpoint?: string;
  source: string;
  topics: readonly string[];
  topic?: string;
  slot?: Date;
  changeTime?: () => void;
  setSending: (sending: boolean) => void;
};

type Status = "idle" | "submitting" | "sent" | "mailto" | "error" | "expired";

const callDate = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Johannesburg",
  dateStyle: "full",
  timeStyle: "short",
});
const fieldClass = "flex min-w-0 flex-col gap-1 text-label md:min-h-[68px]";
const inputClass = "w-full rounded-sm border border-line-default bg-surface px-4 text-body font-normal shadow-xs placeholder:text-fg-muted focus:border-accent focus:shadow-focus focus:outline-none";

export default function EnquiryForm({ email, endpoint, source, topics, topic, slot, changeTime, setSending }: Props) {
  const [status, setStatus] = useState<Status>("idle");
  const [firstName, setFirstName] = useState("");
  const receipt = useRef<HTMLParagraphElement>(null);
  const started = useRef(false);
  const pending = useRef(false);
  const typed = useRef(false);
  const previous = useRef<{ body: string; key: string } | null>(null);
  const type = slot ? "call" : "project";
  const requestedTime = slot ? `${callDate.format(slot)} SAST (UTC+2)` : "";
  const done = status === "sent" || status === "mailto";

  useEffect(() => {
    if (done) receipt.current?.focus();
  }, [done]);

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const field = (key: string) => String(data.get(key) ?? "").trim();
    if (field("website_url")) return;
    if (slot && slot.getTime() <= Date.now()) {
      setStatus("expired");
      return;
    }

    const name = field("name");
    const currentSite = field("currentSite");
    // The API accepts a fixed schema. Carry the site or call request in the message.
    const payload = {
      name,
      email: field("email"),
      company: field("company"),
      topics: slot ? ["20-minute call"] : data.getAll("topics").map(String),
      message: [
        slot && `Requested 20-minute call: ${requestedTime}. Please confirm by email.`,
        currentSite && `Current site: ${currentSite}`,
        field("message"),
      ].filter(Boolean).join("\n\n"),
      source,
      page: location.origin + location.pathname,
    };
    setFirstName(name.split(/\s+/)[0]);

    if (!endpoint) {
      const subject = `${slot ? "Call request" : "New project"} — ${name}`;
      const draft = [
        payload.message,
        payload.company && `Company: ${payload.company}`,
        payload.topics.join(", "),
        `— ${name} (${payload.email})`,
      ].filter(Boolean).join("\n\n");
      trackEnquiry("enquiry_email_click", source, type, "draft");
      setStatus("mailto");
      location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(draft)}`;
      return;
    }

    pending.current = true;
    setSending(true);
    setStatus("submitting");
    try {
      const body = JSON.stringify(payload);
      if (previous.current?.body !== body) previous.current = { body, key: crypto.randomUUID() };
      if (endpoint === sourceEndpoint) {
        await sendInquiry(payload, previous.current.key, recording(), {
          workspace: import.meta.env.PUBLIC_WORKSPACE,
          site: import.meta.env.PUBLIC_SITE,
        });
      } else {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            "Idempotency-Key": previous.current.key,
          },
          body,
          signal: AbortSignal.timeout(15000),
        });
        if (response.status !== 201) throw new Error("Enquiry failed");
        const result = await response.json();
        if (result.ok !== true || typeof result.id !== "string" || !result.id.trim()) {
          throw new Error("Enquiry acceptance not confirmed");
        }
      }
      if (endpoint === sourceEndpoint) trackInquiryForm("form_submit");
      trackEnquiry("generate_lead", source, type, "form");
      setStatus("sent");
    } catch {
      trackEnquiry("enquiry_error", source, type, "form");
      setStatus("error");
    } finally {
      pending.current = false;
      setSending(false);
    }
  }

  const directEmail = <a className="underline underline-offset-2" href={`mailto:${email}`} data-enquiry-email={source}>{email}</a>;

  if (done) {
    return (
      <p ref={receipt} role="status" tabIndex={-1} className="text-body outline-none md:rounded-sm md:border md:border-line md:p-6">
        {status === "mailto" ? (
          <>Send your draft from your email app, or email us at {directEmail}.</>
        ) : (
          <>Thanks, {firstName}. {slot
            ? `We received your request for ${requestedTime}. We’ll confirm the time and send a video link by email.`
            : "Your project is with us. We’ll reply within two working days."}</>
        )}
      </p>
    );
  }

  return (
    <form method="post" onSubmit={submit} className="md:rounded-sm md:border md:border-line md:p-8">
      <fieldset
        disabled={status === "submitting"}
        className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2 md:gap-x-3"
        onInput={() => {
          if (endpoint === sourceEndpoint && !typed.current) typed.current = trackInquiryForm("form_start");
        }}
        onFocusCapture={() => {
          if (started.current) return;
          started.current = true;
          trackEnquiry("enquiry_form_start", source, type);
        }}
      >
        {slot && (
          <div className="col-span-full flex flex-col items-start gap-2">
            <div className="flex flex-col gap-1">
              <p className="text-h6">{callDate.format(slot).replace(/^(\w+), /, "$1 ").replace(" at ", ", ")}</p>
              <p className="text-body-sm text-fg-muted">Johannesburg time (UTC+2). We’ll check availability and confirm your call by email.</p>
            </div>
            {/* On phones the overlay's back button does this. */}
            <button type="button" className="cursor-pointer text-body-sm underline underline-offset-2 max-md:hidden" onClick={changeTime}>
              Change time
            </button>
          </div>
        )}
        <label className={fieldClass}>
          Your name
          <input name="name" required pattern=".*\S.*" autoComplete="name" maxLength={120} className={`${inputClass} h-12 md:h-10`} />
        </label>
        <label className={fieldClass}>
          Email
          <input name="email" required type="email" autoComplete="email" maxLength={254} className={`${inputClass} h-12 md:h-10`} />
        </label>
        {!slot && (
          <>
            <label className={fieldClass}>
              Company
              <input name="company" autoComplete="organization" maxLength={160} className={`${inputClass} h-12 md:h-10`} />
            </label>
            <label className={fieldClass}>
              Current site
              <input name="currentSite" inputMode="url" autoComplete="url" maxLength={900} className={`${inputClass} h-12 md:h-10`} />
            </label>
            <fieldset className="col-span-full min-w-0">
              <legend className="mb-2 text-label">What can we help with?</legend>
              <div className="flex flex-wrap gap-2">
                {topics.map((title) => (
                  <label
                    key={title}
                    className="relative inline-flex h-11 cursor-pointer items-center rounded-sm bg-surface-field px-3 text-body-sm md:h-8 has-checked:bg-fg has-checked:text-fg-inverse has-focus-visible:shadow-focus"
                  >
                    <input type="checkbox" name="topics" value={title} defaultChecked={topic === title} className="sr-only" />
                    {title}
                  </label>
                ))}
              </div>
            </fieldset>
          </>
        )}
        <label className={`${fieldClass} col-span-full`}>
          {slot ? "Note (optional)" : "Note"}
          <textarea
            name="message"
            required={!slot}
            rows={4}
            maxLength={endpoint === sourceEndpoint ? 3700 : 4000}
            placeholder={slot ? "What would you like to discuss?" : "What would you like to build or change?"}
            onChange={({ currentTarget }) => currentTarget.setCustomValidity(
              !slot && !currentTarget.value.trim() ? "A sentence or two is enough." : ""
            )}
            className={`${inputClass} h-30 min-h-30 resize-y py-3`}
          />
        </label>
        <label className="absolute h-0 w-0 overflow-hidden" aria-hidden="true">
          Leave this empty
          <input name="website_url" tabIndex={-1} autoComplete="off" />
        </label>
        {status === "error" && (
          <p role="alert" className="col-span-full text-body-sm text-danger">
            We couldn’t confirm delivery. Please try again or email {directEmail}.
          </p>
        )}
        {status === "expired" && <p role="alert" className="col-span-full text-body-sm text-danger">That time has passed. Choose a new time.</p>}
        <button
          type="submit"
          className="btn btn-primary col-span-full h-12 md:h-8 md:justify-self-start disabled:cursor-progress"
        >
          {status === "submitting" ? "Sending…" : !endpoint ? "Open email draft" : slot ? "Request call" : "Send project"}
        </button>
      </fieldset>
    </form>
  );
}
