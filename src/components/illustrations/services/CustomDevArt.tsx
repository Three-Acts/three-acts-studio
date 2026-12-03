import { mediaUrl } from "../../../lib/media-url";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type AnimationPlaybackControls,
  type Transition,
} from "motion/react";
import { Stage } from "../../motion/Stage";
import { TxPhoto, WINDOW, at, useArtPhase, BLUE } from "./shared";
import photo from "../../../assets/services/custom-dev/tx-photo.png";
import cover from "../../../assets/services/custom-dev/cover.webp";
import bar from "../../../assets/services/custom-dev/bar.svg?url";

/**
 * Custom Development — Figma storyboard row 114:2 (animated 114:354), homepage slot
 * "Service media v4 / Custom Development" (333:2628).
 *
 * Rest: a finished CMS (collections, post list with statuses, editor with a blinking caret).
 * Hover: the cursor becomes a soft x-ray lens (270px circle, solid to 84% then feathered) that
 * fades and scales in over 0.45s and follows the pointer, revealing two columns of CMS code
 * scrolling slowly upward. Without a pointer (touch auto-play, keyboard focus) the lens drifts
 * along a gentle automatic path.
 */

const W = 768;
const H = 320;

// X-ray layer in art coordinates (CMS window at 22,24; 1px border; layer at −1,21 inside).
const XRAY = { x: 22, y: 46, w: 724, h: 278 };
const LENS = 270;
const R = LENS / 2;
/** Lens centre in the Figma hover frame (mask at 335,−7 inside the x-ray layer). */
const HOME = { x: 470, y: 128 };
/** Storyboard 114:354: the lens enters from (−150, +30) and wanders (0,0) → (−90,40) → (30,10). */
const AUTO_PATH = [
  { x: 0, y: 0 },
  { x: -90, y: 40 },
  { x: 30, y: 10 },
  { x: -150, y: 30 },
];
const LENS_MASK = "radial-gradient(closest-side, #000 84%, rgba(0,0,0,0.72) 90%, rgba(0,0,0,0.24) 96%, transparent 100%)";

// ── Code (Figma "Code column" × 2) ───────────────────────────────────────────
const K = "#c792ea";
const F = "#82aaff";
const S = "#a5d6a7";
const N = "#f78c6c";
const C = "#5c6370";
type Tok = readonly [string, string?];
const CODE: Tok[][] = [
  [["export const ", K], ["posts = "], ["collection", F], ["({"]],
  [["  slug: "], ['"blog-posts"', S], [","]],
  [["  fields: {"]],
  [["    title: "], ["text", F], ["({ required: "], ["true", N], [" }),"]],
  [["    body: "], ["richText", F], ["(),"]],
  [["    cover: "], ["image", F], ["({ sizes: ["], ["640", N], [", "], ["1280", N], ["] }),"]],
  [["    status: "], ["select", F], ["(["], ['"draft"', S], [", "], ['"published"', S], ["]),"]],
  [["  },"]],
  [["})"]],
  [[" "]],
  [["// Publish: save, rebuild the page, clear the cache", C]],
  [["export async function ", K], ["publish", F], ["(id) {"]],
  [["  const ", K], ["post = "], ["await ", K], ["db.posts."], ["update", F], ["(id, {"]],
  [["    status: "], ['"published"', S], [","]],
  [["    publishedAt: "], ["new ", K], ["Date", F], ["(),"]],
  [["  })"]],
  [["  await ", K], ["revalidate", F], ["(`/blog/${post.slug}`)", S]],
  [["  await ", K], ["search."], ["index", F], ["(post)"]],
  [["  return ", K], ["post"]],
  [["}"]],
  [["export const ", K], ["roles = {"]],
  [["  editor: ["], ['"create"', S], [", "], ['"publish"', S], ["],"]],
  [["  writer: ["], ['"create"', S], [", "], ['"update"', S], ["],"]],
  [["}"]],
];
const LINE = 18;
const BLOCK = CODE.length * LINE; // 432px — one full copy; the column holds two for a seamless loop
// Storyboard: the code frame climbs 120px every 7s, linear.
const SCROLL_S = (BLOCK / 120) * 7;

function CodeColumn({ x, numbers }: { x: number; numbers: (i: number) => number }) {
  const lines: ReactNode[] = [];
  const nums: string[] = [];
  for (let copy = 0; copy < 2; copy++) {
    CODE.forEach((toks, i) => {
      nums.push(String(numbers(i)));
      lines.push(
        <span key={`${copy}-${i}`}>
          {toks.map(([t, c], j) => (c ? <span key={j} style={{ color: c }}>{t}</span> : t))}
          {"\n"}
        </span>,
      );
    });
  }
  return (
    <div className="absolute" style={at(x, 10, 362)}>
      <pre className="absolute w-[26px] text-right text-[#3e4046]" style={{ left: 0, top: 0 }}>
        {nums.join("\n")}
      </pre>
      <pre className="absolute text-[#c9cbd1]" style={{ left: 40, top: 0 }}>
        {lines}
      </pre>
    </div>
  );
}

