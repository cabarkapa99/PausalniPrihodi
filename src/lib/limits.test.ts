import { describe, expect, it } from "vitest";

import {
  addDays,
  addMonths,
  belgradeDate,
  bracketTotal,
  bracketTotals,
  calendarYearTotal,
  dayNumber,
  largestWindowTotal,
  limitStatus,
  LIMIT_CALENDAR_YEAR_RSD,
  LIMIT_ROLLING_365_RSD,
  monthEnd,
  monthFrames,
  monthsBetween,
  reading,
  rollingTotal,
  windowStart,
  type IncomeEntry,
} from "./limits";

const e = (date: string, amountRsd: number): IncomeEntry => ({ date, amountRsd });
/** An invoice to a foreign company: counts toward 6M, not toward 8M. */
const foreign = (date: string, amountRsd: number): IncomeEntry => ({
  date,
  amountRsd,
  countsTowardRolling: false,
});

describe("constants", () => {
  it("are the two legal limits", () => {
    expect(LIMIT_CALENDAR_YEAR_RSD).toBe(6_000_000);
    expect(LIMIT_ROLLING_365_RSD).toBe(8_000_000);
  });
});

describe("dates", () => {
  it("rejects malformed and impossible dates", () => {
    expect(() => dayNumber("2025-2-1")).toThrow(RangeError);
    expect(() => dayNumber("2025-02-29")).toThrow(RangeError);
    expect(() => dayNumber("2025-13-01")).toThrow(RangeError);
    expect(() => dayNumber("2025-04-31")).toThrow(RangeError);
    expect(() => dayNumber("2025-01-01T00:00:00Z")).toThrow(RangeError);
    expect(dayNumber("2024-02-29")).toBe(dayNumber("2024-02-28") + 1);
  });

  it("adds days across month, year and leap-day boundaries", () => {
    expect(addDays("2024-02-28", 1)).toBe("2024-02-29");
    expect(addDays("2024-02-29", 1)).toBe("2024-03-01");
    expect(addDays("2025-02-28", 1)).toBe("2025-03-01");
    expect(addDays("2025-12-31", 1)).toBe("2026-01-01");
    expect(addDays("2026-01-01", -1)).toBe("2025-12-31");
  });

  it("365-day windows are exactly 365 days, also across 29 February", () => {
    expect(windowStart("2025-12-31")).toBe("2025-01-01");
    expect(windowStart("2024-12-31")).toBe("2024-01-02");
    expect(windowStart("2024-02-29")).toBe("2023-03-02");
    expect(windowStart("2025-02-28")).toBe("2024-03-01");
    expect(dayNumber("2025-12-31") - dayNumber(windowStart("2025-12-31")) + 1).toBe(365);
  });

  it("turns a moment into the Belgrade calendar date, including around midnight and DST", () => {
    // 23:30 UTC on 31 Dec is already 1 Jan in Belgrade (UTC+1 in winter).
    expect(belgradeDate(new Date("2025-12-31T23:30:00Z"))).toBe("2026-01-01");
    expect(belgradeDate(new Date("2025-12-31T22:59:59Z"))).toBe("2025-12-31");
    // Summer time (UTC+2): 22:30 UTC on 30 June is 00:30 on 1 July.
    expect(belgradeDate(new Date("2026-06-30T22:30:00Z"))).toBe("2026-07-01");
    expect(belgradeDate(new Date("2026-06-30T21:59:00Z"))).toBe("2026-06-30");
  });
});

describe("calendarYearTotal", () => {
  const entries = [
    e("2024-12-31", 100),
    e("2025-01-01", 1_000),
    e("2025-06-15", 2_000),
    e("2025-12-31", 3_000),
    e("2026-01-01", 10_000),
  ];

  it("includes 1 January and 31 December and nothing outside the year", () => {
    expect(calendarYearTotal(entries, 2025)).toBe(6_000);
    expect(calendarYearTotal(entries, 2024)).toBe(100);
    expect(calendarYearTotal(entries, 2026)).toBe(10_000);
    expect(calendarYearTotal(entries, 2023)).toBe(0);
  });

  it("is zero without entries", () => {
    expect(calendarYearTotal([], 2025)).toBe(0);
  });

  it("counts 29 February in a leap year", () => {
    expect(calendarYearTotal([e("2024-02-29", 500)], 2024)).toBe(500);
  });

  it("sums paras without floating-point drift", () => {
    expect(calendarYearTotal([e("2025-03-01", 0.1), e("2025-03-02", 0.2)], 2025)).toBe(0.3);
    expect(calendarYearTotal([e("2025-03-01", 1234.56), e("2025-03-02", 0.44)], 2025)).toBe(1235);
  });

  it("treats a negative amount as a correction", () => {
    expect(calendarYearTotal([e("2025-03-01", 1_000), e("2025-03-02", -250)], 2025)).toBe(750);
  });

  it("rejects non-finite amounts, bad dates and bad years", () => {
    expect(() => calendarYearTotal([e("2025-03-01", Number.NaN)], 2025)).toThrow(RangeError);
    expect(() => calendarYearTotal([e("2025-03-01", Number.POSITIVE_INFINITY)], 2025)).toThrow(RangeError);
    expect(() => calendarYearTotal([e("2025-02-30", 1)], 2025)).toThrow(RangeError);
    expect(() => calendarYearTotal([], 2025.5)).toThrow(RangeError);
  });
});

