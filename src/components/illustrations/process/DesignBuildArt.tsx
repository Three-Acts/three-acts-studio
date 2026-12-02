import { useRef, type CSSProperties, type ReactNode } from "react";
import { ProcessFrame, useArtState } from "./ProcessFrame";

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
const shadow = "0 4px 10px rgba(0, 0, 0, 0.35)";

type Block = {
  tag: string;
  x: number;
  y: number;
  w: number;
  h: number;
  tagW: number;
  tagX: number;
  design: ReactNode;
};

const solid = (background: string): ReactNode => (
  <div className="absolute inset-0 rounded-[2px]" style={{ background, boxShadow: shadow }} />
);

// Positions are inside the frame's 1px border (Figma "Frame" padding box).
const BLOCKS: Block[] = [
  { tag: "h1", x: 17, y: 23, w: 96, h: 14, tagW: 20, tagX: 5, design: solid("#ECECEA") },
  {
    tag: "p",
    x: 17,
    y: 61,
    w: 80,
    h: 22,
    tagW: 15,
    tagX: 5,
    design: (
      <div
        className="absolute inset-0 overflow-clip"
        style={{ filter: "drop-shadow(0 4px 5px rgba(0, 0, 0, 0.35))" }}
      >
        {[
          [0, 80],
          [6.33, 80],
          [12.67, 80],
          [19, 56],
        ].map(([top, width]) => (
          <div
            key={top}
            className="absolute left-0 h-[3px] rounded-[0.5px] bg-[#4A4A4A]"
            style={{ top, width }}
          />
        ))}
      </div>
    ),
  },
  { tag: "button", x: 17, y: 105, w: 54, h: 20, tagW: 40, tagX: 5, design: solid(BLUE) },
  {
    tag: "img",
    x: 125,
    y: 23,
    w: 84,
    h: 102,
    tagW: 25,
    tagX: 6,
    design: solid(
      "linear-gradient(144.97deg, rgb(43, 63, 122) 13.4%, rgb(76, 125, 255) 57.32%, rgb(157, 184, 255) 86.6%)",
    ),
  },
];

export default function DesignBuildArt({ className }: { className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const { active, inView, still } = useArtState(rootRef);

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
      {/* Figma "Frame": 228×144, #1E1E1E, 1px white @12%, radius 3, shadow 0 22 22 @55% */}
      <div
        className="absolute rounded-[3px] border border-white/12 bg-[#1E1E1E]"
        style={{
          left: 74,
          top: 46,
          width: 228,
          height: 144,
          boxShadow: "0 22px 22px rgba(0, 0, 0, 0.55)",
        }}
      >
        {BLOCKS.map((b, i) => (
          <div
            key={b.tag}
            className="absolute"
            style={{ left: b.x, top: b.y, width: b.w, height: b.h, "--i": i } as CSSProperties}
          >
            <div className="pdb-wire absolute inset-0 rounded-[2px] border border-dashed border-white/20" />
            <div className="pdb-pulse-wrap absolute inset-0">
              <div className="pdb-pulse absolute inset-0 rounded-[2px] border border-dashed border-white/42 bg-white/[0.025]" />
            </div>
            <div className="pdb-design absolute inset-0">{b.design}</div>
            <div
              className="pdb-sel absolute rounded-[0_2px_2px_2px] border-[0.5px] border-solid"
              style={{
                left: -3,
                top: -3,
                width: b.w + 6,
                height: b.h + 6,
                borderColor: BLUE,
                filter: "drop-shadow(0 0 3px rgba(77, 125, 255, 0.28))",
              }}
            >
              <div
                className="absolute h-3 rounded-t-[2px] font-mono text-[7px] leading-3 font-medium text-white"
                style={{
                  left: -0.5,
                  top: -12.5,
                  width: b.tagW,
                  paddingLeft: b.tagX,
                  background: BLUE,
                }}
              >
                {b.tag}
              </div>
            </div>
          </div>
        ))}
      </div>
    </ProcessFrame>
  );
}
