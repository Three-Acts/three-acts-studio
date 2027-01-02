import { readFile, rm, writeFile } from "node:fs/promises";
import { applyTitleTemplate, type CmsRecord } from "@three-acts/sdk/cms";
import { toPageSettings, type RedirectRule } from "@three-acts/sdk/content";

/** What an editor saved for one of this website's pages. Anything left empty keeps the text in the code. */
export type Page = {
  title?: string;
  description?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  canonical?: string;
  noindex: boolean;
  /** An editor took it off the website. */
  offline: boolean;
  schema: Record<string, unknown>[];
};
export type Pages = Record<string, Page>;
type Defaults = { path: string; title: string; description: string };
type Link = { path: string; title: string };

/** Where the website puts each collection's own pages. Those are edited as items, not under Pages. */
const detailRoutes = { "custom-articles": "/blog/" };
const plainPath = /^\/[\w-]+(?:\/[\w-]+)*$/;
const isPage = (path: string) => path.length <= 512 && (path === "/" || plainPath.test(path)) && !Object.values(detailRoutes).some((prefix) => path.startsWith(prefix));
export const pathOf = (pathname: string) => `/${pathname.replace(/^\/|\/$/g, "")}`;

function usableCanonical(value: string) {
  const address = value.trim();
  return !/\s/.test(address) && /^(?:https?:\/\/[^/]|\/(?![/\\]))/i.test(address) && URL.canParse(address, "https://example.com") ? address : undefined;
}

export function readPages(records: readonly CmsRecord[]): Pages {
  return Object.fromEntries(records.flatMap((record) => {
    const page = toPageSettings(record);
    if (!page || !isPage(page.pagePath)) return [];
    const settings: Page = {
      title: page.metaTitle || page.searchTitle || undefined,
      description: page.metaDescription || page.searchDescription || undefined,
      ogTitle: page.ogTitle || undefined,
      ogDescription: page.ogDescription || undefined,
      ogImage: page.ogImage?.src || page.searchImage?.src || undefined,
      canonical: usableCanonical(page.canonicalUrl),
      noindex: page.noindex,
      // A website always has a home page.
      offline: record.values.offline === true && page.pagePath !== "/",
      schema: page.schemaMarkup.filter((entry): entry is Record<string, unknown> => typeof entry === "object" && entry !== null),
    };
    return [[page.pagePath, settings]];
  }));
}

/** The title for the browser, with the website's name where the template puts it. */
export function pageTitle(template: string, title: string) {
  return applyTitleTemplate(template, title);
}

/** The text in the code, left in the page so that the finished build can list it for Source. */
export function pageDefaults(defaults: Defaults) {
  return isPage(defaults.path) && defaults.title ? Buffer.from(JSON.stringify(defaults)).toString("base64url") : undefined;
}

const entities: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", "#34": '"', "#38": "&" };
const decode = (text: string) => text.replace(/&(#?\w+);/g, (entity, name: string) => entities[name] ?? entity);

/** The website's own paths that a piece of a page links to. */
function linksIn(html: string, origin: string) {
  return new Set([...html.matchAll(/<a\b[^>]*?\shref="([^"]+)"/g)].flatMap(([, href]) => {
    const url = URL.parse(decode(href), origin);
    return url?.origin === origin ? [pathOf(url.pathname)] : [];
  }));
}

/** Writes the list of pages that Source shows under Pages, with the text in the code and what links to each page. */
export async function writePageList(dir: URL, built: readonly string[], { site, origin, titleTemplate, pages }: {
  site: string; origin: string; titleTemplate: string; pages: Pages;
}) {
  const routes: (Defaults & { offline?: true })[] = [];
  const linkedFrom = new Map<string, Link[]>();
  const inMenu = new Set<string>();
  const [before, after = ""] = titleTemplate.split("%s");
  for (const path of new Set(built.map(pathOf))) {
    const html = await readFile(new URL(`.${path === "/" ? "" : path}/index.html`, dir), "utf8").catch((error) => {
      // 404.html has no folder of its own.
      if (error.code !== "ENOENT") throw error;
    });
    if (!html) continue;
    const offline = pages[path]?.offline === true;
    const main = /<main\b[\s\S]*<\/main>/.exec(html)?.[0] ?? "";
    if (main && !offline) {
      const title = decode(/<title>([^<]*)<\/title>/.exec(html)?.[1] ?? "");
      const name = title.startsWith(before) && title.endsWith(after) ? title.slice(before.length, title.length - after.length) : title;
      for (const link of linksIn(main, origin)) {
        if (link !== path) linkedFrom.set(link, [...(linkedFrom.get(link) ?? []), { path, title: name }]);
      }
      for (const link of linksIn(html.replace(main, ""), origin)) if (link !== path) inMenu.add(link);
    }
    const marker = /<meta\b[^>]*\sdata-page-defaults="([\w-]+)"/.exec(html.split("</head>", 1)[0])?.[1];
    if (!marker) continue;
    const defaults = JSON.parse(Buffer.from(marker, "base64url").toString("utf8")) as Defaults;
    if (defaults.path === path) routes.push({ ...defaults, ...(offline && { offline: true as const }) });
  }
  routes.sort((a, b) => a.path.localeCompare(b.path));
  await writeFile(new URL("three-acts-pages.json", dir), JSON.stringify({
    version: 1, site, source: "api", builtAt: new Date().toISOString(), canonicalOrigin: origin, titleTemplate, detailRoutes,
    routes: routes.map((route) => {
      const from = linkedFrom.get(route.path);
      return { ...route, ...(from && { linkCount: from.length, linkedFrom: from.slice(0, 20) }), ...(inMenu.has(route.path) && { inMenu: true }) };
    }),
  }) + "\n", "utf8");
}

const escape = (text: string) => text.replace(/[&<>"]/g, (character) => `&#${character.charCodeAt(0)};`);

/**
 * Every page is built, so that Source can still list the ones that are off.
 * Those don't go live, and lead to the address the editor chose, if any.
 */
export async function removeOfflinePages(dir: URL, pages: Pages, redirects: readonly RedirectRule[]) {
  for (const [path, { offline }] of Object.entries(pages)) {
    if (!offline) continue;
    // Only this page. The folder can hold others, such as the articles under /blog.
    const file = new URL(`.${path}/index.html`, dir);
    await rm(file, { force: true });
    const rule = redirects.find(({ sourcePath }) => sourcePath.replace(/\/$/, "") === path);
    if (!rule || !/^(?:\/(?![/\\])|https:\/\/)/.test(rule.targetUrl)) continue;
    const target = escape(rule.targetUrl);
    // The same page that Astro makes for a redirect. Search engines read a delay as temporary.
    await writeFile(file, `<!doctype html><title>Redirecting to: ${target}</title><meta http-equiv="refresh" content="${rule.permanent ? 0 : 2};url=${target}"><meta name="robots" content="noindex"><body><a href="${target}">Redirecting to <code>${target}</code></a></body>`, "utf8");
  }
}
