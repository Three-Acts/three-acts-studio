type ArticleSection = {
  title: string;
  paragraphs: readonly string[];
  checklist?: readonly string[];
};

type Article = {
  slug: string;
  topic: string;
  artwork: "editing" | "decision";
  title: string;
  summary: string;
  intro: string;
  sections: readonly ArticleSection[];
  takeaway: string;
  related: { label: string; href: string };
};

export const articles: readonly Article[] = [
  {
    slug: "test-if-your-team-can-edit-your-website",
    topic: "Content management",
    artwork: "editing",
    title: "Can your team update your site without you?",
    summary: "One routine edit is enough to find out where your publishing process gets stuck.",
    intro: "The real test of a website handover is what happens the next time a price changes, a project goes live, or a product needs a new photo. Pick one of those jobs and watch someone do it without talking them through it. You’ll see where the site makes sense and where your team is relying on a workaround.",
    sections: [
      {
        title: "Give someone a task, not a tour",
        paragraphs: [
          "Choose a colleague who would normally make the update. Give them replacement text or an image and describe the intended result, not where to click. Try: “Update the opening hours on the contact page and show me what the new version will look like.”",
          "Use a draft, a preview or a staging site so nobody has to publish a test change to the live site. If there’s no way to preview safely, note that as part of the test.",
        ],
      },
      {
        title: "Watch where they have to guess",
        paragraphs: [
          "Resist the urge to help straight away. The places where someone pauses, opens another tab or asks for permission usually tell you more than whether they eventually finish.",
        ],
        checklist: [
          "Find it: Can they tell which page or content entry controls what visitors see?",
          "Change it: Do the field names tell them what to enter? Is it clear where else the change will appear?",
          "Check it: Can they preview the change and tell whether it’s a draft or already live?",
          "Undo it: Do they know how to restore the previous version or who to ask if something goes wrong?",
        ],
      },
      {
        title: "Fix the first thing that slows them down",
        paragraphs: [
          "If they couldn’t find the hours, rename the field or move it somewhere easier to find. If three pages repeat the same hours, make them pull from one place. If nobody has the right access, fix the permissions or the handover before rebuilding anything.",
          "Then ask a different colleague to try the same task. You’re not testing the person. You’re checking whether the change made the next edit easier.",
        ],
      },
    ],
    takeaway: "Start with one real edit. If the problem turns out to be one field, one permission or one missing preview, fix that first.",
    related: { label: "Explore Site Care", href: "/services/site-care" },
  },
  {
    slug: "when-to-fix-move-or-rebuild-your-website",
    topic: "Website planning",
    artwork: "decision",
    title: "Fix, move or rebuild? Start with what’s broken.",
    summary: "Three ways to improve an existing site, and how to tell which one your problem actually calls for.",
    intro: "A site that looks dated might still bring in enquiries. A new-looking site might make it impossible for someone to find the right product. Before choosing a redesign, name the thing your customer or your team can’t do. That tells you far more about the work you need.",
    sections: [
      {
        title: "Fix it when the problem is local",
        paragraphs: [
          "If someone can find your service but gets stuck at the form, start with the form. If a product page answers most questions but leaves out what’s compatible, add that information before replacing the catalogue.",
          "Watch someone try the task and make the smallest change that removes the obstacle. Then repeat the task. If it now works, you might already be done.",
        ],
      },
      {
        title: "Move it when the platform is the limit",
        paragraphs: [
          "If the site is doing the right job for customers but your team can’t make routine changes, check whether it’s a permissions or training problem first. A move is worth considering if the current platform can’t support a workflow you need, even after those simpler fixes.",
          "List the pages, URLs, integrations and editing routines that must survive the move. An effective design or a well-used enquiry route doesn’t have to change just because the platform does.",
        ],
      },
      {
        title: "Rebuild when the site has a different job",
        paragraphs: [
          "A rebuild is more likely to make sense when the business has changed how it sells or what it offers, and several important journeys no longer fit. For example, a site built around a single service may need a different structure if customers now need to compare several products and request quotes for specific items.",
          "Even then, carry useful things forward. Check which pages customers find, what questions they ask before buying, and which content your team still uses. A new structure is not a reason to start from an empty page.",
        ],
      },
    ],
    takeaway: "Before you ask for quotes, write: “A [customer or colleague] needs to [do this], but [this gets in the way].” Share that as the starting point, rather than “we need a new site.”",
    related: { label: "Explore Platform Migrations", href: "/services/platform-migrations" },
  },
];
