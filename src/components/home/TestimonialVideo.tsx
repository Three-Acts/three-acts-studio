import { useEffect, useRef, useState } from "react";

type Props = {
  name: string;
  role: string;
  src?: string;
  captions?: string;
  durationLabel: string;
};

const fmt = (s: number) => {
  if (!Number.isFinite(s)) return "0:00";
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${m}:${r.toString().padStart(2, "0")}`;
};

/**
 * Video testimonial tile content (Figma "Proof tile (treated)" 303:961):
 * who → centred "Play testimonial" → mini controls. Plays inline over the tile.
 */
export default function TestimonialVideo({ name, role, src, captions, durationLabel }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState<number | null>(null);
  const available = Boolean(src);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const onTime = () => setTime(v.currentTime);
    const onMeta = () => setDuration(v.duration);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    v.addEventListener("timeupdate", onTime);
    v.addEventListener("loadedmetadata", onMeta);
    v.addEventListener("play", onPlay);
    v.addEventListener("pause", onPause);
    v.addEventListener("ended", onPause);
    return () => {
      v.removeEventListener("timeupdate", onTime);
      v.removeEventListener("loadedmetadata", onMeta);
      v.removeEventListener("play", onPlay);
      v.removeEventListener("pause", onPause);
      v.removeEventListener("ended", onPause);
    };
  }, [started]);

  const toggle = async () => {
    if (!available) return;
    if (!started) setStarted(true);
    const v = videoRef.current;
    if (!v) {
      // The video element mounts on first start; play once it exists.
      requestAnimationFrame(() => videoRef.current?.play());
      return;
    }
    if (v.paused) await v.play();
    else v.pause();
  };

  const progress = duration ? Math.min(1, time / duration) : 0;
  const label = available ? (playing ? "Pause testimonial" : "Play testimonial") : "Video testimonial coming soon";

  return (
    <div className="relative z-10 flex h-full min-h-[472px] flex-col justify-between gap-6">
      {started && src && (
        <video
          ref={videoRef}
          className="absolute -inset-6 -z-10 h-[calc(100%+48px)] w-[calc(100%+48px)] max-w-none object-cover"
          src={src}
          playsInline
          preload="metadata"
          onClick={toggle}
        >
          {captions && <track kind="captions" src={captions} srcLang="en" label="English" default />}
        </video>
      )}

      <div className="flex flex-col gap-1">
        <p className="text-label text-fg">{name}</p>
        <p className="text-body-sm text-fg-muted">{role}</p>
      </div>

      <div className={`flex justify-center transition-opacity duration-300 ${playing ? "opacity-0" : "opacity-100"}`}>
        <button
          type="button"
          onClick={toggle}
          aria-disabled={!available}
          aria-label={label}
          tabIndex={playing ? -1 : 0}
          className="flex items-center gap-2.5 rounded-md border border-white/30 bg-[rgb(21_24_29/0.3)] px-6 py-4 text-label text-white backdrop-blur-[14px] transition-colors hover:bg-[rgb(21_24_29/0.45)] aria-disabled:cursor-not-allowed"
        >
          <svg width="12" height="14" viewBox="0 0 12 14" aria-hidden="true" fill="currentColor">
            <path d="M0 0.8v12.4a.6.6 0 0 0 .9.5l10.6-6.2a.6.6 0 0 0 0-1L.9.3A.6.6 0 0 0 0 .8Z" />
          </svg>
          Play testimonial
        </button>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={toggle}
          aria-disabled={!available}
          aria-label={label}
          className="-m-2 flex size-9 items-center justify-center rounded-sm text-fg aria-disabled:cursor-not-allowed"
        >
          {playing ? (
            <svg width="12" height="14" viewBox="0 0 12 14" aria-hidden="true" fill="currentColor">
              <rect x="0" y="0" width="4" height="14" rx="1" />
              <rect x="8" y="0" width="4" height="14" rx="1" />
            </svg>
          ) : (
            <svg width="12" height="14" viewBox="0 0 12 14" aria-hidden="true" fill="currentColor">
              <path d="M0 0.8v12.4a.6.6 0 0 0 .9.5l10.6-6.2a.6.6 0 0 0 0-1L.9.3A.6.6 0 0 0 0 .8Z" />
            </svg>
          )}
        </button>
        <div className="relative h-0.5 flex-1 bg-surface-strong/40" aria-hidden="true">
          <div
            className="absolute inset-y-0 left-0 bg-[#e3e3df]"
            style={{ width: available ? `${progress * 100}%` : "100%" }}
          />
        </div>
        <p className="text-body-sm whitespace-nowrap text-fg tabular-nums">
          {fmt(time)} / {duration ? fmt(duration) : durationLabel}
        </p>
      </div>
    </div>
  );
}
