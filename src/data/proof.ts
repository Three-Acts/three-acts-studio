/**
 * Proof section content.
 *
 * ⚠️ Everything here is placeholder copy from the Figma file. Per the design notes
 * ("Use only real, approved quotes, results and videos. Results tiles must link to the
 * case study that evidences them."), replace these before launch — or set `enabled: false`
 * to hide the section until real proof is ready.
 */
export const proof = {
  enabled: false,
  quote: {
    text: "[Client quote — what it was like to work together and what changed for the business. Real, approved words only.]",
    name: "[Client name]",
    role: "[Role @ Company]",
    /** Optional square avatar in /public, e.g. "/proof/jane.jpg". */
    avatar: undefined as string | undefined,
  },
  video: {
    name: "[Client name]",
    role: "[Role @ Company]",
    /** MP4/WebM URL of the testimonial. Without it the player stays inert. */
    src: undefined as string | undefined,
    /** WebVTT captions — required for an accessible testimonial video. */
    captions: undefined as string | undefined,
    durationLabel: "0:30",
  },
  results: [
    {
      figure: "[Result]",
      body: "[Adoption or time-saved figure from a live project.]",
      linkLabel: "Read the case study",
      href: "/#work",
    },
    {
      figure: "[Result]",
      body: "[Outcome after launch — e.g. conversion or revenue change. Verified figures only.]",
      linkLabel: "See what we built",
      href: "/#work",
    },
  ],
};
