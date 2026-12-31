/**
 * Home › "Results and kind words" (Figma 559:13217): the proof shown in the
 * Results bento, copied verbatim from the Figma frame.
 *
 * quote    Card/Proof tile, Type = Quote: a real, approved quote (Amy van
 *          Niekerk, Designing Minds) with the client's logo as the avatar.
 * results  Card/Proof tile, Type = Result.
 * video    "Proof tile (treated)": the testimonial video tile.
 *
 * LAUNCH BLOCKERS: the results and the video are Figma placeholders, built as
 * drawn on instruction ("[Result]", "[Client name]", "[Role @ Company]", the
 * bracketed details, and the "7,400+" figure, whose detail is itself a
 * placeholder). Replace them with verified figures (each linked to the case
 * study that evidences it) and a real, captioned video before launch.
 */
import type { ImageMetadata } from "astro";
import designingMindsLogo from "../assets/home/proof-avatar-designing-minds.png";

export interface ProofQuote {
  text: string;
  name: string;
  role: string;
  avatar: { image: ImageMetadata; alt: string };
}

export interface ProofResult {
  figure: string;
  body: string;
  /** Where "See what we built" goes; no link without it. */
  href?: string;
}

export interface ProofVideo {
  name: string;
  role: string;
  time: string;
}

export const quote: ProofQuote = {
  text: "I would highly recommend Craig to anyone looking for a website developer who genuinely cares about delivering quality work and ensuring his clients are happy with the end result.",
  name: "Amy van Niekerk",
  role: "Designing Minds",
  avatar: { image: designingMindsLogo, alt: "" },
};

// From the shop's Google Analytics for the last months of 2026, rounded down.
export const results: readonly ProofResult[] = [
  { figure: "7,900+", body: "visitors we helped the Designing Minds shop reach in the last few months of 2026.", href: "/work/designing-minds" },
  { figure: "3,700+", body: "of those visitors first found Designing Minds through unpaid search.", href: "/work/designing-minds" },
];

export const video: ProofVideo = {
  name: "[Client name]",
  role: "[Role @ Company]",
  time: "0:00 / 0:30",
};
