import assert from "node:assert/strict";
import { access, mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";
import { articles as written } from "../src/data/blog.ts";
import { articleRows, articleSections, readArticles } from "../src/source/articles.ts";
import { pageDefaults, removeOfflinePages } from "../src/source/pages.ts";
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
const base = { "/api/site/revision": ok(marker), "/api/content/redirects": ok({ redirects: [] }) };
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
  await source!.finish(dir, [], "%s · Three Acts");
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

const pageRow = (values: Record<string, unknown>) => ({ ...row, id: String(values.pagePath), values: { pageName: "Page", ...values } });

test("page settings replace the text in the code, and the title template comes along", async () => {
  const source = await loadSource(env, url, api({
    ...base,
    "/api/content/collections/page-settings/records": ok({ records: [
      pageRow({ pagePath: "/about", metaTitle: "", searchTitle: "About us", metaDescription: "New", noindex: true, canonicalUrl: "not an address" }),
      pageRow({ pagePath: "/", offline: true }),
      pageRow({ pagePath: "/blog/new", metaTitle: "Edited as an article instead" }),
    ], total: 3 }),
    "/api/content/collections/site-settings/records": ok({ records: [pageRow({ titleTemplate: "%s | Studio" })], total: 1 }),
  }));
  assert.deepEqual(Object.keys(source!.pages), ["/about", "/"]);
  const { title, description, noindex, canonical } = source!.pages["/about"];
  assert.deepEqual({ title, description, noindex, canonical }, { title: "About us", description: "New", noindex: true, canonical: undefined });
  assert.equal(source!.pages["/"].offline, false);
  assert.equal(source!.titleTemplate, "%s | Studio");
});

test("the build lists its pages for Source, and leaves out the ones that are off", async () => {
  const source = await loadSource(env, url, api({
    ...base,
    "/api/content/collections/page-settings/records": ok({ records: [pageRow({ pagePath: "/faq", offline: true })], total: 1 }),
  }));
  const dir = pathToFileURL(await mkdtemp(join(tmpdir(), "source-")) + "/");
  const page = async (path: string, title: string, body: string) => {
    const defaults = pageDefaults({ path, title, description: "" });
    await mkdir(new URL(`.${path}/`, dir), { recursive: true });
    await writeFile(new URL(`.${path}/index.html`, dir), `<head><meta${defaults ? ` data-page-defaults="${defaults}"` : ""}><title>${title} · Three Acts</title></head><nav><a href="/about">About</a></nav>${body}`);
  };
  await page("/", "Home", '<main><a class="x" href="/about?from=home">About</a></main>');
  await page("/about", "About", "<main></main>");
  await page("/faq", "FAQ", '<main><a href="/about">About</a></main>');
  await page("/blog/new", "New", "<main></main>");
  await source!.finish(dir, ["", "about/", "faq/", "blog/new/", "404/"], "%s · Three Acts");
  const { builtAt, ...list } = JSON.parse(await readFile(new URL("three-acts-pages.json", dir), "utf8"));
  assert.equal(new Date(builtAt).toISOString(), builtAt);
  assert.deepEqual(list, {
    version: 1, site: "acme/studio", source: "api", canonicalOrigin: url, titleTemplate: "%s · Three Acts", detailRoutes: { "custom-articles": "/blog/" },
    routes: [
      { path: "/", title: "Home", description: "" },
      { path: "/about", title: "About", description: "", linkCount: 1, linkedFrom: [{ path: "/", title: "Home" }], inMenu: true },
      { path: "/faq", title: "FAQ", description: "", offline: true },
    ],
  });

  await removeOfflinePages(dir, source!.pages, [{ sourcePath: "/faq", targetUrl: "/about", statusCode: 302, permanent: false }]);
  assert.match(await readFile(new URL("faq/index.html", dir), "utf8"), /content="2;url=\/about"/);
  await removeOfflinePages(dir, source!.pages, []);
  await assert.rejects(access(new URL("faq/index.html", dir)));
  await access(new URL("about/index.html", dir));
});
