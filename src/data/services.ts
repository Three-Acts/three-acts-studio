/**
 * The four services. `services` keeps the order used across the site (footer,
 * enquiry topics, JSON-LD): Design & Development, Platform Migrations, Site Care,
 * Search Visibility. The Services index lists them in its own Figma order.
 *
 * Design & Development copy is verbatim from the Figma Service frame (433:1458);
 * the other three follow the same template with their own content.
 *
 * summary   Services index row + Home card line (Figma Services frame, verbatim)
 * intro     Service page hero, beside the art
 * sections  The long-form column: four H3-styled sections of paragraphs and lists
 * cta       The service's CTA panel ("\n" in the title is the designed line break)
 */
export type ServiceSlug = "design-development" | "platform-migrations" | "site-care" | "search-visibility";

export type ServiceBlock = { type: "paragraph"; text: string } | { type: "list"; items: readonly string[] };

export type ServiceSection = {
  heading: string;
  blocks: readonly ServiceBlock[];
};

export type Service = {
  slug: ServiceSlug;
  title: string;
  summary: string;
  description: string;
  intro: string;
  sections: readonly ServiceSection[];
  cta: { title: string; lead: string; label: string };
};

export const services: readonly Service[] = [
  {
    slug: "design-development",
    title: "Design & Development",
    summary:
      "Design and build a site that helps customers take the next step and lets your team make everyday updates.",
    description:
      "Three Acts designs and builds marketing sites, catalogues and storefronts with editing tools your team can use.",
    intro:
      "Make it easier to ask for a quote, choose the right product or book a service, and just as easy for your team to update a price or publish new work.",
    sections: [
      {
        heading: "Who it’s for",
        blocks: [
          {
            type: "paragraph",
            text: "For businesses that need a new site, or whose current site gets in the way: customers can’t find the right product, enquiries arrive without the details you need, or small changes wait on a developer.",
          },
        ],
      },
      {
        heading: "What we build",
        blocks: [
          {
            type: "list",
            items: [
              "Marketing and portfolio sites that explain what you do and give visitors a clear next step.",
              "Catalogues and storefronts that help buyers find, compare, buy or enquire about the right product.",
              "Editing tools and integrations, from a custom content editor to a quote form that tells sales which product the customer viewed.",
            ],
          },
        ],
      },
      {
        heading: "Working with what you have",
        blocks: [
          {
            type: "paragraph",
            text: "Already have designs from your agency or internal team? We can build from those. Already have a site that mostly works? Let’s see if the problem is one page or workflow before we scope a rebuild.",
          },
        ],
      },
      {
        heading: "How a build runs",
        blocks: [
          {
            type: "paragraph",
            text: "Every build is planned around what people come to your site to do, not around a template. It runs in three stages:",
          },
          {
            type: "list",
            items: [
              "Find the real problem: we agree the actions the site must support and the pages and content each one needs.",
              "Design and build together: you see working previews early, so you can react to real layouts, wording and forms while there’s still room to change them.",
              "Hand over a site you can run: we test the actions that matter with you before launch, then walk your team through the updates they’ll make.",
            ],
          },
        ],
      },
    ],
    cta: {
      title: "What should your\nsite do better?",
      lead: "Tell us which action customers should be able to take and what your team needs to edit.",
      label: "Discuss your build",
    },
  },
  {
    slug: "platform-migrations",
    title: "Platform Migrations",
    summary:
      "Move to a better-fit platform with a plan for your content, important links and day-to-day workflows.",
    description:
      "Move to a better-fit platform with a plan for your content, redirects, integrations and launch checks.",
    intro:
      "Move because your current platform makes something important harder, not because a new one looks better on paper. Before anything moves, we agree what to keep, change or retire.",
    sections: [
      {
        heading: "Who it’s for",
        blocks: [
          {
            type: "paragraph",
            text: "For businesses whose platform has become the constraint: publishing is harder than it should be, or a workflow or integration you rely on doesn’t fit. If editing is the only problem, we’ll check whether it can be fixed where you are first.",
          },
        ],
      },
      {
        heading: "What we move",
        blocks: [
          {
            type: "list",
            items: [
              "Content, products and media, with an inventory of what can move and what can be retired.",
              "Important links, with a redirect map that shows where old links should land if URLs change.",
              "Day-to-day workflows, like publishing a page, sending a quote request or completing checkout.",
            ],
          },
        ],
      },
      {
        heading: "Keeping what works",
        blocks: [
          {
            type: "paragraph",
            text: "A platform move doesn’t have to mean a redesign. We keep the parts that serve you well wherever the new platform allows. Some data or integrations may not transfer directly, and search rankings can fluctuate after URL changes. If you only need new hosting, we won’t scope a platform rebuild.",
          },
        ],
      },
      {
        heading: "How a move runs",
        blocks: [
          {
            type: "paragraph",
            text: "Every move is planned around the things your business can’t afford to lose. It runs in three stages:",
          },
          {
            type: "list",
            items: [
              "Map what you have: we inventory the content, products and media that can move, and agree where old links should land if URLs change.",
              "Test before switching: you try the things your business depends on in a working preview, from publishing a page to completing checkout.",
              "Launch with a fallback: we agree what would make us pause or roll back where the setup allows, then check that redirects, forms, analytics and customer journeys still work.",
            ],
          },
        ],
      },
    ],
    cta: {
      title: "What’s forcing\nthe move?",
      lead: "Send your URL, current platform and the one workflow or integration you can’t lose.",
      label: "Plan a migration",
    },
  },
  {
    slug: "site-care",
    title: "Site Care",
    summary: "Ongoing help with updates, fixes and small improvements, even if someone else built your site.",
    description:
      "Ongoing site support from Three Acts: agreed updates, fixes and improvements for new builds and existing sites.",
    intro:
      "A price needs updating, or a contact form is sending messages to the wrong inbox. Site Care gives you a place to bring those jobs, whether we built the site or take it over.",
    sections: [
      {
        heading: "Who it’s for",
        blocks: [
          {
            type: "paragraph",
            text: "For teams whose site mostly works but keeps collecting small jobs: a price to change, a product to add, a form that stopped reaching the right person. None of those should need a new project.",
          },
        ],
      },
      {
        heading: "What we take on",
        blocks: [
          {
            type: "list",
            items: [
              "Small content and layout updates, such as changing prices or adding a product to an existing catalogue.",
              "Fixes to forms, links and other parts of the site you rely on.",
              "Agreed upkeep for the tools your site runs on, when we can safely support them.",
            ],
          },
          {
            type: "paragraph",
            text: "Major redesigns, new features and round-the-clock emergency cover aren’t part of routine care.",
          },
        ],
      },
      {
        heading: "Taking over an existing site",
        blocks: [
          {
            type: "paragraph",
            text: "Someone else built your site? We can take it on if we can support the setup and get the right access. We check the platform, hosting and existing issues first, then tell you what we’d need to sort out before taking it on.",
          },
        ],
      },
      {
        heading: "How a request runs",
        blocks: [
          {
            type: "paragraph",
            text: "We agree what’s included, how to send requests and what to expect before work begins. Then each request runs in three steps:",
          },
          {
            type: "list",
            items: [
              "Tell us what needs to change: where it’s happening and what should happen instead, like the inbox your form messages should reach.",
              "We make the fix: if it’s in scope, we make the change and test it, for example by sending a test enquiry.",
              "You hear what changed: we tell you what we changed and what we checked.",
            ],
          },
        ],
      },
    ],
    cta: {
      title: "What would you like\noff your plate?",
      lead: "Send your site and an example of a change or fix you keep putting off.",
      label: "Discuss site care",
    },
  },
  {
    slug: "search-visibility",
    title: "Search Visibility",
    summary:
      "Help buyers find the pages that matter in search and AI tools, and track the visits and enquiries that follow.",
    description:
      "Improve how people find your business in search and AI answers with technical SEO, clearer content and useful measurement.",
    intro:
      "Be easier to find when buyers are ready to act, in search and in AI tools, starting with the questions they ask and the pages that should answer them.",
    sections: [
      {
        heading: "Who it’s for",
        blocks: [
          {
            type: "paragraph",
            text: "For businesses whose buyers can’t find the pages that answer their questions, even though the products or services are there. Every new build includes basic search setup; this service goes deeper and can continue as ongoing improvement.",
          },
        ],
      },
      {
        heading: "What we work on",
        blocks: [
          {
            type: "list",
            items: [
              "Priority pages that search engines can find and index, without broken links or important pages accidentally hidden from search.",
              "Clearer answers to the details buyers look for, such as compatible models, delivery areas or how to request a quote.",
              "Answer engine optimisation (AEO): clear, well-supported answers that AI tools can find and use, as well as traditional search.",
            ],
          },
        ],
      },
      {
        heading: "Where we start",
        blocks: [
          {
            type: "paragraph",
            text: "Someone searches for “replacement parts for this model.” Your catalogue carries them, but the page only says “spares.” We start with gaps like that: a real buyer question, a page that should answer it and one useful change to make first.",
          },
        ],
      },
      {
        heading: "How the work runs",
        blocks: [
          {
            type: "paragraph",
            text: "The work is planned around the pages that matter to your business. It runs in three stages:",
          },
          {
            type: "list",
            items: [
              "Find the gaps: you get a ranked list of fixes for the pages that matter and an agreed scope for what we’ll change first.",
              "Make the changes: we fix what keeps priority pages from being found and add the answers buyers are looking for.",
              "Measure against a baseline: we compare search impressions, visits and, where tracking is in place, enquiries or sales.",
            ],
          },
          {
            type: "paragraph",
            text: "We don’t guarantee rankings or appearances in AI answers. Spot checks in AI answers are snapshots, not proof of consistent visibility.",
          },
        ],
      },
    ],
    cta: {
      title: "What do you wish\ncustomers found you for?",
      lead: "Send your URL and one product or service you want more of the right customers to discover.",
      label: "Discuss search visibility",
    },
  },
];

/** The enquiry form's topic chips: the four service titles (Figma Form/Topic chip ×4). */
export const enquiryTopics = services.map(({ title }) => title);
