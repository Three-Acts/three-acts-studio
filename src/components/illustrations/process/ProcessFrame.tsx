import { useEffect, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { Stage } from "../../motion/Stage";
import { useCardActive } from "../../motion/useCardActive";
import "./process.css";

/**
 * Shared frame for the three Process illustrations (Figma 02 · Process storyboards).
 *
 * Each storyboard tile is 424×284 with a 376×236 "Art" frame centred in it. The homepage
 * (Figma 301:779) shows that tile at ~0.88 scale inside a ~373×201 slot, cropped top and
 * bottom. So the stage is the tile's width (424) and the slot's height at scale 1
 * (201 / 0.879 ≈ 228), with the Art frame centred: at 373px wide it renders exactly
 * like the homepage composition.
 */
export const STAGE_W = 424;
export const STAGE_H = 228;
const ART_W = 376;
const ART_H = 236;

/** Figma Grid: 1px white @5% lines every 44px, faded by a radial vignette to the section bg. */
const GRID_X = [22, 66, 110, 154, 198, 242, 286, 330, 374];
const GRID_Y = [18, 62, 106, 150, 194];
// Figma vignette: #1a1a1a radial overlay, clear until 35% then solid at the Art frame's edges.
// As a mask it fades the lines the same way on any background.
const GRID_MASK = "radial-gradient(closest-side, #000 35%, transparent 100%)";
const gridStyle: CSSProperties = { maskImage: GRID_MASK, WebkitMaskImage: GRID_MASK };

/** Figma easing names, as cubic-bezier tuples (motion's "easeOut"/"easeInOut"). */
export const EASE_OUT = [0, 0, 0.58, 1] as const;
export const EASE_IN_OUT = [0.42, 0, 0.58, 1] as const;

/**
 * Card state for an illustration. `still` is true for prefers-reduced-motion once mounted,
 * and forces the informative hover end-state without motion. It is gated on mount so the
 * server render and the hydration render always agree (rest frame).
 */
export function useArtState(rootRef: RefObject<HTMLElement | null>) {
  const { active, inView, reduced } = useCardActive(rootRef);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const still = mounted && reduced;
  return { active: still || active, inView, still };
}

type ProcessFrameProps = {
  rootRef: RefObject<HTMLDivElement | null>;
  className?: string;
  children: ReactNode;
  /** Extra data attributes for CSS-driven states. */
  data?: Record<`data-${string}`, string | undefined>;
};

export function ProcessFrame({ rootRef, className, children, data }: ProcessFrameProps) {
  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className={className ? `select-none ${className}` : "select-none"}
      {...data}
    >
      <Stage width={STAGE_W} height={STAGE_H} anchor="center">
        <div
          className="absolute"
          style={{
            left: (STAGE_W - ART_W) / 2,
            top: (STAGE_H - ART_H) / 2,
            width: ART_W,
            height: ART_H,
          }}
        >
          <svg
            width={ART_W}
            height={ART_H}
            viewBox={`0 0 ${ART_W} ${ART_H}`}
            className="absolute inset-0"
            style={gridStyle}
          >
            <g fill="#fff" fillOpacity={0.05}>
              {GRID_X.map((x) => (
                <rect key={`v${x}`} x={x} y={0} width={1} height={ART_H} />
              ))}
              {GRID_Y.map((y) => (
                <rect key={`h${y}`} x={0} y={y} width={ART_W} height={1} />
              ))}
            </g>
          </svg>
          {children}
        </div>
      </Stage>
    </div>
  );
}

/** SVG ids must be unique per instance (the same art can appear twice on a page). */
export function svgId(reactId: string, name: string) {
  return `${name}-${reactId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
}
