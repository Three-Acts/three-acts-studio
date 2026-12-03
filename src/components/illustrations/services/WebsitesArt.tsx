import { mediaUrl } from "../../../lib/media-url";
import { useId, useRef } from "react";
import { motion, type Transition } from "motion/react";
import { Stage } from "../../motion/Stage";
import { TxPhoto, WINDOW, at, driftMotion, phases, useArtPhase, BLUE } from "./shared";
import photo from "../../../assets/services/websites/tx-photo.png";
import heroImage from "../../../assets/services/websites/hero-image.webp";
import bar from "../../../assets/services/websites/bar.svg?url";
import ringTrack from "../../../assets/services/websites/ring-track.svg?url";
import ringInner from "../../../assets/services/websites/ring-inner.svg?url";

/**
 * Websites — Figma storyboard row 112:2 (animated 112:112), homepage slot
 * "Service media v4 / Websites" (333:3034).
 *
 * Rest: a browser window shows a grey skeleton that shimmers softly; photo + grid drift.
 * Hover: nav, hero and cards fade up 6px in sequence (0.08s apart, ease out), the phone
 * rises 40px and the score chip pops in while its ring draws to 100 over 1.2s.
 */

const W = 440;
const H = 320;

// Storyboard 112:112 (7s loop, hover starts at 1.5s, leaves at 5.0s), re-based to each edge.
const fadeUp = (inDelay: number, outDelay: number, dy: number, inY: number, outY: number, inO = 0.4, outO = 0.32) =>
  phases(
    { opacity: 0, y: 0 },
    { opacity: 1, y: dy },
    {
      opacity: { delay: inDelay, duration: inO, ease: "easeOut" },
      y: { delay: inDelay, duration: inY, ease: "easeOut" },
    },
    {
      opacity: { delay: outDelay, duration: outO, ease: "easeInOut" },
      y: { delay: outDelay, duration: outY, ease: "easeInOut" },
    },
  );

const navV = fadeUp(0.05, 0.02, -6, 0.5, 0.4);
const heroV = fadeUp(0.13, 0.05, -6, 0.5, 0.4);
const cardsV = fadeUp(0.21, 0.08, -6, 0.5, 0.4);
const phoneV = fadeUp(0.12, 0.05, -40, 0.6, 0.48);
const scoreV = fadeUp(0.15, 0.06, -8, 0.45, 0.36, 0.3, 0.24);
const skeletonV = phases(
  { opacity: 1 },
  { opacity: 0 },
  { duration: 0.3, ease: "easeOut" },
  { duration: 0.24, ease: "easeInOut" },
);
const ringV = phases(
  { pathLength: 0 },
  { pathLength: 1 },
  { delay: 0.25, duration: 1.2, ease: "easeOut" },
  { duration: 0.6, ease: "easeInOut" },
);

// Figma TX/grid: 16 columns / 10 rows, 34px apart, white hairlines fading out.
const COLS = Array.from({ length: 16 }, (_, i) => 18 + i * 34);
const ROWS = Array.from({ length: 10 }, (_, i) => -10 + i * 34);
const COL_PATH = COLS.map((x) => `M${x + 0.5} 0V320`).join("");
const ROW_PATH = ROWS.map((y) => `M0 ${y + 0.5}H508`).join("");

const Block = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => (
  <div className="absolute rounded-[1px] bg-[#ececea]" style={at(x, y, w, h)} />
);

