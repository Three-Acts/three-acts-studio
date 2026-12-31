import { useEffect, useState, type ReactNode, type RefObject } from "react";
import { useCardActive } from "../../motion/useCardActive";
import "./process.css";

/**
 * Shared frame for the three Process illustrations (Figma Illustration/Process).
 *
 * One inline SVG, 13:10 like every other illustration. The art is drawn in a
 * 376 × 236 frame, centred on a 338 × 260 view that shows at 416 × 320 (the
 * Figma component) and shrinks with its column. The grid behind it belongs to
 * the page (ArtSurface.astro).
 */
const VIEW = { w: 338, h: 260 };
const ART = { w: 376, h: 236 };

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
      <svg viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} fill="none" className="mx-auto block h-auto w-full max-w-104">
        <g transform={`translate(${(VIEW.w - ART.w) / 2} ${(VIEW.h - ART.h) / 2})`}>{children}</g>
      </svg>
    </div>
  );
}

/** SVG ids must be unique per instance (the same art can appear twice on a page). */
export function svgId(reactId: string, name: string) {
  return `${name}-${reactId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
}
