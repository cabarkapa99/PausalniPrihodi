// The limit calculator (/kalkulator) as pure functions, shared by the browser (live results) and
// the server (the same form submitted without JavaScript, as a GET to /kalkulator).

import {
  calendarYearTotal,
  dayNumber,
  type IncomeEntry,
  LIMIT_CALENDAR_YEAR_RSD,
  LIMIT_ROLLING_365_RSD,
  reading,
  rollingTotal,
  windowStart,
  type CalendarDate,
  type LimitReading,
} from "./limits";
import { type Currency, isCurrency, parseAmount, percentUsed, toRsd } from "./money";

export type ClientKind = "domestic" | "foreign";

/** One row of the form, as typed. */
export type CalculatorRow = {
  date: string;
  amount: string;
  currency: Currency;
  /** Exchange rate to the dinar, as typed; used only for EUR and USD. */
  rate: string;
  client: ClientKind;
  /** Counts toward the 8,000,000 RSD threshold. Defaults from `client`, editable. */
  countsTowardRolling: boolean;
};

export type RowProblem = "date" | "amount" | "rate";

export type RowResult = {
  /** What stops the row from being counted; empty when it counts. */
  problems: RowProblem[];
  /** The row's dinar amount when it counts. */
  amountRsd: number | null;
  /** Dated after the reference day: in the year (if the same year) but not in the 365 days. */
  afterReferenceDay: boolean;
};

export type CalculatorInput = {
  rows: CalculatorRow[];
  /** Calendar year of the 6,000,000 RSD limit. */
  year: number;
  /** Last day of the 365-day window. */
  referenceDay: CalendarDate;
};

export type ThresholdLevel = "none" | "near" | "over";

export type CalculatorResult = {
  rows: RowResult[];
  entries: IncomeEntry[];
  year: LimitReading & { year: number; percent: number; level: ThresholdLevel };
  rolling: LimitReading & { start: CalendarDate; end: CalendarDate; percent: number; level: ThresholdLevel };
  /** Valid rows inside the 365 days that do not count toward the 8,000,000 RSD threshold. */
  excluded: { count: number; total: number };
  /** Valid rows dated outside the selected calendar year. */
  outsideYear: { count: number };
  /** What can still be invoiced on the reference day without crossing a limit; null when one is crossed. */
  stillAvailable: { domestic: number; foreign: number } | null;
};

export const emptyRow = (): CalculatorRow => ({
  date: "",
  amount: "",
  currency: "RSD",
  rate: "",
  client: "domestic",
  countsTowardRolling: true,
});

const isRealDate = (value: string) => {
  try {
    dayNumber(value);
    return true;
  } catch {
    return false;
  }
};

export const isBlankRow = (row: CalculatorRow) => row.date.trim() === "" && row.amount.trim() === "";

/** Percent and level of a reading: "near" from 80%, "over" from 100%. */
export const thresholdOf = (total: number, limit: number): { percent: number; level: ThresholdLevel } => {
  const percent = percentUsed(total, limit);
  return { percent, level: percent >= 100 ? "over" : percent >= 80 ? "near" : "none" };
};

export function evaluateRow(row: CalculatorRow, referenceDay: CalendarDate): RowResult {
  const problems: RowProblem[] = [];
  const dateOk = isRealDate(row.date);
  if (!dateOk) problems.push("date");
  const amount = parseAmount(row.amount);
  if (amount === null || amount <= 0) problems.push("amount");
  const rate = row.currency === "RSD" ? null : parseAmount(row.rate);
  if (row.currency !== "RSD" && (rate === null || rate <= 0)) problems.push("rate");
  if (problems.length > 0 || amount === null) return { problems, amountRsd: null, afterReferenceDay: false };
  return {
    problems,
    amountRsd: toRsd(amount, row.currency, rate),
    afterReferenceDay: dateOk && row.date > referenceDay,
  };
}

