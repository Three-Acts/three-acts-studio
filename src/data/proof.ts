/**
 * Home › "Results and kind words." (Figma 559:13217) — the only source of
 * proof content. Real, approved words and figures only (Figma Card/Proof tile
 * 56:64): never placeholder quotes, invented figures or client names. The
 * section shows what is here and nothing else; with both lists empty it is
 * not rendered.
 *
 * quotes   Card/Proof tile, Type = Quote.
 * results  Card/Proof tile, Type = Result: a verified figure from a live
 *          project, and a link to the case study that evidences it. None yet —
 *          the Figma "[Result]" tiles are placeholders.
 *
 * The Figma Video tile ("[Client name]") is a placeholder as well and is not
 * built; add it with a real, captioned testimonial video.
 */
export interface ProofQuote {
  text: string;
  name: string;
  role: string;
}

export interface ProofResult {
  figure: string;
  body: string;
  linkLabel: string;
  href: string;
}

export const quotes: readonly ProofQuote[] = [
  {
    text: "I would highly recommend Craig to anyone looking for a website developer who genuinely cares about delivering quality work and ensuring his clients are happy with the end result.",
    name: "Amy van Niekerk",
    role: "Designing Minds",
  },
];

export const results: readonly ProofResult[] = [];
