/**
 * The four services. `services` keeps the order used across the site (Services
 * index, footer, enquiry topics, JSON-LD): Design & Development, Platform
 * Migrations, Site Care, Search Visibility.
 *
 * Copy is verbatim from the Figma frames: Services (433:1397) for `summary` and
 * `items`, and the "— v2" service frames (1054:37724, 1054:38029, 1054:38391,
 * 1054:38639) for everything else. Closed FAQ answers aren't drawn in Figma, so
 * they come from docs/service-pages-copy.md. "20‑minute" in running text uses a
 * non-breaking hyphen (U+2011), as that doc asks.
 *
 * Every service page has the same sections in the same order; what differs is
 * carried here: the feature cards' layout and pictures, the band picture and
 * the icons.
 *
 * metaTitle / description   <title> and meta description (docs/site-restructure-notes.md 5.1)
 * summary / items           Services index row (Section/Service Row, list shown)
 * pricing                   Services index price table: starting price, what it buys, what changes it
 * hero                      Page hero beside the service art: intro, primary and secondary button
 * lead                      Short centred text section between the hero and the main points
 * features                  Illustrated main points. `layout` "thirds" is three equal cards;
 *                           "bento" is the 5-column grid with 8px gaps, cards 2 ("narrow")
 *                           or 3 ("wide") columns wide; a "tall" card spans two rows at the
 *                           right. `cover` is the picture height in Figma pixels at 1440:
 *                           320; the tall Search Visibility card is 744.
 * band                      The dark "How it runs" band: copy, three steps, picture
 * iconCards                 Centred heading and three icon cards
 * faqs                      "Common questions", all closed at first
 * cta                       The footer CTA band's primary button label
 */
export type ServiceSlug = "design-development" | "platform-migrations" | "site-care" | "search-visibility";

export type FeatureArt =
  | "marketing-sites"
  | "stores"
  | "tools"
  | "old-links"
  | "products-intact"
  | "checkout-tested"
  | "pages-retired"
  | "backlog"
  | "care-log"
  | "search-results"
  | "buyer-answers"
  | "ai-answer";

export type BandArt = "build-preview" | "switch-over" | "health-check" | "title-change";

export type IconName =
  | "pen-nib"
  | "wrench"
  | "file-text"
  | "note-pencil"
  | "browser"
  | "hard-drives"
  | "chats"
  | "lifebuoy"
  | "receipt"
  | "rocket-launch"
  | "signpost";

export type FeatureCard = {
  title: string;
  body: string;
  art: FeatureArt;
  /** Bento only: "narrow" = 2 of 5 columns, "wide" = 3; "tall" = 3 columns over two rows, on the right. */
  span?: "narrow" | "wide" | "tall";
  /** Picture height at 1440 (Figma px). A tall card's picture fills the rest of its card. */
  cover: number;
};

export type Faq = { q: string; a: string };

export type Service = {
  slug: ServiceSlug;
  title: string;
  metaTitle: string;
  description: string;
  summary: string;
  items: readonly [string, string, string];
  /** The Services index price table (Figma 1206:5869). */
  pricing: { from: string; detail: string; factors: string };
  hero: {
    intro: string;
    primary: string;
    secondary: { label: string; to: "work" | "call" };
  };
  lead: { title: string; intro: string };
  features: {
    title: string;
    intro: string;
    layout: "thirds" | "bento";
    cards: readonly FeatureCard[];
  };
  band: {
    title: string;
    intro: string;
    steps: readonly { title: string; body: string }[];
    art: BandArt;
  };
  iconCards: {
    title: string;
    intro: string;
    cards: readonly { icon: IconName; title: string; body: string }[];
  };
  faqs: readonly Faq[];
  cta: string;
};

