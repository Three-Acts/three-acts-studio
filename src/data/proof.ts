/** Public proof uses reviewed placements and verified results only. */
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
}

export const quote: ProofQuote = {
  text: "I would highly recommend Craig to anyone looking for a website developer who genuinely cares about delivering quality work and ensuring his clients are happy with the end result.",
  name: "Amy van Niekerk",
  role: "Designing Minds",
  avatar: { image: designingMindsLogo, alt: "" },
};

// Review the exact wording and placement before enabling either surface.
export const quotePlacements: { home: boolean; about: boolean } = {
  home: false,
  about: false,
};

// Add verified, approved business figures here. A mock video is not proof.
export const results: readonly ProofResult[] = [];
