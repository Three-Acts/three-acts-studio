/**
 * Every FAQ in the Figma file (Section/FAQ item instances on the Home, Services
 * and FAQ frames), copied verbatim. Questions that appear on more than one page
 * are one entry, so an answer only ever changes in one place.
 */
export interface Faq {
  q: string;
  a: string;
}

const entries = {
  timeline: {
    q: "How long does a project take?",
    a: "It depends on scope. A focused marketing site usually takes 3 to 6 weeks, and larger applications are planned in phases. You get a realistic timeline before we start.",
  },
  pricing: {
    q: "How do you price projects?",
    a: "Every project gets a fixed quote before we start, based on an agreed scope. If the scope changes, we agree it in writing first.",
  },
  workingTogether: {
    q: "How will we work together?",
    a: "You work directly with the people designing and building your site, through shared previews and short, regular check-ins.",
  },
  afterLaunch: {
    q: "What happens after launch?",
    a: "We hand over with training and notes, then stay on for care, fixes and improvements if you want us to.",
  },
  projectTypes: {
    q: "What kinds of projects do you take on?",
    a: "We design and build sites and online stores, move existing sites to a platform that better suits the team, and help with ongoing care and search visibility. If one focused improvement beats a rebuild, we’ll tell you.",
  },
  costAndTimeline: {
    q: "How do you work out the cost and timeline?",
    a: "We look at what needs to be designed, built or moved, what already works, and what depends on your team or an existing provider. We then agree a scope, quote and timeline before work begins.",
  },
  someoneElsesSite: {
    q: "Can you look after a site someone else built?",
    a: "Yes, if we can support the setup and get the right access. We review the platform, hosting and existing issues before agreeing what ongoing care should cover. Major redesigns and new features are scoped separately.",
  },
  searchAndAi: {
    q: "Can you help people find us in search and AI tools?",
    a: "We can improve the technical foundations, clarify the pages customers need and measure visits or enquiries where the data allows. Search rankings and appearances in AI answers aren’t guaranteed.",
  },
  firstEnquiry: {
    q: "What should we send in our first enquiry?",
    a: "Send your current site if you have one, what visitors need to do more easily, and what your team needs to update. If there’s a deadline or constraint we should know about, include that too. A few lines are enough to start.",
  },
  existingDesigns: {
    q: "Can you build from designs we already have?",
    a: "Yes. If your team or an agency has already designed the site, share the designs and tell us what needs to be editable. We’ll check what’s ready to build and flag anything that still needs a decision.",
  },
  movingPlatforms: {
    q: "Does moving platforms mean redesigning everything?",
    a: "Not necessarily. We first identify what should stay, what needs to change and what can move. Where URLs have to change, we map redirects and check the important journeys before and after the switch.",
  },
  selfUpdates: {
    q: "Will we be able to update it ourselves?",
    a: "We plan around what your team edits regularly, such as projects, products or pages. At handover we walk you through how to make those changes and explain what still needs technical help.",
  },
} satisfies Record<string, Faq>;

/** Home › "Before we begin." */
export const homeFaqs: Faq[] = [entries.timeline, entries.pricing, entries.workingTogether, entries.afterLaunch];

/** About › "Working with us." */
export const aboutFaqs: Faq[] = [
  {
    q: "How does a project start?",
    a: "Send a short note or ask for a 20-minute call through our contact page. Either way, you’ll hear from the people who’d build your site.",
  },
  entries.timeline,
  {
    q: "Do you only build new sites?",
    a: "No. We also move sites off platforms that no longer fit, look after sites that are already live, and help teams keep their sites current and easier to find.",
  },
  {
    q: "Can our team update the site ourselves?",
    a: entries.selfUpdates.a,
  },
];

/** Services › "Before we begin." */
export const servicesFaqs: Faq[] = [
  entries.projectTypes,
  entries.costAndTimeline,
  entries.someoneElsesSite,
  entries.searchAndAi,
];

/** Contact › "Before you get in touch." */
export const contactFaqs: Faq[] = [
  {
    q: "Do I need a finished brief?",
    a: "A few lines on what you’d like to change are enough. If there’s a current site, a deadline or something your team needs to be able to update, include that too.",
  },
  {
    q: "How quickly will you get back to me?",
    a: "We’ll reply within two working days with honest next steps.",
  },
  entries.pricing,
  entries.afterLaunch,
];

/** FAQ page groups, in Figma order. */
export const faqGroups: { title: string; items: Faq[] }[] = [
  {
    title: "Getting started.",
    items: [entries.projectTypes, entries.firstEnquiry, entries.costAndTimeline],
  },
  {
    title: "Building and moving.",
    items: [entries.existingDesigns, entries.movingPlatforms, entries.selfUpdates],
  },
  {
    title: "After launch.",
    items: [entries.someoneElsesSite, entries.searchAndAi],
  },
];
