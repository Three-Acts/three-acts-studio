import type { ImageMetadata } from "astro";
import dmShelf from "../assets/work/designing-minds-shelf.webp";
import dmHome from "../assets/work/designing-minds-home.webp";
import dmPracticeBooks from "../assets/work/designing-minds-practice-books.webp";
import dmTermCovers from "../assets/work/designing-minds-term-covers.webp";
import dmGradeCards from "../assets/work/designing-minds-grade-cards.webp";
import dmBundleCard from "../assets/work/designing-minds-bundle-card.webp";
import dmDownload from "../assets/work/designing-minds-download.webp";
import dmBrand from "../assets/work/designing-minds-brand.webp";
import dmPreview from "../assets/work/designing-minds-preview.png";
import dmStorePreview from "../assets/work/designing-minds-preview-store.png";
import rjGallery from "../assets/work/richard-james-gallery.png";
import rjWork from "../assets/work/richard-james.png";
import rjMobile from "../assets/work/richard-james-mobile-framed.png";
import rjPreview from "../assets/work/richard-james-preview.png";
import rjDetailPreview from "../assets/work/richard-james-preview-detail.png";
import pfApproval from "../assets/work/preflight-approval.webp";
import pfProject from "../assets/work/preflight-project.webp";
import pfAgentList from "../assets/work/preflight-agent-list.webp";
import pfNewAgent from "../assets/work/preflight-new-agent.webp";
import pfQuestion from "../assets/work/preflight-question.webp";
import pfGoal from "../assets/work/preflight-goal.webp";
import pfProjectDetails from "../assets/work/preflight-project-details.webp";
import pfMascots from "../assets/work/preflight-mascots.webp";
import pfPreview from "../assets/work/preflight-preview.png";
import pfWorkspacePreview from "../assets/work/preflight-preview-workspace.png";
import bhEditor from "../assets/work/brand-house-editor.png";
import bhLaptop from "../assets/work/brand-house-laptop.png";
import bhOnboarding from "../assets/work/brand-house-onboarding.png";
import artworkPlaceholder from "../assets/work/artwork-placeholder.png";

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
  /** The line under the title on the Work index (Card/Portfolio Variant2 body). */
  line: string;
  /** Intro under the case-study title (Figma Hero 587:3829); also the page description. */
  summary: string;
  /** The project's own brief, in columns 3–5 of The brief row (587:4088). */
  brief: string;
  /** The case-study hero artwork, shown in Figma's 2/1 cover slot. */
  cover: ProjectMedia;
  /** The lead artwork on Home and in the Work strip. */
  preview: ProjectMedia;
  /** Object position for `cover` in the case-study hero. */
  heroPosition?: string;
  /** Further covers after `preview` in the Work index strip (Figma 584:3866). */
  strip: readonly ProjectMedia[];
  /**
   * "What we built" images. The page fills Figma's fixed slots (pair, full,
   * full, pair, full) with these rows in order, a pair into a pair slot and a
   * full into a full slot, at the slot's ratio; slots left over show Figma's
   * placeholder.
   */
  gallery: readonly GalleryRow[];
  /** The Link/Text under the brief, for projects with a public site. */
  link?: { href: string; label: string };
};

// The empty Media/Artwork slot drawn as the third Work strip cover (Figma's
// image placeholder). Decorative, so no alt text.
const placeholder: ProjectMedia = { image: artworkPlaceholder, alt: "" };

// Case-study tiles from each project's Figma file: full tiles are 16/9 and
// pairs 9/10, so the gallery shows them uncropped. Strip covers (3/2) use
// tiles whose content sits inside the 3/2 crop.
const dm = {
  shelf: { image: dmShelf, alt: "Watercolour illustration of five pastel ring binders on a wooden shelf by a window, beside a pot plant and a jar of coloured pencils" },
  home: { image: dmHome, alt: "Designing Minds home page: a watercolour landscape behind the headline “Practice resources that build confidence at home”" },
  practiceBooks: { image: dmPracticeBooks, alt: "Grade 4 practice books for mathematics, natural science and English" },
  termCovers: { image: dmTermCovers, alt: "Grade 4 mathematics assessment and memo covers, one for each term" },
  gradeCards: { image: dmGradeCards, alt: "A card for each grade from 3 to 7, with a short description, its number of resources and a Browse link" },
  bundleCard: { image: dmBundleCard, alt: "The full-year bundle: one grade and all four terms for R1 200 once-off, with what it includes" },
  download: { image: dmDownload, alt: "An order ready to download: two Grade 4 assessments with memos and a Download files button" },
  brand: { image: dmBrand, alt: "The Designing Minds logo, a puzzle-piece brain held in two hands" },
} satisfies Record<string, ProjectMedia>;

const rj = {
  gallery: { image: rjGallery, alt: "Richard James gallery with artworks displayed alongside year navigation" },
  work: { image: rjWork, alt: "A single work, Remembering You, shown large with the year navigation and thumbnails of the next works" },
  mobile: { image: rjMobile, alt: "Mobile view of the Richard James portfolio showing an individual work" },
} satisfies Record<string, ProjectMedia>;

const pf = {
  approval: { image: pfApproval, alt: "Preflight’s SEO Auditor asks for approval before it changes a product page’s SEO title, description and name in Webflow" },
  project: { image: pfProject, alt: "A Preflight project: its objective, progress on three measures and what needs attention" },
  agentList: { image: pfAgentList, alt: "Preflight’s list of agents, each with its status: needs attention, failed, off or when it last worked" },
  newAgent: { image: pfNewAgent, alt: "Creating an agent in Preflight: pick its colour and shape, give it a name or start from a suggestion" },
  question: { image: pfQuestion, alt: "An agent asks which redirects to publish first, with a recommended option and the trade-off of each" },
  goal: { image: pfGoal, alt: "A goal tracking organic sessions against a floor of 184k a quarter, with a weekly chart and the latest note" },
  projectDetails: { image: pfProjectDetails, alt: "Project details in Preflight: the name, notes and connected sources such as Webflow, Google Analytics and GitHub" },
  mascots: { image: pfMascots, alt: "Six Preflight agent mascots in different shapes and colours" },
} satisfies Record<string, ProjectMedia>;

