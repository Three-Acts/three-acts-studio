# Working on this website

The studio's own website, built to work with Three Acts Source like the [web template](https://github.com/Three-Acts/three-acts-web) does. Its design and most of its words are its own. The [README](README.md) says what comes from Source.

- Before you finish, run `pnpm check`, `pnpm test:source`, `pnpm test:media`, `pnpm build` and `pnpm check:layout`. Then look at the pages you changed in a browser, on a phone width too.
- What connects to Source is in `src/source`. When the template changes how it does something there, bring the change over.
- `vendor` holds the platform's SDK. Replace it with the template's copy to upgrade, and never edit it.
- This repository is public. Nothing secret belongs in it, or in a variable that starts with `PUBLIC_`.

## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
