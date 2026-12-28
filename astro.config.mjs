// @ts-check
import { defineConfig } from "astro/config";

import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";

import sitemap from "@astrojs/sitemap";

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

// https://astro.build/config
export default defineConfig({
  // Production origin — used for canonical URLs, OG images and the sitemap.
  site: "https://www.threeacts.dev",
  // Brand House is "Coming soon": its placeholder page is gone until the case study is ready.
  redirects: { "/work/brand-house": "/work" },
  integrations: [
    react(),
    sitemap(),
    devPreviews(),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
