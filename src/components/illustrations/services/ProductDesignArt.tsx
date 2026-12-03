import { mediaUrl } from "../../../lib/media-url";
import { useEffect, useRef, type ReactNode } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useTransform,
  type AnimationPlaybackControls,
  type Transition,
  type ValueAnimationTransition,
} from "motion/react";
import { Stage } from "../../motion/Stage";
import { TxPhoto, WINDOW, at, useArtPhase, BLUE, EASE_WIPE } from "./shared";
import photo from "../../../assets/services/product-design/tx-photo.png";
import stepLofi from "../../../assets/services/product-design/step-lofi.png";
import avatarLofi from "../../../assets/services/product-design/avatar-lofi.png";
import stepDone from "../../../assets/services/product-design/step-done.svg?url";
import stepCurrent from "../../../assets/services/product-design/step-current.svg?url";
import stepNext from "../../../assets/services/product-design/step-next.svg?url";
import avatarThandi from "../../../assets/services/product-design/avatar-thandi.svg?url";
import avatarRuben from "../../../assets/services/product-design/avatar-ruben.svg?url";
import cursorArrow from "../../../assets/services/product-design/cursor-arrow.svg?url";

/**
 * Product Design — Figma storyboard row 117:2 (rest 117:6, mid-wipe 117:105, hover 117:204,
 * animated 117:303), homepage slot "Service media v4 / Product Design" (333:3490).
 *
 * Rest: a dashed low-fi wireframe of an onboarding step, a pulsing design-tool selection and a
 * drifting "Three Acts" cursor.
 * Hover: a 1.5px blue line with a soft glow wipes left → right revealing the polished screen
 * through a growing clip (0.6s, cubic-bezier(.23,1,.32,1), same curve back); the cursor glides
 * 0.9s to sit beside the role field.
 */

const W = 768;
const H = 320;

const WIPE_S = 0.6;
// The line fades in over the first 0.05s and out over the last 0.05s of each wipe.
const LINE_FADE: Transition = { duration: WIPE_S, times: [0, 0.083, 0.917, 1], ease: "linear" };

/** Cursor offsets from the storyboard (117:303). */
const CURSOR_HOVER = { x: 120, y: -38 };
const CURSOR_HOVER_DRIFT = { x: 128, y: -44 };

// ── Low fidelity pieces ──────────────────────────────────────────────────────
const LoBar = ({ x, y, w, h, c = "#e8e8e5" }: { x: number; y: number; w: number; h: number; c?: string }) => (
  <div className="absolute rounded-[1px]" style={{ ...at(x, y, w, h), background: c }} />
);
const Dashed = ({ x, y, w, h, r = 3, children }: { x: number; y: number; w: number; h: number; r?: number; children?: ReactNode }) => (
  <div className="absolute border border-dashed border-[#c6c6c2]" style={{ ...at(x, y, w, h), borderRadius: r }}>
    {children}
  </div>
);
const DashLine = ({ x, y, w, c = "#d2d2ce" }: { x: number; y: number; w: number; c?: string }) => (
  <div className="absolute border-t border-dashed" style={{ ...at(x, y, w, 0), borderColor: c }} />
);

// ── High fidelity pieces ─────────────────────────────────────────────────────
const HiBar = ({ x, y, w, h = 5, c = "rgba(95,95,92,0.16)" }: { x: number; y: number; w: number; h?: number; c?: string }) => (
  <div className="absolute" style={{ ...at(x, y, w, h), background: c, borderRadius: h / 2 }} />
);
const Text = ({ x, y, className, children }: { x: number; y: number; className: string; children: ReactNode }) => (
  <p className={`absolute leading-[normal] whitespace-nowrap ${className}`} style={at(x, y)}>
    {children}
  </p>
);

