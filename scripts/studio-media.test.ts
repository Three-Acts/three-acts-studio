import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";
import { applyStudioMedia, approvedMedia, destination, origin, studio } from "../src/source/media.ts";
import media from "../src/source/media.json" with { type: "json" };

const original = media.video;
const replacement = original.replace("video-", "new-");

test("accept only an approved revision and a matching media kind", async () => {
  const read = <T>(data: unknown) => Promise.resolve(data as T);
  assert.equal(destination(original, { [original]: replacement }), origin + replacement);
  for (const value of ["https://elsewhere.example/file", "/videos/../file", media.audio, original + "?download"]) {
    assert.throws(() => destination(original, { [original]: value }));
  }
  const result = { site: studio, revision: "1", files: { [original]: replacement, unrelated: "ignore" } };
  assert.deepEqual(await approvedMedia(() => read(result), "1", [original]), { [original]: replacement });
  await assert.rejects(approvedMedia(() => read({ ...result, site: "other/site" }), "1", [original]));
  await assert.rejects(approvedMedia(() => read(result), "2", [original]));
});

test("a reviewed replacement updates the film and every size of a picture without touching the original", async t => {
  const root = await mkdtemp(join(tmpdir(), "studio-media-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(join(root, "_astro"));
  const [path, key] = Object.entries(media).find(([name]) => name.endsWith(".webp"))!;
  const mobile = path.replace(/_[\w-]+\.webp$/, "_small.webp");
  const image = (width: number, height: number, background: string) =>
    sharp({ create: { width, height, channels: 3, background } }).webp().toBuffer();
  const small = await image(24, 16, "black");
  await writeFile(join(root, mobile), small);
  const updated = key.replace("/images/", "/images/new-");
  const html = join(root, "index.html");
  await writeFile(html, `<img src="${path}" srcset="${mobile} 24w, ${path} 1440w"><video src="${origin + original}"></video>`);
  t.mock.method(globalThis, "fetch", async (url: string) => {
    assert.equal(url, origin + updated);
    return new Response(new Uint8Array(await image(72, 48, "red")), { headers: { "content-type": "image/webp" } });
  });
  await applyStudioMedia(pathToFileURL(root + "/"), { [key]: updated, [original]: replacement });
  const result = await readFile(html, "utf8");
  assert.ok(result.includes(origin + updated) && result.includes(origin + replacement));
  assert.ok(!result.includes(mobile) && !result.includes(origin + original));
  const resized = result.match(/\/_astro\/studio-\w+\.webp/)![0];
  const info = await sharp(join(root, resized)).metadata();
  assert.deepEqual([info.width, info.height], [24, 16]);
  assert.deepEqual(await readFile(join(root, mobile)), small);
});
