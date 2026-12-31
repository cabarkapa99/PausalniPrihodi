// The strip's model: 24 month frames (January of last year to December of this year), the invoices
// marked on them, the 365-day bracket and the two readings. Pure functions; the client islands and
// the server-rendered strips share them, so the HTML without JavaScript shows the same state.

import { thresholdOf, type ThresholdLevel } from "@/lib/calculator";
import { formatCalendarDate } from "@/lib/dates";
import {
  addMonths,
  calendarYearTotal,
  dayNumber,
  type CalendarDate,
  type CalendarMonth,
  type IncomeEntry,
  LIMIT_CALENDAR_YEAR_RSD,
  LIMIT_ROLLING_365_RSD,
  monthEnd,
  monthsBetween,
  reading,
  rollingTotal,
  windowStart,
} from "@/lib/limits";
import { formatAmount } from "@/lib/money";
import { exampleDrafts, exampleInvoices, MONTHS, MONTHS_GENITIVE, rail } from "@/content/rail";

export const FRAME_COUNT = 24;
export const BRACKET_FRAMES = 12;

export type MarkStatus = "paid" | "sent";

/** An issued invoice on the strip. */
export type StripItem = {
  id: string;
  date: CalendarDate;
  amountRsd: number;
  status: MarkStatus;
  /** An invoice to a foreign company: in the year, not in the 365 days. */
  foreign: boolean;
  /** A draft pinned onto the strip by the visitor. */
  pinned?: boolean;
};

export type StripFrame = {
  index: number;
  month: CalendarMonth;
  /** 0 to 11. */
  monthNumber: number;
  year: number;
  items: StripItem[];
  total: number;
  future: boolean;
  current: boolean;
};

export type Reading = {
  limit: number;
  total: number;
  remaining: number;
  over: number;
  percent: number;
  level: ThresholdLevel;
};

export type Readings = {
  year: Reading & { year: number };
  rolling: Reading & { start: CalendarDate; end: CalendarDate };
};

/** January of the year before `today`. */
export const firstMonthFor = (today: CalendarDate): CalendarMonth => `${Number(today.slice(0, 4)) - 1}-01`;

export const toEntries = (items: readonly StripItem[]): IncomeEntry[] =>
  items.map((item) => ({ date: item.date, amountRsd: item.amountRsd, countsTowardRolling: !item.foreign }));

export function buildFrames(firstMonth: CalendarMonth, today: CalendarDate, items: readonly StripItem[]): StripFrame[] {
  const todayMonth = today.slice(0, 7);
  return Array.from({ length: FRAME_COUNT }, (_, index) => {
    const month = addMonths(firstMonth, index);
    const own = items
      .filter((item) => item.date.slice(0, 7) === month)
      .sort((a, b) => (a.date === b.date ? a.id.localeCompare(b.id) : a.date < b.date ? -1 : 1));
    const paras = own.reduce((sum, item) => sum + Math.round(item.amountRsd * 100), 0);
    return {
      index,
      month,
      monthNumber: Number(month.slice(5, 7)) - 1,
      year: Number(month.slice(0, 4)),
      items: own,
      total: paras / 100,
      future: month > todayMonth,
      current: month === todayMonth,
    };
  });
}

// ---------------------------------------------------------------------------------------------
// Positions on the strip, in frames: 0 is the start of the first frame, 24 the end of the last.

const daysInMonth = (month: CalendarMonth) => Number(monthEnd(month).slice(8, 10));

/** Position of the end of `date` (the window's right edge when it ends on that day). */
export function endPosition(firstMonth: CalendarMonth, date: CalendarDate): number {
  const month = date.slice(0, 7);
  return monthsBetween(firstMonth, month) + Number(date.slice(8, 10)) / daysInMonth(month);
}

/** Position of the start of `date`. */
export const startPosition = (firstMonth: CalendarMonth, date: CalendarDate): number =>
  endPosition(firstMonth, date) - 1 / daysInMonth(date.slice(0, 7));

/** The last day of frame `endFrame - 1`: a bracket that ends at frame edge `endFrame` (12 to 24). */
export const windowEndAt = (firstMonth: CalendarMonth, endFrame: number): CalendarDate =>
  monthEnd(addMonths(firstMonth, endFrame - 1));

