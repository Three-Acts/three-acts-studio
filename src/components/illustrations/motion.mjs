/**
 * The motion of every illustration, in one place. The website turns it into CSS
 * (`motionCss`, used by Illustration.astro) and the Figma Prototype page carries
 * the same keyframes, so change both together.
 *
 * Layers are named after their Figma layers. Each has up to five tracks, lists
 * of keyframes `[seconds, value, easing]`; the easing is how the value arrives:
 *
 *   o  opacity, a factor on top of the layer's own opacity (1 = as drawn)
 *   m  move, `[seconds, x, y, easing]` in Figma px away from where it is drawn
 *   s  scale about the layer's centre
 *   g  grow in width from the left edge
 *   h  grow in height from the top edge
 *
 * A track holds its first value before the first keyframe and its last value
 * after the last, and both are the drawn state: the still picture is always the
 * start and the end of the animation, and what reduced motion shows.
 */

const EASE = {
  out: "cubic-bezier(0,0,.58,1)",
  inOut: "cubic-bezier(.42,0,.58,1)",
  back: "cubic-bezier(.34,1.56,.64,1)",
  linear: "linear",
  hold: "step-end",
};

/** Fades a layer out at `out`, then brings it back at `at`, from x/y away or from a scale. */
const show = (out, at, { x = 0, y = 0, s, d = 0.4 } = {}) => ({
  o: [[out, 1], [out + 0.3, 0, "out"], [at, 0, "hold"], [at + (s ? 0.2 : d), 1, "out"]],
  ...((x || y) && { m: [[at - 0.01, 0, 0], [at, x, y, "hold"], [at + d, 0, 0, "out"]] }),
  ...(s && { s: [[at - 0.01, 1], [at, s, "hold"], [at + d, 1, "back"]] }),
});

/** Fades a layer out at `out`, then draws it from its left (or top) edge at `at`. */
const grow = (out, at, d = 0.5, track = "g", ease = "inOut") => ({
  o: [[out, 1], [out + 0.3, 0, "out"], [at, 1, "hold"]],
  [track]: [[at - 0.01, 1], [at, 0.001, "hold"], [at + d, 1, ease]],
});

/** A button press at `at`. */
const press = (at) => ({ s: [[at, 1], [at + 0.12, 0.94, "out"], [at + 0.36, 1, "out"]] });

const each = (names, fn) => Object.fromEntries(names.map((name, i) => [name, fn(i, name)]));

/* Design & Development: the code window types eight lines (13 apart, y 158 + 13i);
   the caret is drawn at the end of line 4. */
const codeStart = [430, 442, 454, 454, 442, 442, 454, 430];
const codeEnd = [514, 522, 518, 536, 472, 532, 512, 452];
const lineAt = (i) => 1.6 + i * 0.55;
const codeCaret = [[1.59, 0, 0]];
codeStart.forEach((start, i) => {
  const y = (i - 3) * 13;
  codeCaret.push([lineAt(i), start - 536, y, "hold"], [lineAt(i) + 0.42, codeEnd[i] - 536, y, "inOut"]);
});
codeCaret.push([6.6, 0, 0, "hold"]);

/* Platform Migrations: packets run along the route (80.5 across, then 59.5 down)
   at 35px a second, twice round in one loop. */
const ROUTE = { across: 80.5, length: 140, speed: 35 };
const onRoute = (d) => (d <= ROUTE.across ? [d, 0] : [ROUTE.across, d - ROUTE.across]);
const packet = (rest) => {
  const [x0, y0] = onRoute(rest);
  const at = (t, d, ease) => [t, onRoute(d)[0] - x0, onRoute(d)[1] - y0, ease];
  const m = [[0, 0, 0]];
  const o = [[0, 1]];
  for (let lap = 0; lap < 2; lap++) {
    const start = lap * (ROUTE.length / ROUTE.speed) - rest / ROUTE.speed;
    if (rest < ROUTE.across) m.push(at(start + ROUTE.across / ROUTE.speed, ROUTE.across, "linear"));
    const end = start + ROUTE.length / ROUTE.speed;
    m.push(at(end - 0.001, ROUTE.length, "linear"), at(end, 0, "hold"));
    if (rest >= ROUTE.across) m.push(at(end + ROUTE.across / ROUTE.speed, ROUTE.across, "linear"));
    o.push([end - 0.15, 1], [end, 0, "linear"], [end + 0.15, 1, "linear"]);
  }
  m.push([8, 0, 0, "linear"]);
  return { m, o };
};

