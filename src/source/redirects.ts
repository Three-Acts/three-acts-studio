import { readFile, readdir, cp, mkdir, rm, writeFile } from "node:fs/promises";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import type { RedirectRule } from "@three-acts/sdk/content";

/**
 * Redirects as real HTTP answers, following the Three Acts Web template. Astro alone writes a page
 * that sends the browser on, which search engines and link checkers don't count as a redirect.
 */
type Rule = Pick<RedirectRule, "sourcePath" | "targetUrl" | "statusCode">;
type Destination = { status: number; destination: string };
type Has = { type: "query"; key: string; value: string }[];

const reserved = /^\/(?:api|_astro|_vercel|index\.html$|\.well-known|robots\.txt|llms\.txt|sitemap-[\w-]+\.xml|three-acts-(?:(?:publication|staging|pages)\.json|thumbnail\.jpg))(?:\/|$)/i;
const urlPath = (path: string) => path.replace(/\/+$/, "") || "/";

// What part of an old address may hold once decoded. The API saves nothing else.
const pathPart = /^(?!\.\.?$)(?:[\w .~!$&'()+,;=@%[\]{}-]|[^\p{ASCII}\p{C}\p{Z}\uFFFD]|\p{Join_Control})+$/u;
const queryPart = /^[^\p{C}\\\uFFFD]+$/u;

/** A path with its percent codes read, so every spelling of an address is one key. Nothing when they hide a slash or aren't text. */
function readable(path: string) {
  try {
    const parts = path.split("/").map(decodeURIComponent);
    return parts.some((part) => /[/\\?]/.test(part)) ? undefined : parts.join("/").normalize("NFC");
  } catch {
    return undefined;
  }
}

/** An old address as this file's keys write it: a readable path, then the query it needs, if any. */
function redirectSource(sourcePath: string) {
  const [path = "", query, more] = sourcePath.split("?");
  const source = readable("/" + path.replace(/^\/|\/$/g, ""));
  if (!source || more !== undefined || reserved.test(source) || (source !== "/" && !source.slice(1).split("/").every((part) => pathPart.test(part)))) return;
  if (query === undefined) return source === "/" ? undefined : { path: source, key: source };
  const params = [...new URLSearchParams(query)];
  if (!params.length || params.length > 16 || new Set(params.map(([key]) => key)).size < params.length || !params.flat().every((part) => queryPart.test(part))) return;
  return { path: source, key: `${source}?${new URLSearchParams(params)}` };
}

/** Match literal URLs only. A value from Source must never act as a host regex, header or capture-group template. */
export function siteRedirects(rules: readonly Rule[], site: string, built: ReadonlySet<string>) {
  const { origin, host } = new URL(site);
  const redirects = new Map<string, Destination>();
  const links = new Map<string, string>();
  // Every page an address may lead to, whatever its query.
  const steps = new Map<string, Set<string>>();
  for (const { sourcePath, targetUrl, statusCode } of rules) {
    if (![301, 302, 307, 308].includes(statusCode) || typeof sourcePath !== "string" || typeof targetUrl !== "string") continue;
    const source = redirectSource(sourcePath);
    if (!source || built.has(source.key) || redirects.has(source.key)) continue;
    if (!/^(?:\/(?!\/)|https?:\/\/[^/])/i.test(targetUrl) || /[\s\\$]|%0[ad]/i.test(targetUrl)) continue;
    const target = URL.parse(targetUrl.startsWith("/") ? targetUrl.normalize("NFC") : targetUrl, origin);
    if (!target || target.username || target.password) continue;
    // HTTP links to the HTTPS host still return to this deployment.
    if (target.host === host) {
      if (target.pathname.startsWith("//")) continue;
      const next = urlPath(readable(target.pathname) ?? target.pathname);
      links.set(source.key, next);
      steps.set(source.path, (steps.get(source.path) ?? new Set()).add(next));
    }
    redirects.set(source.key, { status: statusCode, destination: targetUrl.startsWith("/") ? target.href.slice(origin.length) : target.href });
  }

  // A chain of address changes is kept only if it ends at a built page, a file or another website.
  for (const source of links.keys()) {
    const seen = new Set<string>();
    let path = source;
    while (!seen.has(path) && !built.has(path) && links.has(path)) {
      seen.add(path);
      path = links.get(path)!;
    }
    if (seen.has(path) || (!built.has(path) && !redirects.has(path))) redirects.delete(source);
  }
  // Vercel carries the query along, so a rule with one must never lead back to its own path.
  for (const [source, next] of links) {
    const [path, query] = source.split("?");
    if (query === undefined) continue;
    const reached = new Set([next]);
    for (const page of reached) for (const step of steps.get(page) ?? []) reached.add(step);
    if (reached.has(path!)) redirects.delete(source);
  }
  return redirects;
}

const escape = (path: string) => path.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** A regular expression for each way a browser may write this text: `é`, `%C3%A9` or `%c3%a9`. */
const written = (text: string) => text.replace(/[^\w./-]/gu, (char) => {
  // An accent may also be written as a character of its own.
  const apart = char.normalize("NFD");
  const codes = (/\p{M}/u.test(apart) && apart !== char ? [char, apart] : [char]).map((form) => form.replace(/\W/gu, (letter) => [...new TextEncoder().encode(letter)]
    .map((byte) => "%" + byte.toString(16).padStart(2, "0").replace(/[a-f]/g, (digit) => `[${digit.toUpperCase()}${digit}]`)).join("")));
  // A lone % only. In front of a code it belongs to another letter, whose page may exist.
  return `(?:${char === "%" ? "%(?![\\dA-Fa-f]{2})" : escape(char)}|${codes.join("|")})`;
}).replace(/\./g, "\\.");

export function redirectRoutes(redirects: ReadonlyMap<string, Destination>) {
  return [...redirects].flatMap(([source, { status, destination }]) => {
    const [path = "", query] = source.split("?");
    const has: Has = [...new URLSearchParams(query)].map(([key, value]) => ({ type: "query", key, value: `^${written(value).replaceAll("(?: |", "(?: |\\+|")}$` }));
    const src = `^${path === "/" ? "" : written(path)}/?$`;
    // Vercel refuses a longer pattern, and with it the deployment.
    if ([src, ...has.map(({ value }) => value)].some((pattern) => pattern.length > 4096)) return [];
    return [{ src, caseSensitive: true, methods: ["GET", "HEAD"], ...(has.length && { has }), status, headers: { Location: destination } }];
    // The first route that fits answers, so those that ask for more come first.
  }).sort((a, b) => (b.has?.length ?? 0) - (a.has?.length ?? 0));
}

/** Packages the finished website for Vercel with its redirects, in place of the folder Vercel would otherwise serve. */
export async function writeRedirectOutput(dir: URL, rules: readonly Rule[], site: string) {
  const directory = fileURLToPath(dir);
  // A custom --outDir must never overwrite another checkout's deployment output.
  if (!dir.pathname.endsWith("/dist/") || relative(process.cwd(), directory).startsWith("..")) return;
  const built = new Set<string>();
  for (const file of await readdir(dir, { recursive: true, withFileTypes: true })) {
    if (!file.isFile()) continue;
    const path = join(file.parentPath, file.name);
    // Astro's own redirect pages stay as a fallback for other hosts. They don't own their address.
    if (file.name.endsWith(".html") && /<meta http-equiv="refresh"/i.test((await readFile(path, "utf8")).slice(0, 1000))) continue;
    built.add(("/" + relative(directory, path).split(sep).join("/")).replace(/(?:\/index)?\.html$/, "") || "/");
  }
  const output = new URL("../.vercel/output/", dir);
  const assets = new URL("static/", output);
  await mkdir(output, { recursive: true });
  await rm(assets, { recursive: true, force: true });
  await cp(dir, assets, { recursive: true });
  await writeFile(new URL("config.json", output), JSON.stringify({
    version: 3,
    routes: [
      ...redirectRoutes(siteRedirects(rules, site, built)),
      // Vercel adds the 404 page and the headers in vercel.json.
      { src: "^/_astro/(.*)$", headers: { "cache-control": "public, max-age=31536000, immutable" }, continue: true },
    ],
  }) + "\n");
}
