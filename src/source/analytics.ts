import type { CmsRecord } from "@three-acts/sdk/cms";
import { toSiteSettings } from "@three-acts/sdk/content";

/** Only Studio's verified GTM container may load. An explicit opt-out in Source wins.
 * Empty, pre-migration settings keep the verified environment value until configured. */
export function studioContainer(settings: CmsRecord | undefined, fallback?: string) {
  const expected = "GTM-MG25X7R8";
  const values = settings?.values;
  // The API removes all three fields if a site admin turns off analytics.
  if (values?.analyticsProvider === "" && values.analyticsId === "" && values.analyticsTracking === "") {
    return fallback?.trim() === expected ? expected : "";
  }
  if (!settings) return "";
  const analytics = toSiteSettings(settings).analytics;
  return analytics?.provider === "gtm" && analytics.id === expected ? expected : "";
}