export default function WebsitesArt({ className }: { className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const { phase, idle } = useArtPhase(rootRef);
  const gid = useId().replace(/:/g, "");
  const grid = driftMotion(phase, idle, 17, 8);

  // Skeleton shimmer: each band breathes 1 → 0.55 → 1 (1.2s, ease in-out), staggered.
  const shimmer = (i: number) =>
    idle
      ? {
          animate: { opacity: [1, 0.55, 1] },
          transition: { duration: 1.2, ease: "easeInOut", repeat: Infinity, repeatDelay: 1, delay: i * 0.16 } as Transition,
        }
      : { animate: { opacity: 1 }, transition: { duration: 0.3 } };

  return (
    <div ref={rootRef} aria-hidden="true" className={`select-none ${className ?? ""}`}>
      <Stage width={W} height={H} minScale={0.6} anchor="left">
        <motion.div
          className="absolute inset-0 overflow-hidden bg-[#f5f5f4]"
          initial={false}
          animate={phase}
        >
          <TxPhoto src={mediaUrl(photo.src)} phase={phase} idle={idle} drift={-14} hover={-6} />

          {/* TX/grid */}
          <motion.svg
            className="absolute top-0"
            style={{ left: -34 }}
            width={562}
            height={320}
            initial={false}
            animate={grid.animate}
            transition={grid.transition}
            fill="none"
          >
            <defs>
              <linearGradient id={`${gid}c`} x1="0" y1="0" x2="0" y2="320" gradientUnits="userSpaceOnUse">
                <stop stopColor="#fff" stopOpacity={0.38} />
                <stop offset="1" stopColor="#fff" stopOpacity={0.06} />
              </linearGradient>
              <linearGradient id={`${gid}r`} x1="0" y1="0" x2="508" y2="0" gradientUnits="userSpaceOnUse">
                <stop stopColor="#fff" stopOpacity={0.34} />
                <stop offset="1" stopColor="#fff" stopOpacity={0.04} />
              </linearGradient>
            </defs>
            <path d={COL_PATH} stroke={`url(#${gid}c)`} />
            <path d={ROW_PATH} stroke={`url(#${gid}r)`} />
          </motion.svg>

          {/* Browser */}
          <div className={WINDOW} style={at(18, 24, 440, 290)}>
            <img loading="lazy" decoding="async" src={bar} alt="" className="absolute max-w-none" style={at(-1, -1, 440, 22)} />

            {/* Page (real content) */}
            <div className="absolute" style={at(-1, 21, 440, 268)}>
              <motion.div className="absolute" style={at(18, 20, 404, 8)} variants={navV}>
                <div className="absolute rounded-[1px] bg-[#111]" style={at(0, 0, 40, 7)} />
                {[289, 320, 351, 382].map((x) => (
                  <div key={x} className="absolute rounded-[1px] bg-[#dcdcd9]" style={at(x, 2, 22, 4)} />
                ))}
              </motion.div>

              <motion.div className="absolute" style={at(18, 49, 404, 104)} variants={heroV}>
                <p
                  className="absolute text-[19px] leading-[21px] font-semibold tracking-[-0.38px] text-[#111]"
                  style={at(0, 6, 200)}
                >
                  Built to be found, made to convert.
                </p>
                <p className="absolute text-[9.5px] leading-[normal] text-[#5f5f5c]" style={at(0, 55, 200)}>
                  Fast, accessible and easy to update.
                </p>
                <div className="absolute rounded-[2px]" style={{ ...at(0, 76, 62, 22), background: BLUE }}>
                  <p className="absolute text-[9.5px] leading-[normal] font-semibold whitespace-nowrap text-white" style={at(7, 5)}>
                    Get started
                  </p>
                </div>
                <img
                  src={mediaUrl(heroImage.src)}
                  alt=""
                  className="absolute max-w-none rounded-[3px] object-cover"
                  style={at(224, 0, 180, 104)}
                />
              </motion.div>

              <motion.div className="absolute" style={at(18, 169, 404, 40)} variants={cardsV}>
                {[0, 137, 274].map((x) => (
                  <div key={x} className="absolute rounded-[2px] bg-[#f3f3f1]" style={at(x, 0, 130, 40)} />
                ))}
              </motion.div>
            </div>

            {/* Skeleton */}
            <motion.div className="absolute bg-white" style={at(-1, 21, 440, 268)} variants={skeletonV}>
              <motion.div className="absolute inset-0" {...shimmer(0)}>
                <Block x={18} y={14} w={40} h={7} />
                <Block x={304} y={15} w={118} h={5} />
              </motion.div>
              <motion.div className="absolute inset-0" {...shimmer(1)}>
                <Block x={18} y={49} w={190} h={14} />
                <Block x={18} y={69} w={140} h={14} />
                <Block x={18} y={94} w={165} h={5} />
                <Block x={18} y={110} w={62} h={20} />
              </motion.div>
              <img
                src={mediaUrl(heroImage.src)}
                alt=""
                className="absolute max-w-none rounded-[1px] object-cover"
                style={at(242, 43, 180, 104)}
              />
              <motion.div className="absolute inset-0" {...shimmer(2)}>
                <Block x={18} y={163} w={130} h={40} />
                <Block x={155} y={163} w={130} h={40} />
                <Block x={292} y={163} w={130} h={40} />
              </motion.div>
            </motion.div>
          </div>

          {/* Phone */}
          <motion.div className={`${WINDOW} rounded-[4px]`} style={at(350, 210, 104, 190)} variants={phoneV}>
            <div className="absolute rounded-[1px] bg-[#111]" style={at(8, 17, 26, 5)} />
            <div className="absolute bg-[#111]" style={at(83, 16, 11, 1.5)} />
            <div className="absolute bg-[#111]" style={at(83, 21, 11, 1.5)} />
            <img loading="lazy" decoding="async" src={mediaUrl(heroImage.src)} alt="" className="absolute max-w-none rounded-[3px] object-cover" style={at(8, 35, 86, 56)} />
            <p className="absolute text-[11px] leading-[13px] font-semibold text-[#111]" style={at(8, 100, 86)}>
              Built to be found, made to convert.
            </p>
          </motion.div>

          {/* Score chip */}
          <motion.div
            className="absolute rounded-[3px] border border-[rgba(17,17,17,0.06)] bg-white shadow-[0px_10px_12px_rgba(18,18,18,0.14)]"
            style={at(14, 242, 150, 46)}
            variants={scoreV}
          >
            <img loading="lazy" decoding="async" src={ringTrack} alt="" className="absolute" style={at(7, 7, 30, 30)} />
            <svg className="absolute" style={at(7, 7, 30, 30)} width={30} height={30} viewBox="0 0 30 30" fill="none">
              <motion.path
                d="M15 1.5C18.58 1.50133 22.0129 2.92457 24.5436 5.45671C27.0743 7.98885 28.4957 11.4225 28.495 15.0025C28.4943 18.5825 27.0717 22.0156 24.5401 24.5468C22.0084 27.078 18.575 28.5 14.995 28.5C11.415 28.5 7.98161 27.078 5.44994 24.5468C2.91827 22.0156 1.49566 18.5825 1.495 15.0025C1.49434 11.4225 2.91568 7.98885 5.44641 5.45671C7.97714 2.92457 11.41 1.50133 14.99 1.5"
                stroke="#1F9D55"
                strokeWidth={3}
                strokeLinecap="round"
                variants={ringV}
              />
            </svg>
            <img loading="lazy" decoding="async" src={ringInner} alt="" className="absolute" style={at(10.5, 10.5, 23, 23)} />
            <p className="absolute text-[9px] leading-[normal] font-semibold whitespace-nowrap text-[#1f9d55]" style={at(14, 16.5)}>
              100
            </p>
            <p className="absolute text-[10.5px] leading-[normal] font-medium whitespace-nowrap text-[#111]" style={at(45, 9)}>
              Performance
            </p>
            <p className="absolute text-[9px] leading-[normal] whitespace-nowrap text-[#a3a3a0]" style={at(45, 24)}>
              Core Web Vitals pass
            </p>
          </motion.div>
        </motion.div>
      </Stage>
    </div>
  );
}
