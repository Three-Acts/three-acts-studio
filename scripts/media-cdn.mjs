import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const productionOrigin = 'https://media.threeacts.dev';
const siteOrigins = ['https://www.threeacts.dev', 'https://threeacts.dev'];
const mediaExtension = /\.(?:avif|gif|ico|jpe?g|png|svg|webp|mp4|webm|ogg|ogv|mp3|m4a|wav|aac|vtt|woff2?)$/i;
// Deliberately exclude dot segments, URL punctuation and escapes. The current
// Astro output and R2 keys use this alphabet; unsupported files stay local.
const safePath = /^[A-Za-z\d_-][A-Za-z\d_.-]*(?:\/[A-Za-z\d_-][A-Za-z\d_.-]*)*$/;
const cssUrl = /(?<![\w-])url\(\s*(?:"([^"]*)"|'([^']*)'|([^)"'\s]+))\s*\)/gi;
const jsString = /"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|`(?:\\[\s\S]|[^`\\])*`/g;
const htmlParts = /<!--[\s\S]*?-->|<(?:(script|style)\b)((?:"[^"]*"|'[^']*'|[^'">])*)>([\s\S]*?)<\/\1\s*>|<[A-Za-z](?:"[^"]*"|'[^']*'|[^'">])*>/gi;
const htmlAttrs = /(\s)([A-Za-z_:][\w:.-]*)(\s*=\s*)("([^"]*)"|'([^']*)'|([^\s"'=<>\x60]+))/g;
const mediaAttrs = new Set(['src', 'href', 'poster', 'content', 'xlink:href', 'data-src', 'data-poster']);
const srcsetAttrs = new Set(['srcset', 'imagesrcset', 'data-srcset']);

