/** Site-wide settings. Swap these when the production domain / inbox is confirmed. */
export const site = {
  name: "Three Acts",
  shortName: "3Acts",
  url: "https://www.threeacts.dev",
  email: "hello@threeacts.dev",
  tagline: "Beautifully designed. Completely built.",
  description:
    "Three Acts designs and builds websites and online stores, helps teams move platforms, and looks after site updates and search visibility.",
  /** Promise used in CTAs and the enquiry form. Keep in sync with what the team can actually deliver. */
  replyPromise: "We reply within two working days.",
  /**
   * Where the "Start a project" form posts. Set PUBLIC_ENQUIRY_ENDPOINT in .env
   * (Formspree, Basin, a serverless function…). Without it, the form falls back to email.
   */
  enquiryEndpoint: import.meta.env.PUBLIC_ENQUIRY_ENDPOINT as string | undefined,
} as const;

export const nav = [{ label: "Services", href: "/services" }, { label: "Work", href: "/work" }] as const;
