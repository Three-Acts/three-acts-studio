import { mediaUrl } from "../../../lib/media-url";
import { useEffect, useRef, useState } from "react";
import { motion, type Transition } from "motion/react";
import { Stage } from "../../motion/Stage";
import { TxPhoto, WINDOW, at, driftMotion, phases, useArtPhase, BLUE, type Phase } from "./shared";
import photo from "../../../assets/services/migration/tx-photo.png";
import newSiteImage from "../../../assets/services/migration/new-site-image.webp";
import dot from "../../../assets/services/migration/dot.svg?url";
import linkLine from "../../../assets/services/migration/link-line.svg?url";

/**
 * Website Migration — Figma storyboard row 115:2 (animated 115:76), homepage slot
 * "Service media v4 / Website Migration" (333:3264).
 *
 * Rest: old and new site joined by a faded right-angle line (1px dark blue @ 22%); a pulse
 * (16% of the line) travels old → new over 1.4s, linear. Photo and route packets drift.
 * Hover: the old site fades to 55%; 5px squares spawn every 0.7s and travel the line at a
 * constant speed (2.6s per trip). On hover-off the squares in flight finish their trip.
 */

const W = 440;
const H = 320;

// Link line (Figma 60×80 frame at 240,82): M2 3.5 H46.5 V78 → 44.5 + 74.5 = 119px.
const LINE_X = 240;
const LINE_Y = 82;
const LINE_D = "M2 3.5H46.5V78";
const LINE_LEN = 119;
const PULSE = 0.16 * LINE_LEN;

// Squares: 2.6s per trip at constant speed, so the corner is reached at 44.5 / 119 of the trip.
const TRIP_S = 2.6;
const CORNER = 44.5 / LINE_LEN;
const SPAWN_MS = 700;
const squareTransition: Transition = {
  x: { duration: TRIP_S, times: [0, CORNER, 1], ease: "linear" },
  y: { duration: TRIP_S, times: [0, CORNER, 1], ease: "linear" },
  // 0.21s fade in, 0.26s fade out at the end of the trip (storyboard 115:76).
  opacity: { duration: TRIP_S, times: [0, 0.21 / TRIP_S, 1 - 0.26 / TRIP_S, 1], ease: "linear" },
};
const SQUARE = `absolute size-[5px] rounded-[1px] shadow-[0px_0px_6px_0px_rgba(77,125,255,0.55)]`;
/** Homepage hover frame (333:3263): squares caught mid-trip, used for the reduced-motion still. */
const STILL_SQUARES = [
  { x: 257.35, y: 83 },
  { x: 284, y: 86.1 },
  { x: 284, y: 115.85 },
  { x: 284, y: 145.6 },
];

const oldSiteV = phases(
  { opacity: 1 },
  { opacity: 0.55 },
  { duration: 0.3, ease: "easeOut" },
  { duration: 0.24, ease: "easeInOut" },
);
const routesV = phases(
  { opacity: 0.32 },
  { opacity: 0.5 },
  { duration: 0.6, ease: [0.23, 1, 0.32, 1] },
  { duration: 0.6, ease: [0.23, 1, 0.32, 1] },
);

/** TX/routes nodes (5px, white 80%). */
const NODES = [
  [117.5, 225.5],
  [195.5, 225.5],
  [371.5, 197.5],
  [417.5, 197.5],
  [71.5, 97.5],
  [27.5, 97.5],
];
/** TX/routes packets: start, drift and hover offsets along their vertical route. */
const PACKETS = [
  { x: 118, y: 166, drift: 46, hover: 56 },
  { x: 418, y: 230, drift: 60, hover: 78 },
  { x: 28, y: 148, drift: 100, hover: 140 },
];

function Packet({ x, y, drift, hover, phase, idle }: (typeof PACKETS)[number] & { phase: Phase; idle: boolean }) {
  const m = driftMotion(phase, idle, drift, hover, { axis: "y", hoverDuration: 0.6 });
  return (
    <motion.div
      className="absolute size-[4px] rounded-[1px] bg-white/95"
      style={at(x, y)}
      initial={false}
      animate={m.animate}
      transition={m.transition}
    />
  );
}

function SiteBar({ label, dark, width }: { label: string; dark?: boolean; width: number }) {
  return (
    <div className="absolute bg-white" style={at(-1, -1, width, 22)}>
      <div className="absolute bg-[#efefed]" style={at(0, 21, width, 1)} />
      {[9, 19, 29].map((x) => (
        <img key={x} src={dot} alt="" className="absolute" style={at(x, 8, 6, 6)} />
      ))}
      <p
        className={`absolute text-[9px] leading-[normal] font-medium whitespace-nowrap ${dark ? "text-[#111]" : "text-[#a3a3a0]"}`}
        style={at(44, 5)}
      >
        {label}
      </p>
    </div>
  );
}

