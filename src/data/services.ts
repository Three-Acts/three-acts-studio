/**
 * Services shown in the homepage bento. `slug` is reserved for the upcoming
 * /services/[slug] pages — once they exist, cards can link to them.
 */
export type ServiceSlug = "custom-development" | "websites" | "website-migration" | "product-design";

export type Service = {
  slug: ServiceSlug;
  title: string;
  summary: string;
};

export const services: Service[] = [
  {
    slug: "custom-development",
    title: "Custom Development",
    summary:
      "Whatever you need built, we take it from first idea to launch and keep it running, handling the strategy, design, build, testing and ongoing care.",
  },
  {
    slug: "websites",
    title: "Websites",
    summary:
      "Marketing sites, online stores and web apps, designed and built to be fast, accessible and easy for your team to update.",
  },
  {
    slug: "website-migration",
    title: "Website Migration",
    summary:
      "Move to a better platform without losing your content, links or Google rankings. Every page is carried across and kept working.",
  },
  {
    slug: "product-design",
    title: "Product Design",
    summary:
      "Flows, interfaces and design systems for web apps people use every day, taken from rough wireframes to clickable and coded prototypes you can test before anything is built.",
  },
];

/** Options offered in the enquiry form ("What can we help with?"). */
export const enquiryTopics = [
  "New website",
  "Online store",
  "Web app / custom build",
  "Website migration",
  "Product design",
  "Not sure yet",
] as const;
