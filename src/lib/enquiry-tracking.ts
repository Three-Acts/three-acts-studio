import type { ANALYTICS_EVENTS } from "@three-acts/sdk/analytics";

const sources = ["header", "menu", "menu-call", "hero", "pricing", "final-cta", "footer", "footer-call", "deep-link", "contact", "service", "work", "faq", "about", "blog", "unknown"] as const;

export function getEnquirySource(value: string | null, fallback = "unknown") {
  return (sources as readonly string[]).includes(value ?? "") ? value! : fallback;
}

type EnquiryEvent = "enquiry_open" | "enquiry_form_start" | "enquiry_email_click" | "call_time_select" | "enquiry_error" | "generate_lead";
export type EnquiryType = "project" | "call" | "email";
type SiteEvent = "select_content" | "faq_open" | "section_view" | "media_start" | "media_progress" | "media_complete";
type FormEvent = Extract<typeof ANALYTICS_EVENTS[number]["name"], "form_start" | "form_submit" | "enquiry_submitted" | "scroll" | "click">;
type Details = {
  content_type?: "form";
  content_id?: "inquiry";
  enquiry_source?: string;
  enquiry_method?: string;
  enquiry_type?: EnquiryType;
  item_type?: string;
  item_name?: string;
  placement?: string;
  percent?: number;
  percent_scrolled?: number;
  link_text?: string;
  link_url?: string;
  outbound?: string;
};

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown> | IArguments>;
  }
}

// Tag Manager remembers every value it is given until the page changes. Sending each
// key every time stops one event's details from leaking into the next.
const blank: Record<keyof Details, undefined> = {
  content_type: undefined,
  content_id: undefined,
  enquiry_source: undefined,
  enquiry_method: undefined,
  enquiry_type: undefined,
  item_type: undefined,
  item_name: undefined,
  placement: undefined,
  percent: undefined,
  percent_scrolled: undefined,
  link_text: undefined,
  link_url: undefined,
  outbound: undefined,
};

/** Sends to Tag Manager only when the visitor has opted in. Returns whether it was sent. Never pass personal details. */
export function track(event: EnquiryEvent | SiteEvent | FormEvent, details: Details) {
  if (document.documentElement.dataset.analyticsConsent !== "granted") return false;
  (window.dataLayer ??= []).push({ event, ...blank, ...details });
  return true;
}

export function trackEnquiry(event: EnquiryEvent, source: string, type: EnquiryType, method?: "direct" | "draft" | "form") {
  const details = { enquiry_source: getEnquirySource(source), enquiry_method: method ?? "none", enquiry_type: type };
  track(event, details);
  window.dispatchEvent(new CustomEvent(`threeacts:${event}`, { detail: details }));
}


/** Source's form reports use a fixed ID, never a field value or the submission receipt. */
export function trackInquiryForm(event: "form_start" | "form_submit") {
  const recorded = track(event, { content_type: "form", content_id: "inquiry" });
  if (recorded && event === "form_submit") track("enquiry_submitted", {});
  return recorded;
}
