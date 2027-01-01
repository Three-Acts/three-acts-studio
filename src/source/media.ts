import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { rewriteMedia } from "../../scripts/media-cdn.mjs";
import media from "./media.json" with { type: "json" };

export const studio = "three-acts-studio/studio";
export const origin = "https://studio-assets.threeacts.dev";
type Aliases = Record<string, string>;
type Publication = { site: string; revision: string; files: Aliases };
type Read = <T>(path: `/${string}`, init: RequestInit) => Promise<T>;

const valid = /^\/(images|videos|audio)\/[a-z0-9.-]+_[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}\.[a-z0-9]+$/;
const variants = /^(\/_astro\/[^/]+\.[\w-]{8})_[\w-]+\.webp$/;

/** One entry per published asset. Source never exposes the editor's working files here. */
export async function approvedMedia(read: Read, revision: string, paths: string[]): Promise<Aliases> {
  const aliases: Aliases = {};
  for (let i = 0; i < paths.length; i += 100) {
    const batch = paths.slice(i, i + 100);
    const result = await read<Publication>("/site/media", {
      method: "POST", credentials: "omit", cache: "no-store", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paths: batch }),
    });
    if (result?.site !== studio || result.revision !== revision || !result.files) {
      throw new Error("The Studio media revision does not match this publication.");
    }
    for (const key of batch) if (Object.hasOwn(result.files, key)) aliases[key] = result.files[key];
  }
  return aliases;
}

export function destination(key: string, aliases: Aliases) {
  const file = Object.hasOwn(aliases, key) ? aliases[key] : key;
  if (!valid.test(key) || typeof file !== "string" || !valid.test(file) || file.split("/")[1] !== key.split("/")[1]) {
    throw new Error("Invalid Studio media replacement.");
  }
  return origin + file;
}

/** Only regenerate the smaller sizes when an editor replaces a responsive picture.
 * Never overwrite an immutable Astro file or send a full-size desktop image to every phone. */
async function resize(url: string, root: string, paths: string[], urls: Map<string, string>) {
  const response = await fetch(url, { credentials: "omit", redirect: "error", signal: AbortSignal.timeout(30000) });
  if (!response.ok || !/^image\/(webp|png|jpeg|avif)\b/.test(response.headers.get("content-type") ?? "")) {
    throw new Error("A Studio picture needs to be a WebP, PNG, JPEG or AVIF file.");
  }
  const original = Buffer.from(await response.arrayBuffer());
  for (const path of paths) {
    const { width, height } = await sharp(join(root, path)).metadata();
    const content = await sharp(original, { limitInputPixels: 64_000_000 }).autoOrient()
      .resize(width, height, { fit: "cover" }).webp({ quality: 82 }).toBuffer();
    const hash = createHash("sha256").update(content).digest("hex").slice(0, 20);
    const output = "/_astro/studio-" + hash + ".webp";
    await writeFile(join(root, output), content);
    urls.set(path, output);
  }
}

export async function applyStudioMedia(dir: URL, approved: Aliases | ((paths: string[]) => Promise<Aliases>)) {
  const root = fileURLToPath(dir);
  const pages = new Map<string, string>();
  const paths = new Set<string>(Object.values(media));
  const sizes = new Map<string, string[]>();
  for (const entry of await readdir(root, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const path = join(entry.parentPath, entry.name);
    const variant = "/_astro/" + entry.name;
    const group = variants.exec(variant)?.[1];
    if (group && entry.parentPath === join(root, "_astro")) {
      sizes.set(group, [...(sizes.get(group) ?? []), variant]);
    }
    if (!entry.name.endsWith(".html")) continue;
    const html = await readFile(path, "utf8");
    pages.set(path, html);
    // Includes new, editor-selected article covers.
    for (const m of html.matchAll(/https:\/\/studio-assets\.threeacts\.dev(\/[\w./-]+)/g)) {
      if (valid.test(m[1])) paths.add(m[1]);
    }
  }
  const aliases = typeof approved === "function" ? await approved([...paths]) : approved;
  const urls = new Map<string, string>();
  for (const key of paths) urls.set(origin + key, destination(key, aliases));
  for (const [path, key] of Object.entries(media)) {
    if (!path.startsWith("/")) continue; // The full film and voice already have absolute Source URLs.
    const url = destination(key, aliases);
    urls.set(path, url);
    const group = variants.exec(path)?.[1];
    if (group && url !== origin + key) {
      const smaller = sizes.get(group)?.filter(p => p !== path) ?? [];
      if (smaller.length) await resize(url, root, smaller, urls);
    }
  }
  for (const [path, html] of pages) {
    const next = rewriteMedia(html, ".html", urls);
    if (html !== next) await writeFile(path, next);
  }
}
