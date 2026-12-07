import type { ImageMetadata } from "astro";
import designingMinds from "../assets/work/designing-minds-home.png";
import richardJames from "../assets/work/richard-james-gallery.png";
import richardJamesMobile from "../assets/work/richard-james-mobile.png";

type CaseStudy = {
  slug: string;
  title: string;
  category: string;
  headline: string;
  summary: string;
  scope: string[];
  brief: string;
  decisions: { title: string; text: string }[];
  journey: { label: string; text: string }[];
  outcome: string;
  cover?: { image: ImageMetadata; alt: string; position?: string };
  detail?: { image: ImageMetadata; alt: string; caption: string };
  link?: { href: string; label: string };
  color: string;
};

export const caseStudies: readonly CaseStudy[] = [
  {
    slug: "designing-minds",
    title: "Designing Minds",
    category: "E-commerce",
    headline: "From finding the right resource to downloading it.",
    summary: "An online shop for printable CAPS-aligned learning resources, with a catalogue, checkout and digital delivery.",
    scope: ["Storefront design", "Product catalogue", "Checkout & fulfilment"],
    brief: "Designing Minds sells printable tests and summaries for South African learners. A parent shopping for a specific grade, subject or term needs a direct route to the right resource, then a clear way to get the files they bought.",
    decisions: [
      { title: "Make the catalogue useful before checkout", text: "Browse by grade, term and subject, or choose a bundle. Product names and categories carry the details parents need to narrow the list." },
      { title: "Treat download access as part of the purchase", text: "Checkout is not the last step. The experience includes order and download access, with a help page for questions about buying, printing or finding a file." },
    ],
    journey: [
      { label: "Find", text: "Browse resources by what the learner needs." },
      { label: "Buy", text: "Choose a resource or bundle and check out." },
      { label: "Download", text: "Get the files to print or use at home." },
    ],
    outcome: "The catalogue, checkout and digital delivery work as one storefront. Parents can go from looking for a specific resource to finding their downloads without needing a separate request to the shop.",
    cover: { image: designingMinds, alt: "Designing Minds storefront with its illustrated landscape and resource navigation", position: "top" },
    link: { href: "https://www.designingminds.co.za/shop", label: "Visit the shop" },
    color: "#e9dfe5",
  },
  {
    slug: "richard-james",
    title: "Richard James",
    category: "Artist portfolio",
    headline: "Give the work room to speak.",
    summary: "A cinematic artist portfolio with a chronological gallery and a custom CMS for the people who update it.",
    scope: ["Portfolio design", "Gallery development", "Custom CMS"],
    brief: "An artist’s site has to do two jobs. Visitors need enough context to move through the work without the interface getting in the way. Editors need a practical way to add work as the portfolio grows.",
    decisions: [
      { title: "Let the work lead", text: "Generous image crops and a quiet, dark gallery keep attention on the pieces. Year navigation gives visitors a way to explore without turning the portfolio into a dense catalogue." },
      { title: "Design for the person updating it", text: "The public gallery and its editing tools do different jobs. The custom CMS gives editors a place to manage the work without having to edit the presentation directly." },
    ],
    journey: [
      { label: "Browse", text: "Find a body of work by year." },
      { label: "Look closer", text: "Move from the gallery to an individual piece." },
      { label: "Keep it current", text: "Manage new work through the CMS." },
    ],
    outcome: "The portfolio gives visitors an image-led way to explore the work while keeping editorial upkeep separate from the gallery experience.",
    cover: { image: richardJames, alt: "Richard James gallery with artworks displayed alongside year navigation" },
    detail: { image: richardJamesMobile, alt: "Mobile view of the Richard James portfolio showing an individual work", caption: "An individual work on mobile. The interface stays quiet around the image." },
    color: "#c8c6d7",
  },
  {
    slug: "preflight",
    title: "Preflight",
    category: "AI product",
    headline: "Make agent work easy to pick up and review.",
    summary: "A desktop workspace where agents research projects, keep a dated journal and request approval before making changes.",
    scope: ["Product design", "Desktop workspace", "Approval workflow"],
    brief: "Research and decisions are hard to follow if they disappear into a chat. Preflight needed a place for agents to keep working across sessions while giving people a clear point to review proposed changes.",
    decisions: [
      { title: "Keep the history with the project", text: "Agents work inside a project and record what they have done in a dated journal. The next session can start from the work already on record." },
      { title: "Separate a suggestion from permission to act", text: "When an agent proposes a change that needs approval, the workspace shows it as a decision to review rather than treating it as work already done." },
    ],
    journey: [
      { label: "Research", text: "Keep work and context together by project." },
      { label: "Record", text: "Leave a dated note other sessions can pick up." },
      { label: "Review", text: "Read what would change before deciding." },
    ],
    outcome: "The workspace makes the work in progress visible and gives people a distinct place to review changes before they happen.",
    color: "#b6c5e9",
  },
];

export const caseHref = (slug: string) => `/work/${slug}`;