describe("rollingTotal", () => {
  it("includes both the first and the last day of the window", () => {
    const entries = [e("2025-01-01", 1), e("2025-12-31", 2), e("2024-12-31", 4), e("2026-01-01", 8)];
    // Window ending 2025-12-31 runs 2025-01-01 .. 2025-12-31.
    expect(rollingTotal(entries, "2025-12-31")).toBe(3);
    // Window ending 2026-01-01 runs 2025-01-02 .. 2026-01-01.
    expect(rollingTotal(entries, "2026-01-01")).toBe(10);
  });

  it("ignores entries after the end date", () => {
    expect(rollingTotal([e("2025-05-01", 100), e("2025-05-02", 50)], "2025-05-01")).toBe(100);
  });

  it("drops 1 January 2024 from the window ending on 31 December 2024 (leap year)", () => {
    const entries = [e("2024-01-01", 1_000), e("2024-01-02", 10)];
    expect(rollingTotal(entries, "2024-12-31")).toBe(10);
    expect(calendarYearTotal(entries, 2024)).toBe(1_010);
  });

  it("accepts another window length", () => {
    expect(rollingTotal([e("2025-01-01", 5), e("2025-01-07", 7)], "2025-01-07", 7)).toBe(12);
    expect(rollingTotal([e("2025-01-01", 5), e("2025-01-07", 7)], "2025-01-07", 6)).toBe(7);
    expect(() => rollingTotal([], "2025-01-07", 0)).toThrow(RangeError);
  });
});

describe("reading", () => {
  it("never reports a negative remainder", () => {
    expect(reading(6_000_000, 6_500_000)).toEqual({ limit: 6_000_000, total: 6_500_000, remaining: 0, over: 500_000 });
  });

  it("is not over the limit at exactly the limit", () => {
    expect(reading(8_000_000, 8_000_000)).toMatchObject({ remaining: 0, over: 0 });
  });

  it("keeps paras", () => {
    expect(reading(6_000_000, 5_999_999.99)).toMatchObject({ remaining: 0.01, over: 0 });
  });
});

describe("limitStatus", () => {
  it("is under 6M for the calendar year while a window crossing New Year is over 8M", () => {
    // Autumn 2025 and spring 2026: neither calendar year passes 6M, but the 365 days ending in
    // May 2026 hold 9M.
    const entries = [
      e("2025-01-15", 500_000),
      e("2025-09-10", 2_500_000),
      e("2025-10-10", 2_500_000),
      e("2026-03-10", 2_000_000),
      e("2026-05-10", 2_000_000),
    ];
    const status = limitStatus(entries, "2026-05-31");

    expect(calendarYearTotal(entries, 2025)).toBe(5_500_000);
    expect(status.calendarYear).toEqual({
      year: 2026,
      limit: 6_000_000,
      total: 4_000_000,
      remaining: 2_000_000,
      over: 0,
    });
    expect(status.rolling).toEqual({
      start: "2025-06-01",
      end: "2026-05-31",
      limit: 8_000_000,
      total: 9_000_000,
      remaining: 0,
      over: 1_000_000,
    });
    expect(status.calendarYear.total).toBeLessThan(LIMIT_CALENDAR_YEAR_RSD);
    expect(status.rolling.total).toBeGreaterThan(LIMIT_ROLLING_365_RSD);
  });

  it("counts later invoices of the same year in the calendar-year figure, not in the window", () => {
    const status = limitStatus([e("2025-03-01", 100), e("2025-11-01", 200)], "2025-06-30");
    expect(status.calendarYear.total).toBe(300);
    expect(status.rolling.total).toBe(100);
  });

  it("rejects an invalid date", () => {
    expect(() => limitStatus([], "2025-02-29")).toThrow(RangeError);
  });
});

