import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

/**
 * The picture of the home page that Source shows for this website. It is taken at the end of a build on Vercel,
 * once the pages show the approved pictures, in a process of its own so that a browser problem can't stop a release.
 */
export async function homepageThumbnail(dir: URL, env = process.env) {
  const required = env.THREE_ACTS_THUMBNAIL === "1";
  if (!required && env.VERCEL_ENV !== "production" && env.VERCEL_ENV !== "preview") return;
  await promisify(execFile)(process.execPath, ["scripts/homepage-thumbnail.mjs", fileURLToPath(dir)], { timeout: 90_000 }).then(
    ({ stdout }) => console.log(stdout.trim()),
    (error: Error) => {
      if (required) throw error;
      console.warn("Homepage thumbnail unavailable.", error.message.slice(0, 300));
    },
  );
}
