import { studioContainer } from "./analytics.ts";
import { applyStudioMedia, approvedMedia, studio } from "./media.ts";
import { readPages, removeOfflinePages, writePageList, type Pages } from "./pages.ts";
import { writeFile } from "node:fs/promises";
import { ApiRequestError, createApiClient } from "@three-acts/sdk";
import { createPublishedContent, type RedirectRule } from "@three-acts/sdk/content";
import type { CmsRecord } from "@three-acts/sdk/cms";
import type { AstroIntegration } from "astro";

type Marker = { site: string; revision: string; featureDigest: string; canonicalOrigin?: string };
type Snapshot = { media?: Record<string, string>; site: string; revision: string; collections: Record<string, CmsRecord[]>; redirects: RedirectRule[] };
type Env = Record<string, string | undefined>;

export type SourceContent = {
  articles: CmsRecord[];
  /** What editors saved for the pages in the code, by path. */
  pages: Pages;
  /** Where a page's title goes in the browser's title, such as "%s · Three Acts". Empty for the one in the code. */
  titleTemplate: string;
  redirects: RedirectRule[];
  staging: boolean;
  container: string;
  media?: Parameters<typeof applyStudioMedia>[1];
  /** Writes the files that tell Source which version this build shows and which pages it has. */
  finish(output: URL, built: readonly string[], titleTemplate: string): Promise<void>;
};

const articles = "custom-articles";

const titleTemplate = (settings: CmsRecord | undefined) => {
  const template = settings?.values.titleTemplate;
  return typeof template === "string" && template.includes("%s") ? template : "";
};

/** A build asks again when the API doesn't answer, so one lost connection can't stop a release. */
const patientFetch: typeof fetch = async (input, init) => {
  for (const wait of [500, 1500, 3000]) {
    const response = await fetch(input, init).catch(() => undefined);
    if (response && ![502, 503, 504].includes(response.status)) return response;
    await new Promise((resolve) => setTimeout(resolve, wait));
  }
  return fetch(input, init);
};

/** Reads what Source has published for this website. Without CONTENT_SOURCE the website shows the text in its own code. */
export async function loadSource(env: Env, siteUrl: string, request: typeof fetch = patientFetch): Promise<SourceContent | undefined> {
  const mode = env.CONTENT_SOURCE?.trim();
  if (!mode) return;
  if (mode !== "api" && mode !== "staging") throw new Error(`Unknown CONTENT_SOURCE "${mode}". Use "api" or "staging", or leave it out.`);
  const { API_ORIGIN: origin, PUBLIC_WORKSPACE: workspace, PUBLIC_SITE: site } = env;
  if (!origin || !workspace || !site) throw new Error("Set API_ORIGIN, PUBLIC_WORKSPACE and PUBLIC_SITE to read from Source.");
  const identity = `${workspace}/${site}`;
  const { apiFetch } = createApiClient({ baseUrl: `${origin}/api`, workspace, site, fetch: request });

  if (mode === "staging") {
    if (!env.STAGING_CONTENT_SECRET) throw new Error("Set STAGING_CONTENT_SECRET for staging.");
    const snapshot = await apiFetch<Snapshot>("/site/staging", {
      credentials: "omit",
      cache: "no-store",
      headers: {
        "x-staging-secret": env.STAGING_CONTENT_SECRET,
        ...(env.VERCEL_DEPLOYMENT_ID && { "x-staging-deployment": env.VERCEL_DEPLOYMENT_ID }),
      },
    });
    if (snapshot?.site !== identity || !snapshot.revision || !snapshot.collections) throw new Error("Source sent staging content for another website.");
    return {
      articles: snapshot.collections[articles] ?? [],
      pages: readPages(snapshot.collections["page-settings"] ?? []),
      titleTemplate: titleTemplate(snapshot.collections["site-settings"]?.[0]),
      redirects: snapshot.redirects ?? [],
      staging: true,
      container: "",
      media: snapshot.media ?? {},
      finish: (output) => write(output, "three-acts-staging.json", { site: identity, revision: snapshot.revision }),
    };
  }

  const readMarker = async () => {
    const marker = await apiFetch<Marker>("/site/revision", { cache: "no-store" });
    if (marker?.site !== identity || !marker.revision) throw new Error("Source didn’t return this website’s published version.");
    if (marker.canonicalOrigin && marker.canonicalOrigin !== siteUrl) {
      throw new Error(`Source expects this website at ${marker.canonicalOrigin}, but it is built for ${siteUrl}.`);
    }
    return marker;
  };
  const marker = await readMarker();
  const client = createPublishedContent({ origin, workspace, site, fetch: request });
  const list = (collection: string) => client.listRecords(collection).catch((error: unknown) => {
    // The collection isn't set up in Source yet. Any other failure stops the build.
    if (error instanceof ApiRequestError && error.status === 404 && error.code === "not_found") return [];
    throw error;
  });
  const [records, pageRecords, redirects, settings] = await Promise.all([
    list(articles),
    list("page-settings"),
    client.listRedirects(),
    identity === studio ? client.listRecords("site-settings") : list("site-settings"),
  ]);
  const pages = readPages(pageRecords);
  return {
    articles: records,
    pages,
    titleTemplate: titleTemplate(settings[0]),
    redirects,
    staging: false,
    container: identity === studio ? studioContainer(settings[0], env.PUBLIC_GTM_ID) : "",
    media: identity === studio ? (paths) => approvedMedia(apiFetch, marker.revision, paths) : {},
    async finish(output, built, titleTemplate) {
      await writePageList(output, built, { site: identity, origin: siteUrl, titleTemplate, pages });
      if (JSON.stringify(await readMarker()) !== JSON.stringify(marker)) throw new Error("Source published something new during this build. Build again.");
      await write(output, "three-acts-publication.json", marker);
    },
  };
}

