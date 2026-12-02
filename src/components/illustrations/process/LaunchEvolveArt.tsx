import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { EASE_OUT, ProcessFrame, useArtState } from "./ProcessFrame";

/**
 * Act III · Launch & Evolve (Figma 121:2, animated 121:74).
 *
 * Rest: a dot laps the ring once every 9s (linear) with a 46px trail. As it passes a stage,
 * the pill outline turns blue with a glow (0.15s) and fades back over 1.2s. Each completed
 * lap (passing Launch) ticks the release: v1.0, v1.1, v1.2…
 * Hover: the cycle runs 3× faster (a lap in 3s) and the trail grows to 150px; both ease
 * back on hover-off.
 *
 * The lap runs on requestAnimationFrame and writes transforms directly (no re-render per
 * frame); React only re-renders when the release number ticks.
 */

// Figma "Loop": 184×184 at (96, 26) in the Art frame. Ring radius 92.
const LOOP = { x: 96, y: 26, size: 184 };
const R = 92;
const C = 2 * Math.PI * R;
const BLUE = "#4C7DFF";

const REST_SPEED = 360 / 9; // deg/s — one lap per 9s
const HOVER_SPEED = 360 / 3; // one lap per 3s
const REST_TRAIL = 46;
const HOVER_TRAIL = 150;
const SPEED_TAU = 0.35; // s — smoothing for the speed change (eases both ways)
const TRAIL_TAU = 0.3;
// Rest tile shows the runner just past Launch with its 46px trail.
const REST_ANGLE = 32;

// Static frame (reduced motion) = Figma hover tile: runner by Improve, v1.2, Improve lit.
const STILL = { angle: 255, trail: HOVER_TRAIL, ticks: 2, lit: 2 };

const STAGES = [
  { name: "Launch", angle: 0, left: 66.2, top: -10, width: 51.6 },
  { name: "Measure", angle: 120, left: 143.1, top: 128, width: 57.2 },
  { name: "Improve", angle: 240, left: -16.3, top: 128, width: 57.2 },
];

const LIT_IN = 150;
const LIT_OUT = 1200;
const easeOut = `cubic-bezier(${EASE_OUT.join(",")})`;
const MUTED = "#6B6B6B";
const BRIGHT = "#F2F2F2";

const version = (n: number) => `v${1 + Math.floor(n / 10)}.${n % 10}`;

