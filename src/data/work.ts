import type { ImageMetadata } from "astro";
import dmCover from "../assets/work/designing-minds-case-cover.webp";
import dmPhones from "../assets/work/designing-minds-phones.webp";
import dmSearch from "../assets/work/designing-minds-search-result.webp";
import dmBundlesMenu from "../assets/work/designing-minds-bundles-menu.webp";
import dmDownloads from "../assets/work/designing-minds-order-downloads.webp";
import dmSubjectCovers from "../assets/work/designing-minds-subject-covers.webp";
import dmBundlePrices from "../assets/work/designing-minds-bundle-prices.webp";
import dmPreview from "../assets/work/designing-minds-preview.png";
import dmStorePreview from "../assets/work/designing-minds-preview-store.png";
import dmOrder from "../assets/work/designing-minds-strip-order.webp";
import rjCover from "../assets/work/richard-james-case-cover.webp";
import rjSimpleBroken from "../assets/work/richard-james-simple-broken.webp";
import rjBlackLung from "../assets/work/richard-james-black-lung.webp";
import rjWorkView from "../assets/work/richard-james-work-view.webp";
import rjCollage from "../assets/work/richard-james-collage.webp";
import rjTimeline from "../assets/work/richard-james-timeline.webp";
import rjNextWork from "../assets/work/richard-james-next-work.webp";
import rjPreview from "../assets/work/richard-james-preview.png";
import rjDetailPreview from "../assets/work/richard-james-preview-detail.png";
import rjStripWork from "../assets/work/richard-james-strip-work-view.webp";
import pfCover from "../assets/work/preflight-case-cover.webp";
import pfObjective from "../assets/work/preflight-objective.webp";
import pfConversion from "../assets/work/preflight-goal-conversion.webp";
import pfResearch from "../assets/work/preflight-goal-research.webp";
import pfFindings from "../assets/work/preflight-findings.webp";
import pfPreview from "../assets/work/preflight-preview.png";
import pfWorkspacePreview from "../assets/work/preflight-preview-workspace.png";
import pfAgent from "../assets/work/preflight-strip-agent.webp";
import lcCover from "../assets/work/lumacast-case-cover.webp";
import lcPhoneLight from "../assets/work/lumacast-phone-light.webp";
import lcPhoneDark from "../assets/work/lumacast-phone-dark.webp";
import lcExamples from "../assets/work/lumacast-app-examples.webp";
import lcFeatures from "../assets/work/lumacast-features.webp";
import lcCanvas from "../assets/work/lumacast-docs-canvas.webp";
import lcDocs from "../assets/work/lumacast-docs-pages.webp";
import bhEditor from "../assets/work/brand-house-editor.png";
import bhLaptop from "../assets/work/brand-house-laptop.png";
import bhOnboarding from "../assets/work/brand-house-onboarding.png";
import dmAvatar from "../assets/about/proof-avatar-designing-minds.png";
import { testimonial } from "./testimonial";
import type { ProofResult } from "./proof";

/** A real project image, shown in a Media/Artwork frame (object-fit: cover). */
export type ProjectMedia = { image: ImageMetadata; alt: string };

/**
 * One captioned block of "What we built". Images run in order: a "pair" is two
 * 9/10 tiles side by side, a "full" is one 16/9 tile across the page.
 */
export type BuiltGroup = {
  pair?: readonly [ProjectMedia, ProjectMedia];
  full?: ProjectMedia;
  caption: string;
};

export type CaseStudy = {
  slug: string;
  title: string;
  /** The intro under the title; also the page's meta description. */
  summary: string;
  brief: string;
  /** The brief's button, for projects with a public site. */
  link?: { href: string; label: string };
  /** 2/1 hero artwork: a 16/9 image, cropped from the top edge down. */
  cover: ProjectMedia;
  built: readonly BuiltGroup[];
  outcome: {
    title: string;
    body?: string;
    /** With a quote, the quote takes two columns and the results stack beside it. */
    quote?: { slug: string; logo: ImageMetadata };
    results: readonly ProofResult[];
  };
  /** "More of our work": two other projects. */
  more: readonly [MoreSlug, MoreSlug];
};

/** A project on Home and the Work index (Card/Portfolio). */
export type ProjectCard = {
  slug: string;
  title: string;
  /** The line under the title on the Work index. */
  line: string;
  /** The lead 3/2 artwork. */
  preview: ProjectMedia;
  /** Further covers after `preview` in the Work index strip. */
  strip: readonly ProjectMedia[];
  /** The case study. Left out while a project is "Coming soon". */
  href?: string;
};

