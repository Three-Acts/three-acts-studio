import { useEffect, useId, useMemo, useRef } from "react";
import { motion, type Transition, type Variants } from "motion/react";
import { EASE_IN_OUT, EASE_OUT, ProcessFrame, svgId, useArtState } from "./ProcessFrame";

/**
 * Act I · Strategy (Figma "Media/Process/Strategy" 806:24913; motion from 118:156).
 *
 * The field is two interleaved 44px lattices on the Art grid's lines and cell
 * centres (7×4 + 6×3 dots), as the component draws them.
 * Rest: every 0.9s one random dot brightens to near-white with a soft glow
 * (0.25s) and fades back (1.6s). Nothing is pre-selected.
 * Hover (and the reduced-motion still): pops stop, the other dots fall to 35%,
 * rings scale in from 40% around three picks (0.28s apart, labelled 01–03) and
 * one right-angle route draws through them (0.9s): the component's frame.
 */

// Figma "Field" (264×150) sits at (56, 43) inside the 376×236 Art frame.
const FIELD = { x: 56, y: 43, w: 264, h: 150 };
const DOT_R = 2.5;
const DOT = "#3A3A3A";
// Dot centres in Field space: lattice A on the grid crossings, lattice B on the cell centres.
const lattice = (x0: number, y0: number, cols: number, rows: number) =>
  Array.from({ length: cols * rows }, (_, i) => ({
    cx: x0 + 44 * Math.floor(i / rows),
    cy: y0 + 44 * (i % rows),
  }));
const DOTS = [...lattice(10.5, 19.5, 7, 4), ...lattice(32.5, 41.5, 6, 3)];
// Labels sit over their picks as placed in the component (02 is a pixel higher).
const PICKS = [
  { cx: 54.5, cy: 107.5, label: "01", dy: 14.5 },
  { cx: 120.5, cy: 41.5, label: "02", dy: 13.5 },
  { cx: 230.5, cy: 63.5, label: "03", dy: 14.5 },
];
const isPick = (d: { cx: number; cy: number }) =>
  PICKS.some((p) => p.cx === d.cx && p.cy === d.cy);
const PLAIN_DOTS = DOTS.filter((d) => !isPick(d));
const ROUTE = "M54.5 107.5H120.5V41.5H186.5V63.5H230.5";
const BLUE = "#4C7DFF";

const POP_EVERY = 900;
const POP_IN = 250;
const POP_OUT = 1600;
const POP_POOL = 3; // a pop lives 1.85s, so at most 3 overlap
const css = (e: readonly number[]) => `cubic-bezier(${e.join(",")})`;

const STAGGER = 0.28;
const ROUTE_EASE = [0.5, 0, 0.5, 1] as const;
const INSTANT: Transition = { duration: 0 };

function makeVariants(still: boolean) {
  const t = (tr: Transition): Transition => (still ? INSTANT : tr);
  const fadeOut: Transition = { duration: 0.4, ease: EASE_IN_OUT };
  const dim: Variants = {
    off: { opacity: 1, transition: { duration: 0.5, ease: EASE_IN_OUT } },
    on: { opacity: 0.35, transition: t({ duration: 0.5, ease: EASE_IN_OUT }) },
  };
  const route: Variants = {
    off: {
      pathLength: 0,
      opacity: 0,
      transition: {
        pathLength: { duration: 0.5, ease: EASE_IN_OUT },
        opacity: { duration: 0.01, delay: 0.5 },
      },
    },
    on: {
      pathLength: 1,
      opacity: 1,
      transition: t({
        pathLength: { duration: 0.9, delay: 0.1, ease: ROUTE_EASE },
        opacity: { duration: 0.01, delay: 0.1 },
      }),
    },
  };
  const ring: Variants = {
    off: { opacity: 0, scale: 0.4, transition: fadeOut },
    on: (i: number) => ({
      opacity: 1,
      scale: 1,
      transition: t({
        opacity: { duration: 0.4, delay: 0.25 + STAGGER * i, ease: EASE_OUT },
        scale: { duration: 0.5, delay: 0.25 + STAGGER * i, ease: EASE_OUT },
      }),
    }),
  };
  const label: Variants = {
    off: { opacity: 0, transition: fadeOut },
    on: (i: number) => ({
      opacity: 1,
      transition: t({ duration: 0.4, delay: 0.35 + STAGGER * i, ease: EASE_OUT }),
    }),
  };
  const pick: Variants = {
    off: { fill: DOT, transition: fadeOut },
    on: (i: number) => ({
      fill: "#FFFFFF",
      transition: t({ duration: 0.4, delay: 0.25 + STAGGER * i, ease: EASE_OUT }),
    }),
  };
  return { dim, route, ring, label, pick };
}

