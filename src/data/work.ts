import type { ImageMetadata } from "astro";
import dmShelf from "../assets/work/designing-minds-shelf.webp";
import dmHome from "../assets/work/designing-minds-home.webp";
import dmPracticeBooks from "../assets/work/designing-minds-practice-books.webp";
import dmTermCovers from "../assets/work/designing-minds-term-covers.webp";
import dmGradeCards from "../assets/work/designing-minds-grade-cards.webp";
import dmBundleCard from "../assets/work/designing-minds-bundle-card.webp";
import dmDownload from "../assets/work/designing-minds-download.webp";
import dmBrand from "../assets/work/designing-minds-brand.webp";
import dmPreview from "../assets/work/designing-minds-preview.webp";
import dmStorePreview from "../assets/work/designing-minds-preview-store.webp";
import rjGallery from "../assets/work/richard-james-gallery.png";
import rjWork from "../assets/work/richard-james.png";
import rjMobile from "../assets/work/richard-james-mobile-framed.png";
import rjPreview from "../assets/work/richard-james-preview.webp";
import rjDetailPreview from "../assets/work/richard-james-preview-detail.webp";
import pfApproval from "../assets/work/preflight-approval.webp";
import pfProject from "../assets/work/preflight-project.webp";
import pfAgentList from "../assets/work/preflight-agent-list.webp";
import pfNewAgent from "../assets/work/preflight-new-agent.webp";
import pfQuestion from "../assets/work/preflight-question.webp";
import pfGoal from "../assets/work/preflight-goal.webp";
import pfProjectDetails from "../assets/work/preflight-project-details.webp";
import pfMascots from "../assets/work/preflight-mascots.webp";
import pfPreview from "../assets/work/preflight-preview.webp";
import pfWorkspacePreview from "../assets/work/preflight-preview-workspace.webp";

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
  /** The case-study hero artwork. */
  cover: ProjectMedia;
  /** The lead artwork on Home and in the Work strip. */
  preview: ProjectMedia;
  /** Object position for the cover in the case-study hero. */
  heroPosition?: string;
  /** Further artwork after `preview` in the Work index strip. */
  strip: readonly ProjectMedia[];
  gallery: readonly GalleryRow[];
  link?: { href: string; label: string };
};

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

export const caseStudies: readonly CaseStudy[] = [
  {
    slug: "designing-minds",
    title: "Designing Minds",
    line: "CAPS-aligned learning resources",
    summary: "An online shop of printable tests and summaries for Grades 3 to 7.",
    brief: "Designing Minds sells printable tests and summaries for South African learners. A parent shopping for a specific grade, subject or term needs a direct route to the right resource, then a clear way to get the files they bought.",
    cover: dm.shelf,
    preview: { image: dmPreview, alt: "The Designing Minds storefront framed on a tablet over a South African landscape" },
    heroPosition: "center 70%",
    strip: [
      { image: dmStorePreview, alt: "Designing Minds storefront and catalogue shown against the same illustrated landscape" },
      dm.home, dm.bundleCard, dm.download,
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
    line: "Artist portfolio and custom CMS",
    summary: "A cinematic artist portfolio with a chronological gallery and a custom CMS.",
    brief: "An artist’s site has to do two jobs. Visitors need enough context to move through the work without the interface getting in the way. Editors need a practical way to add work as the portfolio grows.",
    cover: rj.gallery,
    preview: { image: rjPreview, alt: "The Richard James gallery displayed on a desktop monitor" },
    heroPosition: "50% 30%",
    strip: [
      { image: rjDetailPreview, alt: "A detail from the Richard James artist portfolio displayed on a desktop monitor" },
      rj.work, rj.mobile,
    ],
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
    cover: pf.approval,
    preview: { image: pfPreview, alt: "A Preflight project dashboard showing migration goals and items that need attention" },
    heroPosition: "center 30%",
    strip: [
      { image: pfWorkspacePreview, alt: "Preflight’s desktop workspace showing the agent list and project views" },
      pf.project, pf.question, pf.mascots,
    ],
    gallery: [
      { layout: "pair", items: [pf.agentList, pf.newAgent] },
      { layout: "full", ratio: "16/9", item: pf.project },
      { layout: "full", ratio: "16/9", item: pf.question },
      { layout: "pair", items: [pf.goal, pf.projectDetails] },
      { layout: "full", ratio: "16/9", item: pf.mascots },
    ],
  },
];

export const caseHref = (slug: string) => `/work/${slug}`;
