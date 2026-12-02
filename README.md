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

Conversion events are pushed to `window.dataLayer` (GTM) and dispatched as DOM events:
`enquiry_open` (with `source`: header / hero / final-cta / footer / deep-link) and `enquiry_submit`.
`/#start-project` deep-links straight into the form — use it in emails and ads.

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