describe("largestWindowTotal", () => {
  const entries = [
    e("2024-11-01", 3_000_000),
    e("2025-02-01", 3_000_000),
    e("2025-10-01", 3_000_000),
    e("2026-02-15", 1_000_000),
  ];

  it("finds the heaviest window ending in the range, even if it starts before the range", () => {
    // Windows ending in 2025: the one ending 2025-10-01 holds Nov 2024, Feb 2025 and Oct 2025.
    expect(largestWindowTotal(entries, "2025-01-01", "2025-12-31")).toEqual({
      start: "2024-10-02",
      end: "2025-10-01",
      total: 9_000_000,
    });
  });

  it("considers the window ending on the first day of the range", () => {
    // Only the window ending on 2025-01-01 still holds the November 2024 invoice.
    expect(largestWindowTotal([e("2024-11-01", 5)], "2025-01-01", "2025-03-01")).toEqual({
      start: "2024-01-03",
      end: "2025-01-01",
      total: 5,
    });
  });

  it("agrees with a day-by-day scan", () => {
    const sample = [
      e("2024-12-20", 700_000),
      e("2025-01-05", 1_200_000),
      e("2025-03-31", 400_000),
      e("2025-07-14", 2_300_000),
      e("2025-12-24", 900_000),
      e("2026-01-02", 1_100_000),
      e("2026-06-30", 3_000_000),
      e("2026-12-31", 250_000),
    ];
    const from = "2025-06-01";
    const to = "2026-12-31";
    let best = { end: from, total: -1 };
    for (let day = from; day <= to; day = addDays(day, 1)) {
      const total = rollingTotal(sample, day);
      if (total > best.total) best = { end: day, total };
    }
    const result = largestWindowTotal(sample, from, to);
    expect(result.total).toBe(best.total);
    expect(result.end).toBe(best.end);
  });

  it("returns zero for an empty list and rejects a reversed range", () => {
    expect(largestWindowTotal([], "2025-01-01", "2025-12-31")).toEqual({
      start: "2024-01-03",
      end: "2025-01-01",
      total: 0,
    });
    expect(() => largestWindowTotal([], "2025-12-31", "2025-01-01")).toThrow(RangeError);
  });
});

describe("month frames and the 12-month bracket", () => {
  const entries = [
    e("2024-12-31", 50),
    e("2025-01-01", 100),
    e("2025-01-31", 1),
    e("2025-02-28", 200),
    e("2025-12-15", 300),
    e("2026-01-10", 400),
    e("2026-12-31", 500),
    e("2027-01-01", 600),
  ];

  it("builds consecutive months with inclusive first and last days", () => {
    const frames = monthFrames(entries, "2025-01", 24);
    expect(frames).toHaveLength(24);
    expect(frames[0]).toEqual({
      month: "2025-01",
      start: "2025-01-01",
      end: "2025-01-31",
      total: 101,
      totalForRolling: 101,
    });
    expect(frames[1]).toEqual({
      month: "2025-02",
      start: "2025-02-01",
      end: "2025-02-28",
      total: 200,
      totalForRolling: 200,
    });
    expect(frames[11]).toMatchObject({ month: "2025-12", total: 300 });
    expect(frames[12]).toMatchObject({ month: "2026-01", total: 400 });
    expect(frames[23]).toMatchObject({ month: "2026-12", end: "2026-12-31", total: 500 });
  });

  it("knows February in a leap year", () => {
    expect(monthFrames([], "2024-02", 1)[0]).toMatchObject({ start: "2024-02-01", end: "2024-02-29" });
  });

  it("sums a 12-frame bracket at any position where it fits", () => {
    const frames = monthFrames(entries, "2025-01", 24);
    expect(bracketTotal(frames, 0)).toBe(601); // 2025
    expect(bracketTotal(frames, 1)).toBe(900); // Feb 2025 .. Jan 2026
    expect(bracketTotal(frames, 12)).toBe(900); // 2026
    expect(() => bracketTotal(frames, 13)).toThrow(RangeError);
    expect(() => bracketTotal(frames, -1)).toThrow(RangeError);
  });

  it("lists the bracket total for every start, matching bracketTotal", () => {
    const frames = monthFrames(entries, "2025-01", 24);
    const totals = bracketTotals(frames);
    expect(totals).toHaveLength(13);
    totals.forEach((total, start) => expect(total).toBe(bracketTotal(frames, start)));
    expect(bracketTotals(frames.slice(0, 11))).toEqual([]);
  });

  it("rejects bad months and counts", () => {
    expect(() => monthFrames([], "2025-13", 1)).toThrow(RangeError);
    expect(() => monthFrames([], "2025-1", 1)).toThrow(RangeError);
    expect(() => monthFrames([], "2025-01", -1)).toThrow(RangeError);
  });
});

