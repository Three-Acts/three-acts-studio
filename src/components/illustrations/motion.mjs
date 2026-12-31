/**
 * The motion of every illustration, in one place. The website turns it into CSS
 * (`motionCss`, used by Illustration.astro) and the Figma Prototype page carries
 * the same keyframes, so change both together.
 *
 * How the motion should feel:
 *   1. It tells one small story per picture: something is done, something answers.
 *   2. Things arrive fast and settle slowly (`out`), leave by speeding up (`in`),
 *      and travel with a hard ramp: slow, a quick jump in the middle, slow (`inOut`).
 *   3. Neighbours overlap, a few hundredths to a few tenths of a second apart.
 *   4. Lines and text are uncovered, never squashed.
 *   5. The finished picture holds at least as long as a glance needs, then clears quickly.
 *
 * Layers are named after their Figma layers. Each has up to seven tracks, lists
 * of keyframes `[seconds, value, easing]`; the easing is how the value arrives:
 *
 *   o  opacity, a factor on top of the layer's own opacity (1 = as drawn)
 *   m  move, `[seconds, x, y, easing]` in Figma px away from where it is drawn
 *   s  scale, about the layer's centre or its `pivot` ([0, 0] = top left, [1, 1] = bottom right)
 *   r  turn, in degrees clockwise
 *   c  uncover from the left edge (0 = hidden, 1 = all of it)
 *   g  stretch in width from the left edge
 *   h  stretch in height from the top edge
 *
 * A layer with `rest` is drawn at that opacity, and its `o` values are plain opacities.
 *
 * A track holds its first value before the first keyframe and its last value
 * after the last, and both are the drawn state: the still picture is always the
 * start and the end of the animation, and what reduced motion shows.
 */

const EASE = {
  out: "cubic-bezier(.16,1,.3,1)",
  in: "cubic-bezier(.7,0,.84,0)",
  inOut: "cubic-bezier(.76,0,.24,1)",
  back: "cubic-bezier(.34,1.45,.64,1)",
  type: "cubic-bezier(.35,.1,.45,1)",
  linear: "linear",
  hold: "step-end",
};

/** Leaves at `out` (towards `to`), then comes back at `at` from `from`: x, y, s (scale), r (turn). */
const swap = (out, at, from = {}, { d = 0.7, ease = "out", fade = 0.22, leave = 0.24, to = {}, pivot } = {}) => {
  const gone = out + leave;
  // Into place a moment before it shows, so no frame catches it on the way.
  const set = Math.max(gone + 0.01, at - 0.05);
  const track = (key, rest) =>
    (key in from || key in to) && [
      [out, rest],
      [gone, to[key] ?? rest, "in"],
      [set, from[key] ?? rest, "hold"],
      [at, from[key] ?? rest],
      [at + d, rest, ease],
    ];
  const s = track("s", 1);
  const r = track("r", 0);
  const moves = ["x", "y"].some((key) => key in from || key in to);
  return {
    o: [[out, 1], [gone, 0, "in"], [at, 0, "hold"], [at + fade, 1, "out"]],
    ...(moves && {
      m: [[out, 0, 0], [gone, to.x ?? 0, to.y ?? 0, "in"], [set, from.x ?? 0, from.y ?? 0, "hold"], [at, from.x ?? 0, from.y ?? 0], [at + d, 0, 0, ease]],
    }),
    ...(s && { s }),
    ...(r && { r }),
    ...(pivot && { pivot }),
  };
};

/** Springs up from small. */
const pop = (out, at, from = {}, options = {}) =>
  swap(out, at, { s: 0.5, ...from }, { d: 0.55, ease: "back", fade: 0.12, to: { s: 0.8 }, ...options });

/** Is wiped back to its left edge at `out`, then uncovered again at `at`. */
const wipe = (out, at, d = 0.7, ease = "out", leave = 0.24) => ({
  c: [[out, 1], [out + leave, 0, "in"], [at, 0], [at + d, 1, ease]],
});

/** A button press at `at`: down fast, back with a little spring. */
const press = (at, depth = 0.92) => ({ s: [[at, 1], [at + 0.1, depth, "out"], [at + 0.5, 1, "back"]] });

/** Pops up well past its size and settles: a job ticked off. */
const tick = (out, at) => ({
  ...pop(out, at),
  s: [[out, 1], [out + 0.24, 0.8, "in"], [at - 0.05, 0.2, "hold"], [at, 0.2], [at + 0.18, 1.35, "out"], [at + 0.55, 1, "inOut"]],
});

/** A short swell at `at`. */
const pulse = (at, size = 1.12, d = 0.6) => ({ s: [[at, 1], [at + 0.14, size, "out"], [at + d, 1, "out"]] });

/** Adds the keyframes of later tracks to earlier ones. */
const join = (...parts) =>
  parts.reduce((all, part) => {
    const next = { ...all };
    for (const [key, value] of Object.entries(part)) {
      next[key] = Array.isArray(all[key]) && key !== "pivot" ? [...all[key], ...value] : value;
    }
    return next;
  }, {});

