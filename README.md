# Three Acts Studio — website

Astro 7 + React islands + Tailwind CSS 4 + Base UI + Motion. Built from the Three Acts Figma file
(Home, Services, Portfolio, Resources, About, FAQ, Contact, policies and the Components page).

```sh
pnpm install
pnpm dev        # http://localhost:4321
pnpm build      # static site in dist/
pnpm check      # type-check .astro + .ts/.tsx
```

## Configuration

| What | Where |
| --- | --- |
| Site name, email, URL | `src/data/site.ts` |
| Where "Start a project" submissions go | `PUBLIC_ENQUIRY_ENDPOINT` in `.env` (see `.env.example`). With no endpoint the visitor gets a prefilled email draft. |
| When a 20-minute call can be requested | `src/data/booking.ts`: the call times and closed days. Replace `openSlots` to read a calendar API. The chosen time goes to the same endpoint, in `message`, with the topic `20-minute call`. |
| Production domain (canonical, sitemap, OG) | `site` in `astro.config.mjs` |

The dedicated contact page is `/contact`; the homepage enquiry dialog and `/#start-project` remain supported. With no form endpoint, the site clearly switches to a prefilled email draft. This is not a submitted lead.

## Content from Source

Blog articles, FAQs, testimonials, media files, page settings and site settings are edited in [Three Acts Source](https://source.threeacts.dev) once `CONTENT_SOURCE` is set (see `.env.example`). Services, case studies and the other words and layout are in this repository.

- A build reads what Source has published. Until Source has an article, the website shows the ones in `src/data/blog.ts`. FAQs work the same for each place that shows them, so the first question added for a place replaces all of its questions in the code. Testimonials fall back to `src/data/testimonial.ts`. When Source can't be reached, the build fails and the website stays as it was.
- `src/source/setup.json` has the collections to create in Source. `node scripts/source-rows.ts custom-articles`, `custom-faqs` or `custom-testimonials` prints what the code has as rows for its `import_items` tool.
- Each build writes `/three-acts-publication.json`, or `/three-acts-staging.json` on staging, so that Source can tell which version is live.
- [Connect this website to Source](docs/connect-to-source.md) has the steps for setting this up.
- Redirects from Source are real HTTP redirects. The build writes them to `.vercel/output`, as in the [web template](https://github.com/Three-Acts/three-acts-web#publish-redirects).
- Site settings: turning off search engine indexing hides every page and leaves out the sitemap and `llms.txt`. The AI crawler choices go in `robots.txt`. The default sharing image, favicon, Twitter handle and sitewide schema are used when they are filled in. The site name and title template stay in `src/data/site.ts`.
- On Vercel, each build takes a picture of the home page, `/three-acts-thumbnail.jpg`, which Source shows for the website. Try it with `THREE_ACTS_THUMBNAIL=1 pnpm build`.
- Forms on staging open an email draft, so a test never becomes an enquiry.

## Google Tag Manager and enquiry measurement

- Add the studio web container's public `GTM-…` ID as `PUBLIC_GTM_ID` in the desired Vercel environment, then rebuild. Leave it unset until the container and privacy copy have been reviewed. This ID is public; never put an API secret into a `PUBLIC_` variable. The site loads Tag Manager only after the visitor allows analytics. Advertising consent stays denied; don't enable ad tags without a separate approved consent setup.
- Add the studio's GA4 Google tag to that container, plus one GA4 event tag that forwards every event below: event name `{{Event}}`, a custom-event trigger matching their names, and one Data Layer Variable per parameter. Don't also keep a separate `generate_lead` tag, or each lead counts twice. Turn off GA4 enhanced-measurement scrolls and outbound clicks, which the site sends itself, form interactions and user-provided data collection (the Cookies and Privacy pages promise that form details are not sent). Never send field values, mailto URLs or contact query strings.
- GA4 key event: `generate_lead` only. The other events are diagnostics, not leads. Register `enquiry_source`, `enquiry_type`, `enquiry_method`, `item_type`, `item_name`, `placement`, `percent`, `link_text` and `outbound` as event-scoped custom dimensions, or reports can't show them. Verify in Tag Assistant and GA4 DebugView before publishing the workspace or using it in ad optimisation.

| Data-layer event | When | Parameters |
| --- | --- | --- |
| `enquiry_open` | Enquiry overlay opens, or a link that opens it is clicked | `enquiry_source`, `enquiry_type` (`project`, `call`) |
| `enquiry_form_start` | First form focus per open | same |
| `call_time_select` | A call time is picked | same |
| `enquiry_error` | The endpoint refused or timed out | same |
| `enquiry_email_click` | Email link clicked or a draft opens, never a lead | same (`enquiry_type` is `email` for a plain link), `enquiry_method` |
| `generate_lead` | Configured form endpoint accepts a valid submission, once per submission | same, `enquiry_method` |
| `select_content` | Link to a service, case study or article clicked | `item_type`, `item_name` (slug), `placement` (section id, `header`, `menu`, `footer`) |
| `faq_open` | A question is opened | `item_name` (question), `placement` |
| `section_view` | A section with an id reaches the middle of the screen, once per page view | `item_name` (section id) |
| `scroll` | 25%, 50%, 75% and 90% of a page is reached | `percent_scrolled` |
| `click` | Any link or button, for Source's Clicks report | `link_text`, `link_url` (without its query), `outbound` |
| `media_start`, `media_progress`, `media_complete` | Showreel or voice message played; progress at 25, 50 and 75 | `item_type` (`video`, `audio`), `item_name`, `percent` |

Page and media events live in `src/lib/site-tracking.ts` and need no markup. Nothing is sent before the visitor accepts analytics. GA4 itself adds page views and campaign tags (UTM).

### Studio forms

The Source endpoint is https://api.threeacts.dev/api/forms/submit. Use it only with PUBLIC_WORKSPACE=three-acts-studio and PUBLIC_SITE=studio. Confirm the Inquiry inbox and its notification recipients in Source before changing PUBLIC_ENQUIRY_ENDPOINT. Existing deployments using /api/enquiries keep the email delivery flow. Each build renders the privacy notice for its selected endpoint.

Project enquiries and requested calls use the SDK inquiry schema. Services, call time, current site, page path and opener stay with the message. The same answers reuse the same idempotency key on retry. Only a confirmed receipt fires generate_lead. The SDK form events use the constant content ID inquiry. A call remains a request for a time. No slot is reserved.

The SDK reads published analytics settings. An empty first configuration falls back to the verified PUBLIC_GTM_ID. Only GTM-MG25X7R8 can load, only with consent, and never from a staging snapshot. In Source select Google Tag Manager and Ask visitors first. The reports property and the tracking container are separate settings.

## Studio Assets

The public film and audio URLs live in Showreel.astro and proof.ts. The build matches the other published graphics and clips by their exact paths in src/source/media.json. The originals stay in the repository for local rendering and as the source for smaller responsive sizes.

To change a file, open the Studio workspace in Source, select the existing file in Assets and choose Replace. Check the staging build, then publish. The website asks the SDK for approved replacements from the same publication as the articles. Staging reads only its reviewed snapshot. Replacing a picture regenerates its smaller sizes from the new file. Keep the same crop and use WebP, JPEG, PNG or AVIF for responsive pictures. Update the captions or audio timing in the repository when the recording changes.

When adding or rebuilding a graphic, add its new Astro output path and corresponding Studio asset path to the manifest. Only the largest size of each picture needs an entry. Verify desktop, mobile, social links and playback before release. Keep any file referenced by the website even when the Assets screen shows no CMS record using it.

## Design tokens

Figma variables live in `src/styles/global.css` as semantic CSS custom properties, exposed to Tailwind:

| Figma | Tailwind |
| --- | --- |
| text/primary · secondary · muted · inverse | `text-fg` · `text-fg-muted` · `text-fg-subtle` · `text-fg-inverse` |
| background/default, surface/default · subtle · strong | `bg-canvas`, `bg-surface` · `bg-surface-subtle` · `bg-surface-strong` |
| border/subtle · strong | `border-line` · `border-line-strong` |
| accent/default · on-accent | `bg-accent` · `text-on-accent` |
| spacing/2xs → 3xl (4 → 64) | Tailwind's 4px scale: `1 2 3 4 6 8 12 16` |
| radius/xs → 2xl | `rounded-xs` (2) … `rounded-2xl` (24) |
| Display · H1–H6 · Body-lg · Body · Body-sm · Label · Eyebrow | `text-display`, `text-h1` … `text-eyebrow` (responsive: Mobile < 768, Tablet 768–1279, Desktop ≥ 1280) |
| Elevation/button-primary · xs | `shadow-button` · `shadow-xs` |

Section themes (`<Section theme="surface" | "dark">`) remap the semantic colours, so components never
hard-code light/dark values.

## Structure

```text
src/
  components/
    ui/              Shared design-system components, one per Figma role:
                     Button, Section, HeroSurface, SectionHeading, CtaPanel, FaqList/FaqItem,
                     ServiceArt, ServiceCard, ServiceRow, TextCard, Artwork, PortfolioCard, LongForm
    site/            Header, Footer, EnquiryDialog, Analytics
    home/            One component per homepage section (Hero, Statement, Services, Process, Work, Proof)
    services/        ServiceHero (service detail heading + artwork)
    blog/            ArticleCard, BlogCover (article covers), ArticleArtwork (previews only)
    legal/           PolicyLayout, PolicySection
    illustrations/   process/* animated process illustrations
    motion/          useCardActive (hover / in-view / reduced-motion), Stage (pixel-exact scaling)
  data/              site, services, work, blog, faq, proof — shared content; one-off section copy sits in its page
  pages/             Home, services/, work/, blog/, about, faq, contact, policies, 404
  dev-pages/         Isolated previews at /dev, /dev/process and /dev/components (dev only)
```

## Adding content

- Case study or article: add an entry to `src/data/work.ts` or `blog.ts`; the index page, detail route and
  long-form body (`ui/LongForm`) pick it up. Home's work cards are a hand-picked list with their own one-line
  copy in `components/home/Work.astro`, and an article's cover is a wide and a 3:2 picture in `src/assets/blog`. In Source, choosing either
  of them from Assets as the cover picture shows both. Any other picture is cropped to fit.
- Service: add it to `src/data/services.ts` (detail route, footer and enquiry topics follow), then place it
  in the Services page `order`, the Home bento in `components/home/Services.astro`, and give it art in
  `ui/ServiceArt.astro`.
- New sections: compose `Section` + `SectionHeading` + the matching card component; use layout variants
  and props rather than new near-duplicate components. `/dev/components` shows every variant.
- Enquiry links go to `/contact?from=<source>` (CTA panels add `#enquiry`). Plain links carry
  `data-enquiry-link="<source>"`; a button that should open the dialog on Home carries `data-enquiry` with
  `data-enquiry-source="<source>"`; "Email us" links carry `data-enquiry-email="<source>"`. Add any new
  source to `src/lib/enquiry-tracking.ts`.

## Studio pages in Source

The Astro build writes `/three-acts-pages.json` from the public defaults in `BaseLayout`.
In Source, open Pages and choose Refresh routes after deploying a route change. A page under
**Needs settings** is live with its website defaults. Save settings and publish through Source
to override search or sharing metadata. Page layout and body copy remain in Astro.
Blog posts are edited under CMS → Articles and use the `/blog/` detail route.

Production reads published page settings through the SDK. Staging reads the reviewed snapshot.
Run `pnpm test:source` and build before releasing. Check that the route manifest covers all
code-defined pages and excludes redirect stubs, the error page and individual blog posts.