describe("the 8,000,000 RSD threshold flag", () => {
  const entries = [
    e("2026-01-10", 1_000_000),
    foreign("2026-01-20", 500_000),
    e("2026-03-05", 2_000_000),
    foreign("2026-03-25", 250_000),
    { date: "2026-04-01", amountRsd: 100, countsTowardRolling: true },
  ];

  it("counts every entry toward the calendar year", () => {
    expect(calendarYearTotal(entries, 2026)).toBe(3_750_100);
  });

  it("leaves invoices to foreign companies out of the 365-day window", () => {
    expect(rollingTotal(entries, "2026-12-31")).toBe(3_000_100);
    expect(rollingTotal([foreign("2026-05-01", 9_000_000)], "2026-05-01")).toBe(0);
  });

  it("treats a missing flag as counting toward the threshold", () => {
    expect(rollingTotal([{ date: "2026-05-01", amountRsd: 7 }], "2026-05-01")).toBe(7);
  });

  it("keeps the two readings apart in limitStatus", () => {
    const status = limitStatus(entries, "2026-06-30");
    expect(status.calendarYear.total).toBe(3_750_100);
    expect(status.rolling.total).toBe(3_000_100);
    expect(status.rolling.remaining).toBe(4_999_900);
  });

  it("a year under 6M with a domestic window over 8M, and foreign income that moves only the year", () => {
    const sample = [
      e("2025-08-15", 4_500_000),
      e("2026-02-15", 3_800_000),
      foreign("2026-03-15", 1_000_000),
    ];
    const status = limitStatus(sample, "2026-07-31");
    expect(status.calendarYear.total).toBe(4_800_000);
    expect(status.rolling.total).toBe(8_300_000);
    expect(status.rolling.over).toBe(300_000);
    // Another foreign invoice changes the year, not the window.
    const more = limitStatus([...sample, foreign("2026-07-01", 500_000)], "2026-07-31");
    expect(more.calendarYear.total).toBe(5_300_000);
    expect(more.rolling.total).toBe(8_300_000);
  });

  it("ignores foreign invoices when looking for the heaviest window", () => {
    const sample = [foreign("2025-06-01", 9_000_000), e("2025-09-01", 100), e("2026-02-01", 200)];
    expect(largestWindowTotal(sample, "2025-01-01", "2026-12-31").total).toBe(300);
  });

  it("gives each month frame both totals, and sums the bracket over the threshold part", () => {
    const frames = monthFrames(entries, "2026-01", 12);
    expect(frames[0]).toMatchObject({ total: 1_500_000, totalForRolling: 1_000_000 });
    expect(frames[2]).toMatchObject({ total: 2_250_000, totalForRolling: 2_000_000 });
    expect(frames[3]).toMatchObject({ total: 100, totalForRolling: 100 });
    expect(bracketTotal(frames, 0)).toBe(3_000_100);
    expect(bracketTotals(frames)).toEqual([3_000_100]);
  });
});

describe("month arithmetic", () => {
  it("adds months across years", () => {
    expect(addMonths("2026-12", 1)).toBe("2027-01");
    expect(addMonths("2026-01", -1)).toBe("2025-12");
    expect(addMonths("2026-06", -18)).toBe("2024-12");
    expect(() => addMonths("2026-06", 0.5)).toThrow(RangeError);
  });

  it("counts months between two months", () => {
    expect(monthsBetween("2025-01", "2026-12")).toBe(23);
    expect(monthsBetween("2026-03", "2026-01")).toBe(-2);
  });

  it("knows the last day of a month, also in February of a leap year", () => {
    expect(monthEnd("2024-02")).toBe("2024-02-29");
    expect(monthEnd("2026-02")).toBe("2026-02-28");
    expect(monthEnd("2026-12")).toBe("2026-12-31");
  });
});
