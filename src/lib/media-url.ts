type VerifiedMedia = { path: string; key: string; sha256: string };

const origin = "https://media.threeacts.dev";
// Only Astro fingerprinted images. Public paths and inline data URLs pass through.
const astroImage = /^_astro\/[\w.-]+\.[A-Za-z\d_-]{8,}\.(?:avif|gif|jpe?g|png|svg|webp)$/i;
const safeKey = /^[A-Za-z\d_-][\w.-]*(?:\/[A-Za-z\d_-][\w.-]*)*$/;
const manifests = import.meta.glob<VerifiedMedia[]>("../../scripts/media-cdn.manifest.json", {
  eager: true,
  import: "default",
});

const urls = new Map<string, string>();
if (import.meta.env.PROD && import.meta.env.PUBLIC_MEDIA_CDN === "1") {
  for (const { path, key, sha256 } of manifests["../../scripts/media-cdn.manifest.json"] ?? []) {
    if (astroImage.test(path) && safeKey.test(key) && /^[a-f\d]{64}$/i.test(sha256)) {
      urls.set("/" + path, origin + "/" + key);
    }
  }
}

export function mediaUrl(src: string): string {
  return urls.get(src) ?? src;
}
