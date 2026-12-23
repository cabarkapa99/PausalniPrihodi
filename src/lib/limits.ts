// The two income limits of a Serbian lump-sum ("paušalni") entrepreneur, as pure functions.
//
//   - 6,000,000 RSD of total income in a calendar year (1 January to 31 December): every entry,
//     foreign invoices converted to dinars;
//   - 8,000,000 RSD of domestic turnover in any 365 consecutive days (the VAT threshold): only the
//     entries that count toward it. Each entry carries that flag (`countsTowardRolling`): invoices
//     to domestic clients count, services to foreign companies do not.
//
// No React, no I/O, no clock: every function takes the dates it needs.
//
// Conventions (decided here, relied on by the calculator and the strip on the home page):
//
// Dates   Calendar dates "YYYY-MM-DD" in Europe/Belgrade, with no time of day. They are compared as
//         days, so time zones and daylight saving time never move an entry to another day. Turning
//         a moment into a Belgrade date is the caller's job (`belgradeDate` helps). Invalid dates
//         such as 2025-02-29 are rejected with a RangeError.
// Bounds  Every range is inclusive at both ends: the calendar year runs from 1 January to
//         31 December; the 365-day window ending on day E runs from E - 364 to E, so it has exactly
//         365 days and includes E; a month frame runs from its first to its last day.
// Leap    The window is always 365 days, also across 29 February. A window that contains
//         years   29 February therefore does not span a full calendar year: the window ending on
//         2024-12-31 starts on 2024-01-02, and the one ending on 2024-02-29 starts on 2023-03-02.
// Money   Amounts are RSD, may carry paras (two decimals) and are summed in whole paras, so
//         totals do not drift (0.1 + 0.2 is 0.30). A negative amount is a correction (for example
//         a credit note) and lowers the total. Amounts must be finite numbers.
// Remain  "Remaining" is never negative; `over` says by how much a total exceeds its limit.
//         A total exactly equal to the limit is not over it.
// Issued  Entries are issued invoices (sent or paid) and manual income, dated by issue date.
//         Drafts are not entries; a caller that shows them adds them as a projection.

export const LIMIT_CALENDAR_YEAR_RSD = 6_000_000;
export const LIMIT_ROLLING_365_RSD = 8_000_000;
export const ROLLING_WINDOW_DAYS = 365;
export const BRACKET_MONTHS = 12;

/** "YYYY-MM-DD" */
export type CalendarDate = string;
/** "YYYY-MM" */
export type CalendarMonth = string;

export type IncomeEntry = {
  date: CalendarDate;
  amountRsd: number;
  /**
   * Whether the entry counts toward the 8,000,000 RSD threshold of the 365-day window (domestic
   * turnover). True for invoices to domestic clients, false for services to foreign companies.
   * Missing means true. Every entry counts toward the calendar-year limit, whatever this says.
   */
  countsTowardRolling?: boolean;
};

const DAY_MS = 86_400_000;
const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const MONTH_RE = /^(\d{4})-(\d{2})$/;

// ---------------------------------------------------------------------------------------------
// Dates as day numbers

/** Days since 1970-01-01 for a calendar date. Throws RangeError for anything that is not a real date. */
export function dayNumber(date: CalendarDate): number {
  const match = DATE_RE.exec(date);
  if (!match) throw new RangeError(`Not a calendar date (YYYY-MM-DD): ${date}`);
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const ms = Date.UTC(year, month - 1, day);
  const check = new Date(ms);
  if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) {
    throw new RangeError(`Not a real date: ${date}`);
  }
  return ms / DAY_MS;
}

/** The calendar date of a day number. */
export function fromDayNumber(days: number): CalendarDate {
  return new Date(days * DAY_MS).toISOString().slice(0, 10);
}

export const addDays = (date: CalendarDate, days: number): CalendarDate =>
  fromDayNumber(dayNumber(date) + days);

/** The Europe/Belgrade calendar date of a moment, e.g. today: `belgradeDate(new Date())`. */
export function belgradeDate(moment: Date): CalendarDate {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Belgrade",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(moment);
}

/** First day of the 365-day window that ends on `end` (inclusive). */
export const windowStart = (end: CalendarDate, days = ROLLING_WINDOW_DAYS): CalendarDate =>
  addDays(end, -(days - 1));

// ---------------------------------------------------------------------------------------------
// Money

const toParas = (amount: number): number => {
  if (!Number.isFinite(amount)) throw new RangeError(`Not a finite amount: ${amount}`);
  return Math.round(amount * 100);
};

const fromParas = (paras: number): number => paras / 100;

type DayEntry = { day: number; paras: number; rolling: boolean };

const normalize = (entries: readonly IncomeEntry[]): DayEntry[] =>
  entries.map((entry) => ({
    day: dayNumber(entry.date),
    paras: toParas(entry.amountRsd),
    rolling: entry.countsTowardRolling !== false,
  }));

