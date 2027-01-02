import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";
import { articles as written } from "../src/data/blog.ts";
import { articleRows, articleSections, readArticles } from "../src/source/articles.ts";
import { pageMetadata } from "../src/source/pages.ts";
import { writePageRoutes } from "../src/source/page-routes.ts";
import { loadSource, sourceRedirects } from "../src/source/load.ts";

const url = "https://www.threeacts.dev";
const env = { CONTENT_SOURCE: "api", API_ORIGIN: "https://api.example.com", PUBLIC_WORKSPACE: "acme", PUBLIC_SITE: "studio" };
const revision = "5e771965-0000-4000-8000-000000000001";
const row = { id: "a", publishStatus: "published", createdAt: "2027-02-01T00:00:00Z", modifiedAt: "2027-02-01T00:00:00Z", values: { slug: "new", title: "New", published: "2027-02-01T00:00:00Z", body: "Text", picture: "https://media.example.com/a.webp" } };

function api(answers: Record<string, () => Response>) {
  return (async (input: string | URL | Request) => {
    const { pathname } = new URL(input instanceof Request ? input.url : input);
    return answers[pathname]?.() ?? Response.json({ ok: false, error: { code: "not_found", message: "Missing" } }, { status: 404 });
  }) as typeof fetch;
}
const ok = (data: unknown) => () => Response.json({ ok: true, data });
const marker = { site: "acme/studio", revision, featureDigest: "d" };
const base = {
  "/api/content/collections/page-settings/records": ok({ records: [], total: 0 }),
  "/api/site/revision": ok(marker),
  "/api/content/redirects": ok({ redirects: [] }),
};
const records = "/api/content/collections/custom-articles/records";

test("the articles in the code survive the trip through Source", () => {
  const articles = readArticles([]);
  assert.deepEqual(articles.map(({ slug, readTime }) => [slug, readTime]), written.map(({ slug, readTime }) => [slug, readTime]));
  articles.forEach(({ body }, index) => {
    const { sections } = written[index];
    assert.deepEqual(articleSections(body).map(({ blocks }) => blocks.map(({ type }) => type)),
      sections.map(({ paragraphs, checklist }) => [...paragraphs.map(() => "p"), ...(checklist ? ["ul"] : [])]));
  });
});

test("the collection has every field the import fills", async () => {
  const [{ fields }] = JSON.parse(await readFile(new URL("../src/source/setup.json", import.meta.url), "utf8"));
  const keys = ["slug", "title", ...fields.map(({ key }: { key: string }) => key)];
  for (const values of articleRows()) assert.deepEqual(Object.keys(values).filter((key) => !keys.includes(key)), []);
});

test("without settings nothing is read", async () => {
  assert.equal(await loadSource({}, url), undefined);
  await assert.rejects(loadSource({ CONTENT_SOURCE: "api" }, url), /Set API_ORIGIN/);
});

test("published articles replace the ones in the code, and the build is marked", async () => {
  const source = await loadSource(env, url, api({ ...base, [records]: ok({ records: [row], total: 1 }) }));
  assert.deepEqual(readArticles(source!.articles).map(({ slug, picture }) => [slug, picture]), [["new", row.values.picture]]);
  const dir = pathToFileURL(await mkdtemp(join(tmpdir(), "source-")) + "/");
  await source!.finish(dir);
  assert.deepEqual(JSON.parse(await readFile(new URL("three-acts-publication.json", dir), "utf8")), marker);
});

test("a missing collection is empty, and any other failure stops the build", async () => {
  assert.deepEqual((await loadSource(env, url, api(base)))!.articles, []);
  const broken = () => Response.json({ ok: false, error: { code: "unavailable", message: "Offline" } }, { status: 500 });
  await assert.rejects(loadSource(env, url, api({ ...base, [records]: broken })));
  await assert.rejects(loadSource(env, "https://other.example.com", api({ ...base, "/api/site/revision": ok({ ...marker, canonicalOrigin: url }) })), /expects this website/);
});

test("staging uses the reviewed snapshot of this website only", async () => {
  const staging = { ...env, CONTENT_SOURCE: "staging", STAGING_CONTENT_SECRET: "s".repeat(32) };
  const snapshot = { site: "acme/studio", revision, collections: { "custom-articles": [row] }, redirects: [] };
  const source = await loadSource(staging, url, api({ "/api/site/staging": ok(snapshot) }));
  assert.equal(source!.staging, true);
  assert.equal(source!.articles.length, 1);
  await assert.rejects(loadSource(staging, url, api({ "/api/site/staging": ok({ ...snapshot, site: "acme/other" }) })), /another website/);
});

test("only redirects from plain paths are used", () => {
  assert.deepEqual(sourceRedirects([
    { sourcePath: "/blog/old", targetUrl: "/blog/new", statusCode: 301, permanent: true },
    { sourcePath: "/blog/*", targetUrl: "/blog", statusCode: 301, permanent: true },
    { sourcePath: "/a", targetUrl: "//evil.example", statusCode: 301, permanent: true },
  ]), { "/blog/old": "/blog/new" });
});

