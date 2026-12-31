/**
 * When a 20-minute call can be requested. This is the one place the booking
 * overlay reads availability from: to use a calendar API, replace `openSlots`
 * with its results. Times are South African Standard Time (UTC+2 all year).
 */
const times = ["09:00", "09:30", "10:30", "11:00", "14:00", "15:30"];

/** Days the studio is closed, besides weekends. */
const closures = new Set(["2026-12-24", "2026-12-25", "2026-12-31", "2027-01-01"]);

export type CallSlot = { time: string; start: Date };

/** The slots still open on a calendar day (UTC date fields), given the current time. */
export function openSlots(day: Date, now: number): CallSlot[] {
  const date = day.toISOString().slice(0, 10);
  if (day.getUTCDay() === 0 || day.getUTCDay() === 6 || closures.has(date)) return [];
  return times
    .map((time) => ({ time, start: new Date(`${date}T${time}:00+02:00`) }))
    .filter(({ start }) => start.getTime() > now);
}