const CURSOR =
  '<g data-extra="Cursor" opacity="0"><path fill="#fff" stroke="#1A1A1A" stroke-width="1.25" d="M198 272v17.2l4.3-4 2.9 6.6 3-1.3-2.9-6.4h5.7z"/></g>';
const PUBLISH =
  '<path data-extra="Publish active" opacity="0" fill="#3275FF" d="M444 148h60a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-60a2 2 0 0 1-2-2v-14a2 2 0 0 1 2-2z"/>';

const checks = ["Redirects", "Forms", "Checkout", "Analytics"];
const health = ["Forms", "Links", "Checkout", "Updates", "Hosting"];

/**
 * root   the Figma group that holds the drawing, without its grid and fades (or how its name starts)
 * view   the part of the Figma frame to show: x, y, width, height. Its middle is
 *        the frame's middle, so at full size the drawing sits where Figma has it.
 * scale  display size, where the page draws the art larger than the component
 * extra  parts that are invisible at rest, which Figma leaves out of its export:
 *        [insert after this layer, or null for the top, markup]
 * once   plays once when it comes into view and again on hover; the rest loop
 * time   length in seconds
 */
export const illustrations = {
  "design-development": {
    root: "Motif",
    view: [160, 0, 448, 320],
    time: 9,
    layers: {
      ...each([1, 2, 3, 4, 5, 6, 7, 8].map((n) => `Code line ${n}`), (i) => grow(0.9, lineAt(i), 0.42)),
      Caret: { m: codeCaret, o: [[7, 1], [7.4, 0, "hold"], [7.8, 1, "hold"], [8.2, 0, "hold"], [8.6, 1, "hold"]] },
      Hero: show(0.9, 2.2, { y: 6 }),
      Heading: show(0.9, 3.3, { y: 6 }),
      Text: show(0.9, 4.4, { y: 6 }),
      Card: show(0.9, 5.5, { y: 6 }),
    },
  },
  "search-visibility": {
    root: "Motif",
    view: [200, 0, 368, 320],
    time: 8,
    layers: {
      Query: grow(0.9, 1.4, 0.9),
      Caret: { m: [[0.9, 0, 0], [1.2, -128, 0, "hold"], [1.4, -128, 0], [2.3, 0, 0, "inOut"]] },
      "Your result card": { o: [[0.9, 1], [1.2, 0, "out"], [4.6, 0], [5, 1, "out"]] },
      Arrow: show(0.9, 4.8, { y: 10 }),
      "Your result": {
        o: [[0.9, 1], [1.2, 0, "out"], [2.9, 0], [3.2, 1, "out"]],
        m: [[1.25, 0, 0], [1.26, 0, 116, "hold"], [3.6, 0, 116], [4.6, 0, 0, "inOut"]],
      },
      ...each(["Result 1", "Result 2", "Result 3"], (i) => {
        const up = [-52, -32, -32][i];
        const passed = 3.6 + (2 - i) * 0.25;
        return {
          o: [[0.9, 1], [1.2, 0, "out"], [2.5 + i * 0.12, 0], [2.8 + i * 0.12, 1, "out"]],
          m: [[1.25, 0, 0], [1.26, 0, up, "hold"], [passed, 0, up], [passed + 0.5, 0, 0, "inOut"]],
        };
      }),
    },
  },
  "platform-migrations": {
    root: "Motif",
    view: [180, 0, 408, 320],
    time: 8,
    layers: {
      ...each([1, 2, 3, 4].map((n) => `Packet ${n}`), (i) => packet([22, 54, 98, 122][i])),
      "New logo": show(0.7, 1.7, { s: 0.7 }),
      "New heading": show(0.7, 2.6, { y: 5 }),
      "New image": show(0.7, 3.5, { y: 5 }),
      "New button": show(0.7, 4.4, { s: 0.7 }),
    },
  },
  "site-care": {
    root: "Motif",
    view: [168, 0, 432, 320],
    time: 9,
    layers: {
      "Message 1": show(0.9, 1.6, { y: 8 }),
      "Task 1 done": show(0.9, 2.6, { s: 0.4 }),
      Reply: show(0.9, 3.2, { y: 8 }),
      "Task 2 done": show(0.9, 4.2, { s: 0.4 }),
      "Message 2": show(0.9, 4.8, { y: 8 }),
      "Message draft": grow(0.9, 5.8, 0.7),
    },
  },
  customers: {
    root: "Motif",
    view: [92, 0, 448, 400],
    time: 8,
    extra: [null, CURSOR],
    layers: {
      "Heading line 1": grow(0.8, 1.4),
      "Heading line 2": grow(0.8, 1.7),
      "Product image": show(0.8, 2, { y: 8 }),
      Button: {
        o: show(0.8, 2.5).o,
        s: [[2.49, 1], [2.5, 0.8, "hold"], [2.9, 1, "back"], [4.4, 1], [4.52, 0.94, "out"], [4.76, 1, "out"]],
      },
      Cursor: {
        rest: 0,
        o: [[3.1, 0], [3.4, 1, "out"], [5.6, 1], [5.9, 0, "out"]],
        m: [[3.09, 0, 0], [3.1, 70, 60, "hold"], [4.2, 0, 0, "inOut"], [5.2, 0, 0], [5.9, 30, 40, "inOut"], [6, 0, 0, "hold"]],
      },
    },
  },
  "your-team": {
    root: "Motif",
    view: [92, 0, 448, 400],
    time: 9,
    extra: ["Publish", PUBLISH],
    layers: {
      "Value 1": grow(0.8, 1.4, 0.9),
      Caret: { m: [[0.8, 0, 0], [1.1, -148.5, 0, "hold"], [1.4, -148.5, 0], [2.3, 0, 0, "inOut"]] },
      Image: show(2.3, 2.8, { s: 0.85 }),
      "Image name": grow(2.3, 3),
      "Image size": grow(2.3, 3.2),
      "Value 2": grow(0.8, 4.2, 0.6),
      Publish: press(5.6),
      "Publish active": { rest: 0, o: [[5.3, 0], [5.6, 1, "out"], [7.6, 1], [8, 0, "out"]], ...press(5.6) },
    },
  },

  /* The dark bands. */
  "build-preview": {
    root: "Browser",
    view: [51.7, 0, 648, 496],
    time: 9,
    layers: {
      "Comment pin": show(0.9, 1.6, { s: 0.4 }),
      Comment: show(0.9, 1.9, { x: -8 }),
      "Get a quote": {
        o: show(0.9, 3.1).o,
        s: [[3.09, 1], [3.1, 0.85, "hold"], [3.5, 1, "back"], [4.8, 1], [4.92, 0.95, "out"], [5.16, 1, "out"]],
      },
      Cursor: {
        o: show(0.9, 3.6).o,
        m: [[3.59, 0, 0], [3.6, 90, 70, "hold"], [4.7, 0, 0, "inOut"]],
      },
      "Focus ring": show(0.9, 4.85, { d: 0.25 }),
      "Click ring": show(0.9, 4.8, { s: 0.3 }),
      "Resolved pin": show(0.9, 5.6, { s: 0.4 }),
    },
  },
  "switch-over": {
    root: "Switch-over",
    view: [123.7, 0, 504, 460],
    time: 11,
    layers: {
      ...Object.assign(
        {},
        ...checks.map((name, i) => ({
          [`${name} tick`]: show(0.9, 1.6 + i * 0.6, { s: 0.4 }),
          [`${name} status`]: show(0.9, 1.75 + i * 0.6, { x: -6 }),
        })),
      ),
      "Ready tag": show(0.9, 4.3, { s: 0.7 }),
      "Next route": { o: [[0.9, 1], [1.2, 0.3, "out"], [5.2, 0.3], [5.6, 1, "out"]] },
      Knob: { m: [[5.1, 0, 0], [5.7, 26, 0, "inOut"], [9.2, 26, 0], [9.8, 0, 0, "inOut"]] },
      "Next position": { o: [[5.1, 1], [5.3, 0, "out"], [9.5, 0], [9.8, 1, "out"]] },
      "Live route": { o: [[5.1, 1], [5.6, 0.3, "out"], [9.3, 0.3], [9.8, 1, "out"]] },
      "Live dot": { o: [[5.3, 1], [5.7, 0.2, "out"], [9.3, 0.2], [9.8, 1, "out"]] },
    },
  },
  "health-check": {
    root: "Site Care band",
    view: [121.7, 0, 508, 460],
    time: 9,
    layers: Object.assign(
      {},
      ...health.map((name, i) => ({
        [`${name} dot`]: show(0.9, 1.6 + i * 0.75, { s: 0.3 }),
        [`${name} status`]: show(0.9, 1.8 + i * 0.75, { x: 8 }),
      })),
    ),
  },
  "title-change": {
    root: "Title change",
    view: [59.7, 0, 632, 482],
    time: 9,
    layers: {
      After: show(0.9, 1.7, { y: 20, d: 0.6 }),
      "After label": show(0.9, 2.3),
      "New title": show(0.9, 2.8, { x: -10, d: 0.5 }),
      "After text": show(0.9, 3.3),
      Measured: show(0.9, 4.4, { y: 6 }),
    },
  },

  /* The service page cards. Covers of other heights than 320 are cut to the cover. */
  "marketing-sites": {
    root: "Best work first",
    view: [88, 0, 240, 320],
    time: 4,
    once: true,
    layers: {
      "Featured work": {
        o: [[0.1, 1], [0.4, 0, "out"], [0.7, 0], [1, 1, "out"]],
        m: [[0.45, 0, 0], [0.46, -8, 8, "hold"], [1.4, -8, 8], [1.9, 0, 0, "inOut"]],
      },
      ...each(["Work 1", "Work 2", "Work 3"], (i) => show(0.1, 1.9 + i * 0.15, { y: 6 })),
      ...each(["Work name 1", "Work name 2", "Work name 3"], (i) => grow(0.1, 2.05 + i * 0.15, 0.3)),
      "Next step": show(0.1, 2.8, { s: 0.8 }),
    },
  },
  stores: {
    root: "Browse by grade",
    view: [72, 0, 272, 320],
    time: 3.6,
    once: true,
    layers: {
      "Filter selected": show(0.1, 0.7, { s: 0.85 }),
      ...each([1, 2, 3, 4, 5].map((n) => `Product ${n}`), () => show(0.1, 1.1)),
      ...each(["New product 1", "New product 2", "New product 3"], (i) => show(0.1, 1.4 + i * 0.2, { y: 8 })),
    },
  },
  tools: {
    root: "Edit and publish",
    view: [36, 0, 344, 320],
    time: 4.4,
    once: true,
    layers: {
      "Title value": grow(0.1, 0.6, 0.5),
      "Price value": show(0.1, 1.3, { d: 0.3 }),
      Caret: { m: [[0.1, 0, 0], [0.4, -37, 0, "hold"], [1.3, -37, 0], [1.6, 0, 0, "out"]] },
      Publish: press(2),
      "Live product": show(0.1, 2.4, { y: 12, d: 0.5 }),
      "Live price": show(0.1, 2.9, { d: 0.3 }),
    },
  },
  "old-links": {
    root: "Redirect map",
    view: [77.6, 0, 600, 320],
    time: 4.6,
    once: true,
    layers: Object.assign(
      {},
      ...[1, 2, 3, 4].map((n, i) => ({
        [`Redirect ${n}`]: grow(0.1, 0.6 + i * 0.6, 0.5),
        [`Label ${n}`]: show(0.1, 0.95 + i * 0.6, { d: 0.25 }),
        [`New path ${n}`]: show(0.1, 1.05 + i * 0.6, { x: -6, d: 0.3 }),
      })),
    ),
  },
  "products-intact": {
    root: "Product move",
    view: [24.4, 0, 452, 320],
    time: 4,
    once: true,
    layers: {
      "Moving product": {
        o: [[0.1, 1], [0.4, 0, "out"], [0.6, 0], [0.9, 1, "out"]],
        m: [[0.45, 0, 0], [0.46, -84, -15, "hold"], [1.2, -84, -15], [2.2, 0, 0, "inOut"]],
      },
      "Move line": show(0.1, 1.5, { d: 0.6 }),
      Variants: show(0.1, 2.4, { y: 5 }),
    },
  },
  "checkout-tested": {
    root: "Checkout form",
    view: [115.4, 0, 270, 320],
    time: 4,
    once: true,
    layers: {
      ...each([1, 2, 3, 4].map((n) => `Value ${n}`), (i) => grow(0.1, 0.6 + i * 0.4, 0.35)),
      "Tested button": show(0.1, 2.4, { s: 0.95 }),
      "Tested tick": show(0.1, 2.7, { s: 0.3 }),
    },
  },
  "pages-retired": {
    root: "Retired posts",
    view: [106.1, 0, 543, 320],
    time: 4,
    once: true,
    layers: {
      "Post set aside": {
        o: [[0.1, 1], [0.4, 0, "out"], [0.6, 0], [0.9, 1, "out"]],
        m: [[0.45, 0, 0], [0.46, 0, -52, "hold"], [1.2, 0, -52], [2, 0, 0, "inOut"]],
      },
      "Sign-off": show(0.1, 2.3, { y: 6 }),
      "Sign-off tick": show(0.1, 2.7, { s: 0.3 }),
    },
  },
  backlog: {
    root: "Request pile",
    view: [40.4, -40, 420, 400],
    time: 4,
    once: true,
    layers: each([5, 4, 3, 2, 1].map((n) => `Request ${n}`), (i) => show(0.1, 0.6 + i * 0.4, { y: -28, d: 0.45 })),
  },
  "care-log": {
    root: "Care log",
    view: [113.6, -40, 528, 400],
    time: 4,
    once: true,
    layers: {
      Rail: grow(0.1, 0.6, 2, "h", "linear"),
      ...each([1, 2, 3, 4].map((n) => `Entry ${n}`), (i) => show(0.1, 0.6 + i * 0.6, { y: 6 })),
      ...each([1, 2, 3, 4].map((n) => `Entry tick ${n}`), (i) => show(0.1, 0.8 + i * 0.6, { s: 0.4 })),
    },
  },
  "search-results": {
    root: "Search results",
    view: [76.4, 0, 348, 320],
    time: 4,
    once: true,
    layers: {
      "Query text": grow(0.1, 0.5, 0.6),
      "Result 1": show(0.1, 1.2),
      "Result 2": {
        o: [[0.1, 1], [0.4, 0, "out"], [1.35, 0], [1.7, 1, "out"]],
        m: [[0.45, 0, 0], [0.46, 0, -54, "hold"], [2.2, 0, -54], [2.8, 0, 0, "inOut"]],
      },
      "Your page": {
        o: [[0.1, 1], [0.4, 0, "out"], [1.5, 0], [1.9, 1, "out"]],
        m: [[0.45, 0, 0], [0.46, 0, 30, "hold"], [2.2, 0, 30], [2.8, 0, 0, "inOut"]],
      },
    },
  },
  "buyer-answers": {
    root: "Product page",
    view: [76.4, 0, 348, 320],
    time: 3.4,
    once: true,
    layers: {
      Description: { m: [[0.1, 0, 0], [0.5, 0, -42, "inOut"], [1.2, 0, -42], [1.7, 0, 0, "inOut"]] },
      Answer: show(0.1, 1.6, { y: 6 }),
      "Answer marker": show(0.1, 2, { s: 0.3 }),
    },
  },
  "ai-answer": {
    root: "AI answer",
    view: [208.1, -57.9, 442, 435.8],
    scale: 560 / 418,
    time: 5.4,
    once: true,
    layers: {
      Prompt: show(0.1, 0.5, { y: 8 }),
      "Assistant mark": show(0.1, 1.2, { s: 0.5 }),
      "Answer line 1": show(0.1, 1.5, { y: 4 }),
      "Answer line 2": show(0.1, 1.9, { y: 4 }),
      Citation: show(0.1, 2.4, { s: 0.7 }),
      ...each(["Source 1", "Source 2", "Source 3"], (i) => show(0.1, 3 + i * 0.25, { y: 6 })),
    },
  },
};

