import assert from "node:assert/strict";
import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";
import { articles as written } from "../src/data/blog.ts";
import { articleRows, articleSections, readArticles } from "../src/source/articles.ts";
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
