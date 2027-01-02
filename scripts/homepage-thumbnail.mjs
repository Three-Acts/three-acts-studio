import { realpath, writeFile } from "node:fs/promises";
import { join, sep } from "node:path";
import { pathToFileURL } from "node:url";

const media = "https://studio-assets.threeacts.dev";

// Render the exact static output before it goes live. The alias always serves
// its own image, including after a rollback. No upload or callback is needed.
export async function captureHomepage(output) {
  const root = await realpath(output);
  const { chromium } = await import("playwright-core");
  const linux = process.platform === "linux";
  const browserPackage = linux ? (await import("@sparticuz/chromium")).default : null;
  const executablePath = await browserPackage?.executablePath();
  const browser = await chromium.launch({
    ...(linux ? { executablePath, args: browserPackage.args } : { channel: "chrome" }),
    headless: true, timeout: 15000,
    // Never pass build secrets to browser subprocesses.
    env: Object.fromEntries(["PATH", "HOME", "TMPDIR", "LD_LIBRARY_PATH", "FONTCONFIG_PATH", "XDG_RUNTIME_DIR"]
      .filter(key => process.env[key]).map(key => [key, process.env[key]]))
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 }, deviceScaleFactor: 0.5,
      colorScheme: "light", reducedMotion: "reduce", serviceWorkers: "block"
    });
    // An answered question keeps the cookie panel out of the picture.
    await page.addInitScript(() => globalThis.localStorage.setItem("threeacts.analytics", "denied"));
    const origin = "https://homepage.invalid";
    // Fulfil relative asset requests from dist only. Skip analytics, video,
    // third-party scripts and API calls, including calls from embedded widgets.
    await page.route("**/*", async route => {
      const request = route.request();
      const url = new URL(request.url());
      const kind = request.resourceType();
      try {
        if (request.method() !== "GET" || !["document", "script", "stylesheet", "image", "font"].includes(kind)) return route.abort();
        if (url.origin === origin) {
          const path = decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname);
          const file = await realpath(join(root, path));
          if (!file.startsWith(root + sep)) return route.abort();
          return await route.fulfill({ path: file, headers: { "content-security-policy": "connect-src 'none'; frame-src 'none'; object-src 'none'" } });
        }
        if (media === url.origin && ["image", "font"].includes(kind)) {
          const response = await route.fetch({ maxRedirects: 0, timeout: 5000 });
          if (response.ok()) return await route.fulfill({ response });
        }
      } catch { /* A missing optional image should not stop the deployment. */ }
      return route.abort();
    });
    await page.goto(origin + "/", { waitUntil: "load", timeout: 15000 });
    await page.evaluate(async () => {
      const visible = [...globalThis.document.images].filter(img => img.getBoundingClientRect().top < globalThis.innerHeight);
      for (const img of visible) img.loading = "eager";
      await Promise.race([
        Promise.allSettled([globalThis.document.fonts.ready, ...visible.map(img => img.decode())]),
        new Promise(resolve => setTimeout(resolve, 5000))
      ]);
    });
    const jpeg = await page.screenshot({ type: "jpeg", quality: 85, animations: "disabled", timeout: 10000 });
    await writeFile(join(root, "three-acts-thumbnail.jpg"), jpeg);
    console.log("Captured the desktop homepage thumbnail.");
  } finally {
    await browser.close();
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) await captureHomepage(process.argv[2]);