export default function LaunchEvolveArt({ className }: { className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const spinnerRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<SVGCircleElement>(null);
  const litRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const { active, inView, still } = useArtState(rootRef);
  const [ticks, setTicks] = useState(0);

  const activeRef = useRef(active);
  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  const sim = useRef({ angle: REST_ANGLE, speed: REST_SPEED, trail: REST_TRAIL });

  useEffect(() => {
    if (still || !inView) return;
    const spinner = spinnerRef.current;
    const trail = trailRef.current;
    if (!spinner || !trail) return;

    const flash = (i: number) => {
      const t = { duration: LIT_IN + LIT_OUT };
      const at = LIT_IN / (LIT_IN + LIT_OUT);
      litRefs.current[i]?.animate(
        [
          { opacity: 0, easing: easeOut },
          { opacity: 1, offset: at, easing: easeOut },
          { opacity: 0 },
        ],
        t,
      );
      labelRefs.current[i]?.animate(
        [
          { color: MUTED, easing: easeOut },
          { color: BRIGHT, offset: at, easing: easeOut },
          { color: MUTED },
        ],
        t,
      );
    };

    let raf = 0;
    let last = 0;
    const step = (now: number) => {
      // Clamp dt so a backgrounded tab doesn't jump the runner on return.
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      const s = sim.current;
      const on = activeRef.current;

      s.speed += ((on ? HOVER_SPEED : REST_SPEED) - s.speed) * (1 - Math.exp(-dt / SPEED_TAU));
      const prevTrail = s.trail;
      s.trail += ((on ? HOVER_TRAIL : REST_TRAIL) - s.trail) * (1 - Math.exp(-dt / TRAIL_TAU));

      const prev = s.angle;
      const next = prev + s.speed * dt;
      STAGES.forEach((st, i) => {
        if (Math.floor((next - st.angle) / 360) > Math.floor((prev - st.angle) / 360)) {
          flash(i);
          if (st.angle === 0) setTicks((n) => n + 1);
        }
      });
      s.angle = next >= 360 ? next - 360 : next;

      spinner.style.transform = `rotate(${s.angle}deg)`;
      if (Math.abs(s.trail - prevTrail) > 0.01) {
        trail.setAttribute("stroke-dasharray", `${s.trail} ${C - s.trail}`);
        trail.setAttribute("stroke-dashoffset", `${s.trail}`);
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [still, inView]);

  const angle = still ? STILL.angle : REST_ANGLE;
  const trailLen = still ? STILL.trail : REST_TRAIL;
  const shown = still ? STILL.ticks : ticks;

  return (
    <ProcessFrame rootRef={rootRef} className={className}>
      <div
        className="absolute"
        style={{ left: LOOP.x, top: LOOP.y, width: LOOP.size, height: LOOP.size }}
      >
        {/* Track: 72 dashes, white @13% */}
        <svg width={LOOP.size} height={LOOP.size} overflow="visible" className="absolute inset-0">
          <circle
            cx={R}
            cy={R}
            r={R}
            fill="none"
            stroke="#fff"
            strokeOpacity={0.13}
            strokeDasharray={`3 ${C / 72 - 3}`}
            strokeDashoffset={1.5}
          />
        </svg>

        {/* Runner + trail rotate together around the ring centre. */}
        <div
          ref={spinnerRef}
          className="absolute inset-0 will-change-transform"
          style={{ transform: `rotate(${angle}deg)`, transformOrigin: `${R}px ${R}px` }}
        >
          <svg width={LOOP.size} height={LOOP.size} overflow="visible" className="absolute inset-0">
            <circle
              ref={trailRef}
              cx={R}
              cy={R}
              r={R}
              fill="none"
              stroke={BLUE}
              strokeOpacity={0.9}
              strokeWidth={2}
              strokeLinecap="round"
              transform={`rotate(-90 ${R} ${R})`}
              strokeDasharray={`${trailLen} ${C - trailLen}`}
              strokeDashoffset={trailLen}
            />
          </svg>
          {/* Figma Runner: 9px white dot, 4px spread @25% + 16px blur @90% blue glow */}
          <div
            className="absolute size-[9px] rounded-full bg-white"
            style={{
              left: R - 4.5,
              top: -4.5,
              boxShadow: "0 0 0 4px rgba(76, 125, 255, 0.25), 0 0 16px rgba(76, 125, 255, 0.9)",
            }}
          />
        </div>

        {STAGES.map((st, i) => {
          const lit = still && i === STILL.lit;
          return (
            <div
              key={st.name}
              className="absolute h-5 rounded-full border border-white/8 bg-[#1A1A1A]"
              style={{ left: st.left, top: st.top, width: st.width }}
            >
              <span
                ref={(el) => {
                  litRefs.current[i] = el;
                }}
                className="absolute -inset-px rounded-full border"
                style={{
                  borderColor: "rgba(76, 125, 255, 0.75)",
                  boxShadow: "0 0 18px rgba(77, 125, 255, 0.4)",
                  opacity: lit ? 1 : 0,
                }}
              />
              <span
                ref={(el) => {
                  labelRefs.current[i] = el;
                }}
                className="absolute top-[3px] left-2 font-sans text-[9.5px] leading-[11.5px] font-medium whitespace-nowrap"
                style={{ color: lit ? BRIGHT : MUTED }}
              >
                {st.name}
              </span>
            </div>
          );
        })}

        {/* Figma Release: "RELEASE" eyebrow + version, centred in the ring */}
        <div className="absolute text-center" style={{ left: 42, top: 62, width: 100 }}>
          <span
            className="block font-mono text-[9.5px] leading-[13px] font-medium"
            style={{ color: MUTED, letterSpacing: 0.76 }}
          >
            RELEASE
          </span>
          <span className="relative mt-[5px] block h-9">
            <motion.span
              key={shown}
              className="absolute inset-x-0 top-0 font-sans text-[30px] leading-9 font-semibold"
              style={{ color: BRIGHT, letterSpacing: -0.9 }}
              initial={shown === 0 || still ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                opacity: { duration: 0.4, ease: EASE_OUT },
                y: { duration: 0.5, ease: EASE_OUT },
              }}
            >
              {version(shown)}
            </motion.span>
          </span>
        </div>
      </div>
    </ProcessFrame>
  );
}
