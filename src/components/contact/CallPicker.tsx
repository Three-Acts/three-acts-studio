import { useEffect, useId, useState } from "react";

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const times = ["09:00", "09:30", "10:30", "11:00", "14:00", "15:30"];
const closures = new Set(["2026-12-24", "2026-12-25", "2026-12-31"]);
const monthName = new Intl.DateTimeFormat("en", { month: "long", timeZone: "UTC" });
const fullDate = new Intl.DateTimeFormat("en-GB", { dateStyle: "full", timeZone: "UTC" });
const twelveHourTime = new Intl.DateTimeFormat("en-US", {
  timeZone: "Africa/Johannesburg",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

// Calendar days use UTC date fields. The studio requests calls in South African
// Standard Time (UTC+2 year-round), irrespective of the visitor's time zone.
function openSlots(day: Date, now: number) {
  const date = day.toISOString().slice(0, 10);
  if (day.getUTCDay() === 0 || day.getUTCDay() === 6 || closures.has(date)) return [];
  return times
    .map((time) => ({ time, start: new Date(`${date}T${time}:00+02:00`) }))
    .filter(({ start }) => start.getTime() > now);
}

function firstOpenDay(from: number, now: number) {
  const day = new Date(Math.max(from, now));
  day.setUTCHours(0, 0, 0, 0);
  while (openSlots(day, now).length === 0) day.setUTCDate(day.getUTCDate() + 1);
  return day;
}

export default function CallPicker({ onSelect }: { onSelect: (slot: Date) => void }) {
  const group = useId();
  const [now, setNow] = useState(Date.now);
  const [choice, setChoice] = useState(0);
  const [use12Hours, setUse12Hours] = useState(false);
  const selected = firstOpenDay(choice, now);
  const month = selected.getUTCMonth();
  const year = selected.getUTCFullYear();
  const first = new Date(Date.UTC(year, month, 1));
  const offset = (first.getUTCDay() + 6) % 7;
  const dayCount = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const days = Array.from({ length: dayCount }, (_, index) => new Date(Date.UTC(year, month, index + 1)));

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  function requestTime(start: Date) {
    const currentTime = Date.now();
    if (start.getTime() > currentTime) onSelect(start);
    else setNow(currentTime);
  }

  return (
    <div className="@container min-w-0 flex-1 rounded-sm border border-line bg-surface text-body text-fg">
      <div className="grid @min-[600px]:grid-cols-[1fr_248px]">
        <div className="flex min-w-0 flex-col gap-4 p-3 @min-[400px]:p-6 @min-[600px]:h-[400px]">
          <div className="flex items-center justify-between">
            <p aria-live="polite">
              <span className="font-medium">{monthName.format(first)}</span>{" "}
              <span className="text-fg-muted">{year}</span>
            </p>
            <div className="flex gap-1">
              {[-1, 1].map((step) => (
                <button
                  key={step}
                  type="button"
                  aria-label={step === -1 ? "Previous month" : "Next month"}
                  disabled={step === -1 && firstOpenDay(now, now) >= first}
                  onClick={() => setChoice(Date.UTC(year, month + step, 1))}
                  className="grid size-7 place-items-center rounded-sm text-fg-muted enabled:cursor-pointer"
                >
                  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path
                      d={step === -1 ? "M10 3.5L5.5 8L10 12.5" : "M6 3.5L10.5 8L6 12.5"}
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              ))}
            </div>
          </div>
          <div
            role="radiogroup"
            aria-label="Call date"
            className="grid flex-1 auto-rows-[40px] grid-cols-7 grid-rows-[28px] gap-1 @min-[600px]:auto-rows-fr"
          >
            {weekdays.map((name) => (
              <span key={name} aria-hidden="true" className="grid place-items-center text-body-sm text-fg-muted">
                {name}
              </span>
            ))}
            {days.map((day, index) => (
              <label
                key={day.getTime()}
                style={index === 0 ? { gridColumnStart: offset + 1 } : undefined}
                className="relative grid place-items-center rounded-sm bg-surface-strong font-medium has-checked:bg-fg has-checked:text-fg-inverse has-disabled:bg-transparent has-disabled:font-normal has-disabled:text-fg-subtle has-focus-visible:shadow-focus"
              >
                <input
                  type="radio"
                  name={group}
                  aria-label={fullDate.format(day)}
                  value={day.getUTCDate()}
                  checked={day.getTime() === selected.getTime()}
                  disabled={openSlots(day, now).length === 0}
                  onChange={() => setChoice(day.getTime())}
                  className="absolute inset-0 size-full opacity-0 enabled:cursor-pointer"
                />
                {day.getUTCDate()}
              </label>
            ))}
          </div>
        </div>
        <div className="border-t border-line p-3 @min-[400px]:p-6 @min-[600px]:border-t-0 @min-[600px]:border-l">
          <div className="mb-4 flex items-center justify-between">
            <p aria-live="polite">
              <span className="font-medium">{weekdays[selected.getUTCDay() - 1]}</span>{" "}
              <span className="text-fg-muted">{selected.getUTCDate()}</span>
            </p>
            <div role="group" aria-label="Time format" className="flex items-start gap-0.5 rounded-xs bg-surface-subtle p-0.5">
              {["12h", "24h"].map((format) => (
                <button
                  key={format}
                  type="button"
                  aria-pressed={use12Hours === (format === "12h")}
                  onClick={() => setUse12Hours(format === "12h")}
                  className="cursor-pointer rounded-xs border-line px-2 py-0.5 text-body-sm leading-[22px] text-fg-muted aria-pressed:border aria-pressed:bg-surface aria-pressed:text-fg"
                >
                  {format}
                </button>
              ))}
            </div>
          </div>
          <div
            role="group"
            aria-label="Call times in Johannesburg (UTC+2)"
            className="grid grid-cols-2 gap-2 @min-[600px]:grid-cols-1"
          >
            {openSlots(selected, now).map(({ time, start }) => (
              <button
                key={time}
                type="button"
                title="Johannesburg time (UTC+2)"
                onClick={() => requestTime(start)}
                className="h-10 cursor-pointer rounded-sm border border-line-default font-medium"
              >
                {use12Hours ? twelveHourTime.format(start) : time}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
