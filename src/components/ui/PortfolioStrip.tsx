import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { ScrollArea } from "@base-ui/react/scroll-area";
import { gsap } from "gsap";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";

gsap.registerPlugin(Draggable, InertiaPlugin);

interface Props {
  /** Accessible name of the scrollable region, e.g. "Preflight: project images". */
  label: string;
  /** The covers (slotted from Astro, so images keep Astro's optimised srcset). */
  children?: ReactNode;
}

/**
 * Card/Portfolio Variant2's row of covers as a Base UI scroll area that runs
 * edge to edge: the viewport spans the full width of its section and the row
 * is padded in by the page-column offset, so at rest the first cover sits on
 * the column, and scrolled covers travel off the viewport edge on both sides.
 *
 * Native scrolling handles touch, trackpads and the keyboard (the viewport is
 * always a focus stop); there is no scrollbar. Shift + mouse wheel over the
 * strip glides it sideways with GSAP and comes to rest on a cover's edge
 * (jumps, without the glide, with reduced motion). A left-button mouse
 * or pen press that moves past a small threshold hands over to GSAP Draggable,
 * which drags with inertia (none with reduced motion) and ends on a cover's
 * edge; that press doesn't follow the link. Draggable only ever owns an
 * off-screen proxy, so touch, context menus and modifier clicks stay native.
 */