// ── Binary texture (Figma: DM Mono 7/9, white 55%) ───────────────────────────
// Deterministic so the server render and hydration agree. Denser to the right and the top,
// like the Figma texture.
const BINARY = (() => {
  let s = 0x3ac75;
  const rnd = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const rows = 36;
  const cols = 190;
  const out: string[] = [];
  for (let r = 0; r < rows; r++) {
    let line = "";
    for (let c = 0; c < cols; c++) {
      const p = 0.1 + 0.5 * Math.pow(c / cols, 1.4) * (1 - 0.4 * (r / rows)) + 0.12 * (1 - r / rows);
      line += rnd() < p ? (rnd() < 0.5 ? "0" : "1") : " ";
    }
    out.push(line.trimEnd());
  }
  return out.join("\n");
})();

const Bar = ({ x, y, w, h = 5, color = "rgba(95,95,92,0.16)" }: { x: number; y: number; w: number; h?: number; color?: string }) => (
  <div className="absolute" style={{ ...at(x, y, w, h), background: color, borderRadius: h / 2 }} />
);
const MUTED = "rgba(163,163,160,0.16)";
const INK = "rgba(17,17,17,0.16)";

function NavItem({ y, active, w }: { y: number; active?: boolean; w?: number }) {
  return (
    <div className={`absolute rounded-[2px] ${active ? "bg-[#f1f4ff]" : ""}`} style={at(10, y, 98, 22)}>
      <div className="absolute rounded-[1px]" style={{ ...at(7, 6, 10, 10), background: active ? BLUE : "#d9d9d6" }} />
      {active ? (
        <p className="absolute text-[10px] leading-[normal] font-medium whitespace-nowrap" style={{ ...at(24, 4), color: BLUE }}>
          Blog posts
        </p>
      ) : (
        <Bar x={24} y={8} w={w ?? 27} />
      )}
    </div>
  );
}

function PostRow({ y, w }: { y: number; w: number }) {
  return (
    <div className="absolute" style={at(10, y, 170, 42)}>
      <Bar x={8} y={11} w={123} color={INK} />
      <Bar x={8} y={28} w={w} h={4} color={MUTED} />
      <div className="absolute rounded-[3px] bg-[#e8f5ee]" style={at(110, 24, 52, 13)}>
        <p className="absolute text-[8px] leading-[normal] font-medium whitespace-nowrap text-[#1f9d55]" style={at(5, 1.5)}>
          Published
        </p>
      </div>
    </div>
  );
}

