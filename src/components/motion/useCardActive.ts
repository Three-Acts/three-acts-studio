import { useEffect, useState, type RefObject } from "react";
import { useReducedMotion } from "motion/react";

export type CardActivity = {
  /**
   * True only while the card is hovered (mouse / pen), focused from the keyboard,
   * or toggled on by a tap on touch screens. Never set by a timer — the hover
   * sequences are meant to play on hover, not autoplay.
   */
  active: boolean;
  /** True while the illustration is on screen. Pause subtle at-rest loops when false. */
  inView: boolean;
  /** prefers-reduced-motion. Render a static, informative frame when true. */
  reduced: boolean;
};

/**
 * Drives the services / process illustrations.
 *
 * - Hover target is the closest ancestor with `data-hover-group` (the whole card),
 *   falling back to the illustration root itself.
 * - Keyboard focus inside the card counts as hover.
 * - Touch: tapping the card toggles the hover state; tapping elsewhere or
 *   scrolling it off screen resets it.
 */
export function useCardActive(rootRef: RefObject<HTMLElement | null>): CardActivity {
  const reduced = useReducedMotion() ?? false;
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [tapped, setTapped] = useState(false);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const target = (root.closest("[data-hover-group]") as HTMLElement | null) ?? root;

    const isMouse = (e: PointerEvent) => e.pointerType === "mouse" || e.pointerType === "pen";
    const enter = (e: PointerEvent) => isMouse(e) && setHovered(true);
    const leave = (e: PointerEvent) => isMouse(e) && setHovered(false);

    const tap = (e: PointerEvent) => {
      if (e.pointerType !== "touch") return;
      // Let real links/buttons inside the card do their job.
      if ((e.target as Element | null)?.closest("a, button, input, textarea, select")) return;
      setTapped((t) => !t);
    };
    const outside = (e: PointerEvent) => {
      if (e.pointerType === "touch" && !target.contains(e.target as Node)) setTapped(false);
    };

    const focusIn = () => setFocused(target.matches(":focus-within"));
    const focusOut = (e: FocusEvent) => {
      if (!target.contains(e.relatedTarget as Node | null)) setFocused(false);
    };

    // The island can hydrate while the cursor is already resting on the card,
    // in which case no pointerenter fires — pick up the current hover state.
    if (window.matchMedia("(hover: hover)").matches && target.matches(":hover")) setHovered(true);

    target.addEventListener("pointerenter", enter);
    target.addEventListener("pointerleave", leave);
    target.addEventListener("pointerup", tap);
    document.addEventListener("pointerdown", outside);
    target.addEventListener("focusin", focusIn);
    target.addEventListener("focusout", focusOut);

    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (!entry.isIntersecting) setTapped(false);
      },
      { threshold: 0.2 },
    );
    io.observe(root);

    return () => {
      target.removeEventListener("pointerenter", enter);
      target.removeEventListener("pointerleave", leave);
      target.removeEventListener("pointerup", tap);
      document.removeEventListener("pointerdown", outside);
      target.removeEventListener("focusin", focusIn);
      target.removeEventListener("focusout", focusOut);
      io.disconnect();
    };
  }, [rootRef]);

  return { active: hovered || focused || tapped, inView, reduced };
}
