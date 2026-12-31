import { useEffect, useState, type ReactNode, type RefObject } from "react";
import { Stage } from "../../motion/Stage";
import { useCardActive } from "../../motion/useCardActive";
import "./process.css";

/**
 * Shared frame for the three Process illustrations (Figma Illustration/Process).
 *
 * The art is drawn in a 376 × 236 frame, centred on a 13:10 stage like every other
 * illustration: 338 × 260 around the art, scaled up to the 416 × 320 component.
 * It shrinks with its column. The grid behind it belongs to the page
 * (ArtSurface.astro).
 */
const STAGE_W = 416;
const STAGE_H = 320;
const SCALE = STAGE_W / 338;
const ART_W = 376;
const ART_H = 236;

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
            transform: `scale(${SCALE})`,
          }}
        >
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