export function rewriteMedia(text, extension, urls) {
  function replaceUrl(value) {
    let path = value;
    const absolute = siteOrigins.find((origin) => path.startsWith(origin + '/'));
    if (absolute) path = path.slice(absolute.length);
    const split = path.search(/[?#]/);
    const target = split < 0 ? path : path.slice(0, split);
    const suffix = split < 0 ? '' : path.slice(split);
    return urls.has(target) ? urls.get(target) + suffix : value;
  }
  const replaceCss = (body) => body.replace(cssUrl, (all, double, single, bare) => {
    const value = double ?? single ?? bare;
    const offset = all.indexOf(value, 4);
    if (!value) return all;
    return all.slice(0, offset) + replaceUrl(value) + all.slice(offset + value.length);
  });
  const replaceScript = (body) => body.replace(jsString, (all) => {
    const value = all.slice(1, -1);
    if (value.includes('\\') || value.includes('${')) return all;
    return all[0] + replaceUrl(value) + all.at(-1);
  });
  const replaceSrcset = (value) => {
    // Srcset URLs are whitespace-delimited, and data URLs can contain commas;
    // don't split arbitrary commas or ever rewrite a same-site substring.
    return value.replace(/(^|[\t\n\f\r ])(\S+)/g, (_, before, candidate) => {
      const tail = candidate.match(/,+$/)?.[0] ?? '';
      const url = tail ? candidate.slice(0, -tail.length) : candidate;
      return before + replaceUrl(url) + tail;
    });
  };
  const replaceAttrs = (tag) => tag.replace(htmlAttrs, (all, space, name, sep, token, double, single, bare) => {
    const value = double ?? single ?? bare;
    const lower = name.toLowerCase();
    let changed = value;
    if (mediaAttrs.has(lower)) changed = replaceUrl(value);
    else if (srcsetAttrs.has(lower)) changed = replaceSrcset(value);
    else if (lower === 'style') {
      changed = replaceCss(value).replace(/(?<![\w-])url\(\s*(&quot;|&#34;|&#39;|&apos;)(.*?)\1\s*\)/gi,
        (fn, entity, url) => {
          const i = fn.indexOf(url, 4 + entity.length);
          return fn.slice(0, i) + replaceUrl(url) + fn.slice(i + url.length);
        });
    }
    else if (lower === 'props' && /^<astro-island\b/i.test(tag)) {
      changed = value.replace(/&quot;([^&<]*?)&quot;/g, (_, url) => '&quot;' + replaceUrl(url) + '&quot;');
    }
    if (changed === value) return all;
    return space + name + sep + (double !== undefined || single !== undefined ? token[0] + changed + token.at(-1) : changed);
  });
  if (extension === '.css') return replaceCss(text);
  if (extension === '.js' || extension === '.mjs') return replaceScript(text);
  return text.replace(htmlParts, (all, kind, attrs, body) => {
    if (all.startsWith('<!--')) return all;
    if (!kind) return replaceAttrs(all);
    const openingLength = kind.length + attrs.length + 2;
    const opening = all.slice(0, openingLength);
    return replaceAttrs(opening) + (kind.toLowerCase() === 'style' ? replaceCss(body) : replaceScript(body))
      + all.slice(openingLength + body.length);
  });
}

async function* walk(root) {
  for (const entry of (await readdir(root, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name, 'en'))) {
    const path = join(root, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else if (entry.isFile()) yield path;
  }
}

export async function applyMediaCdn({ dist = 'dist', manifest, origin = productionOrigin }) {
  const parsedOrigin = new URL(origin);
  if (parsedOrigin.protocol !== 'https:' || (origin !== parsedOrigin.origin && origin !== parsedOrigin.origin + '/')) {
    throw new Error('Media CDN must be a bare HTTPS origin');
  }
  if (!Array.isArray(manifest)) throw new Error('Expected an array of CDN manifest entries');
  const urls = new Map();
  const seen = new Set();
  const skipped = [];
  for (const entry of manifest) {
    const { path, key, sha256 } = entry ?? {};
    if (typeof path !== 'string' || !safePath.test(path) || !mediaExtension.test(path)
        || typeof key !== 'string' || !safePath.test(key) || !mediaExtension.test(key)
        || typeof sha256 !== 'string' || !/^[a-f0-9]{64}$/i.test(sha256) || seen.has(path)) {
      throw new Error('Invalid or duplicate media manifest entry: ' + String(path));
    }
    seen.add(path);
    try {
      const bytes = await readFile(join(dist, path));
      if (createHash('sha256').update(bytes).digest('hex') === sha256.toLowerCase()) {
        urls.set('/' + path, parsedOrigin.origin + '/' + key);
      } else skipped.push(path);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      skipped.push(path);
    }
  }
  const files = [];
  const bundledFallbacks = [];
  const htmlUrls = new Map([...urls].filter(([path]) => !/\.woff2?$/i.test(path)));
  if (urls.size) for await (const path of walk(dist)) {
    const extension = extname(path);
    if (!['.html', '.css', '.js', '.mjs'].includes(extension)) continue;
    const original = await readFile(path, 'utf8');
    const rewritten = rewriteMedia(original, extension, extension === '.html' ? htmlUrls : urls);
    if (rewritten === original) continue;
    // Changing a hashed module in place would violate immutable caching; its
    // importer graph (including Astro islands) must be rebundled instead.
    if (extension !== '.html') {
      bundledFallbacks.push(path);
      continue;
    }
    await writeFile(path, rewritten, 'utf8');
    files.push(path);
  }
  return { eligible: urls.size, skipped, files, bundledFallbacks };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  // Never send local development/preview assets to production’s public bucket.
  if (process.env.MEDIA_CDN_ENABLE === '1' || (process.env.VERCEL_ENV === 'production' && process.env.PUBLIC_MEDIA_CDN === '1')) {
    const manifest = JSON.parse(await readFile(process.argv[2] ?? 'scripts/media-cdn.manifest.json', 'utf8'));
    const result = await applyMediaCdn({ manifest, origin: process.env.MEDIA_CDN_ORIGIN ?? productionOrigin });
    console.log('Media CDN: %d eligible assets, %d local fallbacks, %d updated files',
      result.eligible, result.skipped.length, result.files.length);
    if (result.bundledFallbacks.length) console.log('Kept immutable bundles:', result.bundledFallbacks.join(', '));
    if (result.skipped.length) console.log('Kept local:', result.skipped.join(', '));
  }
}

