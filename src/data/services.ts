export type ServiceSection = {
  heading: string;
  blocks: ({ type: "paragraph"; text: string } | { type: "list" | "ordered"; items: { label?: string; text: string }[] })[];
};

export const services = [
  {
    "slug": "design-development",
    "title": "Design & Development",
    "summary": "Design and build a site that helps customers take the next step and lets your team make everyday updates.",
    "description": "Three Acts designs and builds marketing sites, catalogues and storefronts with editing tools your team can use.",
    "headline": "A site your customers can use and your team can update",
    "intro": "Make it easier to ask for a quote, choose the right product or book a service. Then make it just as easy for your team to add a product, update a price or publish new work without calling a developer.",
    "sections": [
      {
        "heading": "What we build",
        "blocks": [
          {
            "type": "list",
            "items": [
              {
                "label": "Marketing and portfolio sites",
                "text": "that explain what you do and give visitors a clear next step."
              },
              {
                "label": "Catalogues and storefronts",
                "text": "that help buyers find, compare, buy or enquire about the right product."
              },
              {
                "label": "Editing tools and integrations",
                "text": "shaped around your site, from a custom content editor to a quote form that tells your sales team which product the customer was looking at."
              }
            ]
          }
        ]
      },
      {
        "heading": "From catalogue to download",
        "blocks": [
          {
            "type": "paragraph",
            "text": "An online shop for downloadable learning resources shows how these pieces fit: customers browse by grade and subject, buy the resources they need, and get access to their downloads after checkout."
          }
        ]
      },
      {
        "heading": "What you get at handover",
        "blocks": [
          {
            "type": "paragraph",
            "text": "You review a working preview before launch. Together we test the actions that matter, like submitting an enquiry or publishing a project. At handover, we walk your team through the updates they'll make themselves and what to ask for help with."
          },
          {
            "type": "paragraph",
            "text": "Already have designs from your agency or internal team? We can build from those. Already have a site that mostly works? Let's see if the problem is one page or workflow before we scope a rebuild."
          }
        ]
      }
    ],
    "contact": {
      "heading": "What should your site do better?",
      "text": "Tell us which action customers should be able to take and what your team needs to edit. That gives us a starting point for deciding what to build and what to leave alone.",
      "label": "Discuss your build"
    }
  },
  {
    "slug": "platform-migrations",
    "title": "Platform Migrations",
    "summary": "Move to a better-fit platform with a plan for your content, important links and day-to-day workflows.",
    "description": "Move to a better-fit platform with a plan for your content, redirects, integrations and launch checks.",
    "headline": "Change the platform. Keep what works.",
    "intro": "Move because your current platform makes something important harder, not because a new one looks better on paper. If editing is the problem, we'll check whether it can be fixed where you are. If the platform really is the constraint, we'll agree what to keep, change or retire before the move.",
    "sections": [
      {
        "heading": "What goes into a move",
        "blocks": [
          {
            "type": "ordered",
            "items": [
              {
                "label": "An inventory and redirect map.",
                "text": "Know which content, products and media can move, and where old links should land if URLs change."
              },
              {
                "label": "A preview you can test.",
                "text": "Try the things your business depends on before switching: publishing a page, submitting a quote request or completing checkout, as relevant."
              },
              {
                "label": "A launch and fallback plan.",
                "text": "Agree what would make us pause or roll back where the setup allows. After switching, check that important redirects, forms, analytics and customer journeys still work."
              }
            ]
          }
        ]
      },
      {
        "heading": "Will anything else need to change?",
        "blocks": [
          {
            "type": "paragraph",
            "text": "A platform move doesn't have to mean a redesign. We keep the parts that serve you well wherever the new platform allows. Some data or integrations may not transfer directly, and search rankings can fluctuate after URL changes. If you only need new hosting, we won't scope a platform rebuild."
          }
        ]
      }
    ],
    "contact": {
      "heading": "What's forcing the move?",
      "text": "Send your URL, current platform and the one workflow or integration you can't lose. We'll use those to work out whether you need a small fix, a hosting change or a migration.",
      "label": "Plan a migration"
    }
  },
  {
    "slug": "site-care",
    "title": "Site Care",
    "summary": "Get ongoing help with updates, fixes and small improvements, even if someone else built your site.",
    "description": "Ongoing site support from Three Acts: agreed updates, fixes and improvements for new builds and existing sites.",
    "headline": "Know who to ask when your site needs a change",
    "intro": "A price needs updating. A contact form is sending messages to the wrong inbox. Neither should need a new project. Site Care gives you a place to bring those jobs, whether we built the site or take it over.",
    "sections": [
      {
        "heading": "What a request looks like",
        "blocks": [
          {
            "type": "paragraph",
            "text": "Say the contact form stops reaching the right person. You tell us where it's happening and where the messages should go. If it’s in scope, we make the fix, send a test enquiry and tell you what changed and what we verified."
          }
        ]
      },
      {
        "heading": "What we can take on",
        "blocks": [
          {
            "type": "list",
            "items": [
              {
                "text": "Small content and layout updates, such as changing prices or adding a product to an existing catalogue."
              },
              {
                "text": "Fixes to forms, links and other parts of the site you rely on."
              },
              {
                "text": "Agreed upkeep for the tools your site runs on, when we can safely support them."
              }
            ]
          },
          {
            "type": "paragraph",
            "text": "We agree what’s included, how to send requests and what to expect before work begins. Major redesigns, new features and round-the-clock emergency cover aren't part of routine care."
          }
        ]
      },
      {
        "heading": "Can you take over an existing site?",
        "blocks": [
          {
            "type": "paragraph",
            "text": "Yes, if we can support the setup and get the right access. We check the platform, hosting and existing issues first, then tell you what we'd need to sort out before taking it on."
          }
        ]
      }
    ],
    "contact": {
      "heading": "What would you like off your plate?",
      "text": "Send your site and an example of a change or fix you keep putting off. We'll use it to see whether ongoing care or a one-off job fits better.",
      "label": "Discuss site care"
    }
  },
  {
    "slug": "search-visibility",
    "title": "Search Visibility",
    "summary": "Help buyers find the pages that matter in search and AI tools. Track visits and enquiries where the data allows.",
    "description": "Improve how people find your business in search and AI answers with technical SEO, clearer content and useful measurement.",
    "headline": "Be easier to find when buyers are ready to act",
    "intro": "Someone searches for “replacement parts for this model.” Your catalogue carries them, but the page only says “spares.” We start with gaps like that: a real buyer question, a page that should answer it and one useful change to make first.",
    "sections": [
      {
        "heading": "What we work on",
        "blocks": [
          {
            "type": "list",
            "items": [
              {
                "label": "Make priority pages findable.",
                "text": "Check whether search engines can find and index them. Fix issues such as broken links or important pages accidentally hidden from search."
              },
              {
                "label": "Give buyers the answer.",
                "text": "Add the details people look for, such as compatible models, delivery areas or how to request a quote. Clear, well-supported answers are useful for traditional search and for answer engine optimisation (AEO), which focuses on how AI tools find and use that information."
              },
              {
                "label": "Agree what to measure.",
                "text": "Use the data available to compare search impressions, visits and, where tracking is in place, enquiries or sales. Spot checks in AI answers are snapshots, not proof of consistent visibility."
              }
            ]
          }
        ]
      },
      {
        "heading": "What you get",
        "blocks": [
          {
            "type": "paragraph",
            "text": "A ranked list of fixes for the pages that matter, an agreed scope for what we’ll change first, and a baseline to compare against. Every new build includes basic search setup. This service goes deeper and can continue as ongoing improvement. We don't guarantee rankings or appearances in AI answers."
          }
        ]
      }
    ],
    "contact": {
      "heading": "What do you wish customers found you for?",
      "text": "Send your URL and one product or service you want more of the right customers to discover. That tells us where to start looking.",
      "label": "Discuss search visibility"
    }
  }
] satisfies {
  slug: string; title: string; summary: string; description: string; headline: string; intro: string;
  sections: ServiceSection[]; contact: {heading: string; text: string; label: string};
}[];

export const enquiryTopics = [...services.map(({title}) => title), "Not sure yet"];