export default function StrategyArt({ className }: { className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const popRefs = useRef<(SVGCircleElement | null)[]>([]);
  const { active, inView, still } = useArtState(rootRef);
  const v = useMemo(() => makeVariants(still), [still]);
  const uid = useId();
  const ringGlow = svgId(uid, "ring-glow");
  const popGlow = svgId(uid, "pop-glow");

  // Rest: one random idea surfaces every 0.9s. Stops on hover and off-screen.
  useEffect(() => {
    if (still || active || !inView) return;
    let n = 0;
    const recent: number[] = [];
    const pop = () => {
      let idx: number;
      do idx = Math.floor(Math.random() * DOTS.length);
      while (recent.includes(idx));
      recent.push(idx);
      if (recent.length > 4) recent.shift();

      const el = popRefs.current[n++ % POP_POOL];
      if (!el) return;
      el.getAnimations().forEach((a) => a.cancel());
      el.setAttribute("cx", String(DOTS[idx].cx));
      el.setAttribute("cy", String(DOTS[idx].cy));
      el.animate(
        [
          { opacity: 0, easing: css(EASE_OUT) },
          { opacity: 1, offset: POP_IN / (POP_IN + POP_OUT), easing: css(EASE_OUT) },
          { opacity: 0 },
        ],
        { duration: POP_IN + POP_OUT },
      );
    };
    const first = window.setTimeout(pop, 300);
    const timer = window.setInterval(pop, POP_EVERY);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, [still, active, inView]);

  const state = active ? "on" : "off";

  return (
    <ProcessFrame rootRef={rootRef} className={className}>
      <motion.svg
        width={FIELD.w}
        height={FIELD.h}
        viewBox={`0 0 ${FIELD.w} ${FIELD.h}`}
        overflow="visible"
        className="absolute"
        style={{ left: FIELD.x, top: FIELD.y }}
        initial={false}
        animate={state}
      >
        <defs>
          {/* Figma: drop shadow, blur 8, #4C7DFF @45% */}
          <filter id={ringGlow} x="-150%" y="-150%" width="400%" height="400%">
            <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor={BLUE} floodOpacity="0.45" />
          </filter>
          {/* Figma: drop shadow, blur 6, white @55% */}
          <filter id={popGlow} x="-250%" y="-250%" width="600%" height="600%">
            <feDropShadow dx="0" dy="0" stdDeviation="3" floodColor="#fff" floodOpacity="0.55" />
          </filter>
        </defs>

        <motion.g variants={v.dim} fill={DOT}>
          {PLAIN_DOTS.map((d) => (
            <circle key={`${d.cx}-${d.cy}`} cx={d.cx} cy={d.cy} r={DOT_R} />
          ))}
        </motion.g>

        <motion.path
          d={ROUTE}
          fill="none"
          stroke={BLUE}
          strokeWidth={1.25}
          strokeLinecap="round"
          strokeLinejoin="round"
          variants={v.route}
        />

        {PICKS.map((p, i) => (
          <g key={p.label}>
            <motion.circle
              cx={p.cx}
              cy={p.cy}
              r={6.5}
              fill="none"
              stroke={BLUE}
              strokeWidth={1}
              filter={`url(#${ringGlow})`}
              style={{ transformBox: "fill-box", transformOrigin: "center" }}
              variants={v.ring}
              custom={i}
            />
            <motion.text
              x={p.cx}
              y={p.cy - p.dy}
              textAnchor="middle"
              dominantBaseline="central"
              className="font-mono"
              fontSize={9}
              fontWeight={500}
              fill="#A1A1A1"
              variants={v.label}
              custom={i}
            >
              {p.label}
            </motion.text>
            <motion.circle cx={p.cx} cy={p.cy} r={DOT_R} variants={v.pick} custom={i} />
          </g>
        ))}

        {/* Rest "pops": a small pool of glowing dots re-used at random grid spots. */}
        <motion.g variants={v.dim} fill="#E8E8E8">
          {Array.from({ length: POP_POOL }, (_, i) => (
            <circle
              key={i}
              ref={(el) => {
                popRefs.current[i] = el;
              }}
              cx={0}
              cy={0}
              r={DOT_R}
              opacity={0}
              filter={`url(#${popGlow})`}
            />
          ))}
        </motion.g>
      </motion.svg>
    </ProcessFrame>
  );
}
