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
  /**
   * Where the "Start a project" form posts. Set PUBLIC_ENQUIRY_ENDPOINT in .env
   * (Formspree, Basin, a serverless function…). Without it, the form falls back to email.
   */
  enquiryEndpoint: import.meta.env.PUBLIC_ENQUIRY_ENDPOINT as string | undefined,
} as const;

/** Primary navigation (Figma Navigation/Header). Resources is the blog — the studio's resource hub. */
export const nav = [
  { label: "Services", href: "/services" },
  { label: "Portfolio", href: "/work" },
  { label: "Resources", href: "/blog" },
] as const;