const each = (names, fn) => Object.fromEntries(names.map((name, i) => [name, fn(i, name)]));
const numbered = (name, count, fn) => each(Array.from({ length: count }, (_, i) => `${name} ${i + 1}`), fn);

/* Design & Development: the code window types eight lines (13 apart, y 158 + 13i);
   the caret is drawn at the end of line 4. */
const codeStart = [430, 442, 454, 454, 442, 442, 454, 430];
const codeEnd = [514, 522, 518, 536, 472, 532, 512, 452];
const lineFor = codeStart.map((start, i) => 0.1 + (codeEnd[i] - start) * 0.0026);
const lineAt = codeStart.map((_, i) => 1.05 + lineFor.slice(0, i).reduce((sum, d) => sum + d + 0.09, 0));
const codeCaret = [[0.3, 0, 0], [0.6, 430 - 536, -39, "hold"]];
codeStart.forEach((start, i) => {
  const y = (i - 3) * 13;
  codeCaret.push([lineAt[i], start - 536, y, "hold"], [lineAt[i] + lineFor[i], codeEnd[i] - 536, y, "type"]);
});
codeCaret.push([4.6, 0, 0, "hold"]);
const blink = (from, times) =>
  Array.from({ length: times }, (_, i) => [[from + i * 0.9, 0, "hold"], [from + 0.4 + i * 0.9, 1, "hold"]]).flat();

/* Platform Migrations: one packet carries each part of the old page along the
   route (80.5 across, then 59.5 down). The corner is where it goes fastest. Once
   all four have landed the route fills up again, to the packets as drawn. */
const ROUTE = { across: 80.5, length: 140 };
const PACKETS = [22, 54, 98, 122];
const leaves = (part) => 1 + part * 0.5;
const lands = (part) => leaves(part) + 0.78;
const packet = (i) => {
  const rest = PACKETS[i];
  const place = (d) => (d <= ROUTE.across ? [d, 0] : [ROUTE.across, d - ROUTE.across]);
  const at = (t, d, ease) => [t, place(d)[0] - place(rest)[0], place(d)[1] - place(rest)[1], ease];
  const go = leaves(3 - i);
  const back = 4.2 + (3 - i) * 0.14;
  return {
    m: [
      [0.5, 0, 0], at(0.51, 0, "hold"), at(go, 0),
      at(go + 0.5, ROUTE.across, "in"), at(go + 0.9, ROUTE.length, "out"), at(go + 0.91, 0, "hold"), at(back, 0),
      ...(rest > ROUTE.across
        ? [at(back + 0.5, ROUTE.across, "in"), at(back + 0.95, rest, "out")]
        : [at(back + 0.9, rest, "inOut")]),
    ],
    o: [
      [0.3, 1], [0.5, 0, "in"], [go, 0], [go + 0.12, 1, "out"], [go + 0.76, 1], [go + 0.88, 0, "in"],
      [back, 0], [back + 0.15, 1, "out"],
    ],
  };
};
/** A part of the old page dims while its copy travels, and is back once that has landed. */
const copied = (part) => {
  const go = leaves(part);
  return { o: [[go, 1], [go + 0.35, 0.35, "inOut"], [go + 1.15, 0.35], [go + 1.75, 1, "inOut"]] };
};

/* Parts that are invisible at rest, so Figma leaves them out of its export. */
const cursor = (x, y) =>
  `<g data-extra="Cursor" opacity="0"><path fill="#fff" stroke="#1A1A1A" stroke-width="1.25" d="M${x} ${y}v17.2l4.3-4 2.9 6.6 3-1.3-2.9-6.4h5.7z"/></g>`;
const ring = (x, y, r = 12) =>
  `<circle data-extra="Click" opacity="0" cx="${x}" cy="${y}" r="${r}" stroke="#3275FF" stroke-width="1.5"/>`;
const PUBLISH =
  '<path data-extra="Publish active" opacity="0" fill="#3275FF" d="M444 148h60a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-60a2 2 0 0 1-2-2v-14a2 2 0 0 1 2-2z"/>';
/** The ring that spreads from a click at `at`. */
const click = (at) => ({
  rest: 0,
  o: [[at, 0], [at + 0.02, 0.9, "hold"], [at + 0.6, 0, "in"]],
  s: [[at - 0.01, 1], [at, 0.3, "hold"], [at + 0.6, 1.7, "out"], [at + 0.7, 1, "hold"]],
});
/** The pointer glides in from x/y, arrives at `at` and leaves at `leave`. */
const pointer = (at, leave, x, y, d = 0.95) => ({
  rest: 0,
  o: [[at - d, 0], [at - d + 0.2, 1, "out"], [leave, 1], [leave + 0.45, 0, "in"]],
  m: [[at - d - 0.01, 0, 0], [at - d, x, y, "hold"], [at, 0, 0, "inOut"], [leave, 0, 0], [leave + 0.45, x / 3, y / 3, "in"], [leave + 0.5, 0, 0, "hold"]],
});

