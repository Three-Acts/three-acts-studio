import { useEffect, useId, useState } from "react";
import { openSlots } from "../../data/booking";

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const monthName = new Intl.DateTimeFormat("en", { month: "long", timeZone: "UTC" });
const fullDate = new Intl.DateTimeFormat("en-GB", { dateStyle: "full", timeZone: "UTC" });
const twelveHourTime = new Intl.DateTimeFormat("en-US", {
  timeZone: "Africa/Johannesburg",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

// Calendar days use UTC date fields, irrespective of the visitor's time zone.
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
    <div className="min-w-0 text-body text-fg md:rounded-sm md:border md:border-line md:bg-surface">
      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_248px] md:gap-0">
        <div className="flex min-w-0 flex-col gap-2 md:h-[400px] md:gap-4 md:p-6">
          <div className="flex items-center justify-between">
            <p aria-live="polite">
              <span className="font-medium">{monthName.format(first)}</span>{" "}
              <span className="text-fg-muted">{year}</span>
            </p>
            <div className="flex md:gap-1">
              {[-1, 1].map((step) => (
                <button
                  key={step}
                  type="button"
                  aria-label={step === -1 ? "Previous month" : "Next month"}
                  disabled={step === -1 && firstOpenDay(now, now) >= first}
                  onClick={() => setChoice(Date.UTC(year, month + step, 1))}
                  className="grid size-11 place-items-center rounded-sm enabled:cursor-pointer md:size-7 md:text-fg-muted disabled:text-fg-subtle"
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
            className="grid auto-rows-[48px] grid-cols-7 grid-rows-[28px] gap-1 md:flex-1 md:auto-rows-fr"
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
                  // Reaches 2 px into the gaps, so a tap between two days still lands on one.
                  className="absolute -inset-0.5 size-[calc(100%+4px)] opacity-0 enabled:cursor-pointer"
                />
                {day.getUTCDate()}
              </label>
            ))}
          </div>
        </div>
        <div className="border-line md:border-l md:p-6">
          <div className="mb-3 flex items-center justify-between md:mb-4">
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
                  className="h-10 w-12 cursor-pointer rounded-xs border-line text-body-sm text-fg-muted md:h-auto md:w-auto md:px-2 md:py-0.5 md:leading-[22px] aria-pressed:border aria-pressed:bg-surface aria-pressed:text-fg"
                >
                  {format}
                </button>
              ))}
            </div>
          </div>
          <div
            role="group"
            aria-label="Call times in Johannesburg (UTC+2)"
            className="grid grid-cols-3 gap-2 md:grid-cols-1"
          >
            {openSlots(selected, now).map(({ time, start }) => (
              <button
                key={time}
                type="button"
                title="Johannesburg time (UTC+2)"
                onClick={() => requestTime(start)}
                className="h-12 cursor-pointer rounded-sm border md:h-10 border-line-default font-medium"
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
