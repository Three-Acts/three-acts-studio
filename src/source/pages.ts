import { toPageSettings } from "@three-acts/sdk/content";
import type { CmsRecord } from "@three-acts/sdk/cms";

export const routePath = (path: string) => path.replace(/\/+$/, "") || "/";
export const isStudioPage = (path: string) =>
  (path === "/" || /^\/[\w-]+(?:\/[\w-]+)*$/.test(path)) &&
  path.length <= 512 && !/^\/(404$|dev(?:\/|$)|blog\/)/.test(path);

/** SDK 0.4 maps SEO fields. The newer offline flag is on the raw page record. */
export function pageSettings(rows: CmsRecord[]) {
  return rows.flatMap((row) => {
    const page = toPageSettings(row);
    if (!page || !isStudioPage(page.pagePath)) return [];
    return [{ ...page, offline: page.pagePath !== "/" && row.values.offline === true }];
  });
}
type Page = ReturnType<typeof pageSettings>[number];

function webUrl(value: string | undefined, base: string) {
  const address = value?.trim();
  if (!address || /[\s\\]/.test(address) || !/^(?:https?:\/\/[^/]|\/(?!\/))/i.test(address)) return;
  const url = URL.parse(address, base);
  return url && !url.username && !url.password ? url.href : undefined;
}

export function pageMetadata(pathname: string, pages: Page[], defaults: {
  name: string; title: string; description: string; origin: string; image: string; siteImage?: string; schema?: Record<string, unknown>[];
}) {
  const path = routePath(pathname);
  const page = pages.find((entry) => entry.pagePath === path);
  const title = page?.metaTitle || page?.searchTitle || defaults.title;
  const description = page?.metaDescription || page?.searchDescription || defaults.description;
  const schema = page?.schemaMarkup.filter((item) => item && typeof item === "object" && !Array.isArray(item));
  const fullTitle = title + " · " + defaults.name;
  // Carry only the website's original public defaults into the route manifest.
  // A saved override must never become the new fallback on the next publish.
  const marker = isStudioPage(path) ? Buffer.from(JSON.stringify({
    path, title: defaults.title, description: defaults.description, titleTemplate: "%s · " + defaults.name,
    ogTitle: defaults.title + " · " + defaults.name, image: new URL(defaults.image, defaults.origin).href,
    ...(defaults.schema?.length && { schema: defaults.schema }),
  })).toString("base64url") : undefined;
  return {
    marker, fullTitle, description,
    canonical: webUrl(page?.canonicalUrl, defaults.origin) ?? new URL(pathname, defaults.origin).href,
    ogTitle: page?.ogTitle || fullTitle,
    ogDescription: page?.ogDescription || description,
    ogImageUrl: webUrl(page?.ogImage?.src || page?.searchImage?.src, defaults.origin) ?? webUrl(defaults.siteImage, defaults.origin) ?? new URL(defaults.image, defaults.origin).href,
    noindex: page?.noindex || false,
    // Source starts an editor from the page's own markup, so what they save replaces it.
    schema: schema?.length ? schema : defaults.schema ?? [],
  };
}
