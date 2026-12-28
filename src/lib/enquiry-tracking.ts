const sources = ["header", "menu", "menu-call", "hero", "pricing", "final-cta", "footer", "footer-call", "deep-link", "contact", "service", "work", "faq", "about", "blog", "unknown"] as const;

export function getEnquirySource(value: string | null, fallback = "unknown") {
  return (sources as readonly string[]).includes(value ?? "") ? value! : fallback;
}

type EnquiryEvent = "enquiry_open" | "enquiry_form_start" | "enquiry_email_click" | "generate_lead";

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown> | IArguments>;
  }
}

export function trackEnquiry(event: EnquiryEvent, source: string, method?: "direct" | "draft" | "form") {
  const details = { enquiry_source: getEnquirySource(source), enquiry_method: method ?? "none" };
  // Only send to Tag Manager when the visitor has opted in. The local custom event is PII-free.
  if (document.documentElement.dataset.analyticsConsent === "granted") {
    (window.dataLayer ??= []).push({ event, ...details });
  }
  window.dispatchEvent(new CustomEvent(`threeacts:${event}`, { detail: details }));
}