/** Spawns a square every 0.7s while `running`; squares already in flight always finish. */
function Squares({ running }: { running: boolean }) {
  const [ids, setIds] = useState<number[]>([]);
  const next = useRef(0);
  useEffect(() => {
    if (!running) return;
    const spawn = () => setIds((list) => [...list, next.current++]);
    spawn();
    const t = window.setInterval(spawn, SPAWN_MS);
    return () => window.clearInterval(t);
  }, [running]);
  return (
    <>
      {ids.map((id) => (
        <motion.div
          key={id}
          className={SQUARE}
          style={{ ...at(LINE_X - 0.5, LINE_Y + 1), background: BLUE }}
          initial={{ x: 0, y: 0, opacity: 0 }}
          animate={{ x: [0, 44.5, 44.5], y: [0, 0, 74.5], opacity: [0, 1, 1, 0] }}
          transition={squareTransition}
          onAnimationComplete={() => setIds((list) => list.filter((i) => i !== id))}
        />
      ))}
    </>
  );
}

export default function MigrationArt({ className }: { className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const { phase, idle, inView } = useArtPhase(rootRef);

  // Rest pulse: travel 1.4s (linear), fade 0.2s, short pause — loops while idle.
  const pulse = idle
    ? {
        animate: { strokeDashoffset: [0, -(LINE_LEN - PULSE), -(LINE_LEN - PULSE)], opacity: [1, 1, 0, 0] },
        transition: {
          strokeDashoffset: { duration: 2, times: [0, 0.7, 1], ease: "linear", repeat: Infinity },
          opacity: { duration: 2, times: [0, 0.7, 0.8, 1], ease: "linear", repeat: Infinity },
        } as Transition,
      }
    : { animate: { opacity: 0 }, transition: { duration: 0.1 } };

  return (
    <div ref={rootRef} aria-hidden="true" className={`select-none ${className ?? ""}`}>
      <Stage width={W} height={H} minScale={0.6} anchor="center">
        <motion.div className="absolute inset-0 overflow-hidden bg-[#f5f5f4]" initial={false} animate={phase}>
          <TxPhoto src={mediaUrl(photo.src)} phase={phase} idle={idle} drift={-14} hover={-6} />

          {/* TX/routes */}
          <svg className="absolute inset-0" width={W} height={H} fill="none">
            <motion.g stroke="#fff" variants={routesV}>
              <path d="M120.5 146V228M120 228.5H198M374 200.5H420M420.5 200V320M30 100.5H74M30.5 100V320" />
            </motion.g>
            <g fill="#fff" fillOpacity={0.8}>
              {NODES.map(([x, y]) => (
                <rect key={`${x}-${y}`} x={x} y={y} width={5} height={5} rx={1} />
              ))}
            </g>
          </svg>
          {PACKETS.map((p) => (
            <Packet key={p.x} {...p} phase={phase} idle={idle} />
          ))}

          {/* Old site */}
          <motion.div className={WINDOW} style={at(74, 24, 168, 122)} variants={oldSiteV}>
            <SiteBar label="Old site" width={168} />
            <div className="absolute rounded-[1px] bg-[#ececea]" style={at(10, 31, 73, 6)} />
            <div className="absolute rounded-[1px] bg-[#ececea]" style={at(10, 45, 146, 40)} />
            <div className="absolute rounded-[1px] bg-[#ececea]" style={at(10, 93, 117, 5)} />
            <div className="absolute rounded-[1px] bg-[#ececea]" style={at(10, 103, 91, 5)} />
          </motion.div>

          {/* New site */}
          <div className={WINDOW} style={at(198, 160, 176, 136)}>
            <SiteBar label="New site" dark width={176} />
            <div className="absolute rounded-[1px] bg-[#111]" style={at(10, 31, 28, 5)} />
            {[109, 128, 147].map((x) => (
              <div key={x} className="absolute rounded-[1px] bg-[#dcdcd9]" style={at(x, 31, 13, 4)} />
            ))}
            <p className="absolute text-[12px] leading-[14px] font-semibold tracking-[-0.12px] whitespace-nowrap text-[#111]" style={at(10, 45)}>
              Same content.
              <br />
              Faster home.
            </p>
            <img loading="lazy" decoding="async" src={mediaUrl(newSiteImage.src)} alt="" className="absolute max-w-none rounded-[2px] object-cover" style={at(10, 83, 154, 44)} />
          </div>

          {/* Link line + pulse */}
          <img loading="lazy" decoding="async" src={linkLine} alt="" className="absolute" style={at(LINE_X, LINE_Y, 60, 80)} />
          <svg
            className="absolute overflow-visible"
            style={{ ...at(LINE_X, LINE_Y, 60, 80), filter: "drop-shadow(0 0 6px rgba(77,125,255,0.6))" }}
            width={60}
            height={80}
            fill="none"
          >
            <motion.path
              d={LINE_D}
              stroke={BLUE}
              strokeWidth={1.25}
              strokeLinecap="square"
              strokeLinejoin="round"
              strokeDasharray={`${PULSE} ${LINE_LEN * 2}`}
              initial={{ strokeDashoffset: 0, opacity: 0 }}
              animate={pulse.animate}
              transition={pulse.transition}
            />
          </svg>

          {/* Squares */}
          {phase === "still" ? (
            STILL_SQUARES.map((s) => <div key={s.y} className={SQUARE} style={{ ...at(s.x, s.y), background: BLUE }} />)
          ) : (
            <Squares running={phase === "hover" && inView} />
          )}
        </motion.div>
      </Stage>
    </div>
  );
}
