# Site restructure — notes for review

Date: 14 December 2026 · Figma file: Three Acts (`xQ2MKx7KSwS4CS2vxPGLSs`), page **Design**
Restore point: Figma version "Before content + structure restructure (Claude)" (plus your own backup).

This is the companion to the Figma changes. It lists what changed and why, every raw value introduced where the system had nothing suitable, suggested system changes, facts I assumed that you should check, and the SEO/AEO plan for when this goes into code.

---

## 1. What changed, page by page

### Site-wide

- **Navigation:** Work · Services · About · Notes · Start a project. "Portfolio" and "Resources" are gone. About is in the nav because it's now the studio's story and the page that tells search and AI tools who runs Three Acts.
- **Mobile navigation:** the mobile header had no menu, so phone visitors could only reach other pages through the footer.
  - The header now has a menu toggle, and there's a new open state (`Navigation/Header` · Mobile · Menu=Open, `917:1549`).
  - Both states are shown in the frame "Mobile — Navigation" (`917:5046`), at the right end of Version 01.
- **Footer:**
  - New CTA: "What’s the next chapter for your site?"
  - "Book a 20-minute call" is now a text link instead of a second solid button, so the primary action wins.
  - Studio column: Work, About, Notes, FAQ. The Contact column adds "Book a 20-minute call".
  - The footer CTA band is hidden on Contact only, because that page is already the destination.
- **Type hierarchy:**
  - The Home title uses Display (96). Every other page title uses H1 (72), and section titles use H2 (48).
  - Before, page titles were H2, the same size as section titles and smaller than the footer CTA.
- **Page title position:** every page title starts at y=164.
- **Grey hero panel:** used only on pages that introduce the studio and what it offers: Home, Services, the four service pages, Work and About. Pages for reading or doing (Notes, articles, the case study, FAQ, Contact, Policy and 404) open on white.
- **Edges:** the nav, page content and footer now all start at x=88. Before, the nav and footer started at 64.
- **Writing conventions:**
  - Single-sentence titles have no trailing full stop.
  - Buttons are in sentence case.
  - "Coming Soon" pills are gone everywhere.
  - Services always appear in the same order: Design & Development, Platform Migrations, Site Care, Search Visibility.

### Pages

