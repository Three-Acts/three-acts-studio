import { readdir, readFile, realpath } from "node:fs/promises";
import { join, sep } from "node:path";
import { launchChromium } from "./launch-chromium.mjs";

// Fail when any built page scrolls sideways. Scripts stay off, so this measures the page as built.
const widths = [320, 375, 768, 1024, 1280, 1440];
const root = await realpath("dist");
const origin = "https://layout.invalid";
const browser = await launchChromium();
const files = (await readdir(root, { recursive: true })).filter((file) => file.endsWith(".html")).sort();
const problems = [];
let checked = 0;
try {
  const page = await browser.newPage({ javaScriptEnabled: false, reducedMotion: "reduce", serviceWorkers: "block" });
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    const file = await realpath(join(root, decodeURIComponent(url.pathname))).catch(() => "");
    return file.startsWith(root + sep) ? route.fulfill({ path: file }) : route.abort();
  });
  for (const file of files) {
    // Old addresses are bare redirect documents, not pages.
    if (/<meta http-equiv="refresh"/i.test(await readFile(join(root, file), "utf8"))) continue;
    const path = "/" + file.split(sep).join("/");
    await page.goto(origin + path, { waitUntil: "load" });
    await page.evaluate(() => globalThis.document.fonts.ready);
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      const extra = await page.evaluate(() => {
        const { scrollWidth, clientWidth } = globalThis.document.documentElement;
        return scrollWidth - clientWidth;
      });
      if (extra > 0) problems.push(`${path} scrolls ${extra}px sideways at ${width}px`);
    }
    checked += 1;
  }
} finally {
  await browser.close();
}
if (problems.length || !checked) {
  console.error(problems.join("\n") || "No built pages found. Run pnpm build first.");
  process.exitCode = 1;
} else {
  console.log(`No sideways scroll on ${checked} pages at ${widths.join(", ")}px.`);
}