const forRolling = (entries: readonly DayEntry[]): DayEntry[] => entries.filter((entry) => entry.rolling);

const sumBetween = (entries: readonly DayEntry[], firstDay: number, lastDay: number): number =>
  entries.reduce((sum, entry) => (entry.day >= firstDay && entry.day <= lastDay ? sum + entry.paras : sum), 0);

// ---------------------------------------------------------------------------------------------
// Totals

/** Total of the entries dated in calendar year `year` (1 January to 31 December, inclusive). */
export function calendarYearTotal(entries: readonly IncomeEntry[], year: number): number {
  if (!Number.isInteger(year) || year < 1 || year > 9999) throw new RangeError(`Not a year: ${year}`);
  const pad = String(year).padStart(4, "0");
  return fromParas(sumBetween(normalize(entries), dayNumber(`${pad}-01-01`), dayNumber(`${pad}-12-31`)));
}

/**
 * Total of the entries that count toward the 8,000,000 RSD threshold in the `days`-day window
 * ending on `end`, both ends inclusive.
 */
export function rollingTotal(
  entries: readonly IncomeEntry[],
  end: CalendarDate,
  days = ROLLING_WINDOW_DAYS,
): number {
  if (!Number.isInteger(days) || days < 1) throw new RangeError(`Not a window length: ${days}`);
  const last = dayNumber(end);
  return fromParas(sumBetween(forRolling(normalize(entries)), last - (days - 1), last));
}

export type LimitReading = {
  limit: number;
  total: number;
  /** limit - total, never below zero. */
  remaining: number;
  /** total - limit when the total is above the limit, otherwise zero. */
  over: number;
};

export function reading(limit: number, total: number): LimitReading {
  const remaining = fromParas(Math.max(0, toParas(limit) - toParas(total)));
  const over = fromParas(Math.max(0, toParas(total) - toParas(limit)));
  return { limit, total, remaining, over };
}

export type LimitStatus = {
  /** Every entry dated in the calendar year of `date`. */
  calendarYear: LimitReading & { year: number };
  /** The entries that count toward the 8,000,000 RSD threshold in the 365 days ending on `date`. */
  rolling: LimitReading & { start: CalendarDate; end: CalendarDate };
};

/**
 * Both limits as they stand on `date`. The calendar-year figure counts every entry dated in that
 * year, including entries after `date` (an invoice dated later in the year already counts); the
 * rolling figure counts the 365 days ending on `date`.
 */
export function limitStatus(entries: readonly IncomeEntry[], date: CalendarDate): LimitStatus {
  dayNumber(date); // validates
  const year = Number(date.slice(0, 4));
  return {
    calendarYear: { year, ...reading(LIMIT_CALENDAR_YEAR_RSD, calendarYearTotal(entries, year)) },
    rolling: {
      start: windowStart(date),
      end: date,
      ...reading(LIMIT_ROLLING_365_RSD, rollingTotal(entries, date)),
    },
  };
}

export type WindowTotal = { start: CalendarDate; end: CalendarDate; total: number };

/**
 * The largest total of any `days`-day window whose last day lies between `from` and `to`
 * (inclusive), counting only the entries that count toward the 8,000,000 RSD threshold. Windows
 * may start before `from`: the question it answers is "was the limit crossed at any point between
 * these dates". On a tie the earliest window wins.
 */
export function largestWindowTotal(
  entries: readonly IncomeEntry[],
  from: CalendarDate,
  to: CalendarDate,
  days = ROLLING_WINDOW_DAYS,
): WindowTotal {
  if (!Number.isInteger(days) || days < 1) throw new RangeError(`Not a window length: ${days}`);
  const first = dayNumber(from);
  const last = dayNumber(to);
  if (last < first) throw new RangeError(`Range ends before it starts: ${from} to ${to}`);

  const sorted = forRolling(normalize(entries))
    .filter((entry) => entry.day <= last && entry.day > first - days)
    .sort((a, b) => a.day - b.day);

  // The best window ends either on `from` or on the day of an entry inside the range: moving a
  // window's end back to its latest entry only adds older entries, never removes any.
  const ends = [first, ...sorted.filter((entry) => entry.day > first).map((entry) => entry.day)];

  let best: { end: number; paras: number } | null = null;
  let windowSum = 0;
  let head = 0; // next entry to add
  let tail = 0; // oldest entry still in the window
  for (const end of ends) {
    while (head < sorted.length && sorted[head].day <= end) windowSum += sorted[head++].paras;
    while (tail < head && sorted[tail].day < end - (days - 1)) windowSum -= sorted[tail++].paras;
    if (!best || windowSum > best.paras) best = { end, paras: windowSum };
  }

  const end = best!.end;
  return { start: fromDayNumber(end - (days - 1)), end: fromDayNumber(end), total: fromParas(best!.paras) };
}

