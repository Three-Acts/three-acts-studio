/**
 * Home › "Results and kind words" (Figma 559:13217): the proof shown in the
 * Results bento, copied verbatim from the Figma frame.
 *
 * quote    Card/Proof tile, Type = Quote: a real, approved quote (Amy van
 *          Niekerk, Designing Minds) with the client's logo as the avatar.
 * results  Card/Proof tile, Type = Result.
 * voice    Card/Testimonial, Type = Audio: a voice message from the same client.
 *
 * LAUNCH BLOCKERS: the results are Figma placeholders, built as drawn on
 * instruction ("[Result]", the bracketed details, and the "7,400+" figure,
 * whose detail is itself a placeholder). Replace them with verified figures,
 * each linked to the case study that evidences it, before launch. The voice
 * message has no captions yet: add what is said to voice.captions. The caption
 * line stays hidden while that list is empty. Then take the line about it off
 * the Accessibility page.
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

export interface ProofVoice {
  name: string;
  role: string;
  src: string;
  /** Length in seconds, so the time shows before the file is downloaded. */
  duration: number;
  /** What is said, shown while it is said. Times in seconds. */
  captions: readonly { start: number; end: number; text: string }[];
  /** 44 bar heights in px (3 to 25), for the waveform. */
  bars: readonly number[];
  /** Loudness every 50 ms, one base-36 digit each (0 silent, z loudest). */
  levels: string;
}

export const quote: ProofQuote = {
  text: "I would highly recommend Craig to anyone looking for a website developer who genuinely cares about delivering quality work and ensuring his clients are happy with the end result.",
  name: "Amy van Niekerk",
  role: "Designing Minds",
  avatar: { image: designingMindsLogo, alt: "" },
};

export const results: readonly ProofResult[] = [
  { figure: "7,400+", body: "[Adoption or time-saved figure from a live project.]", href: "/work" },
  { figure: "[Result]", body: "[Outcome after launch, such as a change in conversion or revenue. Verified figures only.]", href: "/work" },
];

// bars and levels were measured from the recording: measure them again if it changes.
export const voice: ProofVoice = {
  name: "Amy van Niekerk",
  role: "Designing Minds",
  src: "https://media.threeacts.dev/audio/testimonial-voice.mp3",
  duration: 50.6,
  captions: [],
  bars: [13, 15, 14, 14, 14, 21, 14, 16, 17, 20, 21, 14, 17, 12, 15, 23, 24, 12, 20, 14, 25, 14, 3, 19, 22, 15, 17, 14, 14, 17, 20, 14, 25, 18, 16, 16, 20, 20, 19, 13, 24, 11, 15, 7],
  levels:
    "00000c20000010000000rzzo6ptro16bttsrt91vlkimvk46nje00uxs9sttqi00ji9jvs7400llnjife6102enzrxrmrxuc04mm08eorjd0lwvpjhozxusi3pmlvusre0000sspuztrprrsa7k2ur6hpuid2uufmofpttvtgojcfh04susuvs88qusf00000010000yzwvrbmnqytmwugollmjluuvr26vtttqd0000041zzxpwtuuuws66qtapqplkc07qqsqmvr0qprojb00000000zzovtidusnkdvlrq4t90atsqnajsj2nnjdcmuwmnf7gnlk300000000000zzypwyrxqksscrpdqmsttuuwvtj9100ozzzzrcyvo00tui0nplld0td3ld3sng200000itzwbwwwuqmajyyh0muq7tua7luuutnnmjcmxsca0sqkh70000000xohzzea9rxyutiyxxuprombqk80uvvo50okjawtllf0golnlmjff20000000000000lzvuuvtxi0qqkssdhg80rsqkhskroryxws004wxs1jhzyxp5jorsmemwo0em9fvsiqtpdqk7tuqqhxu4lrpn072qwvuus91hsc9oqpsvl20ws8anmlkoisxsvtno973pqqmnjd80101020000vvcrzi1wxi8ntqsunnsqtrllvwxyxseqqrf01pqtro4kvqhkuprhaqwtb0048wzzgszwwtpgjklvvstuspb0lenxwwrno04jqqvup82lhwutl4000000000nsyomxwvtosq4jjhjlg8txvwta05sotutoq8nr900uyxuxuf7vmlksuvi4qyvlbqgktstvstj0jzzksaryr1rvrflia4xwt45pjsvvrk000000000rqqngidrxyva0drmfiwzzywwwkuh01pxwo5lnftk0pprrf0oohniiqflrpn9430000000qywypisfqurkkpm700lluotkib00000d0050",
};