const checks = ["Redirects", "Forms", "Checkout", "Analytics"];
const health = ["Forms", "Links", "Checkout", "Updates", "Hosting"];
/** The health check moves down the list. It lingers on rows with a problem and skips past an OK. */
const scanAt = (i) => [1.1, 1.7, 2.4, 2.75, 3.4][i];
const isOk = (name) => name === "Checkout" || name === "Hosting";

/** The feature cards are drawn at component size: 360 × 270, in the middle of 416 × 320. */
const CARD = [28, 25, 360, 270];

/* What piles up: the first jobs land one at a time, each sooner after the last,
   until they pour in. They line up in order, the oldest at the bottom. */
const landAt = [0.5, 1.4, 2.1, 2.6, 2.92, 3.12, 3.25, 3.35];
const land = (i) => swap(0.05 + (7 - i) * 0.02, landAt[i], { y: -44 }, { d: 0.6, fade: 0.14, to: { y: 14 } });

/**
 * root   the Figma group that holds the drawing, without its grid and fades (or how its name starts)
 * view   the part of the drawing to show: x, y, width, height. Always 4:3, the
 *        360 × 270 middle of the 416 × 320 (13:10) component, so every picture has
 *        the same shape and any of them can stand in for another.
 * scale  display size, for art that is always drawn larger than the component
 * extra  parts that are invisible at rest, which Figma leaves out of its export:
 *        a list of [insert after this layer, or null for the top, markup]
 * front  layers that pass over their neighbours, so they are drawn last
 * from   when the picture has cleared and the story starts. The first time it is
 *        seen it starts here, so a finished picture never blinks away.
 * once   plays once when it comes into view and again on hover; the rest loop
 * time   length in seconds
 */
