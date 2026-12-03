import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { applyMediaCdn, rewriteMedia } from './media-cdn.mjs';

const origin = 'https://test.example';
const urls = new Map([
  ['/showreel/still.webp', origin + '/site/hash/still.webp'],
  ['/_astro/image.webp', origin + '/site/hash/image.webp'],
  ['/og.jpg', origin + '/site/hash/og.jpg'],
]);

test('rewrites exact HTML assets, inline CSS, JSON-LD, and Astro JS while preserving suffixes', () => {
  const input = [
    '<img src="/_astro/image.webp?size=1&amp;x=2#img" srcset="/_astro/image.webp 1x, /showreel/still.webp 2x">',
    '<img src="/_astro/image.webp.bak"><img src="https://other.example/_astro/image.webp">',
    '<img src="https://www.threeacts.dev.evil.example/_astro/image.webp">',
    '<img src="//www.threeacts.dev/_astro/image.webp">',
    '<div title="/_astro/image.webp" style="background:url(&quot;/_astro/image.webp?v=1&quot;)"></div>',
    '<meta property="og:image" content="https://www.threeacts.dev/og.jpg">',
    '<script type="application/ld+json">{"image":"https://threeacts.dev/og.jpg#social"}</script>',
    '<script>video.poster=`/showreel/still.webp`;other=`relative/showreel/still.webp`</script>',
    '<style>.a{background:url(/_astro/image.webp)}</style>',
    '<!-- <img src="/og.jpg"> -->',
  ].join('');
  const actual = rewriteMedia(input, '.html', urls);
  assert.ok(actual.includes('src="' + urls.get('/_astro/image.webp') + '?size=1&amp;x=2#img"'));
  assert.ok(actual.includes('srcset="' + urls.get('/_astro/image.webp') + ' 1x, ' + urls.get('/showreel/still.webp') + ' 2x"'));
  assert.ok(actual.includes('src="/_astro/image.webp.bak"'));
  assert.ok(actual.includes('src="https://other.example/_astro/image.webp"'));
  assert.ok(actual.includes('src="https://www.threeacts.dev.evil.example/_astro/image.webp"'));
  assert.ok(actual.includes('src="//www.threeacts.dev/_astro/image.webp"'));
  assert.ok(actual.includes('title="/_astro/image.webp" style="background:url(&quot;' + urls.get('/_astro/image.webp') + '?v=1&quot;)"'));
  assert.ok(actual.includes('content="' + urls.get('/og.jpg') + '"'));
  assert.ok(actual.includes('{"image":"' + urls.get('/og.jpg') + '#social"}'));
  assert.ok(actual.includes('video.poster=`' + urls.get('/showreel/still.webp') + '`;other=`relative/showreel/still.webp`'));
  assert.ok(actual.includes('<style>.a{background:url(' + urls.get('/_astro/image.webp') + ')}</style>'));
  assert.ok(actual.includes('<!-- <img src="/og.jpg"> -->'));
  assert.equal(rewriteMedia(actual, '.html', urls), actual);
});

test('hash-checks deployed bytes, preserves files and immutable bundles, and rejects unsafe entries', async (t) => {
  const dist = await mkdtemp(join(tmpdir(), 'media-cdn-'));
  t.after(() => rm(dist, { recursive: true }));
  await mkdir(join(dist, 'showreel'));
  await writeFile(join(dist, 'og.jpg'), 'approved bytes');
  await writeFile(join(dist, 'showreel/still.webp'), 'changed bytes');
  await writeFile(join(dist, 'index.html'), '<img src="/og.jpg"><img src="/showreel/still.webp"><img src="/missing.png">');
  await writeFile(join(dist, 'app.js'), 'const logo="/og.jpg";const local="./og.jpg";');
  await writeFile(join(dist, 'app.css'), '.one{background:url(/og.jpg)}');
  const hash = createHash('sha256').update('approved bytes').digest('hex');
  const manifest = ['og.jpg', 'showreel/still.webp', 'missing.png'].map((path) => ({ path, key: 'site/hash/' + path, sha256: hash }));
  const result = await applyMediaCdn({ dist, manifest, origin });
  assert.equal(result.eligible, 1);
  assert.deepEqual(result.skipped, ['showreel/still.webp', 'missing.png']);
  assert.deepEqual(result.bundledFallbacks, ['app.css', 'app.js'].map((p) => join(dist, p)));
  assert.equal(await readFile(join(dist, 'index.html'), 'utf8'), '<img src="https://test.example/site/hash/og.jpg"><img src="/showreel/still.webp"><img src="/missing.png">');
  assert.equal(await readFile(join(dist, 'app.js'), 'utf8'), 'const logo="/og.jpg";const local="./og.jpg";');
  assert.equal(await readFile(join(dist, 'og.jpg'), 'utf8'), 'approved bytes');
  await assert.rejects(applyMediaCdn({ dist, manifest: [{ ...manifest[0], key: 'site/../og.jpg' }], origin }), /Invalid/);
});