const defaults = { origin: url, title: "Work & services", name: "Three Acts", description: "Studio copy", image: "/og.jpg" };
const pageRecord = { ...row, values: {
  pagePath: "/about", metaTitle: "About us", metaDescription: "Published intro", ogTitle: "Social title",
  canonicalUrl: "/studio", noindex: true, ogImage: "https://studio-assets.threeacts.dev/images/share.jpg",
} };

test("published page SEO overrides never replace the public defaults in Pages", async () => {
  const source = await loadSource(env, url, api({
    ...base, "/api/content/collections/page-settings/records": ok({ records: [pageRecord], total: 1 }),
  }));
  const page = pageMetadata("/about/", source!.pages, defaults);
  assert.equal(page.fullTitle, "About us · Three Acts");
  assert.equal(page.ogTitle, "Social title");
  assert.equal(page.ogDescription, "Published intro");
  assert.equal(page.ogImageUrl, pageRecord.values.ogImage);
  assert.equal(page.canonical, url + "/studio");
  assert.equal(page.noindex, true);
  assert.equal(page.marker, pageMetadata("/about", [], defaults).marker);
  const faq = [{ "@type": "FAQPage" }];
  const withSchema = pageMetadata("/about", [], { ...defaults, schema: faq });
  assert.deepEqual(withSchema.schema, faq);
  const shown = JSON.parse(Buffer.from(withSchema.marker!, "base64url").toString());
  assert.deepEqual([shown.ogTitle, shown.image, shown.schema], [defaults.title + " · Three Acts", new URL(defaults.image, url).href, faq]);
  const own = [{ "@type": "AboutPage" }];
  const saved = source!.pages.map((entry) => ({ ...entry, schemaMarkup: own }));
  assert.deepEqual(pageMetadata("/about", saved, { ...defaults, schema: faq }).schema, own, "markup saved in Source replaces the page's own");
  for (const path of ["/blog/post/", "/dev", "/404", "/404.html", "/../test"]) {
    assert.equal(pageMetadata(path, [], defaults).marker, undefined);
  }
});

test("staging uses only the snapshot, keeps the home page and rejects unsafe canonicals", async () => {
  const staging = { ...env, CONTENT_SOURCE: "staging", STAGING_CONTENT_SECRET: "s".repeat(32) };
  const snapshot = { site: marker.site, revision, collections: {
    "page-settings": ["/", "/contact", "/blog/post"].map((pagePath) => ({
      ...row, values: { pagePath, searchTitle: "Preview title", canonicalUrl: "//wrong.invalid", offline: true },
    })),
  } };
  const source = await loadSource(staging, url, api({ "/api/site/staging": ok(snapshot) }));
  assert.deepEqual(source!.pages.map(({ pagePath, offline }) => [pagePath, offline]), [["/", false], ["/contact", true]]);
  const page = pageMetadata("/contact/", source!.pages, defaults);
  assert.equal(page.canonical, url + "/contact/");
  assert.equal(page.fullTitle, "Preview title · Three Acts");
});

test("discovery lists built static pages, including offline settings, without redirects or article duplicates", async (t) => {
  const root = await mkdtemp(join(tmpdir(), "studio-routes-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const output = pathToFileURL(root + "/");
  const paths = ["", "about/", "blog/", "blog/post/", "old/"];
  for (const pathname of paths) {
    await mkdir(join(root, pathname), { recursive: true });
    const page = pageMetadata("/" + pathname, [], defaults);
    const marker = page.marker ? `<meta data-page-defaults="${page.marker}">` : "";
    const html = pathname === "old/" ? '<meta http-equiv="refresh">' :
      `<head><title>Work &amp; services · Three Acts</title>${marker}</head><nav><a href="/about">About</a></nav><main><a href="/blog/">Blog</a></main>`;
    await writeFile(join(root, pathname, "index.html"), html);
  }
  const build = { site: "three-acts-studio/studio", source: "api" as const };
  const pages = paths.map((pathname) => ({ pathname }));
  await writePageRoutes(output, pages, url, build, new Set(["/blog"]));
  const manifest = JSON.parse(await readFile(join(root, "three-acts-pages.json"), "utf8"));
  assert.equal(manifest.site, build.site);
  assert.equal(manifest.source, "api");
  assert.equal(manifest.canonicalOrigin, url);
  assert.equal(manifest.detailRoutes["custom-articles"], "/blog/");
  assert.deepEqual(manifest.routes.map((r: { path: string }) => r.path), ["/", "/about", "/blog"]);
  assert.equal(manifest.routes[1].inMenu, true);
  assert.equal(manifest.routes[2].offline, true);
  assert.equal(manifest.routes[2].linkCount, 3);
  await assert.rejects(readFile(join(root, "blog/index.html")), { code: "ENOENT" });
  assert.ok(await readFile(join(root, "blog/post/index.html")));
  await assert.rejects(writePageRoutes(output, [], url, build, new Set()), /missing the home page/);
});