/** Figma Work › Projects (584:3866), in order. */
export const projects = [
  {
    slug: "designing-minds",
    title: "Designing Minds",
    line: "An online shop for CAPS-aligned learning resources, Grades 3 to 7",
    preview: { image: dmPreview, alt: "The Designing Minds storefront framed on a tablet over a South African landscape" },
    strip: [
      { image: dmStorePreview, alt: "The Designing Minds sign-in page over a watercolour landscape" },
      { image: dmOrder, alt: "A Designing Minds order page with its downloads, receipt and delivery progress" },
    ],
    href: "/work/designing-minds",
  },
  {
    slug: "richard-james",
    title: "Richard James",
    line: "A cinematic artist portfolio with a custom CMS",
    preview: { image: rjPreview, alt: "The Richard James gallery displayed on a desktop monitor" },
    strip: [
      { image: rjDetailPreview, alt: "A detail from the Richard James artist portfolio displayed on a desktop monitor" },
      { image: rjStripWork, alt: "A single bronze-coloured portrait shown large in the Richard James gallery" },
    ],
    href: "/work/richard-james",
  },
  {
    slug: "preflight",
    title: "Preflight",
    line: "A desktop workspace where AI agents ask before making changes",
    preview: { image: pfPreview, alt: "A Preflight project dashboard showing migration goals and items that need attention" },
    strip: [
      { image: pfWorkspacePreview, alt: "Two goal cards in Preflight, one for research pieces published and one for mobile conversion" },
      { image: pfAgent, alt: "A Preflight agent’s reply with a content plan, above the message box" },
    ],
    href: "/work/preflight",
  },
  {
    slug: "brand-house",
    title: "Brand House",
    line: "Teach your agent how your brand looks",
    preview: { image: bhEditor, alt: "Brand House’s Colour page in the editor, with the share dialog open beside it" },
    strip: [
      { image: bhLaptop, alt: "Brand House on a laptop, showing the welcome page of a brand guide" },
      { image: bhOnboarding, alt: "Setting up a brand in Brand House: who it is for, with a preview of the brand guidelines beside it" },
    ],
  },
] as const satisfies readonly ProjectCard[];

export type MoreSlug = "designing-minds" | "richard-james" | "preflight";