export default function CustomDevArt({ className }: { className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const artRef = useRef<HTMLDivElement>(null);
  const { phase, idle, inView } = useArtPhase(rootRef);

  // The code layer is only mounted once the lens is first needed.
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (phase !== "rest") setArmed(true);
  }, [phase]);

  // Lens: target (tx, ty) → spring-smoothed centre (lx, ly), in x-ray coordinates.
  const tx = useMotionValue(HOME.x + AUTO_PATH[3].x);
  const ty = useMotionValue(HOME.y + AUTO_PATH[3].y);
  const lx = useSpring(tx, { stiffness: 320, damping: 34, mass: 0.6 });
  const ly = useSpring(ty, { stiffness: 320, damping: 34, mass: 0.6 });
  const scale = useMotionValue(0.35);
  const opacity = useMotionValue(0);
  const lensX = useTransform(lx, (v) => v - R);
  const lensY = useTransform(ly, (v) => v - R);
  // Counter-transform so the code stays put (and unscaled) while the lens moves and grows.
  const innerX = useTransform(() => R - lx.get() / scale.get());
  const innerY = useTransform(() => R - ly.get() / scale.get());
  const innerScale = useTransform(scale, (s) => 1 / s);
  const scrollY = useMotionValue(0);

  const pointer = useRef<{ x: number; y: number } | null>(null);
  const autoRef = useRef<AnimationPlaybackControls[]>([]);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  const stopAuto = () => {
    autoRef.current.forEach((c) => c.stop());
    autoRef.current = [];
  };

  const startAuto = () => {
    stopAuto();
    const xs = AUTO_PATH.map((p) => HOME.x + p.x);
    const ys = AUTO_PATH.map((p) => HOME.y + p.y);
    const opts = { duration: 1.3 * AUTO_PATH.length, ease: "easeInOut", repeat: Infinity } as const;
    autoRef.current = [animate(tx, [tx.get(), ...xs], opts), animate(ty, [ty.get(), ...ys], opts)];
  };

  // Pointer tracking on the whole card (fine pointers only).
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const group = (root.closest("[data-hover-group]") as HTMLElement | null) ?? root;
    type Point = { clientX: number; clientY: number };
    const toXray = (e: Point) => {
      const art = artRef.current;
      if (!art) return null;
      const r = art.getBoundingClientRect();
      const s = r.width / W;
      return {
        x: Math.min(XRAY.w, Math.max(0, (e.clientX - r.left) / s - XRAY.x)),
        y: Math.min(XRAY.h, Math.max(0, (e.clientY - r.top) / s - XRAY.y)),
      };
    };
    let last: Point | null = null;
    const follow = (e: Point) => {
      const p = toXray(e);
      if (!p) return;
      pointer.current = p;
      if (phaseRef.current === "hover") {
        if (autoRef.current.length) stopAuto();
        tx.set(p.x);
        ty.set(p.y);
      }
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      last = { clientX: e.clientX, clientY: e.clientY };
      follow(last);
    };
    const leave = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      last = null;
      pointer.current = null;
    };
    // The page can scroll under a resting cursor: keep the lens under it.
    const scroll = () => last && follow(last);
    group.addEventListener("pointerenter", move);
    group.addEventListener("pointermove", move);
    group.addEventListener("pointerleave", leave);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      group.removeEventListener("pointerenter", move);
      group.removeEventListener("pointermove", move);
      group.removeEventListener("pointerleave", leave);
      window.removeEventListener("scroll", scroll);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tx, ty]);

  // Lens in / out.
  useEffect(() => {
    if (phase === "still") {
      stopAuto();
      tx.jump(HOME.x);
      ty.jump(HOME.y);
      lx.jump(HOME.x);
      ly.jump(HOME.y);
      scale.jump(1);
      opacity.jump(1);
      return;
    }
    if (phase === "hover") {
      const p = pointer.current;
      if (p) {
        // Appear under the pointer.
        tx.jump(p.x);
        ty.jump(p.y);
        lx.jump(p.x);
        ly.jump(p.y);
      } else if (opacity.get() < 0.05) {
        const start = AUTO_PATH[3];
        tx.jump(HOME.x + start.x);
        ty.jump(HOME.y + start.y);
        lx.jump(HOME.x + start.x);
        ly.jump(HOME.y + start.y);
      }
      if (!p) startAuto();
      const a = animate(opacity, 1, { duration: 0.45, ease: "easeOut" });
      const b = animate(scale, 1, { duration: 0.55, ease: "easeOut" });
      return () => {
        a.stop();
        b.stop();
      };
    }
    // rest
    const a = animate(opacity, 0, { duration: 0.36, ease: "easeInOut" });
    const b = animate(scale, 0.35, { duration: 0.45, ease: "easeInOut", onComplete: stopAuto });
    return () => {
      a.stop();
      b.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  useEffect(() => () => stopAuto(), []);

  // Code scroll: only while the lens is showing and the card is on screen.
  useEffect(() => {
    if (phase !== "hover" || !inView) return;
    let cancelled = false;
    let loop: AnimationPlaybackControls | undefined;
    const remaining = (BLOCK + scrollY.get()) / BLOCK;
    const first = animate(scrollY, -BLOCK, { duration: SCROLL_S * remaining, ease: "linear" });
    first.then(() => {
      if (cancelled) return;
      scrollY.jump(0);
      loop = animate(scrollY, [0, -BLOCK], { duration: SCROLL_S, ease: "linear", repeat: Infinity });
    });
    return () => {
      cancelled = true;
      first.stop();
      loop?.stop();
    };
  }, [phase, inView, scrollY]);

  // Caret: blinks at rest (0.56s on / 0.56s off), solid while the lens is up.
  const caret = idle
    ? {
        animate: { opacity: [1, 1, 0, 0] },
        transition: { duration: 1.12, times: [0, 0.5, 0.5, 1], ease: "linear", repeat: Infinity } as Transition,
      }
    : { animate: { opacity: 1 }, transition: { duration: 0 } };

  return (
    <div ref={rootRef} aria-hidden="true" className={`select-none ${className ?? ""}`}>
      <Stage width={W} height={H} minScale={0.55} anchor="center">
        <div ref={artRef} className="absolute inset-0 overflow-hidden bg-[#f5f5f4]">
          <TxPhoto src={mediaUrl(photo.src)} phase={phase} idle={idle} drift={-16} hover={-8} />
          <pre className="absolute top-0 left-0 font-mono text-[7px] leading-[9px] text-white/55">{BINARY}</pre>

          {/* CMS window */}
          <div className={WINDOW} style={at(22, 24, 724, 300)}>
            <img loading="lazy" decoding="async" src={bar} alt="" className="absolute max-w-none" style={at(-1, -1, 724, 22)} />

            {/* Sidebar */}
            <div className="absolute" style={at(-1, 21, 118, 278)}>
              <div className="absolute bg-[#efefed]" style={at(117, 0, 1, 278)} />
              <div className="absolute rounded-[1px] bg-[#111]" style={at(10, 14, 44, 8)} />
              <Bar x={17} y={37} w={41} h={4} color={MUTED} />
              <NavItem y={48} w={27} />
              <NavItem y={74} active />
              <NavItem y={100} w={39} />
              <NavItem y={126} w={24} />
              <Bar x={17} y={163} w={32} h={4} color={MUTED} />
              <NavItem y={174} w={27} />
            </div>

            {/* Post list */}
            <div className="absolute" style={at(117, 21, 190, 278)}>
              <div className="absolute bg-[#efefed]" style={at(189, 0, 1, 278)} />
              <p className="absolute text-[11.5px] leading-[normal] font-semibold whitespace-nowrap text-[#111]" style={at(14, 14)}>
                Blog posts
              </p>
              <div className="absolute rounded-[2px] bg-[#111]" style={at(146, 12, 32, 18)}>
                <p className="absolute text-[9px] leading-[normal] font-semibold whitespace-nowrap text-white" style={at(8, 3)}>
                  New
                </p>
              </div>
              <div className="absolute rounded-[2px] bg-[#f4f4f2]" style={at(10, 40, 170, 42)}>
                <p className="absolute text-[10px] leading-[normal] font-medium text-[#111]" style={at(8, 7, 154)}>
                  Launch notes: our new site
                </p>
                <Bar x={8} y={28} w={23} h={4} color={MUTED} />
                <div className="absolute rounded-[3px] bg-[#f1f1ef]" style={at(136, 24, 26, 13)}>
                  <p className="absolute text-[8px] leading-[normal] font-medium whitespace-nowrap text-[#5f5f5c]" style={at(5, 1.5)}>
                    Draft
                  </p>
                </div>
              </div>
              <PostRow y={86} w={25} />
              <PostRow y={132} w={22} />
              <PostRow y={178} w={25} />
            </div>

            {/* Editor */}
            <div className="absolute" style={at(307, 21, 416, 278)}>
              <Bar x={16} y={19} w={45} color={MUTED} />
              <div className="absolute rounded-[2px]" style={{ ...at(338, 10, 62, 24), background: BLUE }}>
                <p className="absolute text-[9.5px] leading-[normal] font-semibold whitespace-nowrap text-white" style={at(13, 5)}>
                  Publish
                </p>
              </div>
              <p
                className="absolute text-[17px] leading-[normal] font-semibold tracking-[-0.34px] whitespace-nowrap text-[#111]"
                style={at(16, 46)}
              >
                Launch notes: our new site
              </p>
              <motion.div className="absolute" style={{ ...at(240, 47, 1.5, 19), background: BLUE }} initial={false} {...caret} />
              <div className="absolute rounded-[3px] border border-[#efefed]" style={at(16, 76, 186, 24)}>
                <div className="absolute rounded-[2px] bg-[#f1f1ef]" style={at(3, 3, 16, 16)} />
                <Bar x={7} y={8} w={10} color={INK} />
                <Bar x={25} y={8} w={10} />
                <Bar x={40} y={8} w={11} />
                <Bar x={59} y={8} w={12} />
                <Bar x={79} y={8} w={17} />
                <Bar x={105} y={8} w={24} />
              </div>
              <Bar x={16} y={123} w={297} />
              <img loading="lazy" decoding="async" src={mediaUrl(cover.src)} alt="" className="absolute max-w-none rounded-[3px] object-cover" style={at(16, 150, 384, 70)} />
            </div>

            {/* X-ray */}
            <div className="pointer-events-none absolute overflow-clip" style={at(-1, 21, XRAY.w, XRAY.h)}>
              {armed && (
                <motion.div
                  className="absolute top-0 left-0 overflow-hidden rounded-full"
                  style={{
                    width: LENS,
                    height: LENS,
                    x: lensX,
                    y: lensY,
                    scale,
                    opacity,
                    maskImage: LENS_MASK,
                    WebkitMaskImage: LENS_MASK,
                  }}
                >
                  <motion.div
                    className="absolute top-0 left-0 bg-[#0f1012] font-mono text-[10.5px] leading-[18px]"
                    style={{ width: XRAY.w, height: XRAY.h, x: innerX, y: innerY, scale: innerScale, originX: 0, originY: 0 }}
                  >
                    <motion.div className="absolute inset-x-0 top-0" style={{ y: scrollY }}>
                      <CodeColumn x={0} numbers={(i) => i + 1} />
                      <CodeColumn x={362} numbers={(i) => (i < 13 ? i + 14 : i - 12)} />
                    </motion.div>
                  </motion.div>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </Stage>
    </div>
  );
}