export default function PortfolioStrip({ label, children }: Props) {
  const viewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    // Draggable moves this proxy; its x mirrors -scrollLeft.
    const proxy = document.createElement("div");
    const threshold = 6;
    let draggable: Draggable | undefined;
    let press: { id: number; x: number; y: number } | undefined;
    let suppressClick = false;
    let pressScroll = 0;
    // Pointer x where the drag's press began; with Draggable's pointerX at
    // release it gives the drag's direction from the very first pixel.
    let dragFromX = 0;

    const maxScroll = () => viewport.scrollWidth - viewport.clientWidth;
    // Scroll positions that put a cover's left edge on the page column.
    const coverStops = () => {
      // The content's padding is the resolved page-column inset (scroll-padding
      // computes to the unresolved max()).
      const content = viewport.firstElementChild;
      const inset = content ? parseFloat(getComputedStyle(content).paddingInlineStart) || 0 : 0;
      const origin = viewport.getBoundingClientRect().left - viewport.scrollLeft + inset;
      const max = maxScroll();
      const stops = Array.from(viewport.querySelectorAll<HTMLElement>("[data-strip-item]"), (item) =>
        Math.round(Math.min(max, Math.max(0, item.getBoundingClientRect().left - origin))),
      );
      return [...new Set([...stops, max])];
    };
    // The cover stop to land on. Once the pointer has travelled 15% of a cover
    // from the press, the strip moves on in that direction even on a slow drag;
    // a shorter drag (or a flick) lands on the stop nearest where it's heading.
    const settleOn = (target: number) => {
      const stops = coverStops();
      const cover = viewport.querySelector<HTMLElement>("[data-strip-item]")?.offsetWidth ?? 0;
      // Positive: the pointer moved left, so the row scrolls forward.
      const travel = dragFromX - (draggable?.pointerX ?? dragFromX);
      const advance = Math.abs(travel) >= Math.max(threshold, cover * 0.15);
      // Stops are whole pixels and scrollLeft can be fractional: within 1px is the current stop.
      const ahead = advance ? stops.filter((stop) => (travel > 0 ? stop > pressScroll + 1 : stop < pressScroll - 1)) : stops;
      const pool = ahead.length ? ahead : stops;
      return pool.reduce((best, stop) => (Math.abs(stop - target) < Math.abs(best - target) ? stop : best), pool[0]);
    };
    const endDrag = () => {
      delete viewport.dataset.dragging;
    };

    // Shift + wheel: each notch moves a running target; the strip eases after it,
    // then settles on the nearest cover stop once the wheel goes quiet.
    let glideTarget: number | undefined;
    let settleTimer: number | undefined;
    const endGlide = () => {
      window.clearTimeout(settleTimer);
      glideTarget = undefined;
      gsap.killTweensOf(viewport);
      delete viewport.dataset.gliding;
    };
    const glide = (x: number, duration: number, onComplete?: () => void) => {
      // Scroll snapping would fight the tween, so it's off until the glide ends.
      viewport.dataset.gliding = "";
      gsap.to(viewport, { scrollLeft: x, duration, ease: "power3.out", overwrite: true, onComplete });
    };
    const onWheel = (event: WheelEvent) => {
      if (!event.shiftKey || event.ctrlKey || event.metaKey) return;
      const max = maxScroll();
      // Some systems already turn Shift + wheel into a sideways delta.
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (max <= 0 || !delta) return;
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport.clientWidth : 1;
      const target = Math.min(max, Math.max(0, (glideTarget ?? viewport.scrollLeft) + delta * unit));
      if (reducedMotion.matches) {
        viewport.scrollLeft = target;
        return;
      }
      glideTarget = target;
      glide(target, 0.6);
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => {
        const stops = coverStops();
        const rest = stops.reduce((best, stop) => (Math.abs(stop - target) < Math.abs(best - target) ? stop : best), stops[0]);
        glideTarget = undefined;
        glide(rest, 0.5, () => delete viewport.dataset.gliding);
      }, 160);
    };

    // Any other input takes over from a throw or glide that's still running.
    const stopThrow = (event: Event) => {
      if (event.type !== "wheel" && (glideTarget !== undefined || gsap.isTweening(viewport))) endGlide();
      if (!gsap.isTweening(proxy)) return;
      gsap.killTweensOf(proxy);
      endDrag();
    };

    const create = () => {
      gsap.killTweensOf(proxy);
      draggable?.kill();
      endDrag();
      draggable = Draggable.create(proxy, {
        type: "x",
        inertia: !reducedMotion.matches,
        // Settle within a second; the default tail runs up to 3s.
        maxDuration: 1,
        edgeResistance: 1,
        onPressInit() {
          gsap.killTweensOf(proxy);
          pressScroll = viewport.scrollLeft;
          gsap.set(proxy, { x: -pressScroll });
          this.applyBounds({ minX: -maxScroll(), maxX: 0 });
        },
        onDragStart() {
          viewport.dataset.dragging = "";
        },
        onDrag() {
          viewport.scrollLeft = -this.x;
        },
        onThrowUpdate() {
          viewport.scrollLeft = -this.x;
        },
        onRelease() {
          if (this.isThrowing) return;
          // No throw (reduced motion): land on the cover the drag was heading for.
          viewport.scrollLeft = settleOn(viewport.scrollLeft);
          endDrag();
        },
        onThrowComplete: endDrag,
        snap: { x: (endX: number) => -settleOn(-endX) },
      })[0];
    };

    const onPointerDown = (event: PointerEvent) => {
      suppressClick = false;
      const primary = event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey;
      if (!primary || (event.pointerType !== "mouse" && event.pointerType !== "pen")) return;
      press = { id: event.pointerId, x: event.clientX, y: event.clientY };
      window.addEventListener("pointermove", onPointerMove);
      window.addEventListener("pointerup", clearPress);
      window.addEventListener("pointercancel", clearPress);
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!press || event.pointerId !== press.id) return;
      const dx = event.clientX - press.x;
      const dy = event.clientY - press.y;
      if (Math.abs(dx) < threshold && Math.abs(dy) < threshold) return;
      const horizontal = Math.abs(dx) > Math.abs(dy);
      const fromX = press.x;
      clearPress();
      if (!horizontal || maxScroll() <= 0) return;
      suppressClick = true;
      dragFromX = fromX;
      draggable?.startDrag(event);
    };
    const clearPress = () => {
      press = undefined;
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", clearPress);
      window.removeEventListener("pointercancel", clearPress);
    };
    // The click that ends a drag doesn't follow the cover's link.
    const onClick = (event: MouseEvent) => {
      if (!suppressClick) return;
      suppressClick = false;
      event.preventDefault();
      event.stopPropagation();
    };
    const preventNativeDrag = (event: DragEvent) => event.preventDefault();

    // Interrupts listen on the Root in the capture phase, so they stop a throw
    // or a glide before anything else moves the row.
    const root = viewport.parentElement ?? viewport;
    const interrupts = ["pointerdown", "wheel", "touchstart", "keydown"] as const;

    create();
    reducedMotion.addEventListener("change", create);
    for (const type of interrupts) root.addEventListener(type, stopThrow, { capture: true, passive: true });
    viewport.addEventListener("pointerdown", onPointerDown);
    viewport.addEventListener("click", onClick, true);
    viewport.addEventListener("dragstart", preventNativeDrag);
    // Not passive: Shift + wheel is taken over so the page doesn't scroll instead.
    viewport.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      reducedMotion.removeEventListener("change", create);
      for (const type of interrupts) root.removeEventListener(type, stopThrow, { capture: true });
      viewport.removeEventListener("pointerdown", onPointerDown);
      viewport.removeEventListener("click", onClick, true);
      viewport.removeEventListener("dragstart", preventNativeDrag);
      viewport.removeEventListener("wheel", onWheel);
      endGlide();
      clearPress();
      gsap.killTweensOf(proxy);
      draggable?.kill();
      endDrag();
    };
  }, []);

  return (
    // pb-2 is the 8px between the covers and the title (Figma). The covers would paint over an outline on the full-bleed viewport, so the
    // focus ring is an overlay above them, framing the page column.
    <ScrollArea.Root
      className="relative pb-2 [--strip-inset:max(var(--gutter),calc((100%_-_var(--container-content))/2))] after:pointer-events-none after:absolute after:inset-x-(--strip-inset) after:top-0 after:bottom-2 after:z-10 after:rounded-sm has-[[role=region]:focus-visible]:after:shadow-focus"
    >
      <ScrollArea.Viewport
        ref={viewportRef}
        role="region"
        aria-label={label}
        // Always a focus stop: every strip overflows, and SSR can't measure it.
        tabIndex={0}
        className="snap-x snap-proximity overscroll-x-contain scroll-px-(--strip-inset) focus-visible:outline-hidden data-dragging:cursor-grabbing data-dragging:snap-none data-dragging:select-none data-gliding:snap-none"
        style={{ overflowY: "hidden" } as CSSProperties}
      >
        <ScrollArea.Content className="flex gap-2 px-(--strip-inset) [&_a]:[-webkit-user-drag:none] [&_img]:[-webkit-user-drag:none]">
          {children}
        </ScrollArea.Content>
      </ScrollArea.Viewport>
    </ScrollArea.Root>
  );
}
