import { createApiClient } from "@three-acts/sdk";
import { formsApiPaths, validateSubmission, type SubmitFormResponse } from "@three-acts/sdk/forms";

const baseUrl = "https://api.threeacts.dev/api";
export const sourceEndpoint = baseUrl + formsApiPaths.submit();

type Enquiry = {
  name: string; email: string; company: string; topics: string[];
  message: string; source: string; page: string;
};
type Recording = "recorded" | "refused" | "unanswered" | "unrecorded" | "blocked";

export function recording(): Recording | undefined {
  if (!document.querySelector("[data-analytics-settings]")) return "unrecorded";
  const { analyticsConsent, analyticsScript } = document.documentElement.dataset;
  if (analyticsConsent === "denied") return "refused";
  if (analyticsConsent !== "granted") return "unanswered";
  if (analyticsScript === "failed") return "blocked";
  if (analyticsScript !== "ready") return undefined;
  // Some ad blockers swap Google's script for an empty one, which loads but never sets Google's own global.
  return "google_tag_manager" in window ? "recorded" : "blocked";
}

/** Both project and call requests are enquiries. A requested time isn't a confirmed booking. */
export function inquiry(input: Enquiry) {
  const message = [
    input.message,
    input.topics.length && "Services: " + input.topics.join(", "),
    "Opened from: " + input.source,
    "Page: " + new URL(input.page).pathname,
  ].filter(Boolean).join("\n\n");
  const checked = validateSubmission({
    form: "inquiry", name: input.name, company: input.company, email: input.email, message,
  });
  if (!checked.ok) throw new Error("The enquiry doesn't fit the Source form.");
  return checked.value;
}

/** The SDK supplies scoped headers, credentials policy, timeout and response parsing.
 * A missing receipt includes the platform's deliberate empty honeypot response. */
export async function sendInquiry(
  value: Enquiry, key: string, analytics: Recording | undefined,
  scope: { workspace: string; site: string }, request: typeof fetch = fetch,
) {
  if (scope.workspace !== "three-acts-studio" || scope.site !== "studio") {
    throw new Error("Invalid Studio form destination.");
  }
  const { apiFetch } = createApiClient({ baseUrl, ...scope, timeoutMs: 15000, fetch: request });
  const path = formsApiPaths.submit();
  const receipt = await apiFetch<SubmitFormResponse>(analytics ? `${path}?analytics=${analytics}` : path, {
    method: "POST", credentials: "omit", headers: { "Idempotency-Key": key },
    body: JSON.stringify(inquiry(value)),
  });
  if (receipt?.received !== true || typeof receipt.submissionId !== "string" || !receipt.submissionId.trim()) {
    throw new Error("Source did not confirm the enquiry.");
  }
}
