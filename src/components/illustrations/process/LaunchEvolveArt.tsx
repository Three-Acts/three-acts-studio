import { useEffect, useId, useRef, useState } from "react";
import { motion } from "motion/react";
import { EASE_OUT, ProcessFrame, svgId, useArtState } from "./ProcessFrame";

/**
 * Act III · Launch & Evolve (Figma 121:2, animated 121:74).
 *
 * Rest: a dot laps the ring once every 9s (linear) with a 46px tail. As it passes a stage,
 * the pill outline turns blue with a glow (0.15s) and fades back over 1.2s. Each completed
 * lap (passing Launch) ticks the release: v1.0, v1.1, v1.2…
 * Hover: the cycle runs 3× faster (a lap in 3s) and eases back on hover-off. The tail's
 * end chases the dot and never stops moving: it falls behind as the dot speeds up and
 * closes in again as both slow down.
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
const SPEED_TAU = 0.35; // s, applied twice so the speed builds up gently (eases both ways)
const TAIL_LAG = 0.716; // s the tail's end is behind the dot at a steady speed
const lengthOf = (degrees: number) => (degrees * Math.PI * R) / 180;
/** Tail length in px at a steady speed: 46 at rest, 138 on hover. */
const tailAt = (speed: number) => lengthOf(speed * TAIL_LAG);
// Rest tile shows the runner just past Launch with its 46px tail.
const REST_ANGLE = 32;

// Static frame (reduced motion) = Figma hover tile: runner by Improve, v1.2, Improve lit.
const STILL = { angle: 255, trail: tailAt(HOVER_SPEED), ticks: 2, lit: 2 };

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
  const spinnerRef = useRef<SVGGElement>(null);
  const trailRef = useRef<SVGCircleElement>(null);
  const litRefs = useRef<(SVGGElement | null)[]>([]);
  const labelRefs = useRef<(SVGTextElement | null)[]>([]);
  const { active, inView, still } = useArtState(rootRef);
  const uid = useId();
  const glow = svgId(uid, "glow");
  const pillGlow = svgId(uid, "pill-glow");
  const [ticks, setTicks] = useState(0);

  const activeRef = useRef(active);
  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  const sim = useRef({ angle: REST_ANGLE, speed: REST_SPEED, target: REST_SPEED, gap: REST_SPEED * TAIL_LAG });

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
          { fill: MUTED, easing: easeOut },
          { fill: BRIGHT, offset: at, easing: easeOut },
          { fill: MUTED },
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

      const ease = 1 - Math.exp(-dt / SPEED_TAU);
      s.target += ((on ? HOVER_SPEED : REST_SPEED) - s.target) * ease;
      s.speed += (s.target - s.speed) * ease;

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

      // The further behind it is, the faster the tail's end runs.
      const steady = s.speed * TAIL_LAG;
      s.gap = steady + (s.gap - steady) * Math.exp(-dt / TAIL_LAG);
      const length = lengthOf(s.gap);
      trail.setAttribute("stroke-dasharray", `${length} ${C - length}`);
      trail.setAttribute("stroke-dashoffset", `${length}`);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [still, inView]);

  const angle = still ? STILL.angle : REST_ANGLE;
  const trailLen = still ? STILL.trail : tailAt(REST_SPEED);
  const shown = still ? STILL.ticks : ticks;

  return (
    <ProcessFrame rootRef={rootRef} className={className}>
      <defs>
        {/* Figma glows: the runner 0 0 16 @90%, a lit stage 0 0 18 @40% */}
        <filter id={glow} x="-800%" y="-800%" width="1700%" height="1700%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
        <filter id={pillGlow} x="-60%" y="-160%" width="220%" height="420%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>
      <g transform={`translate(${LOOP.x} ${LOOP.y})`}>
        {/* Track: 72 dashes, white @13% */}
        <circle
          cx={R}
          cy={R}
          r={R}
          stroke="#fff"
          strokeOpacity={0.13}
          strokeDasharray={`3 ${C / 72 - 3}`}
          strokeDashoffset={1.5}
        />

        {/* Runner + trail rotate together around the ring centre. */}
        <g
          ref={spinnerRef}
          className="will-change-transform"
          style={{ transform: `rotate(${angle}deg)`, transformOrigin: `${R}px ${R}px` }}
        >
          <circle
            ref={trailRef}
            cx={R}
            cy={R}
            r={R}
            stroke={BLUE}
            strokeOpacity={0.9}
            strokeWidth={2}
            strokeLinecap="round"
            transform={`rotate(-90 ${R} ${R})`}
            strokeDasharray={`${trailLen} ${C - trailLen}`}
            strokeDashoffset={trailLen}
          />
          {/* Figma Runner: 9px white dot, 4px spread @25% + 16px blur @90% blue glow */}
          <circle cx={R} cy={0} r={4.5} fill={BLUE} fillOpacity={0.9} filter={`url(#${glow})`} />
          <circle cx={R} cy={0} r={8.5} fill={BLUE} fillOpacity={0.25} />
          <circle cx={R} cy={0} r={4.5} fill="#fff" />
        </g>

        {STAGES.map((st, i) => {
          const lit = still && i === STILL.lit;
          const line = { x: 0.5, y: 0.5, width: st.width - 1, height: 19, rx: 9.5 };
          return (
            <g key={st.name} transform={`translate(${st.left} ${st.top})`}>
              <rect width={st.width} height={20} rx={10} fill="#1A1A1A" />
              <rect {...line} stroke="#fff" strokeOpacity={0.08} />
              <g
                ref={(el) => {
                  litRefs.current[i] = el;
                }}
                opacity={lit ? 1 : 0}
              >
                {/* The glow shows around the pill, not through it. */}
                <rect width={st.width} height={20} rx={10} fill="#4D7DFF" fillOpacity={0.4} filter={`url(#${pillGlow})`} />
                <rect width={st.width} height={20} rx={10} fill="#1A1A1A" />
                <rect {...line} stroke={BLUE} strokeOpacity={0.75} />
              </g>
              <text
                ref={(el) => {
                  labelRefs.current[i] = el;
                }}
                x={9}
                y={13.2}
                className="font-sans"
                fontSize={9.5}
                fontWeight={500}
                fill={lit ? BRIGHT : MUTED}
              >
                {st.name}
              </text>
            </g>
          );
        })}

        {/* Figma Release: "RELEASE" eyebrow + version, centred in the ring */}
        <text x={R} y={71.9} textAnchor="middle" className="font-mono" fontSize={9.5} fontWeight={500} letterSpacing={0.76} fill={MUTED}>
          RELEASE
        </text>
        <motion.g
          key={shown}
          initial={shown === 0 || still ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            opacity: { duration: 0.4, ease: EASE_OUT },
            y: { duration: 0.5, ease: EASE_OUT },
          }}
        >
          <text x={R} y={108.9} textAnchor="middle" className="font-sans" fontSize={30} fontWeight={600} letterSpacing={-0.9} fill={BRIGHT}>
            {version(shown)}
          </text>
        </motion.g>
      </g>
    </ProcessFrame>
  );
}