export function calculate(input: CalculatorInput): CalculatorResult {
  const { rows, year, referenceDay } = input;
  dayNumber(referenceDay); // validates

  const results = rows.map((row) => (isBlankRow(row) ? blankResult : evaluateRow(row, referenceDay)));
  const entries: IncomeEntry[] = [];
  results.forEach((result, index) => {
    if (result.amountRsd !== null) {
      entries.push({
        date: rows[index].date,
        amountRsd: result.amountRsd,
        countsTowardRolling: rows[index].countsTowardRolling,
      });
    }
  });

  const yearTotal = calendarYearTotal(entries, year);
  const rollingSum = rollingTotal(entries, referenceDay);
  const start = windowStart(referenceDay);

  const yearReading = reading(LIMIT_CALENDAR_YEAR_RSD, yearTotal);
  const rollingReading = reading(LIMIT_ROLLING_365_RSD, rollingSum);

  const excludedEntries = entries.filter(
    (entry) => entry.countsTowardRolling === false && entry.date >= start && entry.date <= referenceDay,
  );
  const excludedTotal =
    Math.round(excludedEntries.reduce((sum, entry) => sum + Math.round(entry.amountRsd * 100), 0)) / 100;
  const outside = entries.filter((entry) => Number(entry.date.slice(0, 4)) !== year);

  const anyOver = yearReading.over > 0 || rollingReading.over > 0 || yearReading.remaining === 0 || rollingReading.remaining === 0;

  return {
    rows: results,
    entries,
    year: { year, ...yearReading, ...thresholdOf(yearTotal, LIMIT_CALENDAR_YEAR_RSD) },
    rolling: { start, end: referenceDay, ...rollingReading, ...thresholdOf(rollingSum, LIMIT_ROLLING_365_RSD) },
    excluded: { count: excludedEntries.length, total: excludedTotal },
    outsideYear: { count: outside.length },
    stillAvailable: anyOver
      ? null
      : {
          domestic: Math.min(yearReading.remaining, rollingReading.remaining),
          foreign: yearReading.remaining,
        },
  };
}

const blankResult: RowResult = { problems: [], amountRsd: null, afterReferenceDay: false };

// ---------------------------------------------------------------------------------------------
// The form without JavaScript: GET /kalkulator?d0=2026-03-10&a0=250.000&c0=RSD&r0=&k0=domestic&v0=1
//
// Each row i has d (date), a (amount), c (currency), r (rate), k (client: domestic or foreign) and
// v (counts toward 8,000,000: "1" or "0"; the form sends a hidden "0" before the checkbox, so the
// last value wins). Year: g. Reference day: do.

export const MAX_ROWS = 60;

type Query = Record<string, string | string[] | undefined>;

const last = (value: string | string[] | undefined): string => {
  if (Array.isArray(value)) return value[value.length - 1] ?? "";
  return value ?? "";
};

export type ParsedQuery = { rows: CalculatorRow[]; year: number | null; referenceDay: CalendarDate | null; submitted: boolean };

export function parseCalculatorQuery(query: Query): ParsedQuery {
  const rows: CalculatorRow[] = [];
  let submitted = false;
  for (let index = 0; index < MAX_ROWS; index++) {
    const keys = ["d", "a", "c", "r", "k", "v"].map((key) => `${key}${index}`);
    if (keys.every((key) => query[key] === undefined)) continue;
    submitted = true;
    const currencyValue = last(query[`c${index}`]).toUpperCase();
    const currency: Currency = isCurrency(currencyValue) ? currencyValue : "RSD";
    const client: ClientKind = last(query[`k${index}`]) === "foreign" ? "foreign" : "domestic";
    const flag = last(query[`v${index}`]);
    const row: CalculatorRow = {
      date: last(query[`d${index}`]).trim().slice(0, 10),
      amount: last(query[`a${index}`]).trim().slice(0, 32),
      currency,
      rate: last(query[`r${index}`]).trim().slice(0, 16),
      client,
      countsTowardRolling: flag === "" ? client === "domestic" : flag === "1",
    };
    if (!isBlankRow(row)) rows.push(row);
  }

  const yearValue = Number(last(query.g));
  const year = Number.isInteger(yearValue) && yearValue >= 2000 && yearValue <= 2100 ? yearValue : null;
  const day = last(query.do).trim();
  const referenceDay = isRealDate(day) ? day : null;
  if (query.g !== undefined || query.do !== undefined) submitted = true;
  return { rows, year, referenceDay, submitted };
}