export const layerId = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

const num = (n) => String(+n.toFixed(3));
const PROPERTIES = {
  o: ["opacity", (k) => num(k[1])],
  m: ["translate", (k) => `${num(k[1])}px ${num(k[2])}px`],
  s: ["scale", (k) => num(k[1])],
  g: ["scale", (k) => `${num(k[1])} 1`],
  h: ["scale", (k) => `1 ${num(k[1])}`],
};
const ORIGIN = { g: "0 50%", h: "50% 0" };

/** The CSS for one illustration. Nothing moves until the page sets `data-play` on it. */
export function motionCss(art) {
  const { layers, time, once } = illustrations[art];
  const scope = `[data-illustration="${art}"]`;
  let frames = "";
  let still = "";
  let play = "";
  for (const [name, layer] of Object.entries(layers)) {
    const selector = `[data-l="${layerId(name)}"]`;
    const names = [];
    for (const [track, [property, format]] of Object.entries(PROPERTIES)) {
      const keys = layer[track];
      if (!keys) continue;
      const id = `${art}-${layerId(name)}-${track}`;
      const points = [...keys];
      if (points[0][0] > 0) points.unshift([0, ...points[0].slice(1, track === "m" ? 3 : 2)]);
      const last = points.at(-1);
      if (last[0] < time) points.push([time, ...last.slice(1, track === "m" ? 3 : 2)]);
      frames += `@keyframes ${id}{${points
        .map((key, i) => {
          // CSS puts an easing on the keyframe it leaves; the tracks put it on the one it reaches.
          const next = points[i + 1];
          const ease = next ? EASE[next[track === "m" ? 3 : 2] ?? "linear"] : "linear";
          const timing = ease === "linear" ? "" : `;animation-timing-function:${ease}`;
          return `${num((key[0] / time) * 100)}%{${property}:${format(key)}${timing}}`;
        })
        .join("")}}`;
      names.push(id);
      if (ORIGIN[track]) still += `${scope} ${selector}{transform-origin:${ORIGIN[track]}}`;
    }
    if (layer.rest !== undefined) still += `${scope} ${selector}{opacity:${layer.rest}}`;
    play += `${scope}[data-play] ${selector}{animation:${names
      .map((id) => `${id} ${time}s linear ${once ? "1" : "infinite"}`)
      .join(",")}}`;
  }
  return `${still}@media (prefers-reduced-motion:no-preference){${frames}${play}}`;
}