export const services: readonly Service[] = [
  {
    slug: "design-development",
    title: "Design & Development",
    metaTitle: "Website design and development",
    description:
      "Marketing sites, catalogues and online stores your team can update on its own. Fixed quote; a focused site typically takes 3 to 6 weeks.",
    summary:
      "A site that helps customers take the next step, and lets your team handle everyday updates on their own.",
    items: ["Marketing sites", "Stores, memberships and donations", "Editing tools and integrations"],
    pricing: {
      from: "From R30,000",
      detail: "Once-off, for a small marketing site that explains what you do. Usually 3 to 6 weeks.",
      factors: "The number of page designs, whether you need a store, memberships or donations, and which tools it connects to.",
    },
    hero: {
      intro:
        "We design and build websites people can enquire, buy, join or donate through, and that your team can update.",
      primary: "Discuss your build",
      secondary: { label: "See the work", to: "work" },
    },
    lead: {
      title: "When your website gets in the way",
      intro:
        "Customers can’t find the right product, enquiries arrive without the details you need, or small changes wait on a developer. We plan every build around what people come to your site to do.",
    },
    features: {
      title: "From a simple site to the tools that run it",
      intro: "We start with the page where people get stuck, then build around it.",
      layout: "thirds",
      cards: [
        {
          title: "Marketing sites",
          body: "Clear pages that explain what you do, with a way to get in touch on every one.",
          art: "marketing-sites",
          cover: 320,
        },
        {
          title: "Stores, memberships and donations",
          body: "Sites people buy, join or give through, with checkout and payments built in.",
          art: "stores",
          cover: 320,
        },
        {
          title: "Tools behind the site",
          body: "Custom editors, member areas and quote forms, so your team can manage the site day to day.",
          art: "tools",
          cover: 320,
        },
      ],
    },
    band: {
      title: "You see it working before launch",
      intro: "You approve real pages in your browser, not pictures of pages, so launch day holds no surprises.",
      steps: [
        {
          title: "Agree what the site must do",
          body: "Before any design, we agree what visitors come to do and the pages that support it.",
        },
        {
          title: "Click through working previews",
          body: "Previews go up from the start, so you react to real layouts, wording and forms.",
        },
        {
          title: "Launch and hand over",
          body: "We test every enquiry, checkout and form with you, launch, then show your team the ropes.",
        },
      ],
      art: "build-preview",
    },
    iconCards: {
      title: "You don’t always need a rebuild",
      intro: "We start from what you already have, and only rebuild what needs it.",
      cards: [
        {
          icon: "pen-nib",
          title: "Designs already made",
          body: "From your agency or in-house team? We’ll build from them as they are.",
        },
        {
          icon: "wrench",
          title: "A site that mostly works",
          body: "The fix might be one page or one form, not a rebuild. We’ll check first.",
        },
        {
          icon: "file-text",
          title: "Content you already have",
          body: "We’ll work from your words and images, and tell you what’s missing.",
        },
      ],
    },
    faqs: [
      {
        q: "What does a build cost, and how long does it take?",
        a: "Builds start from R30,000 excluding VAT, with a fixed quote once we’ve agreed the scope, usually after a 20‑minute call. A focused marketing site typically takes 3 to 6 weeks. Larger sites and stores launch in phases, most important part first.",
      },
      {
        q: "Will we be able to update the site ourselves?",
        a: "Yes. We plan the site around what your team edits most, like pages, products or memberships, and walk you through it at handover. We’ll also tell you what still needs technical help.",
      },
      {
        q: "Which platform will you build on?",
        a: "The one that suits what your team edits and how often. We recommend one after the first call and explain the trade-offs. If your current platform works, we can build on it.",
      },
      {
        q: "Do we need our content ready before we start?",
        a: "No. We plan the pages around what your customers need to know, then work with you on the words and images. You don’t need finished copy for the first call.",
      },
    ],
    cta: "Discuss your build",
  },
  {
    slug: "platform-migrations",
    title: "Platform Migrations",
    metaTitle: "Website platform migration",
    description:
      "Move to a platform that fits, with a redirect map for important links, tested workflows and a fallback plan. Fixed quote before anything moves.",
    summary:
      "Move to a platform that fits, with a plan for your content, your important links and the way your team works.",
    items: ["Content, products and media", "Redirect maps for important links", "Workflows tested before the switch"],
    pricing: {
      from: "From R25,000",
      detail: "Once-off, for moving your site with the design you have, redirects included.",
      factors: "How much content, how many products and integrations need to move, and any redesign.",
    },
    hero: {
      intro:
        "We move your website, store or membership site to a platform that fits, with every important link, product and form still working.",
      primary: "Plan a migration",
      secondary: { label: "Book a 20-minute call", to: "call" },
    },
    lead: {
      title: "When your platform holds you back",
      intro:
        "Publishing is harder than it should be, or a tool you rely on doesn’t connect. We move your site to a platform that fits the way your team works, and tell you first if you don’t need to move.",
    },
    features: {
      title: "Where everything ends up",
      intro: "Before the migration starts, we agree what to keep, change or retire.",
      layout: "bento",
      cards: [
        {
          title: "Important links still work",
          body: "We agree which links matter, redirect them and test them before launch.",
          art: "old-links",
          span: "wide",
          cover: 320,
        },
        {
          title: "Products checked after the move",
          body: "Each product keeps its images, variants, prices and descriptions.",
          art: "products-intact",
          span: "narrow",
          cover: 320,
        },
        {
          title: "Checkout tested before launch",
          body: "Forms and checkout are rebuilt and tested before the switch-over.",
          art: "checkout-tested",
          span: "narrow",
          cover: 320,
        },
        {
          title: "Unused pages are retired",
          body: "Pages nobody visits are retired with your sign-off, so you don’t pay to move them.",
          art: "pages-retired",
          span: "wide",
          cover: 320,
        },
      ],
    },
    band: {
      title: "Your old site stays live",
      intro: "Customers use your current site until the new one passes every check.",
      steps: [
        {
          title: "Rebuild on the new platform",
          body: "We move your content, products and media across, and give every important link a new home.",
        },
        {
          title: "Test it in a preview",
          body: "You try forms, checkout and publishing in a working preview before anything switches.",
        },
        {
          title: "Switch over, then check",
          body: "We agree a rollback plan where the setup allows, then check redirects, forms and analytics.",
        },
      ],
      art: "switch-over",
    },
    iconCards: {
      title: "You might not need a new platform",
      intro: "Some problems can be fixed where you are. We’ll tell you which on the first call.",
      cards: [
        {
          icon: "note-pencil",
          title: "Editing is the only problem",
          body: "We’ll check whether it can be fixed on your current platform first.",
        },
        {
          icon: "browser",
          title: "The design is the only problem",
          body: "Then a redesign may be all you need.",
        },
        {
          icon: "hard-drives",
          title: "Hosting is the only problem",
          body: "Then you need new hosting, not a migration. We’ll say so first.",
        },
      ],
    },
    faqs: [
      {
        q: "What does a migration cost, and how long does it take?",
        a: "Migrations start from R25,000 excluding VAT, with a fixed quote once we’ve mapped what you have. The timeline depends on how much content, how many products and which integrations need to move. We agree a switch-over date before work begins.",
      },
      {
        q: "Does a migration mean redesigning everything?",
        a: "Not necessarily. We can move your design across as it is, tidy it up on the way or redesign it. We agree which before quoting.",
      },
      {
        q: "Will we lose our search rankings?",
        a: "Usually not, if every important old link redirects to its new home. Rankings can wobble for a while after URLs change, so we check redirects, forms and analytics before and after the switch.",
      },
      {
        q: "Can you move our products, orders and members too?",
        a: "We can usually move products, content and media. Order history, customer and member accounts, and some integrations depend on what both platforms support, so we agree what we move, rebuild or retire first.",
      },
    ],
    cta: "Plan a migration",
  },
  {
    slug: "site-care",
    title: "Site Care",
    metaTitle: "Website maintenance and site care",
    description:
      "Updates, fixes and small improvements for your website, even if someone else built it. Agreed scope and cost, with no open-ended hours.",
    summary: "Ongoing updates, fixes and small improvements, even if someone else built your site.",
    items: ["Content and layout updates", "Fixes to forms and links", "Sites someone else built"],
    pricing: {
      from: "From R2,500 a month",
      detail: "Content and layout updates, and fixes to forms and links when they break.",
      factors: "How much you want covered each month. Anything extra is quoted first.",
    },
    hero: {
      intro:
        "Website maintenance for the small jobs that pile up, like price changes, broken forms and updates, whoever built your site.",
      primary: "Discuss site care",
      secondary: { label: "Book a 20-minute call", to: "call" },
    },
    lead: {
      title: "When your site mostly works",
      intro:
        "There’s a price to change, a product to add or a form that stopped reaching the right person. None of those should need a new project. Site Care gives you one place to send them.",
    },
    features: {
      title: "Small jobs that pile up",
      intro: "A live site needs small changes every month. Care gives them somewhere to go.",
      layout: "bento",
      cards: [
        {
          title: "Your backlog",
          body: "Jobs wait for weeks or months, because none seems worth a project.",
          art: "backlog",
          span: "narrow",
          cover: 320,
        },
        {
          title: "Your care log",
          body: "Every fix is tested and logged with the date and what we checked.",
          art: "care-log",
          span: "wide",
          cover: 320,
        },
      ],
    },
    band: {
      title: "Care starts with a health check",
      intro: "We find what’s already broken before care begins, so you start clean.",
      steps: [
        {
          title: "We check the site",
          body: "We go through forms, links, checkout, software updates and hosting, page by page.",
        },
        {
          title: "We agree what to fix",
          body: "You get a list of what we found, and we agree what to fix first, before care begins.",
        },
        {
          title: "Care begins",
          body: "We agree what’s included, what it costs and how you’ll send requests to us.",
        },
      ],
      art: "health-check",
    },
    iconCards: {
      title: "What happens when you send a request",
      intro: "Tell us what needs changing and on which page.",
      cards: [
        {
          icon: "chats",
          title: "Routine requests",
          body: "We make the fix, test it and tell you what we changed.",
        },
        {
          icon: "lifebuoy",
          title: "Urgent requests",
          body: "A broken form or checkout gets fixed before any routine change.",
        },
        {
          icon: "receipt",
          title: "Bigger requests",
          body: "If it’s more than routine care, we say so and quote it before we start.",
        },
      ],
    },
    faqs: [
      {
        q: "What does care cost?",
        a: "Care starts from R2,500 a month excluding VAT. We agree what that covers before it begins, so the monthly bill holds no surprises. If something falls outside it, we quote it before doing it.",
      },
      {
        q: "Can you look after a site someone else built?",
        a: "Yes, if we can support the setup and get the right access. The health check comes first, so we know the platform, hosting and existing issues before agreeing what care covers.",
      },
      {
        q: "What counts as routine care?",
        a: "Small content and layout updates, fixes to forms and links, and agreed upkeep for the tools your site runs on. Major redesigns, new features and round-the-clock emergency cover aren’t included.",
      },
      {
        q: "How quickly do you handle a request?",
        a: "You’ll hear back within two working days, with a date for the change. Broken forms and checkouts go to the front of the queue. If you need a faster turnaround, we agree it before care starts.",
      },
    ],
    cta: "Discuss site care",
  },
  {
    slug: "search-visibility",
    title: "Search Visibility",
    metaTitle: "SEO and AEO for websites",
    description:
      "Help buyers find the pages that matter in search and AI tools: technical SEO, clearer answers and answer engine optimisation (AEO).",
    summary:
      "Help buyers find the pages that matter in search and AI tools, and track the visits and enquiries that follow.",
    items: ["Technical SEO fixes", "Clearer answers for buyers", "Visibility in AI tools (AEO)"],
    pricing: {
      from: "From R10,000",
      detail: "Once-off, for a review and a ranked list of fixes. Making the fixes is quoted separately.",
      factors: "How many pages need reviewing.",
    },
    hero: {
      intro:
        "SEO and answer engine optimisation (AEO) that help buyers find the right page in Google, ChatGPT and other AI tools.",
      primary: "Discuss search visibility",
      secondary: { label: "Book a 20-minute call", to: "call" },
    },
    lead: {
      title: "When buyers can’t find you",
      intro:
        "You have what they need, but the pages that answer their questions don’t show up. We start with the pages that matter to your business, fix what hides them and add the answers buyers look for.",
    },
    features: {
      title: "Buyers don’t search in your words",
      intro: "They type “replacement parts”. Your page says “spares”. We close gaps like that in three ways.",
      layout: "bento",
      cards: [
        {
          title: "Found by search",
          body: "Fix what hides pages from search, like broken links or a page blocked by accident.",
          art: "search-results",
          span: "narrow",
          cover: 320,
        },
        {
          title: "Answers buyers want",
          body: "Add what buyers look for, like compatible models, delivery areas or lead times.",
          art: "buyer-answers",
          span: "narrow",
          cover: 320,
        },
        {
          title: "Answers AI tools can quote",
          body: "Clear, self-contained answers to real buyer questions, so AI tools like ChatGPT can find and quote them.",
          art: "ai-answer",
          span: "tall",
          cover: 744,
        },
      ],
    },
    band: {
      title: "Measured against where you started",
      intro: "We start with pages that already get visits, and measure every change.",
      steps: [
        {
          title: "Find the gaps",
          body: "We look at the words buyers use, where you rank for them and which pages get visits.",
        },
        {
          title: "Fix the pages",
          body: "We fix what hides those pages and add the answers buyers are looking for.",
        },
        {
          title: "Measure the change",
          body: "We compare impressions, visits and, where tracked, enquiries against the baseline.",
        },
      ],
      art: "title-change",
    },
    iconCards: {
      title: "Search basics in every service",
      intro: "If we build, migrate or look after your site, you won’t start from zero.",
      cards: [
        {
          icon: "rocket-launch",
          title: "Building a new site",
          body: "Every build includes basic search setup. Search Visibility goes deeper.",
        },
        {
          icon: "signpost",
          title: "Migrating to a new platform",
          body: "We redirect every important old link and check it after the switch-over.",
        },
        {
          icon: "wrench",
          title: "Looking after your site",
          body: "Site Care fixes broken links, which can stop search finding your pages.",
        },
      ],
    },
    faqs: [
      {
        q: "What does search work cost?",
        a: "A review starts from R10,000 excluding VAT. It covers the pages that matter and gives you a ranked list of fixes. Making the fixes is quoted separately, and you choose which come first.",
      },
      {
        q: "What is answer engine optimisation (AEO)?",
        a: "Answer engine optimisation (AEO) is making your pages easy for AI tools like ChatGPT, Perplexity and Google’s AI answers to find, understand and quote. It comes down to clear answers to real buyer questions, well-structured pages and the technical basics search already needs.",
      },
      {
        q: "Do you guarantee rankings?",
        a: "No, nobody can honestly guarantee rankings or appearances in AI answers. We improve what makes your pages findable and measure the change against a baseline. Spot checks in AI answers are snapshots, not proof.",
      },
    ],
    cta: "Discuss search visibility",
  },
];

/** The enquiry form's topic chips: the four service titles (Figma Form/Topic chip ×4). */
export const enquiryTopics = services.map(({ title }) => title);

/** Answers still waiting on Craig ("[Owner to answer.]"): shown as drawn, never put in structured data. */
export const isPlaceholder = (text: string) => text.trimStart().startsWith("[");

/**
 * Every service-page FAQ question. Notes 5.2: each question is marked up once
 * across the site, on its service page, so the FAQ page's FAQPage JSON-LD can
 * leave these out.
 */
export const serviceFaqQuestions: ReadonlySet<string> = new Set(services.flatMap(({ faqs }) => faqs.map(({ q }) => q)));