/** The published case studies (Figma Design page), LumaCast included. */
export const caseStudies: readonly CaseStudy[] = [
  {
    slug: "designing-minds",
    title: "Designing Minds",
    summary: "The online shop where a parent goes from needing a practice test to printing it, in one sitting.",
    brief: "When a test is coming up, parents want the right practice paper that same evening. Amy van Niekerk had hundreds to sell, and needed a shop she could run without a developer on call.",
    link: { href: "https://www.designingminds.co.za/shop", label: "Visit the shop" },
    cover: { image: dmCover, alt: "The Designing Minds home page on a tablet: a watercolour landscape behind the headline “Practice resources that build confidence at home”" },
    built: [
      {
        pair: [
          { image: dmPhones, alt: "The shop on two phones: the open menu, and a Grade 4 mathematics test for R50" },
          { image: dmSearch, alt: "A search for “Grade 5 natural science term 2” with the matching test below it" },
        ],
        full: { image: dmBundlesMenu, alt: "The shop menu, with single resources beside term and full-year bundles" },
        caption: "A parent can find the right grade, subject and term on their phone, between supper and bedtime. With bundles beside single tests, they can sort out the whole term in the same visit.",
      },
      {
        full: { image: dmDownloads, alt: "An order page with an assessment and its memo ready to download, beside the receipt" },
        caption: "Parents can print the test that evening. If it gets lost, they download it again without having to ask Amy.",
      },
      {
        full: { image: dmSubjectCovers, alt: "Three covers on yellow, pink and green: mathematics, natural science and technology, and a summary bundle" },
        caption: "A parent can spot the right paper by its cover. We gave each term its own colour, and each single test a picture of its subject.",
      },
      {
        full: { image: dmBundlePrices, alt: "Three products side by side: a summary bundle reduced to R200, and two single tests at R50 each" },
        caption: "Parents can see what a bundle saves before they choose. Amy sets up her own sales, without calling us.",
      },
    ],
    outcome: {
      title: "What came out of it",
      quote: { slug: testimonial.slug, logo: dmAvatar },
      results: [
        { figure: "11", body: "subjects to choose from, across Grades 3 to 7" },
        { figure: "430+", body: "pages, and a parent only has to find the one they need" },
      ],
    },
    more: ["richard-james", "preflight"],
  },
  {
    slug: "richard-james",
    title: "Richard James",
    summary: "An artist’s work from 1994 to today, in one place he can send to a gallery and update himself.",
    brief: "Richard James works with cloth, resin, ceramic and gold leaf. He needed a site that gives each piece room to be looked at, and a way to add the next one without asking a developer.",
    link: { href: "https://www.richardjamesart.com", label: "Visit the site" },
    cover: { image: rjCover, alt: "The Richard James gallery on a desktop monitor, with works in rows by year" },
    built: [
      {
        pair: [
          { image: rjSimpleBroken, alt: "Simple Broken, 2023: a broken porcelain form with gold along its edge" },
          { image: rjBlackLung, alt: "Black Lung, 2023: two black ceramic forms veined with gold" },
        ],
        full: { image: rjWorkView, alt: "A single work shown large, with the works before and after it dimmed at the sides" },
        caption: "When a gallery asks about a piece, Richard can send one link. They see the work, its year and its materials without having to ask for more.",
      },
      {
        full: { image: rjCollage, alt: "Three rows of works: masks, ceramics, cloth, photographs and gold leaf" },
        caption: "A curator can take in the range of Richard’s work in one look, from cloth and ceramic to photographs and gold leaf.",
      },
      {
        full: { image: rjTimeline, alt: "The timeline, with 1996 open to show its pictures between the bars of other years" },
        caption: "Every bar on the timeline is one work. When a year opens, its pictures take the place of the bars at the same height.",
      },
      {
        full: { image: rjNextWork, alt: "The gallery on a tablet, with one work in the centre and the next at its side" },
        caption: "Someone who came to see one work has a reason to stay and look at another.",
      },
    ],
    outcome: {
      title: "The site is his to run",
      body: "When Richard finishes a piece, it can be on the site the same day. He adds the pictures, writes the caption and publishes it himself. Live since September 2026.",
      results: [
        { figure: "35", body: "works a gallery can see without a studio visit" },
        { figure: "9", body: "different years to look back on, starting in 1994" },
        { figure: "21", body: "video lessons, so he can look up a step himself" },
      ],
    },
    more: ["designing-minds", "preflight"],
  },
  {
    slug: "preflight",
    title: "Preflight",
    summary: "Our own desktop workspace. Write what a project has to achieve, and see whether you’re getting there.",
    brief: "Finding out how a project is going often means opening a document and several tools. We wanted to write the goal once and see the answer straight away. Preflight is in development, so the names and figures here are sample data.",
    cover: { image: pfCover, alt: "A Preflight project: its objective, progress on three measures and what needs attention" },
    built: [
      {
        full: { image: pfObjective, alt: "An objective written as a sentence, with three goals measured under it" },
        caption: "Nobody has to build a report to find out where a project stands. Write the objective the way you’d say it, and see how close each goal is.",
      },
      {
        pair: [
          { image: pfConversion, alt: "A goal card for mobile conversion: a line chart at 2.04% against a target of 2.8%, with its source and latest note" },
          { image: pfResearch, alt: "A goal card for research pieces: a bar for each month against a target of two, with its source and latest note" },
        ],
        caption: "When someone asks why a number moved, you can answer on the spot and show where it came from. That leaves more of the meeting for what to do next.",
      },
      {
        full: { image: pfFindings, alt: "An agent’s answer to “What should we fix before launch?”: the pages it checked, and a list of fixes" },
        caption: "Ask a question and your team gets a list they can start on, not a chat to dig through later. You can check each finding before you act on it.",
      },
    ],
    outcome: {
      title: "What it means for you",
      body: "If your goals live in a document and your numbers in five different tools, someone has to keep putting them together by hand. We can build one place that does it for you, around the way your team already works.",
      results: [
        { figure: "6", body: "goals you can keep an eye on from one sentence" },
        { figure: "15", body: "services it can read, so you don’t open each one" },
        { figure: "32", body: "tools an agent can use, so you do less checking" },
      ],
    },
    more: ["designing-minds", "richard-james"],
  },
  {
    // Not on Home or the Work index in Figma, so only its own address reaches it.
    // Its frame has a "Visit the site" button; add `link` once the address is known.
    slug: "lumacast",
    title: "LumaCast",
    summary: "The website for LumaCast, a free desktop app for church services and events.",
    brief: "LumaCast runs slides, stage screens and a live stream from one computer. That can sound like a lot to a small team. The site had to make them comfortable enough to try it, and able to find their own answers afterwards.",
    cover: { image: lcCover, alt: "The LumaCast home page on a tablet against a blue sky, with the headline “One app for the whole service.”" },
    built: [
      {
        pair: [
          { image: lcPhoneLight, alt: "The LumaCast site on a phone in its light theme, against a daytime sky" },
          { image: lcPhoneDark, alt: "The same page in its dark theme, against a night sky and moon" },
        ],
        caption: "The site matches how your screen is already set, so opening it in a dark sound booth is easy on the eyes.",
      },
      {
        full: { image: lcExamples, alt: "An interactive example of the LumaCast app, with tabs for Show, Stream and Automations" },
        caption: "On the site, people can see how the app would run their service before they download anything.",
      },
      {
        full: { image: lcFeatures, alt: "Three panels for Show, Stream and Automations under “Keep up when the service goes off script.”" },
        caption: "Whoever runs the slides, the stream or the cues can see straight away what the app does for them.",
      },
      {
        full: { image: lcCanvas, alt: "The Canvas page of the LumaCast documentation" },
        caption: "We built the documentation too, so a team can work things out on their own in the middle of a rehearsal.",
      },
      {
        full: { image: lcDocs, alt: "Pages of the LumaCast documentation laid out at an angle" },
        caption: "Whoever is helping this week can learn one job at a time, without waiting for the person who usually knows.",
      },
    ],
    outcome: {
      title: "Built so more people can help",
      body: "Nobody has to be the expert before they start. A team can look first, download it for free and learn as they go.",
      results: [
        { figure: "12", body: "app examples to look through before downloading" },
        { figure: "0", body: "accounts needed to try it" },
        { figure: "28", body: "guides to learn from, one job at a time" },
      ],
    },
    more: ["designing-minds", "richard-james"],
  },
];