export const illustrations = {
  "design-development": {
    root: "Motif",
    view: [175.88, -4.09, 416.25, 312.19],
    time: 6.2,
    from: 0.9,
    layers: {
      ...numbered("Code line", 8, (i) => wipe(0.3 + (7 - i) * 0.05, lineAt[i], lineFor[i], "type", 0.16)),
      Caret: { m: codeCaret, o: [[0.3, 1], [0.35, 0, "hold"], [0.88, 1, "hold"], [4.4, 0, "hold"], [4.7, 1, "hold"], ...blink(5.4, 1)] },
      Hero: wipe(0.5, lineAt[1] + 0.1, 0.9, "inOut", 0.3),
      Heading: wipe(0.42, lineAt[3] + 0.1, 0.7, "inOut", 0.26),
      Text: wipe(0.36, lineAt[5], 0.7, "inOut", 0.26),
      Card: pop(0.3, lineAt[7], { s: 0.7, y: 10 }),
    },
  },
  "search-visibility": {
    root: "Motif",
    view: [215.25, 40.69, 337.5, 253.12],
    time: 6.6,
    front: ["Your result card", "Your result", "Arrow"],
    from: 0.85,
    layers: {
      Query: wipe(0.4, 1, 0.7, "type", 0.35),
      Caret: { m: [[0.4, 0, 0], [0.75, -128, 0, "in"], [1, -128, 0], [1.7, 0, 0, "type"]], o: [[5, 1], ...blink(5.1, 2)] },
      "Your result card": {
        o: [[0.35, 1], [0.6, 0, "in"], [2.62, 0], [2.85, 1, "out"]],
        m: [[0.6, 0, 0], [0.61, 0, 116, "hold"], [2.8, 0, 116], [3.7, 0, 0, "inOut"]],
        s: [[0.6, 1], [0.61, 0.9, "hold"], [2.62, 0.9], [3.1, 1.03, "out"], [3.4, 1.03], [3.85, 1, "inOut"]],
      },
      Arrow: join(swap(0.3, 3.65, { y: 12 }, { d: 0.6, ease: "back", to: { y: -16 } }), {
        m: [[4.7, 0, 0], [4.95, 0, -10, "out"], [5.4, 0, 0, "inOut"]],
      }),
      "Your result": {
        o: [[0.35, 1], [0.6, 0, "in"], [2.05, 0], [2.3, 1, "out"]],
        m: [[0.6, 0, 0], [0.61, 0, 116 + 18, "hold"], [2.05, 0, 116 + 18], [2.6, 0, 116, "out"], [2.8, 0, 116], [3.7, 0, 0, "inOut"]],
        s: [[2.62, 1], [3.1, 1.03, "out"], [3.4, 1.03], [3.85, 1, "inOut"]],
      },
      ...numbered("Result", 3, (i) => {
        const up = -52;
        const seen = 1.8 + i * 0.08;
        const passed = 2.98 + (2 - i) * 0.08;
        return {
          o: [[0.4 + i * 0.05, 1], [0.64 + i * 0.05, 0, "in"], [seen, 0], [seen + 0.25, 1, "out"]],
          m: [
            [0.4 + i * 0.05, 0, 0], [0.64 + i * 0.05, 0, 10, "in"], [seen, 0, up + 18, "hold"],
            [seen + 0.55, 0, up, "out"], [passed, 0, up], [passed + 0.55, 0, 0, "inOut"],
          ],
        };
      }),
    },
  },
  "platform-migrations": {
    root: "Motif",
    view: [192.75, 6.56, 382.5, 286.88],
    time: 6.8,
    from: 0.9,
    layers: {
      ...numbered("Packet", 4, (i) => packet(i)),
      "Route end": join(...[0, 1, 2, 3].map((part) => pulse(lands(part), 1.8, 0.44))),
      "New logo": wipe(0.42, lands(0), 0.5),
      "New heading": wipe(0.38, lands(1), 0.6),
      "New image": pop(0.34, lands(2), { s: 0.75, y: 8 }),
      "New button": pop(0.3, lands(3)),
      "Old logo": copied(0),
      "Old heading": copied(1),
      "Old image": copied(2),
      "Old button": copied(3),
    },
  },
  "site-care": {
    root: "Motif",
    view: [181.5, 2.12, 405, 303.75],
    time: 7,
    from: 0.8,
    layers: {
      "Message 1": pop(0.42, 0.95, { s: 0.6, y: 24 }, { pivot: [0, 1], to: { y: -12 } }),
      "Task 1 done": tick(0.3, 1.75),
      Reply: pop(0.38, 2.15, { s: 0.6, y: 24 }, { pivot: [1, 1], to: { y: -12 } }),
      "Message 2": pop(0.34, 3.05, { s: 0.6, y: 24 }, { pivot: [0, 1], to: { y: -12 } }),
      "Task 2 done": tick(0.34, 3.85),
      "Message draft": wipe(0.3, 4.4, 0.75, "type"),
    },
  },
  customers: {
    root: "Motif",
    view: [102.25, 89.69, 427.5, 320.62],
    time: 6.6,
    from: 0.7,
    extra: [[null, ring(198, 274, 18)], [null, cursor(198, 272)]],
    layers: {
      // The click brings the next page.
      "Heading line 1": join(wipe(0.36, 0.8, 0.8), wipe(3.6, 3.95, 0.8, "inOut")),
      "Heading line 2": join(wipe(0.32, 0.92, 0.8), wipe(3.56, 4.05, 0.8, "inOut")),
      "Product image": join(
        swap(0.3, 1.05, { y: 20, s: 0.9 }, { d: 0.9, to: { y: 12 } }),
        swap(3.62, 4, { y: 20, s: 0.9 }, { d: 0.8, to: { y: -12 } }),
      ),
      Button: join(pop(0.28, 1.45), { s: [[2.95, 1], [3.2, 1.05, "out"], [3.4, 1.05], [3.5, 0.9, "out"], [3.95, 1, "back"]] }),
      Click: click(3.48),
      Cursor: pointer(3.15, 4.9, 120, 88),
    },
  },
  "your-team": {
    root: "Motif",
    view: [102.25, 89.69, 427.5, 320.62],
    time: 7.2,
    from: 0.75,
    front: ["Caret"],
    extra: [["Publish", PUBLISH], [null, ring(484, 158, 16)], [null, cursor(484, 156)]],
    layers: {
      "Value 1": wipe(0.35, 0.95, 0.75, "type", 0.3),
      Caret: {
        m: [
          [0.35, 0, 0], [0.65, -148.5, 0, "in"], [0.95, -148.5, 0], [1.7, 0, 0, "type"],
          [2.6, -148.5, 132, "hold"], [2.65, -148.5, 132], [3.1, -76, 132, "type"], [4.75, 0, 0, "hold"],
        ],
        o: [[2.39, 1], [2.4, 0, "hold"], [2.6, 1, "hold"], [4.1, 0, "hold"], [6.75, 1, "hold"]],
      },
      Image: pop(0.35, 1.9, { s: 0.6 }),
      "Image name": wipe(0.3, 2.1, 0.6),
      "Image size": wipe(0.25, 2.22, 0.6),
      "Value 2": wipe(0.3, 2.65, 0.45, "type"),
      Publish: press(4.1),
      "Publish active": { rest: 0, o: [[4.1, 0], [4.25, 1, "out"], [6.7, 1], [7.05, 0, "inOut"]], ...press(4.1) },
      Click: click(4.1),
      Cursor: pointer(3.85, 4.8, -70, 120, 1),
    },
  },

  /* The dark bands. */
  "build-preview": {
    root: "Browser",
    view: [71.95, 20.19, 607.5, 455.62],
    time: 7.1,
    from: 0.9,
    layers: {
      "Heading line 2": { g: [[0.3, 1], [0.85, 1.75, "inOut"], [2.5, 1.75], [3.15, 1, "inOut"]] },
      "Comment pin": join(pop(0.3, 1.05, { s: 0.3, y: -34 }, { to: { y: -10 } }), pulse(2.35, 1.25)),
      Comment: pop(0.25, 1.35, { s: 0.6, x: -10 }, { pivot: [0, 0.5], to: { x: -8 } }),
      Cursor: swap(0.35, 3.2, { x: 150, y: 30 }, { d: 1, ease: "inOut", to: { x: 24, y: 18 } }),
      "Get a quote": { s: [[4, 1], [4.2, 1.04, "out"], [4.4, 1.04], [4.5, 0.92, "out"], [4.95, 1, "back"]] },
      "Click ring": swap(0.3, 4.48, { s: 0.2 }, { d: 0.6 }),
      "Focus ring": swap(0.3, 4.6, { s: 1.14 }, { d: 0.6 }),
      "Resolved pin": pop(0.25, 4.8, { s: 0.2, y: 8 }),
    },
  },
  "switch-over": {
    root: "Switch-over",
    view: [145.07, 57.03, 461.25, 345.94],
    time: 7.4,
    from: 0.9,
    layers: {
      ...Object.assign(
        {},
        ...checks.map((name, i) => ({
          [`${name} tick`]: pop(0.3 + (3 - i) * 0.05, 1 + i * 0.4, { s: 0.2 }),
          [`${name} status`]: wipe(0.3 + (3 - i) * 0.05, 1.12 + i * 0.4, 0.35, "type"),
        })),
      ),
      "Ready tag": join(pop(0.3, 2.85, { s: 0.6 }), pulse(4.25, 1.2, 0.8)),
      "Next route": { o: [[0.3, 1], [0.6, 0.25, "inOut"], [4.05, 0.25], [4.45, 1, "inOut"]] },
      // The switch only ever goes from old to new: it fades out and is set back while nobody sees it.
      Toggle: join(press(3.7, 0.94), { o: [[6.55, 1], [6.8, 0, "in"], [7, 0], [7.3, 1, "out"]] }),
      Knob: { m: [[3.8, 0, 0], [4.35, 26, 0, "inOut"], [6.9, 26, 0], [6.91, 0, 0, "hold"]] },
      "Next position": { o: [[3.8, 1], [4, 0, "out"], [6.9, 0], [6.91, 1, "hold"]] },
      "Live route": { o: [[3.95, 1], [4.4, 0.25, "inOut"], [6.85, 0.25], [7.3, 1, "inOut"]] },
      "Live dot": { o: [[4.05, 1], [4.4, 0.15, "inOut"], [7, 0.15], [7.3, 1, "inOut"]] },
    },
  },
  "health-check": {
    root: "Site Care band",
    view: [145.07, 57.03, 461.25, 345.94],
    time: 6.8,
    from: 0.95,
    layers: {
      // The highlight only ever works down the list: it fades out before it starts at the top or picks a row.
      "Row highlight": {
        o: [[0.2, 1], [0.44, 0, "in"], [0.6, 0], [0.85, 1, "out"], [4.05, 1], [4.3, 0, "in"], [4.4, 0], [4.7, 1, "out"]],
        m: [
          [0.5, 0, 0], [0.51, 0, -51.2, "hold"], [scanAt(1) - 0.2, 0, -51.2],
          [scanAt(1) + 0.15, 0, 0, "inOut"], [scanAt(2) - 0.2, 0, 0],
          [scanAt(2) + 0.15, 0, 51.2, "inOut"], [scanAt(3) - 0.2, 0, 51.2],
          [scanAt(3) + 0.15, 0, 101.6, "inOut"], [scanAt(4) - 0.2, 0, 101.6],
          [scanAt(4) + 0.15, 0, 151.8, "inOut"], [4.35, 0, 151.8], [4.36, 0, 0, "hold"],
        ],
      },
      ...Object.assign(
        {},
        ...health.map((name, i) => ({
          [`${name} dot`]: join(pop(0.2 + (4 - i) * 0.04, scanAt(i), { s: 0.1 }), i === 1 ? pulse(4.6, 1.6) : {}),
          [`${name} status`]: wipe(0.2 + (4 - i) * 0.04, scanAt(i) + 0.08, isOk(name) ? 0.2 : 0.4, "type"),
        })),
      ),
    },
  },
  "title-change": {
    root: "Title change",
    view: [71.95, 13.19, 607.5, 455.62],
    time: 5.9,
    from: 0.95,
    layers: {
      Before: { m: [[0.35, 0, 0], [0.9, 80, 58, "inOut"], [1.2, 80, 58], [2, 0, 0, "inOut"]] },
      After: swap(0.3, 1.25, { x: 16, y: 110, s: 0.92 }, { d: 0.8, ease: "inOut", leave: 0.35, fade: 0.45, to: { y: 60, s: 0.96 } }),
      "After label": wipe(0.7, 1.9, 0.6),
      "New title": wipe(0.7, 2.2, 0.9, "type"),
      "After text": wipe(0.7, 2.85, 0.8),
      Measured: swap(0.25, 3.5, { y: 22 }, { to: { y: 8 } }),
    },
  },

  /* The service page cards. Every drawing is one 360 × 270 frame, so they can be
     swapped and a new one starts from the same shape. */
  "marketing-sites": {
    root: "Drawing",
    view: CARD,
    time: 4.6,
    from: 0.4,
    once: true,
    layers: {
      "Featured work": {
        o: [[0.05, 1], [0.3, 0, "in"], [0.45, 0], [0.65, 1, "out"]],
        m: [[0.05, 0, 0], [0.3, -8, 20, "in"], [0.4, -8, 44, "hold"], [0.45, -8, 44], [1.05, -8, 8, "out"], [1.45, -8, 8], [1.9, 0, 0, "inOut"]],
        s: [[0.05, 1], [0.4, 0.94, "hold"], [1.45, 0.94], [1.9, 1, "inOut"]],
      },
      ...numbered("Work", 3, (i) => swap(0.05 + i * 0.03, 0.85 + i * 0.09, { y: 30 }, { to: { y: 10 } })),
      // Getting in touch is what the page is for, so that is where the visitor ends up.
      "Next step": join(pop(0, 2, { s: 0.4 }), press(3.2)),
      Click: click(3.2),
      Cursor: pointer(3.05, 3.8, 70, 92),
    },
  },
  stores: {
    root: "Drawing",
    view: CARD,
    time: 5.6,
    from: 0.4,
    once: true,
    layers: {
      // One filter picks out its products, then the other picks out different ones.
      "Filter 4 on": { rest: 0, o: [[1.4, 0], [1.5, 1, "out"], [3.4, 1], [3.55, 0, "out"]] },
      "Filter 2 on": { o: [[0.05, 1], [0.3, 0, "out"], [3.4, 0], [3.5, 1, "out"]] },
      ...Object.assign(
        {},
        ...[2, 5, 7].map((n, i) => ({
          [`Product ${n}`]: {
            o: [[1.4, 1], [1.7, 0.5, "out"], [3.4, 0.5], [3.6, 1, "out"]],
          },
          [`Match ${n}`]: {
            o: [[0.05, 1], [0.3, 0, "out"], [3.42 + i * 0.1, 0], [3.54 + i * 0.1, 1, "out"]],
            s: [[0.35, 1], [0.4, 0.6, "hold"], [3.42 + i * 0.1, 0.6], [3.92 + i * 0.1, 1, "out"]],
          },
        })),
        ...[3, 4, 6].map((n, i) => ({
          [`Product ${n}`]: {
            rest: 0.5,
            o: [[0.05, 0.5], [0.3, 1, "out"], [3.4, 1], [3.7, 0.5, "out"]],
          },
          [`Match ${n}`]: {
            rest: 0,
            o: [[1.42 + i * 0.1, 0], [1.54 + i * 0.1, 1, "out"], [3.4, 1], [3.6, 0, "out"]],
            s: [[0.35, 1], [0.4, 0.6, "hold"], [1.42 + i * 0.1, 0.6], [1.92 + i * 0.1, 1, "out"]],
          },
        })),
        ...[1, 8].map((n) => ({
          [`Product ${n}`]: { rest: 0.5, o: [[0.05, 0.5], [0.3, 1, "out"], [1.4, 1], [1.7, 0.5, "out"]] },
        })),
      ),
      "Click 4": click(1.4),
      Click: click(3.4),
      Cursor: {
        rest: 0,
        o: [[0.45, 0], [0.65, 1, "out"], [4, 1], [4.45, 0, "in"]],
        m: [
          [0.4, 0, 0], [0.45, 170, 96, "hold"], [1.3, 111, 0, "inOut"], [2.5, 111, 0], [3.3, 0, 0, "inOut"],
          [4, 0, 0], [4.45, 22, 34, "in"], [4.5, 0, 0, "hold"],
        ],
      },
    },
  },
  tools: {
    root: "Drawing",
    view: CARD,
    time: 4.8,
    from: 0.4,
    once: true,
    layers: {
      "Price value": wipe(0.05, 0.6, 0.65, "type"),
      Caret: { m: [[0.05, 0, 0], [0.29, -45, 0, "in"], [0.6, -45, 0], [1.25, 0, 0, "type"]] },
      Publish: press(2, 0.9),
      Click: click(2),
      Cursor: pointer(1.85, 2.45, 84, 60),
      "Live product": swap(0.05, 2.15, { x: -96, y: 50, s: 0.72 }, { d: 0.9, fade: 0.1, to: { x: 14, y: 8 } }),
      "Live price": wipe(0.05, 2.65, 0.5),
    },
  },
  "old-links": {
    root: "Drawing",
    view: CARD,
    time: 4.8,
    from: 0.4,
    once: true,
    layers: {
      // Someone clicks a link they saved long ago, and it opens the right page of the new site.
      Cursor: pointer(1.35, 2, 96, 104),
      "Old link": press(1.45, 0.94),
      Click: click(1.45),
      "New page": swap(0.05, 1.6, { x: -169, y: -89, s: 0.2 }, { d: 0.95, fade: 0.14, to: { x: 10, y: 10 } }),
      "Page image": wipe(0.02, 2.05, 0.7, "out", 0.2),
      "Page button": pop(0.02, 2.3, { s: 0.6 }, { leave: 0.2 }),
      Arrived: pop(0.02, 2.75, { s: 0.2 }, { leave: 0.2 }),
    },
  },
  "products-intact": {
    root: "Drawing",
    view: CARD,
    time: 5,
    from: 0.45,
    once: true,
    layers: {
      // Picked up on the old site, carried over and put down on the new one.
      "Moving product": {
        o: [[0.05, 1], [0.2, 0, "in"], [0.26, 0], [0.42, 1, "out"]],
        m: [[0.2, 0, 0], [0.23, -82, -98, "hold"], [1.75, -82, -98], [2.85, 0, 0, "inOut"]],
        s: [[1.4, 1], [1.65, 1.07, "out"], [2.8, 1.07], [3.1, 1, "out"]],
      },
      Cursor: {
        rest: 0,
        o: [[0.6, 0], [0.8, 1, "out"], [3.35, 1], [3.8, 0, "in"]],
        m: [
          [0.5, 0, 0], [0.55, -130, 40, "hold"], [1.35, -82, -98, "inOut"], [1.75, -82, -98], [2.85, 0, 0, "inOut"],
          [3.35, 0, 0], [3.8, 26, 30, "in"], [3.85, 0, 0, "hold"],
        ],
      },
      Checked: pop(0, 3.2, { s: 0.2 }),
    },
  },
  "checkout-tested": {
    root: "Drawing",
    view: CARD,
    time: 4.2,
    from: 0.45,
    once: true,
    layers: {
      "Rebuilt form": swap(0.1, 0.5, { x: -46, y: -40, s: 0.96 }, { d: 0.85, ease: "inOut", leave: 0.16, to: { y: 14 } }),
      ...numbered("Value", 4, (i) => wipe(0.26, 1.2 + i * 0.22, 0.45, "type", 0.05)),
      "Tested button": pop(0.26, 2.25, { s: 0.7 }, { leave: 0.05, ease: "out" }),
      "Tested tick": pop(0.26, 2.6, { s: 0.1 }, { leave: 0.05 }),
    },
  },
  "pages-retired": {
    root: "Drawing",
    view: CARD,
    time: 5,
    from: 0.45,
    once: true,
    layers: {
      // Visits are counted on every page. Two get none, are crossed off and make way.
      ...Object.assign(
        {},
        ...[1, 2, 4, 6].map((n, i) => ({
          [`Visits ${n}`]: { h: [[0.05, 1], [0.35, 0.001, "in"], [0.6 + i * 0.12, 0.001], [1.5 + i * 0.12, 1, "out"]], pivot: [0.5, 1] },
        })),
        ...[3, 5].map((n, i) => {
          const retired = 2.5 + i * 0.6;
          return {
            [`No visits ${n}`]: wipe(0.05, 1.5 + i * 0.15, 0.5, "type"),
            [`Retired ${n}`]: pop(0.05, retired, { s: 0.2 }),
            // The dashed outline is what stays behind, so it waits for the cross.
            [`Empty place ${n}`]: { o: [[0.05, 1], [0.3, 0, "in"], [retired + 0.2, 0], [retired + 0.8, 1, "inOut"]] },
            [`Unused page ${n}`]: {
              rest: 0.35,
              o: [[0.05, 0.35], [0.4, 1, "out"], [retired + 0.2, 1], [retired + 0.8, 0.35, "inOut"]],
            },
          };
        }),
      ),
    },
  },
  backlog: {
    root: "Drawing",
    view: CARD,
    time: 5.2,
    from: 0.45,
    once: true,
    layers: each([8, 7, 6, 5, 4, 3, 2, 1].map((n) => `Request ${n}`), land),
  },
  "care-log": {
    root: "Drawing",
    view: CARD,
    time: 4.6,
    from: 0.95,
    once: true,
    layers: {
      ...numbered("Entry", 4, (i) => swap(0.05 + (3 - i) * 0.03, 0.45 + i * 0.1, { y: 18 }, { to: { y: 8 } })),
      ...numbered("Entry tick", 4, (i) => pop(0.02, 1.3 + i * 0.45, { s: 0.2 }, { leave: 0.2 })),
    },
  },
  "search-results": {
    root: "Drawing",
    front: ["Your page"],
    view: CARD,
    time: 3.8,
    from: 0.4,
    once: true,
    layers: {
      "Query text": wipe(0.05, 0.45, 0.55, "type"),
      "Result 1": swap(0.05, 1, { y: 18 }, { to: { y: 8 } }),
      "Result 2": {
        o: [[0.08, 1], [0.32, 0, "in"], [1.08, 0], [1.3, 1, "out"]],
        m: [[0.32, 0, 0], [0.33, 0, -36, "hold"], [1.08, 0, -36], [1.6, 0, -54, "out"], [1.8, 0, -54], [2.45, 0, 0, "inOut"]],
      },
      "Your page": {
        o: [[0.05, 1], [0.3, 0, "in"], [1.16, 0], [1.38, 1, "out"]],
        m: [[0.3, 0, 0], [0.31, 0, 40, "hold"], [1.16, 0, 40], [1.7, 0, 30, "out"], [1.8, 0, 30], [2.45, 0, 0, "inOut"]],
      },
    },
  },
  "buyer-answers": {
    root: "Drawing",
    view: CARD,
    time: 6,
    from: 0.6,
    once: true,
    layers: {
      // The page as it was, then room is made, then the answer is written into it.
      Answer: swap(0, 2.3, { y: -6, s: 0.97 }, { d: 0.8, fade: 0.4, leave: 0.25 }),
      Description: {
        o: [[0, 1], [0.25, 0, "in"], [0.35, 0], [0.58, 1, "out"]],
        m: [[0.25, 0, 0], [0.3, 0, -41, "hold"], [1.4, 0, -41], [2.4, 0, 0, "inOut"]],
      },
      "Answer marker": pop(0, 2.8, { s: 0.2 }, { leave: 0.2 }),
      Label: wipe(0, 3.05, 1.35, "type", 0.2),
    },
  },
  "ai-answer": {
    root: "Drawing",
    view: CARD,
    scale: 1.5,
    time: 6.6,
    from: 0.95,
    once: true,
    layers: {
      Prompt: pop(0.05, 0.45, { s: 0.6, y: 14 }, { pivot: [1, 1], to: { y: -8 } }),
      "Assistant mark": pop(0.05, 1.05, { s: 0.3 }),
      Glyph: { r: [[1.2, 0], [2, 360, "inOut"]] },
      "Answer line 1": wipe(0.08, 1.9, 0.7, "type"),
      // The mention is written as part of the sentence, then listed as a source.
      "Answer line 2": wipe(0.08, 2.52, 0.34, "type"),
      "Your mention": wipe(0.08, 2.86, 0.42, "type"),
      "Answer line 2 end": wipe(0.08, 3.28, 0.2, "type"),
      "Answer line 3": wipe(0.08, 3.52, 0.5, "type"),
      "Sources label": wipe(0.08, 4.1, 0.25, "type"),
      ...numbered("Source", 3, (i) => swap(0.05 + (2 - i) * 0.03, 4.4 + i * 0.12, { y: -8 }, { to: { y: -6 } })),
    },
  },
};