export default function ProductDesignArt({ className }: { className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const { phase, idle } = useArtPhase(rootRef);

  // Wipe: one progress value drives both the clip and the line so they never drift apart.
  const wipe = useMotionValue(0);
  const lineOpacity = useMotionValue(0);
  const clipPath = useTransform(wipe, (p) => `inset(0px ${(1 - p) * 100}% 0px 0px)`);
  const lineX = useTransform(wipe, (p) => p * 400);
  const prevPhase = useRef(phase);
  useEffect(() => {
    const from = prevPhase.current;
    prevPhase.current = phase;
    if (phase === "still") {
      wipe.jump(1);
      lineOpacity.jump(0);
      return;
    }
    const target = phase === "hover" ? 1 : 0;
    if (from === phase || wipe.get() === target) return;
    const a = animate(wipe, target, { duration: WIPE_S, ease: EASE_WIPE });
    const b = animate(lineOpacity, [0, 1, 1, 0], LINE_FADE as ValueAnimationTransition<number>);
    return () => {
      a.stop();
      b.stop();
    };
  }, [phase, wipe, lineOpacity]);

  // Cursor: drifts at rest, glides beside the role field on hover.
  const cx = useMotionValue(0);
  const cy = useMotionValue(0);
  useEffect(() => {
    const running: AnimationPlaybackControls[] = [];
    let cancelled = false;
    const go = (x: number | number[], y: number | number[], opts: ValueAnimationTransition<number>) => {
      const a = animate(cx, x, opts);
      running.push(a, animate(cy, y, opts));
      return a;
    };
    if (phase === "still") {
      cx.jump(CURSOR_HOVER.x);
      cy.jump(CURSOR_HOVER.y);
    } else if (phase === "hover") {
      go(CURSOR_HOVER.x, CURSOR_HOVER.y, { duration: 0.9, ease: "easeInOut" }).then(() => {
        if (cancelled) return;
        go(CURSOR_HOVER_DRIFT.x, CURSOR_HOVER_DRIFT.y, {
          duration: 1.4,
          ease: "easeInOut",
          repeat: Infinity,
          repeatType: "mirror",
        });
      });
    } else {
      const back = go(0, 0, { duration: Math.abs(cx.get()) > 20 ? 0.9 : 0.5, ease: "easeInOut" });
      if (idle)
        back.then(() => {
          if (cancelled) return;
          // Storyboard rest drift: (0,0) → (10,−7) → (6,−4) → (0,0).
          go([0, 10, 6, 0], [0, -7, -4, 0], {
            duration: 3.2,
            times: [0, 0.4, 0.55, 1],
            ease: "easeInOut",
            repeat: Infinity,
          });
        });
    }
    return () => {
      cancelled = true;
      running.forEach((c) => c.stop());
    };
  }, [phase, idle, cx, cy]);

  // Selection: breathes 1 → 0.35 → 1 at rest (storyboard 117:303).
  const selection = idle
    ? {
        animate: { opacity: [1, 0.35, 1] },
        transition: { duration: 1.5, times: [0, 0.53, 1], ease: "easeInOut", repeat: Infinity, repeatDelay: 0.6 } as Transition,
      }
    : { animate: { opacity: 1 }, transition: { duration: 0.3 } };

  return (
    <div ref={rootRef} aria-hidden="true" className={`select-none ${className ?? ""}`}>
      <Stage width={W} height={H} minScale={0.6} anchor="center">
        <div className="absolute inset-0 overflow-hidden bg-[#f5f5f4]">
          <TxPhoto src={mediaUrl(photo.src)} phase={phase} idle={idle} />

          <div className={WINDOW} style={at(184, 32, 400, 300)}>
            {/* Low fidelity */}
            <div className="absolute bg-[#fcfcfb]" style={at(-1, -1, 400, 300)}>
              <img loading="lazy" decoding="async" src={mediaUrl(stepLofi.src)} alt="" className="absolute" style={at(26, 22, 16, 16)} />
              <LoBar x={48} y={25.2} w={51} h={6.6} />
              <DashLine x={107} y={30} w={22} />
              <img loading="lazy" decoding="async" src={mediaUrl(stepLofi.src)} alt="" className="absolute" style={at(137, 22, 16, 16)} />
              <LoBar x={159} y={25.2} w={51} h={6.6} />
              <DashLine x={218} y={30} w={22} />
              <img loading="lazy" decoding="async" src={mediaUrl(stepLofi.src)} alt="" className="absolute" style={at(248, 22, 16, 16)} />
              <LoBar x={270} y={25.2} w={57} h={6.6} />

              <LoBar x={26} y={57.8} w={120} h={11.4} c="#dcdcd8" />
              <LoBar x={26} y={81.2} w={248} h={6.6} />
              <LoBar x={26} y={105.2} w={71} h={6.6} />
              <Dashed x={26} y={117} w={254} h={34}>
                <Dashed x={6} y={7.5} w={88.2} h={17} r={2}>
                  <LoBar x={6} y={5} w={74.2} h={5} />
                </Dashed>
                <Dashed x={99.2} y={7.5} w={82.9} h={17} r={2}>
                  <LoBar x={6} y={5} w={68.9} h={5} />
                </Dashed>
              </Dashed>
              <Dashed x={288} y={117} w={86} h={34}>
                <LoBar x={9} y={13} w={30} h={6} />
              </Dashed>

              <LoBar x={26} y={168.2} w={133} h={6.6} />
              <img loading="lazy" decoding="async" src={mediaUrl(avatarLofi.src)} alt="" className="absolute" style={at(26, 180, 24, 24)} />
              <LoBar x={59} y={183.4} w={63} h={7.2} />
              <LoBar x={59} y={196} w={71} h={6} />
              <Dashed x={318} y={183} w={56} h={19} r={2}>
                <LoBar x={9} y={6} w={36} h={5} />
              </Dashed>
              <DashLine x={26} y={211} w={348} c="#e2e2df" />
              <img loading="lazy" decoding="async" src={mediaUrl(avatarLofi.src)} alt="" className="absolute" style={at(26, 218, 24, 24)} />
              <LoBar x={59} y={221.4} w={59} h={7.2} />
              <LoBar x={59} y={234} w={69} h={6} />
              <Dashed x={332} y={221} w={42} h={19} r={2}>
                <LoBar x={9} y={6} w={22} h={5} />
              </Dashed>
              <LoBar x={26} y={268.2} w={57} h={6.6} />
              <Dashed x={300} y={258} w={74} h={28}>
                <LoBar x={15} y={10} w={42} h={6} />
              </Dashed>

              <motion.div
                className="absolute rounded-[1px] border border-dashed"
                style={{ ...at(21, 112, 264, 44), borderColor: BLUE }}
                initial={false}
                {...selection}
              />
            </div>

            {/* High fidelity, revealed by a growing clip */}
            <motion.div className="absolute bg-white" style={{ ...at(-1, -1, 400, 300), clipPath }}>
              <img loading="lazy" decoding="async" src={stepDone} alt="" className="absolute" style={at(26, 22, 16, 16)} />
              <Text x={30.5} y={24.5} className="text-[8px] font-semibold text-white">
                ✓
              </Text>
              <Text x={48} y={23} className="text-[9.5px] font-medium text-[#5f5f5c]">
                Workspace
              </Text>
              <div className="absolute bg-[#e4e4e1]" style={at(107, 30, 22, 1)} />
              <img loading="lazy" decoding="async" src={stepCurrent} alt="" className="absolute" style={at(137, 22, 16, 16)} />
              <Text x={142.5} y={24.5} className="text-[8px] font-semibold text-white">
                2
              </Text>
              <Text x={159} y={23} className="text-[9.5px] font-medium text-[#111]">
                Invite team
              </Text>
              <div className="absolute bg-[#e4e4e1]" style={at(218, 30, 22, 1)} />
              <img loading="lazy" decoding="async" src={stepNext} alt="" className="absolute" style={at(248, 22, 16, 16)} />
              <Text x={253.5} y={24.5} className="text-[8px] font-semibold text-[#a3a3a0]">
                3
              </Text>
              <Text x={270} y={23} className="text-[9.5px] font-medium text-[#5f5f5c]">
                Choose plan
              </Text>

              <Text x={26} y={54} className="text-[16px] font-semibold tracking-[-0.32px] text-[#111]">
                Invite your team
              </Text>
              <HiBar x={26} y={82} w={211} />
              <HiBar x={26} y={106} w={60} />

              <div className="absolute rounded-[3px] border border-[#e1e1de]" style={at(26, 117, 254, 34)}>
                <div className="absolute rounded-[2px] bg-[#f1f4ff]" style={at(6, 7.5, 88.2, 17)}>
                  <Text x={7} y={3} className="text-[9px] font-medium text-[#1d4ed8]">
                    lebo@studio.co
                  </Text>
                </div>
                <div className="absolute rounded-[2px] bg-[#f1f4ff]" style={at(99.2, 7.5, 82.9, 17)}>
                  <Text x={7} y={3} className="text-[9px] font-medium text-[#1d4ed8]">
                    sam@studio.co
                  </Text>
                </div>
                <div className="absolute" style={{ ...at(188.1, 9.5, 1.5, 13), background: BLUE }} />
              </div>
              <div className="absolute rounded-[3px] border border-[#e1e1de]" style={at(288, 117, 86, 34)}>
                <Text x={9} y={9} className="text-[9.5px] font-medium text-[#111]">
                  Editor
                </Text>
                <Text x={69} y={6} className="text-[10px] text-[#a3a3a0]">
                  ⌄
                </Text>
              </div>

              <HiBar x={26} y={169} w={113} />
              <img loading="lazy" decoding="async" src={avatarThandi} alt="" className="absolute" style={at(26, 180, 24, 24)} />
              <Text x={59} y={181} className="text-[10px] font-medium text-[#111]">
                Thandi Nkosi
              </Text>
              <HiBar x={59} y={197} w={60} h={4} c="rgba(163,163,160,0.16)" />
              <div className="absolute rounded-[2px] bg-[#e8f5ee]" style={at(318, 183, 56, 19)}>
                <Text x={14} y={3.5} className="text-[9px] font-medium text-[#1f9d55]">
                  Added
                </Text>
              </div>
              <div className="absolute bg-[#f1f1ef]" style={at(26, 211, 348, 1)} />
              <img loading="lazy" decoding="async" src={avatarRuben} alt="" className="absolute" style={at(26, 218, 24, 24)} />
              <Text x={59} y={219} className="text-[10px] font-medium text-[#111]">
                Ruben Pillay
              </Text>
              <HiBar x={59} y={235} w={59} h={4} c="rgba(163,163,160,0.16)" />
              <div className="absolute rounded-[2px] border border-[#e1e1de]" style={at(332, 221, 42, 19)}>
                <Text x={11} y={2.5} className="text-[9px] font-medium text-[#111]">
                  Add
                </Text>
              </div>
              <HiBar x={26} y={269} w={48} />
              <div className="absolute rounded-[3px]" style={{ ...at(300, 258, 74, 28), background: BLUE }}>
                <Text x={16} y={7} className="text-[9.5px] font-semibold text-white">
                  Continue
                </Text>
              </div>
            </motion.div>

            {/* Wipe line */}
            <motion.div
              className="absolute shadow-[0px_0px_12px_2px_rgba(46,107,255,0.5)]"
              style={{ ...at(-1.75, -1, 1.5, 300), background: BLUE, x: lineX, opacity: lineOpacity }}
            />
          </div>

          {/* Cursor · Three Acts */}
          <motion.div className="absolute" style={{ ...at(414, 182, 80, 32), x: cx, y: cy }}>
            <img loading="lazy" decoding="async" src={cursorArrow} alt="" className="absolute" style={at(0, 0, 15, 17)} />
            <div className="absolute rounded-tr-[2px] rounded-b-[2px]" style={{ ...at(13, 14, 62, 17), background: BLUE }}>
              <Text x={7} y={2} className="text-[9.5px] font-medium text-white">
                Three Acts
              </Text>
            </div>
          </motion.div>
        </div>
      </Stage>
    </div>
  );
}