// ---------------------------------------------------------------------------------------------
// Month frames and the 12-month bracket (the strip on the home page)

export type MonthFrame = {
  month: CalendarMonth;
  /** First and last day of the month, inclusive. */
  start: CalendarDate;
  end: CalendarDate;
  /** Every entry of the month (the calendar-year limit). */
  total: number;
  /** The entries of the month that count toward the 8,000,000 RSD threshold. */
  totalForRolling: number;
};

const monthIndex = (month: CalendarMonth): number => {
  const match = MONTH_RE.exec(month);
  const value = match ? Number(match[2]) : 0;
  if (!match || value < 1 || value > 12) throw new RangeError(`Not a calendar month (YYYY-MM): ${month}`);
  return Number(match[1]) * 12 + (value - 1);
};

const monthOf = (index: number): CalendarMonth =>
  `${String(Math.floor(index / 12)).padStart(4, "0")}-${String((index % 12) + 1).padStart(2, "0")}`;

/**
 * `count` consecutive month frames starting with `firstMonth`, each with the total of its entries
 * and the part of it that counts toward the 8,000,000 RSD threshold.
 */
export function monthFrames(
  entries: readonly IncomeEntry[],
  firstMonth: CalendarMonth,
  count: number,
): MonthFrame[] {
  if (!Number.isInteger(count) || count < 0) throw new RangeError(`Not a frame count: ${count}`);
  const firstIndex = monthIndex(firstMonth);
  const totals = new Array<number>(count).fill(0);
  const rollingTotals = new Array<number>(count).fill(0);
  for (const entry of normalize(entries)) {
    const index = monthIndex(fromDayNumber(entry.day).slice(0, 7)) - firstIndex;
    if (index >= 0 && index < count) {
      totals[index] += entry.paras;
      if (entry.rolling) rollingTotals[index] += entry.paras;
    }
  }
  return totals.map((paras, offset) => {
    const month = monthOf(firstIndex + offset);
    const nextMonthStart = dayNumber(`${monthOf(firstIndex + offset + 1)}-01`);
    return {
      month,
      start: `${month}-01`,
      end: fromDayNumber(nextMonthStart - 1),
      total: fromParas(paras),
      totalForRolling: fromParas(rollingTotals[offset]),
    };
  });
}

/** The month ("YYYY-MM") `offset` months after `month` (negative: before). */
export const addMonths = (month: CalendarMonth, offset: number): CalendarMonth => {
  if (!Number.isInteger(offset)) throw new RangeError(`Not a month offset: ${offset}`);
  return monthOf(monthIndex(month) + offset);
};

/** Months from `from` to `to`: 0 for the same month, negative when `to` is earlier. */
export const monthsBetween = (from: CalendarMonth, to: CalendarMonth): number =>
  monthIndex(to) - monthIndex(from);

/** Last day of a month, e.g. "2024-02" -> "2024-02-29". */
export const monthEnd = (month: CalendarMonth): CalendarDate =>
  fromDayNumber(dayNumber(`${monthOf(monthIndex(month) + 1)}-01`) - 1);

/**
 * Total, for the 8,000,000 RSD threshold, of the `width` frames starting at `start`. The bracket
 * must fit on the row of frames.
 */
export function bracketTotal(frames: readonly MonthFrame[], start: number, width = BRACKET_MONTHS): number {
  if (!Number.isInteger(width) || width < 1) throw new RangeError(`Not a bracket width: ${width}`);
  if (!Number.isInteger(start) || start < 0 || start + width > frames.length) {
    throw new RangeError(`A ${width}-frame bracket at ${start} does not fit ${frames.length} frames`);
  }
  let paras = 0;
  for (let index = start; index < start + width; index++) paras += toParas(frames[index].totalForRolling);
  return fromParas(paras);
}

/**
 * The total, for the 8,000,000 RSD threshold, of the bracket at every position where it fits:
 * element i covers frames i to i + width - 1. Empty when there are fewer frames than the bracket
 * is wide.
 *
 * A 12-month bracket is the strip's month-by-month view of the 365-day limit: it covers 365 or 366
 * days depending on the months. Exact figures for a given day come from `rollingTotal`.
 */
export function bracketTotals(frames: readonly MonthFrame[], width = BRACKET_MONTHS): number[] {
  if (!Number.isInteger(width) || width < 1) throw new RangeError(`Not a bracket width: ${width}`);
  if (frames.length < width) return [];
  const paras = frames.map((frame) => toParas(frame.totalForRolling));
  let sum = paras.slice(0, width).reduce((a, b) => a + b, 0);
  const totals = [fromParas(sum)];
  for (let start = 1; start + width <= paras.length; start++) {
    sum += paras[start + width - 1] - paras[start - 1];
    totals.push(fromParas(sum));
  }
  return totals;
}
