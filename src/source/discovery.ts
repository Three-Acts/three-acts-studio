import { readFile, writeFile } from "node:fs/promises";
import type { StudioSettings } from "./settings.ts";
import { decode } from "./page-routes.ts";

/** Crawlers may always read the pages, because that is how they find a page's noindex. */
export function robots(settings: StudioSettings, site: string, open: boolean) {
  const rules = ["User-agent: *", "Allow: /"];
  if (settings.blockAiSearch) rules.push("", "User-agent: OAI-SearchBot", "User-agent: Claude-SearchBot", "Disallow: /");
  if (settings.blockAiTraining) rules.push("", "User-agent: GPTBot", "User-agent: ClaudeBot", "User-agent: Google-Extended", "Disallow: /");
  if (open) rules.push("", `Sitemap: ${new URL("/sitemap-index.xml", site)}`);
  return rules.join("\n") + "\n";
}

const attribute = (head: string, tag: RegExp) => decode(tag.exec(head)?.[1] ?? "");

/** A page's title, address and description, or nothing when it isn't for search engines. */
export function listedPage(html: string, site: string) {
  const head = html.split("</head>", 1)[0]!;
  const url = attribute(head, /<link rel="canonical" href="([^"]*)"/);
  const title = attribute(head, /<title>([^<]*)<\/title>/);
  if (!url || !title || /<meta name="robots" content="noindex/.test(head) || /<meta http-equiv="refresh"/i.test(head) || new URL(url).origin !== new URL(site).origin) return;
  return { url, title, description: attribute(head, /<meta name="description" content="([^"]*)"/) };
}

/** llms.txt, the list of pages for AI assistants (llmstxt.org), and robots.txt. Both follow the settings in Source. */
export async function writeDiscovery(
  dir: URL, pages: readonly { pathname: string }[], site: { name: string; url: string; description: string }, settings: StudioSettings, staging: boolean,
) {
  const open = settings.indexing && !staging;
  await writeFile(new URL("robots.txt", dir), robots(settings, site.url, open));
  if (!open || !settings.llms) return;
  const listed = new Map<string, NonNullable<ReturnType<typeof listedPage>>>();
  for (const { pathname } of pages) {
    const path = pathname.replace(/^\/|\/$/g, "");
    const html = await readFile(new URL(path ? `${path}/index.html` : "index.html", dir), "utf8").catch(() => "");
    const page = html && listedPage(html, site.url);
    if (page) listed.set(page.url, page);
  }
  const lines = [...listed.values()].map(({ url, title, description }) =>
    `- [${title.replaceAll("]", "\\]")}](${url.replaceAll("(", "%28").replaceAll(")", "%29")}): ${description}`);
  await writeFile(new URL("llms.txt", dir), [`# ${site.name}`, "", `> ${settings.description || site.description}`, "", "## Pages", ...lines, ""].join("\n"));
}
