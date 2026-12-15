type ArticleSection = {
  title: string;
  paragraphs: readonly string[];
  checklist?: readonly string[];
};

type Article = {
  slug: string;
  title: string;
  /** Card line on /blog, intro under the article title and the page description. */
  summary: string;
  /** Byline under the intro: "By {author} · {published} · {readTime}". */
  author: string;
  status: "draft" | "published";
  /** Reviewed display date; drafts need no date. */
  published?: string;
  readTime: string;
  intro: string;
  sections: readonly ArticleSection[];
  /** In-article CTA panel. `service` preselects that topic on the enquiry form. */
  cta: { title: string; lead: string; label: string; service?: string };
};

export const articles: readonly Article[] = [
  {
    slug: "test-if-your-team-can-edit-your-website",
    title: "Can your team update your site without you?",
    summary: "One routine edit is enough to find out where your publishing process gets stuck.",
    author: "Craig",
    status: "draft",
    readTime: "3 min read",
    intro: "The real test of a website handover is what happens the next time a price changes, a project goes live, or a product needs a new photo. Pick one of those jobs and watch someone do it without talking them through it. You’ll see where the site makes sense and where your team is relying on a workaround.",
    sections: [
      {
        title: "Ask a colleague to make one real change",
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
          "Can they tell which page or content entry controls what visitors see?",
          "Do the field names tell them what to enter, and is it clear where else the change will appear?",
          "Can they preview the change and tell whether it’s a draft or already live?",
          "Do they know how to restore the previous version, or who to ask if something goes wrong?",
        ],
      },
      {
        title: "Fix the first thing that slows them down",
        paragraphs: [
          "If they couldn’t find the hours, rename the field or move it somewhere easier to find. If three pages repeat the same hours, make them pull from one place. If nobody has the right access, fix the permissions or the handover before rebuilding anything.",
          "Then ask a different colleague to try the same task, to check whether the fix made the next edit easier.",
        ],
      },
    ],
    cta: {
      title: "What would you like off your plate?",
      lead: "Send us your site and one change you keep putting off. We’ll show you what it would take to make it routine.",
      label: "Discuss site care",
      service: "site-care",
    },
  },
  {
    slug: "when-to-fix-move-or-rebuild-your-website",
    title: "Fix, move or rebuild? Start with what’s broken.",
    summary: "Three ways to improve an existing site, and how to tell which one your problem actually calls for.",
    author: "Craig",
    status: "draft",
    readTime: "3 min read",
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
    cta: {
      title: "Not sure which one your site needs?",
      lead: "Tell us what your customers or your team can’t do yet. We’ll help you work out whether to fix, move or rebuild.",
      label: "Talk about your site",
    },
  },
  {
    slug: "can-buyers-find-you-when-they-ask-ai",
    title: "Can buyers find you when they ask AI?",
    summary: "Ask an AI tool what your buyers ask, then check three things on your pages before you write anything new.",
    author: "Craig",
    status: "draft",
    readTime: "3 min read",
    intro: "More buyers now put the question they used to type into a search box to an AI tool instead. The answer often names a few businesses and links to the pages it drew on. Before you write anything new to show up there, find out what those tools already say, and whether your own pages give them something to work with.",
    sections: [
      {
        title: "Ask the questions your buyers ask",
        paragraphs: [
          "Write down five questions a buyer asks before they get in touch, in their words rather than yours. “Which filter fits a Model 300?” tells you more than “product range”. Ask each one in two or three tools, such as ChatGPT, Perplexity and Google’s AI Overviews, and note which businesses they mention and which pages they link to.",
          "If a competitor comes up and you don’t, open the page the tool cites. It usually answers the question more directly than yours does.",
        ],
      },
      {
        title: "Check three things on your own pages",
        paragraphs: [
          "Open the page that should answer each question and read it the way a tool would: as text, on its own, without the rest of your site around it.",
        ],
        checklist: [
          "Is the answer written on the page in the words buyers use, not only in an image, a PDF or a price list?",
          "Can search engines reach the page, or is it blocked from search results or hidden behind a login?",
          "Does the answer stand on its own, with the details a buyer needs, like compatible models, delivery areas or lead times?",
        ],
      },
      {
        title: "Fix the gaps before you write anything new",
        paragraphs: [
          "The answer usually exists somewhere already: in a sales email, a spec sheet or a reply your team sends every week. Move it onto the page that should carry it, in the buyer’s words, and keep it the same wherever it appears.",
          "Then ask the same questions again after a few weeks. Search engines and AI tools take time to pick up changes, so judge the result over a month or two, not a day.",
        ],
      },
    ],
    cta: {
      title: "Want to know what AI tools say about you?",
      lead: "Send us your site and three questions your buyers ask. We’ll show you what search and AI tools find, and what your pages are missing.",
      label: "Discuss search visibility",
      service: "search-visibility",
    },
  },
];

// Use the same publication gate for both the listing and static detail routes.
// Astro only adds generated public routes to the sitemap.
export const publishedArticles = articles.filter(
  (article): article is Article & { status: "published"; published: string } =>
    article.status === "published" && Boolean(article.published?.trim()),
);
