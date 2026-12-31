/** The drawings on the article covers and pictures (components/blog/BlogCover.astro). */
export type ArticleArt = "search-and-ask" | "worth-quoting" | "site-catching-up" | "monthly-check" | "prompt-box" | "same-tool";

type ArticleSection = {
  title: string;
  /** Running text. `[words](https://…)` becomes a link. */
  paragraphs: readonly string[];
  checklist?: readonly string[];
};

type Article = {
  slug: string;
  title: string;
  /** Card line on /blog, intro under the article title and the page description. */
  summary: string;
  /** Picture on the card and under the article title. */
  cover: ArticleArt;
  /** Second picture, inside the article, after this many sections. */
  picture: { art: ArticleArt; after: number };
  /** Byline under the intro: "{published} · {readTime}". ISO date, shown as "1 January 2027". */
  published: string;
  readTime: string;
  intro: string;
  sections: readonly ArticleSection[];
  /** In-article CTA panel. `service` preselects that topic on the enquiry form. */
  cta: { title: string; lead: string; label: string; service?: string };
};

export const articles: readonly Article[] = [
  {
    slug: "people-dont-only-google-you-anymore",
    title: "People don’t only Google you anymore",
    summary: "They search, and they ask AI. Here’s how to show up in both without doing the work twice.",
    cover: "search-and-ask",
    picture: { art: "worth-quoting", after: 2 },
    published: "2027-01-01",
    readTime: "3 min read",
    intro: "Think about the last time you needed someone for a job. You probably searched, opened a few tabs, and maybe asked ChatGPT who it would go with. Your customers are doing the same thing. Ranking on Google still matters, but now you also want to come up wherever else people happen to ask.",
    sections: [
      {
        title: "Search didn’t go away, it got another layer",
        paragraphs: [
          "In [a 2026 survey of US consumers](https://www.brightlocal.com/research/lcrs-ai-trust/), 45% said they use AI tools to find local businesses, up from 6% the year before. That’s a massive jump. But they don’t just take the answer and run with it, because 88% of the people using AI this way said they fact-check it. So AI can put you on the list, and what people find when they check you out is what gets you the call.",
          "Normal search has changed as well. Google now puts an AI summary above the results for a lot of searches. When [Pew looked at how 900 US adults browsed](https://www.pewresearch.org/short-reads/2025/07/22/google-users-are-less-likely-to-click-on-links-when-an-ai-summary-appears-in-the-results/) in March 2025, people clicked a normal result in 8% of visits with a summary, compared to 15% without one. With fewer clicks going around, you want to be one of the names people see in the answer itself.",
        ],
      },
      {
        title: "The good news is it’s mostly the same work",
        paragraphs: [
          "There’s a myriad of people selling AI visibility as a brand-new thing, with special files and secret tricks. [Google’s own guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) says optimising for its AI features is still SEO, and that you don’t need special AI files or markup to show up there. ChatGPT has [its own search crawler](https://developers.openai.com/api/docs/bots), and if your site blocks it, you won’t be shown in its search answers.",
          "So the basics carry both. Your pages need to load, be readable and be open to the crawlers. It’s worth checking, because one wrong setting can hide a page that’s otherwise perfectly good.",
        ],
      },
      {
        title: "Give them something worth quoting",
        paragraphs: [
          "This is where it gets interesting. AI can already write the generic answer, so a page that says what everyone else says gives it no reason to mention you. What it doesn’t have is what you know: your prices, your process, the areas you cover, and the question every customer asks before they buy.",
          "Let’s say you install solar. “We offer quality solutions” tells nobody anything. “A three-bedroom house usually takes us two days, and here’s what changes the price” is something a person can use, and something an AI tool can quote.",
          "Open the page that matters most to you and check:",
        ],
        checklist: [
          "Does it say what you do, where you do it and who it’s for, in plain words?",
          "Does it answer what customers ask on a call, like price, timing and what happens next?",
          "Are those answers written on the page, and not sitting inside an image or a PDF?",
          "Do your name, contact details and services match everywhere else you’re listed?",
        ],
      },
      {
        title: "Where to start",
        paragraphs: [
          "Write down five questions your customers ask before they buy, in their words. Put each one into Google, then into ChatGPT or whichever AI tool you use. See who comes up, and open the pages that get mentioned. You’ll quickly get a feel for what those pages are doing that yours isn’t.",
          "Then fix one page at a time, and check again in a month or two. Nobody can honestly promise you a spot in an AI answer, and those answers change all the time anyway. But if your site is clear, open and actually useful, you’ve given yourself a real chance in both places.",
        ],
      },
    ],
    cta: {
      title: "Want to see where you show up?",
      lead: "Send us your site and three questions your customers ask. We’ll show you what search and AI tools come back with, and what’s missing.",
      label: "Discuss search visibility",
      service: "search-visibility",
    },
  },
  {
    slug: "is-your-website-keeping-up-with-your-business",
    title: "Is your website keeping up with your business?",
    summary: "Businesses change all the time and websites tend to stay behind. Here’s what you get back when yours catches up.",
    cover: "site-catching-up",
    picture: { art: "monthly-check", after: 3 },
    published: "2027-01-01",
    readTime: "3 min read",
    intro: "Most websites are right on the day they launch. Then the business moves. You add a service, drop another one, put your prices up, and the site stays exactly where it was. Nothing is broken, so nobody touches it. But everyone who lands on it is meeting an older version of you.",
    sections: [
      {
        title: "People judge the business by the site",
        paragraphs: [
          "For a lot of customers, your site is the first real look they get at you. If the last project on it is from 2021, they start wondering. Are they still around? Is that still the price? You could be doing the best work you’ve ever done while your site tells a completely different story. And that’s quite a shame, because you’ve already done the hard part.",
          "An up-to-date site takes that doubt away. People can see what you do now, who you do it for and how to get hold of you, so they come into the first call with a much better idea of what to ask for.",
        ],
      },
      {
        title: "The way people look for you has changed",
        paragraphs: [
          "A few years ago you could get by with a nice homepage and a contact form. Now people find you through a Google result, an AI answer, a map or a link someone sent on WhatsApp, and they’re often on a phone. Some of them will never see your homepage first, so every page has to make sense on its own.",
          "Search engines and AI tools also work with what’s on the page. If your site still describes what you did three years ago, that’s the version of you they have to pass on.",
        ],
      },
      {
        title: "Small updates add up",
        paragraphs: [
          "Keeping up goes a little bit further than how the site looks. [Vodafone tested two versions of the same landing page](https://web.dev/case-studies/vodafone) that looked and worked the same, except one was optimised to load faster. The faster one brought in 8% more sales. Your numbers will be different, but it shows how much can be sitting in the stuff nobody notices.",
          "Here’s what an up-to-date site can give back:",
        ],
        checklist: [
          "Better enquiries, because people can already see what you offer and roughly what it costs.",
          "Less admin, because the site answers the questions your team keeps answering by email.",
          "Fewer nasty surprises, because broken forms and outdated software get caught early.",
          "Easier next steps, because you’re improving something that works instead of rescuing it.",
        ],
      },
      {
        title: "Up to date doesn’t have to mean a rebuild",
        paragraphs: [
          "People hear “update the website” and think of a massive project. Sometimes it is one. If the site can’t do what the business needs anymore, or your team can’t change it without calling someone, it might be time to rebuild or move it. But a lot of the time the design is fine and the content just needs to catch up.",
          "Try this. Open your site on your phone and pretend you’ve never heard of the company. Check the services, the prices, the photos and the last thing you posted, then send yourself an enquiry through the form. Anything that makes you cringe goes on a list, and you start with whatever a customer would hit first.",
          "After that, the trick is not letting it pile up again. Put half an hour in the calendar every month and go through the same list.",
        ],
      },
    ],
    cta: {
      title: "What’s out of date on yours?",
      lead: "Send us your site and the change you keep putting off. We’ll tell you whether it needs a small update or something bigger.",
      label: "Discuss site care",
      service: "site-care",
    },
  },
  {
    slug: "should-you-build-your-own-website-with-ai",
    title: "You can build your own website with AI. Should you?",
    summary: "AI takes a beginner part of the way and a professional a lot further. The gap is knowing what to build.",
    cover: "prompt-box",
    picture: { art: "same-tool", after: 1 },
    published: "2027-01-01",
    readTime: "3 min read",
    intro: "Anyone can type a few lines into a box now and get a website out. Honestly, that’s amazing. But just because you can do something doesn’t mean you can take it all the way, and having a website is very different from having one that brings in work.",
    sections: [
      {
        title: "AI amplifies what you already know",
        paragraphs: [
          "Take copywriting. Give AI to a copywriter who’s been doing it for years and they’re massively amplified. They know what a good headline has to do, so they can throw out nine versions and sharpen the tenth. Give the same tool to someone who’s never written copy and they’ll get something decent. But they won’t know what’s missing, so decent is usually where it stops.",
          "There’s some research that points the same way. In [a study of 640 small business owners in Kenya](https://pubsonline.informs.org/doi/10.1287/mnsc.2024.06909), half of them got an AI business assistant. On average, it made no clear difference. But the owners who were already doing well may have gained more than 15%, while the ones who were struggling did nearly 10% worse. They asked similar questions and got similar advice. What seemed to separate them was which advice they acted on.",
        ],
      },
      {
        title: "A website is a lot of decisions",
        paragraphs: [
          "When you prompt a website into existence, you get pages, and they might even look good. But the tool doesn’t know that most of your enquiries come from one service, or that customers always get stuck on the same question, or that the person updating the site every week isn’t technical. Unless you tell it, it’s guessing. And to tell it, you have to know that it matters.",
          "That’s what you’re paying a professional for. The building part keeps getting faster. Knowing what to build, and what to leave out, is still the hard part.",
        ],
      },
      {
        title: "Why design and development should sit together",
        paragraphs: [
          "Design and development used to be a handover. Someone drew it, someone else built it, and a bit got lost in between. With AI in the mix, the two can sit at the same table. We can design something, get a working version into the browser soon after, and see what’s wrong with it while it’s still cheap to change.",
          "That only works if someone can judge both sides. Here’s the kind of stuff you need to bring to the table, because the tool might never ask:",
        ],
        checklist: [
          "What does a visitor need to know before they’ll get in touch?",
          "What happens on a small phone with a slow connection?",
          "Can search engines and AI tools read the page?",
          "Who’s going to update this in six months, and will they manage without help?",
        ],
      },
      {
        title: "So when should you do it yourself?",
        paragraphs: [
          "If you’re testing an idea, need a page for a weekend event or want to show someone what’s in your head, go for it. It’s quick, it’s cheap and you’ll learn a lot. Bring it along when you talk to a builder too, because it explains what you want better than a long email.",
          "But once the site has to bring in customers, get found and hold up as the business grows, work with someone who knows what they’re doing. They’ll probably be using AI as well. The difference is that they’ll know when it’s wrong.",
        ],
      },
    ],
    cta: {
      title: "Started something with AI?",
      lead: "Send it over, even if it’s half done. We’ll tell you what’s worth keeping and what it needs to go further.",
      label: "Discuss your build",
      service: "design-development",
    },
  },
];
