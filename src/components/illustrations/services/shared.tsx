import { mediaUrl } from "../../../lib/media-url";
import { useEffect, useState, type CSSProperties, type RefObject } from "react";
import { motion, type TargetAndTransition, type Transition, type Variants } from "motion/react";
import { useCardActive } from "../../motion/useCardActive";
import grain from "../../../assets/services/grain.png";

/**
 * Shared bits for the four services-bento illustrations (Figma section 402:2500,
 * homepage slots in 301:777 — "Service media v4" component sets).
 */

/** Figma custom curve used for every hover transition and the Product Design wipe. */
export const EASE_WIPE = [0.23, 1, 0.32, 1] as const;
/** Figma "ease in and out" / [0.5, 0, 0.5, 1] holds. */
export const EASE_SINE = [0.5, 0, 0.5, 1] as const;

/** Brand blue used across the services art in Figma (#2F6BFF). */
export const BLUE = "#2f6bff";

/**
 * rest   → idle frame (loops may run while in view)
 * hover  → card hovered / focused / touch auto-play
 * still  → prefers-reduced-motion: the hover end-state, applied without motion
 */
export type Phase = "rest" | "hover" | "still";

/**
 * Card state for an illustration. Reduced motion only takes effect after mount so the
 * server render and the hydration render agree (rest frame), then snaps to the end-state.
 */
export function useArtPhase(rootRef: RefObject<HTMLElement | null>) {
  const { active, inView, reduced } = useCardActive(rootRef);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const phase: Phase = mounted && reduced ? "still" : active ? "hover" : "rest";
  /** Idle loops may run: on screen, at rest, motion allowed. */
  const idle = phase === "rest" && inView;
  return { phase, inView, idle, active: phase !== "rest" };
}

/** Absolute box at Figma coordinates. */
export function at(x: number, y: number, w?: number, h?: number): CSSProperties {
  return { left: x, top: y, width: w, height: h };
}

/**
 * Variants for the three phases. `still` reuses the hover target with no transition.
 */
export function phases(
  rest: TargetAndTransition,
  hover: TargetAndTransition,
  hoverTransition: Transition,
  restTransition: Transition,
): Variants {
  return {
    rest: { ...rest, transition: restTransition },
    hover: { ...hover, transition: hoverTransition },
    still: { ...hover, transition: { duration: 0 } },
  };
}

/** Figma "TX/Service media" window chrome (1px hairline, 3px radius, soft drop). */
export const WINDOW =
  "absolute overflow-clip rounded-[3px] border border-[rgba(17,17,17,0.06)] bg-white shadow-[0px_10px_24px_-10px_rgba(18,18,18,0.14)]";

/**
 * Horizontal drift shared by the photo and grid layers. Figma: Default ⇄ Drift smart-animate,
 * 3s ease-in-out each way; hover settles at its own offset with the 0.5s hover curve.
 */
export function driftMotion(
  phase: Phase,
  idle: boolean,
  drift: number,
  hover: number,
  { axis = "x", hoverDuration = 0.5 }: { axis?: "x" | "y"; hoverDuration?: number } = {},
): { animate: TargetAndTransition; transition: Transition } {
  if (phase === "still") return { animate: { [axis]: hover }, transition: { duration: 0 } };
  if (phase === "hover")
    return { animate: { [axis]: hover }, transition: { duration: hoverDuration, ease: EASE_WIPE } };
  if (idle && drift !== 0)
    return {
      animate: { [axis]: [null, drift] },
      transition: { duration: 3, ease: "easeInOut", repeat: Infinity, repeatType: "mirror" },
    };
  return { animate: { [axis]: 0 }, transition: { duration: 0.8, ease: "easeInOut" } };
}

type TxPhotoProps = {
  /** Tiny (~1/8 scale) source, blown up into a soft colour field. */
  src: string;
  phase: Phase;
  idle: boolean;
  /** Drift offset (px) at the far end of the idle loop. */
  drift?: number;
  /** Offset (px) while hovered. */
  hover?: number;
};

/**
 * Figma "TX/photo": image fill (temperature −5) with a 26px layer blur and 8% monotone noise.
 * The source is pre-blurred and downscaled, so the browser's upscale does the softening;
 * the noise is a small static tile.
 */
export function TxPhoto({ src, phase, idle, drift = 0, hover = 0 }: TxPhotoProps) {
  const m = driftMotion(phase, idle, drift, hover);
  return (
    <motion.div className="tx-photo" initial={false} animate={m.animate} transition={m.transition}>
      <img loading="lazy" decoding="async" src={src} alt="" draggable={false} className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0" style={{ backgroundImage: `url(${mediaUrl(grain.src)})` }} />
    </motion.div>
  );
}
