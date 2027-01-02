// @ts-check
import { defineConfig } from "astro/config";

import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";

import sitemap from "@astrojs/sitemap";
import { existsSync } from "node:fs";
import { site } from "./src/data/site";
import { routePath } from "./src/source/pages";
import { loadSource, sourceContent, sourceRedirects } from "./src/source/load";

/**
 * Isolated previews at /dev, /dev/process and /dev/components.
 * They live in src/dev-pages and are only routed by `astro dev`, so they never
 * reach the production build.
 * @returns {import("astro").AstroIntegration}
 */
function devPreviews() {
  return {
    name: "three-acts:dev-previews",
    hooks: {
      "astro:config:setup": ({ command, injectRoute }) => {
        if (command !== "dev") return;
        injectRoute({ pattern: "/dev", entrypoint: "./src/dev-pages/index.astro" });
        injectRoute({ pattern: "/dev/process", entrypoint: "./src/dev-pages/process.astro" });
        injectRoute({ pattern: "/dev/components", entrypoint: "./src/dev-pages/components.astro" });
      },
    },
  };
}

const { name, url, description } = site;
/**
 * Brand House is "Coming soon": its placeholder page is gone until the case study is ready.
 * The first three blog articles were replaced; each goes to the closest new one.
 */
const ownRedirects = {
  "/work/brand-house": "/work",
  "/blog/test-if-your-team-can-edit-your-website": "/blog/is-your-website-keeping-up-with-your-business",
  "/blog/when-to-fix-move-or-rebuild-your-website": "/blog/is-your-website-keeping-up-with-your-business",
  "/blog/can-buyers-find-you-when-they-ask-ai": "/blog/people-dont-only-google-you-anymore",
};
if (existsSync(".env")) process.loadEnvFile();
const source = await loadSource(process.env, url);
const articleDates = new Map(source?.articles.map(({ values, modifiedAt }) => [`/blog/${values.slug}`, modifiedAt]));

// https://astro.build/config
export default defineConfig({
  // Production origin — used for canonical URLs, OG images and the sitemap.
  site: url,
  redirects: { ...sourceRedirects(source?.redirects ?? []), ...ownRedirects },
  integrations: [
    react(),
    (source?.settings.indexing ?? true) && !source?.staging && sitemap({
      filter: (url) => !source?.pages.some((page) =>
        page.pagePath === routePath(new URL(url).pathname) && (page.noindex || page.offline)),
      serialize: (item) => {
        const edited = articleDates.get(routePath(new URL(item.url).pathname));
        return edited ? { ...item, lastmod: edited } : item;
      },
    }),
    devPreviews(),
    sourceContent(source, { name, url, description }, ownRedirects),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