| Page | Frame | What changed |
| --- | --- | --- |
| Home | `433:1336` (+ cookie state `848:34975`) | **Hero:** new headline "Websites that keep up with your business". A strip of six real project screens runs off the right edge, above the fold, using placeholder covers for now. **Removed:** the gradient "One studio for the whole story" section and its 4-feature row. **New order:** Hero → Problem → Services → Work → Process → Results → FAQ. **Problem:** "Your organisation moved on. Your website didn’t." now sits second, on white. **Work:** three equal cards with no "Coming Soon". **Process:** now "Launch day isn’t the ending". **FAQ:** "Who will I be working with?" and "Will we be able to update the site ourselves?" added. The page is about 2,000px shorter (8,134 → 6,100). **Later update (Craig's flow):** Hero → Purpose → Showreel → Services → Work → Process → Results → FAQ. **Purpose** (`559:13373`): "Your business moved on. Your website didn’t." (Craig: "business", not "organisation"), then a 3-line intro, down from 75 words: "The person who could update it left, and your new service never made it onto the page. Anyone comparing you with competitors sees the business you used to be. Three Acts exists to close that gap." **Showreel** (`1054:45594`, layer "Showreel"): a blurred gradient panel with a dot-matrix "3", where a reel goes later. It has no title, because the purpose line leads into it; give it `aria-label="Showreel"`. Four notes, which use the H6 style but should be `h3` elements: Talk to the maker / No account managers or hand-offs. You speak directly with the person designing and building your site. · Not always a rebuild / If a focused fix beats a new site, we’ll say so, even if the job gets smaller. · No finished copy needed / We shape the words and images with you, and flag what’s missing early. · Search basics included / Every build includes basic search setup, so people can find your pages. These replace "One team, end to end" (wrong for a one-person studio), "Progress you can see" (repeated Process) and "Built for how you work" (unbacked integration and template claims). **FAQ:** "update the site ourselves" now says "such as pages, products or memberships". |
| Services | `433:1397` | H1 "Web design, development and care", with the intro in columns 4–5 (no hero button; the nav carries "Start a project"). Each service row now has a three-item "includes" list (a new `Show list` option on `Section/Service Row`) and is in the standard order. The FAQ moved to the service pages. |
| Design & Development | `433:1458` | Hero rebuilt: the title sits at y=164 inside the grey panel, followed by the intro, the CTA plus "See the work", and the art on the right. New "Cost and timeline" section, with an inline link to the Designing Minds shop. New 4-question FAQ. |
| Platform Migrations · Site Care · Search Visibility | `918:19522` · `918:19591` · `918:19660` | **New pages**, built on the same template from `services.ts`, each with cost or timeline and its own FAQ. Answers are not repeated between the long-form text and the FAQ. Search Visibility explains AEO in plain words. |
| Work | `433:1519` | H1 "Selected work" with a new intro in columns 4–5. "Coming Soon" is replaced with "View case study" links, and each project has a sharper one-line descriptor. |
| Case study | `433:1580` | **Brief:** the wrong paragraph (copied from an article) is replaced with the real one, set as a 2+3 brief row with a "Visit the shop" link. **Quote:** Amy van Niekerk's quote closes the page. **Later update:** four case studies in the section "Case Studies [Sub Pages]" (`1085:46468`): Designing Minds `433:1580`, Richard James `1085:46027`, Preflight `1085:46173` and Brand House `1085:46319`. They share one layout, and the copy is in "Case study copy" below. Only Designing Minds has a quote. The other three have no testimonial, so the quote section is removed rather than left empty. |
| About | `806:32026` | Rebuilt as the studio's story in first person: hero "The story so far" with a portrait placeholder, then Where it started, Why Three Acts, Two sides of every site, How I work and What’s next, then the "What you can expect" cards. **Removed:** Team (the component is kept for future hires), Both sides, the process band and the FAQ. |
| Contact | `806:32018`, `909:3066`, `909:3508` | **Removed:** the comparison table ("Why teams choose us"). "What happens next" is now 3 steps, and the "Pick a way in" card that repeated the two entry cards is gone. Copy is now honest about one person. The footer CTA band is hidden. Both modal states are updated to match. |
| FAQ | `433:1702` | Four groups: Getting started, Cost and timelines, Building and moving, Care and search. New questions cover working with Craig, content, location, availability, typical cost, ownership, AEO and what happens after launch. **Four answers are `[Owner to answer]` placeholders.** |
| Notes (was Blog) | `433:1763` | Now "Notes from the studio" on a white page with no grey panel. **Later update:** 3 columns, with card text 416 wide. The link button is hidden, because the whole card is the link, matching the code. A third, planned article covers Search Visibility, the one service without a note: "Can buyers find you when they ask AI?" / "Ask an AI tool what your buyers ask, then check three things on your pages before you write anything new." |
| Article | `433:1824` | Added a byline ("By Craig · [Publish date] · 3 min read"). The empty grey "Takeaway" box is now a short in-article CTA ("What would you like off your plate?"). |
| Policy · 404 | `433:1946` · `433:2007` | Title style and punctuation only. 404 is now "That page isn’t here" and adds a "See the work" button. |

### Case study copy

The first three match `src/data/work.ts` as it stands. Brand House is new and not in the code yet. The fields map to `work.ts`: **Work line** is `line` (Card/Portfolio body on the Work index, 14px, max 480), **Intro** is `summary` (20px at 480 under the title; also the meta description), **Brief** is `brief` (16px at 640) and **Link** is `link`. Every intro is 2 lines and every brief is 3, with no lone words.

| Project | Work line | Intro | Brief | Link |
| --- | --- | --- | --- | --- |
| Designing Minds | CAPS-aligned learning resources | An online shop of printable tests and summaries for Grades 3 to 7. | Designing Minds sells printable tests and summaries for South African learners. A parent shopping for a specific grade, subject or term needs a direct route to the right resource, then a clear way to get the files they bought. | Visit the shop → https://www.designingminds.co.za/shop |
| Richard James | Artist portfolio and custom CMS | A cinematic artist portfolio with a chronological gallery and a custom CMS. | An artist’s site has to do two jobs. Visitors need enough context to move through the work without the interface getting in the way. Editors need a practical way to add work as the portfolio grows. | Visit the site → https://www.richardjamesart.com (new in Figma; add to `work.ts`. The site responded live on 15 Dec 2026.) |
| Preflight | Desktop workspace for AI agents | A desktop workspace where agents research projects and ask before making changes. | Research and decisions are hard to follow if they disappear into a chat. Preflight needed a place for agents to keep working across sessions while giving people a clear point to review proposed changes. | None |
| Brand House | Live brand guidelines for studios | A workspace where studios write brand guidelines and share them as a live guide. | Brand guidelines usually go out as a PDF that’s out of date by the next campaign. Brand House needed one place to write a guide chapter by chapter, name each version and share it with clients and AI agents. | None (no public link) |

**Brand House notes**
- What it does: studios write brand guidelines chapter by chapter, publish and name versions, and share the guide with clients (time-limited invites or a public link) and with AI agents.
- The portfolio shots use **Tidelark**, a demo brand. Say so in the alt text (for example "the demo brand Tidelark"), so nobody reads it as a client.
- If Brand House is your own product rather than client work, open the brief's second sentence with "We built Brand House as one place to…" (still 3 lines). The same check applies to Preflight (section 4).
- With four projects, the Work page meta description needs Brand House (section 5.1). Home's Selected work shows three cards, so choose which three, or add a fourth.

Figma versions saved along the way:
- "Before content + structure restructure (Claude)"
- "Restructure: page builds done (before system fixes)"
- "Restructure: review fixes applied (Claude)" (final, after the review pass; see section 7)

---

## 2. Raw values introduced (verify, then tokenise or replace)

Almost everything is bound to your text styles and variables. These are the exceptions:

| Where (node) | Property | Value | Why | Suggested token or fix |
| --- | --- | --- | --- | --- |
| `Navigation/Footer` › CTA band `792:15802` and Container `29:137` | padding left/right | 88 | Aligns footer content with the page grid (x=88). There's no 88 token. The padding was bound to a 64 token before. | A `layout/page-gutter` token (88 at desktop), used by the footer, the nav and `Section/Layout` |
| `Section/Heading` › Stacked › Title `622:3959` | maxWidth | 1024 (was 640) | 640 was sized for H2. At H1 (72), page titles wrapped onto three lines. Text nodes can't bind maxWidth to a variable. | Same value as `container/max-width/md`. Better: a page-title variant (see section 3). |
| `Section/Heading` › Stacked › Intro `622:3961` | maxWidth | 640 (was 500) | Body-lg intros wrapped after a few words | Same value as `container/max-width/sm` |
| `Section/Heading` › Intro right › Intro `29:51` | width | 486.4 (fixed) | Makes the intro start at x=865.6 (columns 4–5) like a real 3+2 grid. Before, it started at 824. | Turn the variant's Text frame into a 5-column grid (title spans 3, intro spans 2) |
| Home hero strip, 6 `Media/Artwork` per frame | width × height | 474 × 316 | Fills the panel below the hero text at 3/2 | A `hero/strip/height` token, or fill height with the ratio locked |
| `Section/Service Row` list bullets `918:5071`, `918:5075`, `918:5079` | size | 6 × 6 | Matches the existing long-form bullet dot | A `List/Item` component that owns the dot |
| Mobile menu icons `917:100`–`917:102`, `917:1565`, `917:1566` | strokeWeight | 1.5 | Icon stroke; there's no stroke token | `Icon/Menu` and `Icon/Close` components |
| Mobile menu open variant `917:1549` | height | 844 | Phone viewport height | `100dvh` in code |
| Mobile menu rows `917:1569`–`917:1575` | bottom stroke | 1 | Hairline, like the existing FAQ items | `border/width/hairline` |
| About portrait `Media/Artwork` | aspect | 2/1 | A shorter frame so the hero has no empty band beside the text | Replace with the real photo crop |
| Copy | no-break spaces | Home hero intro, the "Whatever chapter your site is in" title, "fixed quote.", Services title ("and care"), a few Contact lines | Stop one-word last lines | In code, `text-wrap: pretty` (body) and `balance` (titles) instead of `&nbsp;` |

Raw values that were already in the file (not introduced here, worth cleaning up):
- `Section/Service Row` › Head gap 10.
- `Card/Service` content padding 18 and body maxWidth 480.
- `Button/Standard` padding 14.
- Footer gaps 12/18/20 and paddings 36/8.
- The Problem section's fixed widths 640/576.
- The `Card/Proof tile` min-height of 420. It's cleared on the case-study quote.
- The "What you can expect" slot gap of 40.
- Unstyled text inside the illustrations (`Media/Process/*`, Platform Migrations art, Contact art, the booking calendar) and the big "404".
- The `navigation/height` token is 64 in Mobile mode, but the header is 56.

---

## 3. Suggested system changes

**Already applied to the main components** (check that you agree):
1. **`Section/Heading`, Stacked:** title max 1024 and intro max 640, as above. The title-to-intro gap is now `spacing/md` (16) instead of `spacing/xs` (8), which was tight under a 72px title.
2. **`Section/Heading`, Intro right:** the intro is fixed to columns 4–5 with a `grid/gap/lg` gap, so section intros line up with the 3+2 grid across the site.
3. **`Section/Hero`, Hug:** the Content slot's top padding is now `spacing/none`, so page titles land at y=164 with no per-page overrides. The four service pages, Services and Work still carry a matching override that you can reset.
4. **`Navigation/Header`, Desktop:** the Bar has 24 of inner padding (`container/padding-inline/sm`), so the logo and links align with the page grid at x=88.
5. **`Navigation/Footer`:** 88 side padding, as in the raw-value table.
6. **`Section/Service Row`:** new `Show list` boolean (default off) that drives a three-item list from the existing `Item 1/2/3` text properties.
7. **`Navigation/Header`:** a menu toggle on Mobile, and a new Mobile · Menu=Open variant. The Mobile variants now use the Mobile modes, so the side padding is 24.

**Suggested, not done:**
- **`Button/Standard`:** wire the `Label#28:0` property to the label text in all 10 variants. Today setting the property changes nothing, and every button shows the right words only because its text was typed in by hand. Also make the default label "Start a project" (it's "Start a Project").
  - I didn't do this, because wiring it can reset every hand-typed label in the file.
  - Do it, then check every button.
- **`Section/Heading`:**
  - Add a page-title variant (H1 title, Body-lg intro, 16 gap). Every page hero overrides H2→H1 and Body→Body-lg on the instance today.
  - Add a "Hero split" variant for Home: Display title in columns 1–3, intro and buttons in columns 4–5. Home's hero is built by hand twice (Home and the cookie state).
  - Its description still mentions "y 212 inside a Hug hero surface". Update it to 164.
- **New components:**
  - `Media/Strip`: the row of covers running off the edge on the Home hero and Work.
  - `Section/Long-form` plus `List/Item`: hand-built on About and the four service pages.
  - `Section/FAQ`: the head plus 2+3 list pattern repeats on seven pages.
  - A `Modal` shell for the two Contact modals.
  - `Icon/Menu` and `Icon/Close`.
  - `Navigation/Menu link`.
- **`Navigation/Footer`:** a `Show CTA` boolean, instead of hiding layers on Contact.
- **`Card/Proof tile`:** drop the fixed 420 min-height, or add a wide layout.
- **`Card/Portfolio`:**
  - Make "View case study" (`Link/Text`) the default action.
  - Make the Actions slot hug its content.
  - Expose Title and Summary as properties.
- **`Link/Text`:** its default label "Start a Project ↗" breaks the sentence-case rule wherever it isn't overridden.
- **`Media/Process/Strategy` art:** it shows "01 / 02 / 03" labels, which read as the step numbers you've ruled out. Consider removing them.
- **Nav current state:** the `Current` property exists, but page instances show none. Set it per page so visitors can see where they are.
- **Text styles were renamed during this session** into groups ("Heading/H1", "Body/lg", "Body/md"…). I didn't ask any agent to do this. Their IDs didn't change, so nothing broke, but if you didn't rename them yourself, check you're happy with the names.

---

## 4. Before launch: facts only you can supply

These are the gaps a buyer (or an AI assistant answering for one) will hit. Where the design shows `[Owner to answer: …]`, the question is right and the answer is missing.

| Priority | Question | Where it shows | What to write |
| --- | --- | --- | --- |
| **High** | What does a typical project cost? | FAQ page (placeholder); Contact FAQ "What does a project cost?" only says "fixed quote" | A "from" figure with currency for a focused site and for a store, e.g. "Focused marketing sites start from R…; online stores from R…". Reuse the same sentence on Contact, the FAQ page and each service page's Cost section. Price is asked five ways on the site and never answered. |
| **High** | Where are you based, and who do you work with? | FAQ page (placeholder) | City and country, and the regions or time zones you take on. Then add it to the About hero ("…a web design and development studio in [city], founded and run by Craig [Surname]"), the Organization markup and the Home meta description. |
| **High** | What happens if you're unavailable? | FAQ page (placeholder) | Your cover arrangement. From a one-person studio, a gap here reads as "no plan". |
| **High** | Who owns the site when it's finished? | FAQ page (placeholder) | Ownership of the site, code, domain and accounts at handover. Worth a "What you can expect" card on About once confirmed. |
| High | How quickly do you handle a care request? | Site Care FAQ (placeholder) | Typical turnaround for a routine request. |
| Medium | How long does a platform move take / how long before search results show? | Not on the site yet | A typical range for each. Add them as FAQ items on Platform Migrations and Search Visibility. |
| Medium | Craig's surname and a photo | About hero (first name only, grey portrait slot) | The surname connects the studio to a named founder for search and AI tools. Ship About with a real photo or remove the slot until you have one, because a grey box beside "You work with me directly" undercuts it. |
| Medium | Which platforms do you build on? | D&D FAQ, FAQ page (answer names none) | Name the ones you actually use. People search "who can move my site from X to Y" by platform name. |
| Medium | Article publish date | Article byline `[Publish date]` | The real date. It also feeds the article's structured data. |
| Medium | Write the third Notes article | Notes (`433:1763`), card 3; not in `src/data/blog.ts` yet | "Can buyers find you when they ask AI?": a test the reader can run, like the team-edit article. Ask an AI tool a real buyer question, then check three things on your pages (found by search, answers buyers want, answers AI tools can quote). Say that spot checks are snapshots, as the Search FAQ does. |
| Check | Founder or co-founder? | About hero ("founded and run by Craig"), Home FAQ ("Craig, the founder of Three Acts") | An earlier About draft said "co-founder". The About band now says "I run Three Acts", which works either way. If co-founder is right, fix the hero and the Home FAQ. |
| Check | "designing for more than seven years, and running client projects for the last four" | About › Where it started | From your message (7–8 years design, about 4 in agency work). Adjust if you want exact numbers. |
| Check | "Do we need our content ready before we start? No…" | D&D FAQ, FAQ page, Home showreel note "No finished copy needed" | Describes you helping shape words and images. Confirm that's how you work. |
| Check | "agree what's included and what it costs, so there are no open-ended hours" | Site Care › Cost | Deliberately avoids "monthly". Confirm your model (retainer, blocks of hours, per request). |
| Check | Brand House: client project or your own product? | Brand House case study (`1085:46319`), Work page | Its brief reads as client work ("Brand House needed…"). If it's yours, use "We built Brand House as one place to…" (see Case study copy). |
| Check | "View case study" on every project | Home Work, Work page | Assumes all three case studies exist at launch. If one won't, drop its link rather than show a dead one. |

**Fix before launch, not later:**
- **The hero strip shows client-like metrics.** The Preflight screenshots are readable above the fold, showing "Halcyon Outdoor… Migration to Webflow", "lifting mobile conversion from 1.9% to 2.8%" and "212 of 268 pages". On a studio site they read as Three Acts results. When you design the hero screens, use Preflight frames with obviously fictional data ("Example Co."), or use only Designing Minds and Richard James in the hero.
- **Preflight's status.** If Preflight is your own product rather than client work, say so on its card ("Our own desktop workspace where AI agents ask before making changes").
- **Results tiles.** "7,400+" sits on a bracketed caption, so it reads as a real figure. Until a verified figure and its label exist, ship Results as Amy's quote only, retitled "Kind words".
- **Case study depth.** The case study is a brief plus image slots; nothing says what was built or what changed. Add two 2+3 rows like The brief:
  - **What we built:** 2–3 sentences covering browsing by grade, subject and term, checkout to download, and how the owner adds resources, with an inline link to Design & Development.
  - **The result:** one verified outcome, or leave the row out.

---

## 5. SEO and AEO plan

The content changes do most of the work. Every page now opens by saying what it is, each service page covers who it's for and how cost works in plain sentences, and the FAQ answers lead with the answer. The rest is implementation, plus the facts in section 4.

### 5.1 Page titles and meta descriptions

`BaseLayout` renders `{title} · Three Acts`, so pass only the part before the dot. Two code changes are needed for these to take effect:
- **Home title and tagline:** `site.tagline` feeds both the Home `<title>` and the footer line. Set `site.tagline` to "Websites that keep up with your business", to match the footer in Figma, and give Home its own title ("Web design and development studio").
- **Service page titles:** service pages pass `service.title`, the H1, as the `<title>`. Add a `metaTitle` field in `services.ts` for the titles below.

| Page | `title` | `description` (aim for ≤ 155 characters) |
| --- | --- | --- |
| Home | Web design and development studio | Three Acts designs and builds websites and online stores your team can run on its own, plus platform moves, site care and search visibility. |
| Services | Web design, development and care | Website design and development, platform migrations, ongoing site care and search visibility, each starting with a fixed quote. |
| Design & Development | Website design and development | Marketing sites, catalogues and online stores your team can update on its own. Fixed quote; a focused site typically takes 3 to 6 weeks. |
| Platform Migrations | Website platform migration | Move to a platform that fits, with a redirect map for important links, tested workflows and a fallback plan. Fixed quote before anything moves. |
| Site Care | Website maintenance and site care | Updates, fixes and small improvements for your website, even if someone else built it. Agreed scope and cost, with no open-ended hours. |
| Search Visibility | SEO and AEO for websites | Help buyers find the pages that matter in search and AI tools: technical SEO, clearer answers and answer engine optimisation (AEO). |
| Work | Website and online store projects | An online store for learning resources, an artist portfolio with a custom CMS, a desktop workspace for AI agents and live brand guidelines for studios. |
| Case study | {Client}: {line}, e.g. "Designing Minds: online shop for CAPS-aligned resources" | The brief and what was built, in one sentence. |
| About | About the studio and its founder | Three Acts is a web design and development studio founded and run by Craig [Surname]. Why it exists, how it works and what to expect. |
| FAQ | Frequently asked questions | Straight answers about website costs, timelines, platforms, site care and search visibility. |
| Notes | Notes from the studio | Practical ideas for making your website easier to use, easier to run and easier to find. |
| Contact | Start a project | Book a 20-minute call or send us your project, and hear back within two working days. |

**Notes URL:** the code still has `/blog` and titles the page "Blog", while the nav now says Notes. Either move to `/notes` with 301 redirects from `/blog/*`, or keep `/blog` on purpose and only change the label.

### 5.2 Structured data (JSON-LD)

What exists today: a `ProfessionalService` object on every page, and `FAQPage` on Home.

- **Organization / ProfessionalService:**
  - `founder` (a `Person`: Craig [Surname], `jobTitle` "Designer and developer", `url` /about, `sameAs` LinkedIn).
  - `sameAs` (LinkedIn, X), `areaServed`, and `address` (city and country).
  - Keep `name` exactly "Three Acts" everywhere; "3Acts" is the wordmark only.
- **Service** on each service page: `name`, `description`, `provider` → the organisation, `serviceType`, `areaServed`.
- **FAQPage:**
  - **Mark each question up once across the site.** Google's guideline is to mark up only one instance of a repeated question and answer. Put service questions on their service page and the rest on the FAQ page.
  - **Drop FAQPage from Home,** because Home repeats FAQ-page questions.
  - **Expectations:** since 2023 Google shows FAQ rich results only for authoritative government and health sites. The payoff is machine readability for search and AI tools, not expanding answers in search results.
- **BlogPosting** on articles: `headline`, `author` (the Person), `datePublished`, `dateModified`, `image`. **Leave it out until the article has a real date.**
- **BreadcrumbList** on service pages, case studies and articles.
- **CreativeWork** on case studies, with `about` → the client and `creator` → the organisation.

### 5.3 Make the site easy for AI tools to read

- **llms.txt:** add `/llms.txt`, a short Markdown summary covering who Three Acts is (with location and founder), the four services with one line each, and links to the service pages, FAQ, About and Work. Optionally add `/llms-full.txt` with the service pages' long-form text.
- **Self-contained answers:** each FAQ answer and long-form section should make sense if quoted alone. The new copy follows this; keep it that way when editing.
- **Headings:** one `<h1>` per page (the page title), then real order:
  - Long-form subheads ("Who it's for", "Where it started") and "Common questions" are **h2**, because there's no section title above them.
  - FAQ questions are **h3**.
  - In Figma, "H1/H2/H3" are text styles, not heading levels.
- **FAQ answers in the HTML:** render them in the page, not only on click, so crawlers and AI tools can read them. `<details>` is fine.
- **Internal links:** with "More services" deliberately removed, links inside the copy are the only route between service pages apart from the nav and footer.
  - **Descriptive anchors:** use the row or card title as the link instead of four "View service" and three "View case study" links. Search and AI tools weigh link text.
  - **Links to add in the copy:**
    - D&D "Hand over a site you can run" → Site Care
    - the Platform Migrations rankings answer → Search Visibility
    - "Is search setup included in a new build?" → Design & Development
    - the case study → Design & Development
    - FAQ page answers → their service pages
- **Platform names:** name the platforms you work with on D&D and Platform Migrations once you confirm them (section 4).
- **Articles:** keep real dates (published and updated) and an author line on each one.
- **Never ship placeholders:** make the build fail on any copy containing `[Owner` or `[Publish`, so placeholder answers can't reach the HTML, llms.txt or structured data.

### 5.4 Technical checks before launch

- Sitemap includes the four service pages, case studies and articles (`@astrojs/sitemap` is installed; confirm the output).
- Every image has descriptive `alt` text (the work data already does this well).
- Redirects for any URLs that change (`/blog` → `/notes` if you move it).
- Mobile menu shipped (see section 6). Without it, Google's mobile-first crawl and real visitors only reach other pages through the footer.

---

## 6. Code follow-ups (not done; design first)

- **Mobile menu:** build the new `Navigation/Header` Mobile · Menu=Open variant. The live site currently hides all nav links under 768px with no toggle.
- **Nav labels and order:** `src/data/site.ts` `nav` → Work, Services, About, Notes.
- **Footer:** column labels (Work, About, Notes, FAQ; Contact adds "Book a call"), CTA copy, secondary action as a text link.
- **Data:** new copy for Home, Services, About, Contact and FAQ in `src/data/*.ts`; new `Cost and timeline` sections and per-service FAQs in `services.ts`; remove the About team/FAQ, Services FAQ and comparison table. Add Brand House to `work.ts` (copy in Case study copy, section 1) and give Richard James `link: { href: "https://www.richardjamesart.com", label: "Visit the site" }`. The Work page code still says "Selected work. Three builds, three problems." and lists three projects in its intro and meta description, so update those too. Replace the "One studio for the whole story" section with the untitled Showreel panel and its four notes (see the Home row); the third Notes article goes into `src/data/blog.ts` once written.
- **Type scale:** page titles move from H2 (48) to H1 (72); the Home title to Display (96).

## 7. Review log

Two independent reviewers checked every frame after the build: one for copy, SEO and AEO, the other for layout and system consistency. I applied what they found unless the row says otherwise. Figma version: "Restructure: review fixes applied (Claude)".

### Copy, SEO and AEO

| Finding | What I did |
| --- | --- |
| Price is asked five ways and never answered; timelines missing for three services | **Needs you.** Section 4 lists the figures to supply. Added "How quickly do you handle a request?" to Site Care as a placeholder. |
| The Preflight screenshots in the hero read as client results; "7,400+" reads as a real figure | **Needs you.** Section 4: fix when you design the hero screens, and ship Results as the quote only until there's a verified figure. |
| "You work directly with the person who builds it" repeated six times | Contact intro now gives the reply time instead. Removed from About › What's next and from the FAQ answer's ending ("no account managers or hand-offs at any stage"). It stays in the About hero and the FAQ answer. |
| Service FAQs repeat the long-form text | Site Care: cut the "scoped separately" repeat and replaced the duplicate question. Platform Migrations: rewrote the redesign answer. Search Visibility: deleted the guarantee paragraph from the long-form and moved its last line into the FAQ answer. |
| FAQ answers don't lead with the answer | Rewrote "update the site ourselves" (Home, D&D, FAQ), "lose our search rankings" (Platform Migrations, FAQ; now one wording) and "What is AEO?" (Search Visibility, FAQ). |
| Service pages never use the words their titles target | Rewrote all four hero intros to say "websites", "website maintenance", "SEO and answer engine optimisation (AEO)". Services bullet "Technical search fixes" → "Technical SEO fixes". |
| No location, surname or audience anywhere | **Needs you.** Section 4. |
| FAQPage markup plan broke Google's "mark up once" rule; placeholders could ship | Rewrote 5.2 (one instance per question, drop it from Home) and added a build check for `[Owner` / `[Publish` to 5.3. |
| Title plan errors (tagline feeds the footer, `service.title` is the H1, missing rows, long descriptions) | Rewrote 5.1. |
| Case study proves nothing yet; Work intro over-promised | Work intro now reads "Each case study covers what it needed and how we designed and built it." The two new case-study rows are in section 4 (they need real content). |
| Heading levels and internal links | Rewrote the headings and links bullets in 5.3. |
| Services rows repeat Home word for word | **Not done.** Do it when you add the "from" price to each row (section 4). Replace each summary with that service's "Who it's for" opening. |
| Slips: "build it with you", "A few lines is", "more of them", "Google analytics", footer "Book a call", full stops inside quotes | Fixed (Contact × 3 frames, form modal, Home Problem, Privacy, footer component, Search Visibility). |
| About portrait is a grey box beside "You work with me directly" | **Needs you.** A real photo, or remove the slot before launch. |

### Layout and system

| Finding | What I did |
| --- | --- |
| Modal scrim stopped at y≈813; the page below showed undimmed | Each overlay is now an absolute layer on top of its whole frame, including the footer. The modal sits centred in a 900 viewport (raw top padding 150 / 200). |
| Five frames "1,434–1,436 wide" | **Not a defect.** All five are 1,440. The reviewer measured a scaled render. |
| Home Process intro off the grid (x 914 → 1389) | The Intro right title had a stale fixed width. Reset it to fill; the intro now sits at 865.6 → 1352. |
| Process column 1 looked inset with nothing behind it | Gave column 1 the same left rule as columns 2 and 3, so all three read as ruled columns starting at the title edge. **Check you're happy with the rule at x 88.** |
| Hero-to-content spacing varied (52 / 64 / 96 / 152 / 200) | One rule now: **96 between a page hero and the next section** (FAQ, Policy and Notes heroes lose their bottom padding; Notes, Services and Work first sections start at 96). Content that belongs to the hero itself (Contact's two cards, the case-study cover, the article cover) stays at the standard 48 heading-to-content gap. |
| Form modal had a hollow column, with the "Rather talk?" divider pinned to the bottom | Both modals now place the divider 48 under the details list. |
| "Send us your / project" orphan | Non-breaking space: now "Send us / your project". "Book a / 20-minute call" left as is (balanced). |
| FAQ lists end open on the service pages and Contact | Every FAQ list now closes with the same bottom rule as Home (7 lists). |
| Services and Work heroes use half the grey panel | Both now use Section/Heading **Intro right**: title in columns 1–3, intro in columns 4–5. Services is bottom-aligned (its 2-line title is taller); Work is top-aligned so its 1-line title stays at y 164. **Services' hero button is removed**: the nav's "Start a project" sits right above it, and the page ends with the CTA band. |
| Contact cards read as illustrations, not actions | **Not done, your call.** Adding buttons or arrows adds elements. Option: the canonical buttons inside each card, or an arrow on each title row. |
| Mobile closed bar used a Secondary button | Now Primary in the Navigation/Header Mobile · Closed variant, matching desktop and the open menu. |
| Case-study brief ran 105 characters a line | Capped at 640 (`maxWidth` on the text). |
| Case-study quote tile had a stroke | Removed (instance override). |
| About hero: dead space under the intro | Title stays at y 164; the intro's last line now sits on the portrait's bottom edge. The portrait stays 2:1, which keeps the hero short; switch to the 3/2 artwork if you want a true portrait crop (+~80 height). |
| Home services cards off the 5-column grid (798/458) | The grid is now 5 equal columns, 8 gap: 3+2 then 2+3 (755.2 / 500.8), the same proportions as Contact's cards. |
| Cookie banner sits 2px under the hero screens | **Not changed.** The banner is pinned 32 from the bottom of a 900 viewport; the screens ending there is a coincidence of this frame height. On the live site it floats over whatever is behind it. |

### Raw values added in this pass

- Modal overlay top padding: 150 (form), 200 (booking). Centres the modal in a 900 viewport. Better as a real `Modal` component (section 3).
- Case-study brief `maxWidth` 640: the same 640 reading measure used elsewhere. Worth a `size/measure` token.

### Suggested system change from this pass

- **Section/Heading Intro right:** add an optional Actions slot under the intro (Stacked and Action right have one; Intro right doesn't), plus an alignment option (top / bottom). That would let page heroes, including Services, carry a button in columns 4–5 the way Home's hero does, without one-off frames.

