import type { ImageMetadata } from "astro";
import dmHero from "../assets/work/designing-minds-hero.png";
import dmProducts from "../assets/work/designing-minds-products.png";
import dmLogo from "../assets/work/designing-minds-logo.png";
import dmGrades from "../assets/work/designing-minds-grades.png";
import dmBundles from "../assets/work/designing-minds-bundles.png";
import dmSteps from "../assets/work/designing-minds-steps.png";
import dmKitchen from "../assets/work/designing-minds-kitchen.png";
import dmStories from "../assets/work/designing-minds-stories.png";
import rjGallery from "../assets/work/richard-james-gallery.png";
import rjWork from "../assets/work/richard-james.png";
import rjMobile from "../assets/work/richard-james-mobile-framed.png";
import pfAgents from "../assets/work/preflight-agents.png";
import pfPlan from "../assets/work/preflight-content-plan.png";
import pfApproval from "../assets/work/preflight-approval-framed.png";

/** A real project image, shown in a Media/Artwork frame (object-fit: cover). */
export type ProjectMedia = { image: ImageMetadata; alt: string; position?: string };

/**
 * One row of the case-study "What we built" gallery: a full-width artwork, or
 * two 9/10 tiles side by side. Rows are always complete — a project with fewer
 * images gets fewer rows, never an empty half.
 */
export type GalleryRow =
  | { layout: "full"; ratio: "16/9" | "8/5"; item: ProjectMedia }
  | { layout: "pair"; items: readonly [ProjectMedia, ProjectMedia] };

type CaseStudy = {
  slug: string;
  title: string;
  /** Few words under the title on the Work index (Card/Portfolio body). */
  line: string;
  /** One-line intro under the case-study title; also the page description. */
  summary: string;
  /** The project's own brief, the centred paragraph under the hero artwork. */
  brief: string;
  /** Lead image: Home and Work cards (3/2) and the case-study hero (3/1). */
  cover: ProjectMedia;
  /** object-position for the cover in the 3/1 case-study hero. */
  heroPosition?: string;
  /** Further covers after `cover` in the Work index strip. */
  strip: readonly ProjectMedia[];
  gallery: readonly GalleryRow[];
  link?: { href: string; label: string };
};

const dm = {
  hero: { image: dmHero, alt: "Designing Minds home page: a watercolour landscape behind the headline “Practice resources that build confidence at home”" },
  products: { image: dmProducts, alt: "Featured products: a Grade 4 summary bundle and a Grade 4 mathematics assessment, each with its price" },
  logo: { image: dmLogo, alt: "The Designing Minds logo, a puzzle-piece brain held in two hands" },
  grades: { image: dmGrades, alt: "The Explore our resources section, with a card for each grade from 3 to 7 and its number of resources" },
  bundles: { image: dmBundles, alt: "Term and full-year bundle options, with prices and what each one includes" },
  steps: { image: dmSteps, alt: "How Designing Minds works: find the right test, choose a resource or bundle, buy and download, print and revise, download again any time" },
  kitchen: { image: dmKitchen, alt: "Watercolour illustration from the same section: printed pages, a pencil and a cup of tea on a kitchen table" },
  stories: { image: dmStories, alt: "Real stories from families: a featured parent quote above a row of customer reviews" },
} satisfies Record<string, ProjectMedia>;

const rj = {
  gallery: { image: rjGallery, alt: "Richard James gallery with artworks displayed alongside year navigation" },
  work: { image: rjWork, alt: "A single work, Remembering You, shown large with the year navigation and thumbnails of the next works" },
  mobile: { image: rjMobile, alt: "Mobile view of the Richard James portfolio showing an individual work" },
} satisfies Record<string, ProjectMedia>;

const pf = {
  agents: { image: pfAgents, alt: "Preflight desktop workspace with a list of agents beside a weekly performance summary", position: "left top" },
  plan: { image: pfPlan, alt: "An agent’s content plan in Preflight, with themes and a four-week calendar" },
  approval: { image: pfApproval, alt: "An approval request in Preflight: the proposed SEO title, description and name for a product page, with Approve and Reject" },
} satisfies Record<string, ProjectMedia>;

export const caseStudies: readonly CaseStudy[] = [
  {
    slug: "designing-minds",
    title: "Designing Minds",
    line: "CAPS-aligned learning resources",
    summary: "An online shop of printable tests and summaries for Grades 3 to 7.",
    brief: "Designing Minds sells printable tests and summaries for South African learners. A parent shopping for a specific grade, subject or term needs a direct route to the right resource, then a clear way to get the files they bought.",
    // Left-aligned in the 3/2 cards so each section keeps its heading.
    cover: { ...dm.hero, position: "left center" },
    heroPosition: "left 80%",
    strip: [dm.grades, dm.bundles, dm.stories].map((media) => ({ ...media, position: "left center" })),
    gallery: [
      { layout: "pair", items: [dm.products, dm.logo] },
      { layout: "full", ratio: "16/9", item: dm.grades },
      { layout: "full", ratio: "16/9", item: dm.bundles },
      { layout: "pair", items: [dm.steps, dm.kitchen] },
      { layout: "full", ratio: "16/9", item: dm.stories },
    ],
    link: { href: "https://www.designingminds.co.za/shop", label: "Visit the shop" },
  },
  {
    slug: "richard-james",
    title: "Richard James",
    line: "Artist portfolio and custom CMS",
    summary: "A cinematic artist portfolio with a chronological gallery and a custom CMS.",
    brief: "An artist’s site has to do two jobs. Visitors need enough context to move through the work without the interface getting in the way. Editors need a practical way to add work as the portfolio grows.",
    cover: rj.gallery,
    heroPosition: "50% 30%",
    strip: [rj.work, rj.mobile],
    gallery: [
      { layout: "full", ratio: "8/5", item: rj.work },
      { layout: "full", ratio: "8/5", item: rj.mobile },
    ],
  },
  {
    slug: "preflight",
    title: "Preflight",
    line: "Desktop workspace for AI agents",
    summary: "A desktop workspace where agents research projects and ask before making changes.",
    brief: "Research and decisions are hard to follow if they disappear into a chat. Preflight needed a place for agents to keep working across sessions while giving people a clear point to review proposed changes.",
    cover: pf.agents,
    heroPosition: "left top",
    strip: [pf.plan, pf.approval],
    gallery: [
      { layout: "full", ratio: "8/5", item: pf.plan },
      { layout: "full", ratio: "8/5", item: pf.approval },
    ],
  },
];

export const caseHref = (slug: string) => `/work/${slug}`;
