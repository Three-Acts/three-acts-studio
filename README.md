# Three Acts Studio — website

Astro 7 + React islands + Tailwind CSS 4 + Base UI + Motion. Built from the Three Acts Figma file
(Home, Services/Process motion storyboards, Showreel).

```sh
pnpm install
pnpm dev        # http://localhost:4321
pnpm build      # static site in dist/
pnpm check      # type-check .astro + .ts/.tsx
```

## Configuration

| What | Where |
| --- | --- |
| Site name, email, URL, reply promise | `src/data/site.ts` |
| Where "Start a project" submissions go | `PUBLIC_ENQUIRY_ENDPOINT` in `.env` (see `.env.example`). The form POSTs JSON `{ name, email, company, topics[], message, source, page }`. Without it, the form opens the visitor's email app with the message pre-filled. |
| Production domain (canonical, sitemap, OG) | `site` in `astro.config.mjs` |

The dedicated contact page is `/contact`; the homepage enquiry dialog and `/#start-project` remain supported. With no form endpoint, the site clearly switches to a prefilled email draft. This is not a submitted lead.

## Google Tag Manager and enquiry measurement

- Add the studio web container's public `GTM-…` ID as `PUBLIC_GTM_ID` in the desired Vercel environment, then rebuild. Leave it unset until the container and privacy copy have been reviewed. This ID is public; never put an API secret into a `PUBLIC_` variable. The site loads Tag Manager only after the visitor allows analytics. Advertising consent stays denied; don't enable ad tags without a separate approved consent setup.
- Add the studio's GA4 Google tag to that container. Set GA4 event triggers on the exact custom events below and send `enquiry_source` and `enquiry_method` through Data Layer Variables if useful. Review GA4 enhanced-measurement form interactions and remove duplicate key events. Do not collect field values, mailto URLs, or contact-query strings as tracking data. Use a privacy-reviewed page URL/referrer configuration and disable user-provided data collection unless specifically approved.
- GA4 key event: `generate_lead` only. The other events are diagnostics, not leads. Verify in Tag Assistant and GA4 DebugView before publishing the workspace or using it in ad optimisation.

| Data-layer event | When |
| --- | --- |
| `enquiry_open` | Enquiry dialog opens or a tagged link opens the contact section |
| `enquiry_form_start` | First form focus per visit/open |
| `enquiry_email_click` | Email link clicked or a draft opens, never a lead |
| `generate_lead` | Configured form endpoint accepts a valid submission, once per submission |

The public endpoint must accept the documented JSON, validate input server-side, rate-limit or otherwise defend against spam, and return 2xx **only after** delivery or durable recording is accepted. Configure HTTPS and CORS for the studio origin if it is external. Smoke-test actual inbox receipt independently, endpoint failures, duplicate submits, and the no-endpoint draft path. Cloudflare Email Routing forwards inbound mail only; it does not provide the site's form endpoint.

## Production media CDN

Set `PUBLIC_MEDIA_CDN=1` in production to serve the public, verified images and showreel from Cloudflare R2 at `media.threeacts.dev`. Fonts and application bundles remain first-party. Development and preview use local media; production falls back to the site origin for unlisted or changed assets.

When updating media, build without the flag, upload the new outputs to `three-acts-studio` under versioned keys, verify them over HTTPS (including MP4 range responses), and update `scripts/media-cdn.manifest.json` with the built path, R2 key and SHA-256. Leave the files in the repository and build output for future edits and local fallback. Do not add unpublished originals or client media outside the public site.

## Design tokens

Figma variables live in `src/styles/global.css` as semantic CSS custom properties, exposed to Tailwind:

| Figma | Tailwind |
| --- | --- |
| text/primary · secondary · inverse | `text-fg` · `text-fg-muted` · `text-fg-inverse` |
| background/default, surface/default · subtle · strong | `bg-canvas`, `bg-surface` · `bg-surface-subtle` · `bg-surface-strong` |
| border/subtle · strong | `border-line` · `border-line-strong` |
| accent/default · on-accent | `bg-accent` · `text-on-accent` |
| spacing/2xs → 3xl (4 → 64) | Tailwind's 4px scale: `1 2 3 4 6 8 12 16` |
| radius/sm · md | `rounded-sm` (4) · `rounded-md` (8) |
| H1 · H2 · H3 · H5 · H6 · Body-lg · Body · Body-sm · Label · Eyebrow | `text-h1` … `text-eyebrow` |
| Elevation/button-primary · xs | `shadow-button` · `shadow-xs` |

Section themes (`<Section theme="surface" | "dark">`) remap the semantic colours, so components never
hard-code light/dark values.

## Structure

```text
src/
  components/
    ui/              Button, Section, SectionHeader, Showcase (the "TX" photo + glass device treatment)
    site/            Header, Footer, EnquiryDialog (Base UI Dialog + Form + Field + CheckboxGroup)
    home/            One component per homepage section
    showreel/        "One studio" showreel (Motion)
    illustrations/   services/* and process/* animated illustrations (hover on desktop, auto-play on touch)
    motion/          useCardActive (hover / in-view / reduced-motion), Stage (pixel-exact scaling)
  data/              site, services, faq, proof — page copy lives here, not in markup
  pages/
    index.astro
    dev/             Isolated previews of each animation (noindex, excluded from sitemap & robots)
```

## Building the next pages

- Service pages: `src/data/services.ts` already has slugs; add `src/pages/services/[slug].astro` and reuse
  `Section`, `SectionHeader`, the matching illustration and `FinalCta`. Then make the homepage cards link to them.
- Work / case studies: `Showcase` renders the same device treatment at any size; move `cases` from
  `components/home/Work.astro` into a content collection when case-study pages arrive.
- Articles: add a content collection and a simple `Section`-based layout; the type scale is ready.
