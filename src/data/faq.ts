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

/**
 * Home › "Before we begin" (Figma 453:3949), verbatim from the four FAQ item
 * instances (closed items' Answer properties included). The timeline answer
 * on Home differs from the shared `entries.timeline`, so it is written here.
 */
export const homeFaqs: Faq[] = [
  {
    q: "How long does a project take?",
    a: "A focused marketing site usually takes 3 to 6 weeks. Online stores and larger sites are planned in phases, and you get a realistic timeline before we start.",
  },
  entries.pricing,
  {
    q: "Who will I be working with?",
    a: "With Craig, the founder of Three Acts, who designs and builds every site. There are no account managers or hand-offs at any stage.",
  },
  {
    q: "Will we be able to update the site ourselves?",
    a: "Yes. We plan the site around what your team edits regularly, such as pages, products or memberships, and walk you through those changes at handover. We’ll also tell you which changes still need technical help.",
  },
];

/**
 * About › "Working with us." (Figma 1054:41693), verbatim from the four FAQ
 * item instances. The closed timeline item keeps the Section/FAQ item
 * component's own answer (not overridden on About).
 */
export const aboutFaqs: Faq[] = [
  {
    q: "How does a project start?",
    a: "With a 20-minute call or a short note through our contact page. Either way, you’ll hear from the people who’d build your site.",
  },
  {
    q: "How long does a project take?",
    a: "It depends on scope. A focused marketing site is typically 3–6 weeks; custom applications are planned in phases. You get a realistic timeline before we start.",
  },
  {
    q: "Do you only build new sites?",
    a: "No. We also move sites off platforms that no longer fit, look after sites that are already live, and help teams keep their sites current and easier to find.",
  },
  {
    q: "Can our team update the site ourselves?",
    a: "Yes, that’s the point. We build editing tools around how your team works and show you how to use them at handover.",
  },
];

/** Services › "Before we begin." */
export const servicesFaqs: Faq[] = [
  entries.projectTypes,
  entries.costAndTimeline,
  entries.someoneElsesSite,
  entries.searchAndAi,
];

/** Contact › "Before you get in touch" (Figma 806:32024: three items, first open). */
export const contactFaqs: Faq[] = [
  {
    q: "Do I need a finished brief?",
    a: "No. A few lines on what you’d like to change are enough. We’ll work out the rest together on the call.",
  },
  {
    q: "How quickly will you get back to me?",
    a: "Within two working days. If you book a call, the invite and video link arrive straight away.",
  },
  {
    q: "What does a project cost?",
    a: "Every project starts with a fixed quote. After the call, we send the cost and a timeline before any work begins.",
  },
];

/**
 * FAQ page groups (Figma FAQ 433:1702), in Figma order. Shared entries are reused
 * only where the FAQ page's wording is identical; where the FAQ page words an
 * answer differently (timeline, moving platforms, self-updates) it gets its own
 * entry here. Answers in [brackets] are Figma placeholders for Craig to write.
 */
export const faqGroups: { title: string; items: Faq[] }[] = [
  {
    title: "Getting started",
    items: [
      entries.projectTypes,
      {
        q: "Who will I be working with?",
        a: "With Craig, the founder of Three Acts, who designs and builds every site. There are no account managers or hand-offs at any stage.",
      },
      entries.firstEnquiry,
      {
        q: "Do we need our content ready before we start?",
        a: "No. We plan the pages around what your customers need to know, then work with you on the words and images for each one. You don’t need finished copy for the first call.",
      },
      {
        q: "Where are you based, and do you work with clients elsewhere?",
        a: "[Owner to answer: location and the regions/time zones you work with.]",
      },
      {
        q: "What happens if you’re unavailable?",
        a: "[Owner to answer: cover arrangements.]",
      },
    ],
  },
  {
    title: "Cost and timelines",
    items: [
      entries.pricing,
      entries.costAndTimeline,
      {
        q: entries.timeline.q,
        a: "A focused marketing site usually takes 3 to 6 weeks. Online stores and larger sites are planned in phases, and you get a realistic timeline before we start.",
      },
      {
        q: "What does a typical project cost?",
        a: "[Owner to answer: a “from” figure, e.g. “Focused marketing sites start from …”.]",
      },
    ],
  },
  {
    title: "Building and moving",
    items: [
      entries.existingDesigns,
      {
        q: "Which platform will you build on?",
        a: "The one that suits what your team edits and how often. We recommend a platform after the first call and explain the trade-offs before you decide. If your current platform works, we can build on it.",
      },
      {
        q: entries.movingPlatforms.q,
        a: "Not necessarily. We can move your current design across as it is, tidy it up on the way or redesign it, and we agree which before quoting.",
      },
      {
        q: "Will we lose our search rankings?",
        a: "Usually not, if every important old link redirects to its new home. Rankings can fluctuate for a while after URLs change, so we map those redirects and check them, along with forms and analytics, before and after the switch.",
      },
      {
        q: "Will we be able to update the site ourselves?",
        a: "Yes. We plan the site around what your team edits regularly, such as projects, products or pages, and walk you through those changes at handover. We’ll also tell you which changes still need technical help.",
      },
      {
        q: "Who owns the site when it’s finished?",
        a: "[Owner to answer: ownership of the site, code, domain and accounts at handover.]",
      },
    ],
  },
  {
    title: "Care and search",
    items: [
      entries.afterLaunch,
      entries.someoneElsesSite,
      {
        q: "What counts as routine care?",
        a: "Small content and layout updates, fixes to forms and links, and agreed upkeep for the tools your site runs on. Major redesigns, new features and round-the-clock emergency cover aren’t part of routine care.",
      },
      entries.searchAndAi,
      {
        q: "What is answer engine optimisation (AEO)?",
        a: "Answer engine optimisation (AEO) is making your pages easy for AI tools, like ChatGPT, Perplexity and Google’s AI answers, to find, understand and quote. In practice that means clear answers to real buyer questions, well-structured pages and the technical basics search engines already need.",
      },
    ],
  },
];
