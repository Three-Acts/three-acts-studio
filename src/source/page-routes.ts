import { readFile, rm, writeFile } from "node:fs/promises";
import { isStudioPage } from "./pages.ts";

type LinkingPage = { path: string; title: string };
type StaticRoute = {
  path: string;
  title: string;
  description: string;
  /** What the page's code shares and describes it with, shown in Source until an editor changes it. */
  ogTitle?: string;
  image?: string;
  schema?: Record<string, unknown>[];
  /** Staff unpublished it, so it isn't part of the website. */
  offline?: true;
  /** The pages that link to it, at most `maxLinkingPages` of all `linkCount`. */
  linkedFrom?: LinkingPage[];
  linkCount?: number;
  /** Whether the header or footer links to it. */
  inMenu?: true;
};

const maxLinkingPages = 20;
const maxManifestBytes = 256 * 1024;

const entities: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", "#39": "'" };
export const decode = (text: string) => text.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (entity, name: string) =>
  entities[name] ?? (name[0] !== "#" ? entity : String.fromCodePoint(/^#x/i.test(name) ? parseInt(name.slice(2), 16) : Number(name.slice(1)))));

/** The website's own paths that a piece of a page links to. */
function linksIn(html: string, origin: string): Set<string> {
  const paths = [...html.matchAll(/<a\b[^>]*?\shref="([^"]+)"/g)].flatMap(([, href]) => {
    const url = URL.parse(decode(href!), origin);
    return url?.origin === origin ? [url.pathname.replace(/(.)\/+$/, "$1")] : [];
  });
  return new Set(paths);
}

/** "About" from "About · Studio". */
function pageName(head: string, titleTemplate: string) {
  const title = decode(/<title>([^<]*)<\/title>/.exec(head)?.[1] ?? "");
  const [before, after] = titleTemplate.split("%s");
  return before !== undefined && after !== undefined && title.length > before.length + after.length && title.startsWith(before) && title.endsWith(after)
    ? title.slice(before.length, title.length - after.length) : title;
}

/** Read public defaults from Studio's built HTML, following the Three Acts Web template.
 * Article detail pages keep their own editor in the custom-articles collection.
 */
export async function writePageRoutes(
  dir: URL, pages: readonly { pathname: string }[], canonicalOrigin: string,
  build: { site: string; source: "api" | "staging" | "mock" }, offline: ReadonlySet<string>,
) {
  const origin = new URL(canonicalOrigin).origin;
  const routes: StaticRoute[] = [];
  const seen = new Set<string>();
  const linked = new Map<string, LinkingPage[]>();
  const inMenu = new Set<string>();
  const online: { path: string; head: string; links: Set<string> }[] = [];
  let titleTemplate = "";
  for (const { pathname } of pages) {
    const path = "/" + pathname.replace(/^\/|\/$/g, "");
    if (path !== "/" && !/^\/[\w-]+(?:\/[\w-]+)*$/.test(path)) continue;
    const index = path === "/" ? "index.html" : `${path.slice(1)}/index.html`;
    const html = await readFile(new URL(index, dir), "utf8").catch((error) => {
      // Special Astro routes such as 404.html have no directory index.
      if (error.code !== "ENOENT") throw error;
      return null;
    });
    if (!html) continue;
    // Read just the head. Never interpret page content or links as route declarations.
    const head = html.split("</head>", 1)[0]!;
    const main = /<main\b[\s\S]*<\/main>/.exec(html)?.[0] ?? "";
    if (main && !offline.has(path)) {
      online.push({ path, head, links: linksIn(main, origin) });
      for (const link of linksIn(html.replace(main, ""), origin)) {
        // The language switcher links each page to itself.
        if (link !== path) inMenu.add(link);
      }
    }
    if (!isStudioPage(path)) continue;
    const marker = /<meta\b[^>]*\sdata-page-defaults="([\w-]+)"/.exec(head)?.[1];
    if (!marker) {
      if (main) throw new Error("Missing Source page defaults at " + path);
      continue; // Astro's redirect stubs have no layout.
    }
    const defaults = JSON.parse(Buffer.from(marker, "base64url").toString("utf8")) as StaticRoute & { titleTemplate: string };
    if (defaults.path !== path || !defaults.title?.trim() || typeof defaults.description !== "string") {
      throw new Error('Invalid Studio page defaults at ' + path);
    }
    if (offline.has(path) && path !== "/") await rm(new URL(index, dir));
    if (seen.has(path.toLowerCase())) throw new Error(`Duplicate page settings route: ${path}`);
    seen.add(path.toLowerCase());
    titleTemplate = defaults.titleTemplate;
    routes.push({ path, title: defaults.title, description: defaults.description,
      ogTitle: defaults.ogTitle, image: defaults.image, ...(defaults.schema && { schema: defaults.schema }), ...(offline.has(path) && { offline: true as const }) });
  }
  if (!seen.has("/")) throw new Error("Studio page manifest is missing the home page.");
  for (const { path, head, links } of online) {
    const page = { path, title: pageName(head, titleTemplate) };
    for (const link of links) {
      if (link === path || !seen.has(link.toLowerCase())) continue;
      const from = linked.get(link);
      if (from) from.push(page);
      else linked.set(link, [page]);
    }
  }
  routes.sort((a, b) => a.path.localeCompare(b.path));
  const manifest = ([most, withSchema]: readonly [number, boolean]) => JSON.stringify({
    version: 1, site: build.site, source: build.source, builtAt: new Date().toISOString(), canonicalOrigin, titleTemplate, detailRoutes: { "custom-articles": "/blog/" },
    routes: routes.map((route) => {
      const from = linked.get(route.path) ?? [];
      return { ...route, ...(!withSchema && { schema: undefined }), ...(from.length && { linkCount: from.length, ...(most && { linkedFrom: from.slice(0, most) }) }), ...(inMenu.has(route.path) && { inMenu: true }) };
    })
  }) + "\n";
  // Naming the pages that link here and showing their markup are a help, so on a very large website they make room for the pages themselves.
  const fitting = ([[maxLinkingPages, true], [3, true], [0, true], [0, false]] as const).map(manifest).find((text) => Buffer.byteLength(text) <= maxManifestBytes);
  if (routes.length > 4096 || !fitting) throw new Error("Page settings exceed the route manifest limit.");
  await writeFile(new URL("three-acts-pages.json", dir), fitting, "utf8");
}