export const layerId = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

const num = (n) => String(+n.toFixed(3));
const PROPERTIES = {
  o: ["opacity", (k) => num(k[1])],
  m: ["translate", (k) => `${num(k[1])}px ${num(k[2])}px`],
  s: ["scale", (k) => num(k[1])],
  r: ["rotate", (k) => `${num(k[1])}deg`],
  // Reaches a little past the edges once it is open, so nothing is trimmed.
  c: ["clip-path", (k) => `inset(-4px ${num(102 - k[1] * 106)}% -4px -4px)`],
  g: ["scale", (k) => `${num(k[1])} 1`],
  h: ["scale", (k) => `1 ${num(k[1])}`],
};
const PIVOT = { g: [0, 0.5], h: [0.5, 0] };

/** The CSS for one illustration. Nothing moves until the page sets `data-play` on it. */
export function motionCss(art) {
  const { layers, time, once, from } = illustrations[art];
  const scope = `[data-illustration="${art}"]`;
  let frames = "";
  let still = "";
  let play = "";
  for (const [name, layer] of Object.entries(layers)) {
    const selector = `[data-l="${layerId(name)}"]`;
    const names = [];
    let pivot = layer.pivot;
    for (const [track, [property, format]] of Object.entries(PROPERTIES)) {
      const keys = layer[track];
      if (!keys) continue;
      const id = `${art}-${layerId(name)}-${track}`;
      const points = [...keys];
      const values = track === "m" ? 3 : 2;
      if (points[0][0] > 0) points.unshift([0, ...points[0].slice(1, values)]);
      const last = points.at(-1);
      if (last[0] < time) points.push([time, ...last.slice(1, values)]);
      frames += `@keyframes ${id}{${points
        .map((key, i) => {
          // CSS puts an easing on the keyframe it leaves; the tracks put it on the one it reaches.
          const next = points[i + 1];
          const ease = next ? EASE[next[values] ?? "linear"] : "linear";
          const timing = ease === "linear" ? "" : `;animation-timing-function:${ease}`;
          return `${num((key[0] / time) * 100)}%{${property}:${format(key)}${timing}}`;
        })
        .join("")}}`;
      names.push(id);
      pivot ??= PIVOT[track];
    }
    if (pivot) still += `${scope} ${selector}{transform-origin:${pivot.map((n) => `${n * 100}%`).join(" ")}}`;
    if (layer.rest !== undefined) still += `${scope} ${selector}{opacity:${layer.rest}}`;
    play += `${scope}[data-play] ${selector}{animation:${names
      .map((id) => `${id} ${time}s linear ${once ? "1" : "infinite"} backwards`)
      .join(",")}}`;
  }
  play += `${scope}[data-play="first"] [data-l]{animation-delay:-${from}s}`;
  return `${still}@media screen and (prefers-reduced-motion:no-preference){${frames}${play}}`;
}
