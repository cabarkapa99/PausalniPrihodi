import type { CalendarDate } from "@/content/types";

// Dates on this site are calendar dates in Europe/Belgrade ("YYYY-MM-DD"), with no time of day.
// Payload stores date fields as timestamps; we store noon UTC of the day, which is the same
// calendar day in Belgrade all year (UTC+1 / UTC+2).

const TIME_ZONE = "Europe/Belgrade";
const CALENDAR_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export const isCalendarDate = (value: unknown): value is CalendarDate =>
  typeof value === "string" && CALENDAR_DATE_RE.test(value);

/** The Belgrade calendar date of a timestamp or ISO string. Calendar dates pass through. */
export function toCalendarDate(value: string | Date): CalendarDate {
  if (isCalendarDate(value)) return value;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) throw new RangeError(`Not a date: ${String(value)}`);
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/** The timestamp Payload stores for a calendar date: noon UTC of that day. */
export const calendarDateToTimestamp = (date: CalendarDate) => `${date}T12:00:00.000Z`;

/** "14. 9. 2026." */
export function formatCalendarDate(date: CalendarDate): string {
  const [year, month, day] = date.split("-").map(Number);
  return `${day}. ${month}. ${year}.`;
}

/** The later of two calendar dates. */
export const laterDate = (a: CalendarDate, b: CalendarDate) => (a > b ? a : b);