// Declared before `caseStudies`, whose Brand House entry spreads it in.
/** Brand House's list/card fields (Figma Work 584:3866), spread into its case-study entry. */
export const brandHouseCard = {
  title: "Brand House",
  line: "Teach your agent how your brand kooks",
  preview: { image: bhEditor, alt: "Brand House’s Colour page in the editor, with the share dialog open beside it" },
  strip: [
    { image: bhLaptop, alt: "Brand House on a laptop, showing the welcome page of a brand guide" },
    { image: bhOnboarding, alt: "Setting up a brand in Brand House: who it is for, with a preview of the brand guidelines beside it" },
  ],
} satisfies Omit<ProjectCard, "slug" | "href">;

export const caseStudies: readonly CaseStudy[] = [
  {
    slug: "designing-minds",
    title: "Designing Minds",
    line: "An online shop for CAPS-aligned learning resources, Grades 3 to 7",
    summary: "An online shop of printable tests and summaries for Grades 3 to 7.",
    brief: "Designing Minds sells printable tests and summaries for South African learners. A parent shopping for a specific grade, subject or term needs a direct route to the right resource, then a clear way to get the files they bought.",
    cover: dm.shelf,
    preview: { image: dmPreview, alt: "The Designing Minds storefront framed on a tablet over a South African landscape" },
    heroPosition: "center 70%",
    strip: [
      { image: dmStorePreview, alt: "Designing Minds storefront and catalogue shown against the same illustrated landscape" },
      placeholder,
    ],
    gallery: [
      { layout: "pair", items: [dm.practiceBooks, dm.termCovers] },
      { layout: "full", ratio: "16/9", item: dm.home },
      { layout: "full", ratio: "16/9", item: dm.gradeCards },
      { layout: "pair", items: [dm.bundleCard, dm.download] },
      { layout: "full", ratio: "16/9", item: dm.brand },
    ],
    link: { href: "https://www.designingminds.co.za/shop", label: "Visit the shop" },
  },
  {
    slug: "richard-james",
    title: "Richard James",
    line: "A cinematic artist portfolio with a custom CMS",
    summary: "A cinematic artist portfolio with a chronological gallery and a custom CMS.",
    brief: "An artist’s site has to do two jobs. Visitors need enough context to move through the work without the interface getting in the way. Editors need a practical way to add work as the portfolio grows.",
    cover: rj.gallery,
    preview: { image: rjPreview, alt: "The Richard James gallery displayed on a desktop monitor" },
    heroPosition: "50% 30%",
    strip: [
      { image: rjDetailPreview, alt: "A detail from the Richard James artist portfolio displayed on a desktop monitor" },
      placeholder,
    ],
    gallery: [
      { layout: "full", ratio: "8/5", item: rj.work },
      { layout: "full", ratio: "8/5", item: rj.mobile },
    ],
    link: { href: "https://www.richardjamesart.com", label: "Visit the site" },
  },
  {
    slug: "preflight",
    title: "Preflight",
    line: "A desktop workspace where AI agents ask before making changes",
    summary: "A desktop workspace where agents research projects and ask before making changes.",
    brief: "Research and decisions are hard to follow if they disappear into a chat. Preflight needed a place for agents to keep working across sessions while giving people a clear point to review proposed changes.",
    cover: pf.approval,
    preview: { image: pfPreview, alt: "A Preflight project dashboard showing migration goals and items that need attention" },
    heroPosition: "center 30%",
    strip: [
      { image: pfWorkspacePreview, alt: "Preflight’s desktop workspace showing the agent list and project views" },
      placeholder,
    ],
    gallery: [
      { layout: "pair", items: [pf.agentList, pf.newAgent] },
      { layout: "full", ratio: "16/9", item: pf.project },
      { layout: "full", ratio: "16/9", item: pf.question },
      { layout: "pair", items: [pf.goal, pf.projectDetails] },
      { layout: "full", ratio: "16/9", item: pf.mascots },
    ],
  },
  {
    slug: "brand-house",
    ...brandHouseCard,
    summary: "A workspace where studios write brand guidelines and share them as a live guide.",
    brief: "Brand guidelines usually go out as a PDF that’s out of date by the next campaign. Brand House needed one place to write a guide chapter by chapter, name each version and share it with clients and AI agents.",
    // No case-study images in the repo yet (the card's covers are its only ones),
    // so every slot shows Figma's placeholder.
    cover: placeholder,
    gallery: [],
  },
];

/**
 * A card on the Work index (Card/Portfolio Variant2) or Home (Default).
 * `href` links the card to its case study; cards Figma still draws with a
 * disabled "Coming soon" button have none.
 */
export type ProjectCard = Pick<CaseStudy, "slug" | "title" | "line" | "preview" | "strip"> & { href?: string };

/** Cards the Work frame shows as "Coming soon" (Button/Standard Disabled): not linked. */
const comingSoon = new Set(["brand-house"]);

/** Figma Work › Projects (584:3866), in `caseStudies` order. */
export const projects: readonly ProjectCard[] = caseStudies.map(({ slug, title, line, preview, strip }) => ({
  slug,
  title,
  line,
  preview,
  strip,
  href: comingSoon.has(slug) ? undefined : `/work/${slug}`,
}));