/** Frame edges the bracket can settle on: 12 to 24. */
export const MIN_END = BRACKET_FRAMES;
export const MAX_END = FRAME_COUNT;

// ---------------------------------------------------------------------------------------------
// Readings

export function readingsFor(items: readonly StripItem[], year: number, windowEnd: CalendarDate): Readings {
  const entries = toEntries(items);
  const yearTotal = calendarYearTotal(entries, year);
  const rollingSum = rollingTotal(entries, windowEnd);
  return {
    year: { year, ...reading(LIMIT_CALENDAR_YEAR_RSD, yearTotal), ...thresholdOf(yearTotal, LIMIT_CALENDAR_YEAR_RSD) },
    rolling: {
      start: windowStart(windowEnd),
      end: windowEnd,
      ...reading(LIMIT_ROLLING_365_RSD, rollingSum),
      ...thresholdOf(rollingSum, LIMIT_ROLLING_365_RSD),
    },
  };
}

// ---------------------------------------------------------------------------------------------
// The example year (src/content/rail.ts), placed so that it ends today

export function exampleItems(today: CalendarDate): StripItem[] {
  const thisMonth = today.slice(0, 7);
  const todayDay = Number(today.slice(8, 10));
  const first = firstMonthFor(today);
  const lastIndex = monthsBetween(first, thisMonth);
  return exampleInvoices
    .filter((invoice) => lastIndex - invoice.monthsAgo >= 0)
    .map((invoice) => {
      const month = addMonths(thisMonth, -invoice.monthsAgo);
      const maxDay = invoice.monthsAgo === 0 ? todayDay : daysInMonth(month);
      const day = Math.min(invoice.day, maxDay);
      return {
        id: invoice.id,
        date: `${month}-${String(day).padStart(2, "0")}`,
        amountRsd: invoice.amountRsd,
        status: invoice.status,
        foreign: invoice.foreign,
      };
    });
}

export const exampleDraftList = () => exampleDrafts.map((draft) => ({ ...draft }));

/**
 * Where the bracket opens on the example: the 12 frames with the most domestic turnover among those
 * that end no later than the current month (the strip's lesson: close to 8.000.000 RSD while the
 * year stays under 6.000.000). On a tie the latest window wins.
 */
export function heaviestEnd(items: readonly StripItem[], today: CalendarDate): number {
  const first = firstMonthFor(today);
  const lastEnd = monthsBetween(first, today.slice(0, 7)) + 1;
  const entries = toEntries(items);
  let best = lastEnd;
  let bestTotal = -1;
  for (let end = MIN_END; end <= lastEnd; end++) {
    const total = rollingTotal(entries, windowEndAt(first, end));
    if (total >= bestTotal) {
      best = end;
      bestTotal = total;
    }
  }
  return best;
}

// ---------------------------------------------------------------------------------------------
// Words

export const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));

export const monthName = (monthNumber: number) => MONTHS[monthNumber];
export const capitalized = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);

/** "januara 2025." */
export const monthGenitive = (month: CalendarMonth) =>
  `${MONTHS_GENITIVE[Number(month.slice(5, 7)) - 1]} ${month.slice(0, 4)}.`;

export const formatDate = (date: CalendarDate) => formatCalendarDate(date);

/** The two readings as one sentence, for the live region. */
export function readingsSentence(readings: Readings) {
  const { year, rolling } = readings;
  return fill(rail.sr.readings, {
    godina: year.year,
    godinaIznos: formatAmount(year.total),
    godinaOstatak:
      year.over > 0
        ? fill(rail.sr.overYear, { iznos: formatAmount(year.over) })
        : fill(rail.sr.remainingYear, { iznos: formatAmount(year.remaining) }),
    od: formatDate(rolling.start),
    do: formatDate(rolling.end),
    danaIznos: formatAmount(rolling.total),
    danaOstatak:
      rolling.over > 0
        ? fill(rail.sr.overRolling, { iznos: formatAmount(rolling.over) })
        : fill(rail.sr.remainingRolling, { iznos: formatAmount(rolling.remaining) }),
  });
}

export const isRealDate = (date: string) => {
  try {
    dayNumber(date);
    return true;
  } catch {
    return false;
  }
};
