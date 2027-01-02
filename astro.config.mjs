// @ts-check
import { defineConfig } from "astro/config";

import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";

import sitemap from "@astrojs/sitemap";
import { existsSync } from "node:fs";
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

const url = "https://www.threeacts.dev";
if (existsSync(".env")) process.loadEnvFile();
const source = await loadSource(process.env, url);

// https://astro.build/config
export default defineConfig({
  // Production origin — used for canonical URLs, OG images and the sitemap.
  site: url,
  // Brand House is "Coming soon": its placeholder page is gone until the case study is ready.
  // The first three blog articles were replaced; each goes to the closest new one.
  redirects: {
    ...sourceRedirects(source?.redirects ?? []),
    "/work/brand-house": "/work",
    "/blog/test-if-your-team-can-edit-your-website": "/blog/is-your-website-keeping-up-with-your-business",
    "/blog/when-to-fix-move-or-rebuild-your-website": "/blog/is-your-website-keeping-up-with-your-business",
    "/blog/can-buyers-find-you-when-they-ask-ai": "/blog/people-dont-only-google-you-anymore",
  },
  integrations: [
    react(),
    sitemap({
      filter: (url) => !source?.pages.some((page) =>
        page.pagePath === routePath(new URL(url).pathname) && (page.noindex || page.offline)),
    }),
    devPreviews(),
    sourceContent(source, url),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
