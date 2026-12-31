import { useId, useRef, type CSSProperties } from "react";
import { ProcessFrame, svgId, useArtState } from "./ProcessFrame";

/**
 * Act II · Design & Build (Figma 119:2, animated 119:112).
 *
 * Rest: a solid 1px frame (white @12%) holds four dashed blocks; each block in turn
 * brightens its outline to 42% and fills at 2.5%, 1s apart on a 4s loop.
 * Hover: dashed outlines fade (0.35s), blocks fill in 70ms apart (0.45s, ease out), then
 * each gets a blue Figma-style selection with a notch tag: h1, p, button, img (90ms apart).
 *
 * All states are CSS (process.css), keyed off data attributes on the root.
 */

const BLUE = "#4C7DFF";
const FRAME = { x: 74, y: 46, w: 228, h: 144 };

// Positions are inside the frame's 1px border (Figma "Frame" padding box).
const BLOCKS = [
  { tag: "h1", x: 17, y: 23, w: 96, h: 14, tagW: 20, tagX: 5, fill: "#ECECEA" },
  { tag: "p", x: 17, y: 61, w: 80, h: 22, tagW: 15, tagX: 5 },
  { tag: "button", x: 17, y: 105, w: 54, h: 20, tagW: 40, tagX: 5, fill: BLUE },
  { tag: "img", x: 125, y: 23, w: 84, h: 102, tagW: 25, tagX: 6, fill: "gradient" },
];
/** The paragraph's lines: top, width. */
const LINES = [
  [0, 80],
  [6.33, 80],
  [12.67, 80],
  [19, 56],
];

/** A 1px dashed outline just inside a w × h box, with whole dashes all the way round. */
const outline = (w: number, h: number) => {
  const length = 2 * (w + h - 2) - (8 - 2 * Math.PI) * 1.5;
  return { x: 0.5, y: 0.5, width: w - 1, height: h - 1, rx: 1.5, strokeDasharray: `3 ${length / Math.round(length / 5) - 3}` };
};

export default function DesignBuildArt({ className }: { className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const { active, inView, still } = useArtState(rootRef);
  const uid = useId();
  const id = (name: string) => svgId(uid, name);
  const url = (name: string) => `url(#${id(name)})`;

  return (
    <ProcessFrame
      rootRef={rootRef}
      className={className}
      data={{
        "data-on": active ? "" : undefined,
        "data-run": inView && !active && !still ? "" : undefined,
        "data-still": still ? "" : undefined,
      }}
    >
      <defs>
        {/* Figma shadows: the frame 0 22 22 @55%, the blocks 0 4 10 @35%, the selection 0 0 6 blue @28% */}
        <filter id={id("frame-shadow")} x="-20%" y="-30%" width="140%" height="160%">
          <feGaussianBlur stdDeviation="11" />
        </filter>
        <filter id={id("shadow")} x="-20" y="-20" width="140" height="150" filterUnits="userSpaceOnUse">
          <feDropShadow dx="0" dy="4" stdDeviation="5" floodColor="#000" floodOpacity="0.35" />
        </filter>
        <filter id={id("glow")} x="-20" y="-30" width="140" height="160" filterUnits="userSpaceOnUse">
          <feDropShadow dx="0" dy="0" stdDeviation="3" floodColor="#4D7DFF" floodOpacity="0.28" />
        </filter>
        <linearGradient id={id("gradient")} x1="4.19" y1="-2.94" x2="79.81" y2="104.94" gradientUnits="userSpaceOnUse">
          <stop offset="0.134" stopColor="#2B3F7A" />
          <stop offset="0.5732" stopColor="#4C7DFF" />
          <stop offset="0.866" stopColor="#9DB8FF" />
        </linearGradient>
      </defs>

      {/* Figma "Frame": 228×144, #1E1E1E, 1px white @12%, radius 3 */}
      <g transform={`translate(${FRAME.x} ${FRAME.y})`}>
        <rect y="22" width={FRAME.w} height={FRAME.h} rx="3" fill="#000" fillOpacity="0.55" filter={url("frame-shadow")} />
        <rect width={FRAME.w} height={FRAME.h} rx="3" fill="#1E1E1E" />
        <rect x="0.5" y="0.5" width={FRAME.w - 1} height={FRAME.h - 1} rx="2.5" stroke="#fff" strokeOpacity="0.12" />
        {BLOCKS.map((b, i) => (
          <g key={b.tag} transform={`translate(${b.x + 1} ${b.y + 1})`} style={{ "--i": i } as CSSProperties}>
            <rect className="pdb-wire" {...outline(b.w, b.h)} stroke="#fff" strokeOpacity="0.2" />
            <g className="pdb-pulse-wrap">
              <g className="pdb-pulse">
                <rect width={b.w} height={b.h} rx="2" fill="#fff" fillOpacity="0.025" />
                <rect {...outline(b.w, b.h)} stroke="#fff" strokeOpacity="0.42" />
              </g>
            </g>
            <g className="pdb-design" style={{ transformOrigin: `${b.w / 2}px ${b.h / 2}px` }}>
              {b.fill ? (
                <rect
                  width={b.w}
                  height={b.h}
                  rx="2"
                  fill={b.fill === "gradient" ? url("gradient") : b.fill}
                  filter={url("shadow")}
                />
              ) : (
                <g fill="#4A4A4A" filter={url("shadow")}>
                  {LINES.map(([y, width]) => (
                    <rect key={y} y={y} width={width} height="3" rx="0.5" />
                  ))}
                </g>
              )}
            </g>
            <g className="pdb-sel" filter={url("glow")}>
              {/* Square at the top left, where the tag sits on it. */}
              <path
                d={`M-2.5 -2.5H${b.w + 1}a1.5 1.5 0 0 1 1.5 1.5V${b.h + 1}a1.5 1.5 0 0 1 -1.5 1.5H-1a1.5 1.5 0 0 1 -1.5 -1.5Z`}
                stroke={BLUE}
              />
              <path d={`M-2.5 -2.5v-10a2 2 0 0 1 2 -2h${b.tagW - 4}a2 2 0 0 1 2 2v10Z`} fill={BLUE} />
              <text x={b.tagX - 2.5} y="-6" className="font-mono" fontSize="7" fontWeight="500" fill="#fff">
                {b.tag}
              </text>
            </g>
          </g>
        ))}
      </g>
    </ProcessFrame>
  );
}