function write(output: URL, name: string, value: object) {
  return writeFile(new URL(name, output), JSON.stringify(value) + "\n", "utf8");
}

/** Redirects from Source between this website's own paths, for pages that moved or are hidden. */
export function sourceRedirects(rules: readonly RedirectRule[]) {
  const path = /^\/[\w-]+(?:\/[\w-]+)*\/?$/;
  return Object.fromEntries(rules
    .filter(({ sourcePath, targetUrl }) => path.test(sourcePath) && (/^\/(?!\/)/.test(targetUrl) || /^https:\/\//.test(targetUrl)))
    .map(({ sourcePath, targetUrl }) => [sourcePath.replace(/\/$/, ""), targetUrl]));
}

/** Gives pages the loaded content, and marks the finished build with its version. */
export function sourceContent(source: SourceContent | undefined): AstroIntegration {
  const name = "virtual:source-content";
  const titleTemplate = source?.titleTemplate || "%s · Three Acts";
  const data = JSON.stringify({ articles: source?.articles ?? [], pages: source?.pages ?? {}, titleTemplate, list: source?.staging === false, staging: source?.staging ?? false, container: source?.container });
  return {
    name: "three-acts:source-content",
    hooks: {
      "astro:config:setup": ({ updateConfig }) => {
        updateConfig({
          vite: {
            plugins: [{
              name: "three-acts:source-content",
              resolveId: (id: string) => (id === name ? "\0" + name : undefined),
              load(id: string, options?: { ssr?: boolean }) {
                if (id !== "\0" + name) return;
                if (!options?.ssr) throw new Error("Content from Source is only for pages rendered during the build.");
                return `export default JSON.parse(${JSON.stringify(data)});`;
              },
            }],
          },
        });
      },
      "astro:build:done": async ({ dir, pages }) => {
        await applyStudioMedia(dir, source?.media ?? {});
        if (!source) return;
        await source.finish(dir, pages.map(({ pathname }) => pathname), titleTemplate);
        await removeOfflinePages(dir, source.pages, source.redirects);
      },
    },
  };
}
