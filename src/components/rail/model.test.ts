import { describe, expect, it } from "vitest";

import { monthEnd } from "@/lib/limits";

import {
  buildFrames,
  endPosition,
  exampleItems,
  firstMonthFor,
  heaviestEnd,
  readingsFor,
  startPosition,
  windowEndAt,
} from "./model";

describe("the example year", () => {
  it("on 23 December 2026: the year comfortably under 6M, the heaviest 12 months close to 8M", () => {
    const today = "2026-12-23";
    const items = exampleItems(today);
    const first = firstMonthFor(today);
    const end = heaviestEnd(items, today);
    const readings = readingsFor(items, 2026, windowEndAt(first, end));
    expect(first).toBe("2025-01");
    expect(windowEndAt(first, end)).toBe("2026-06-30");
    expect(readings.rolling.start).toBe("2025-07-01");
    expect(readings.year.total).toBe(4_543_840);
    expect(readings.year.level).toBe("none");
    expect(readings.rolling.total).toBe(7_600_000);
    expect(readings.rolling.level).toBe("near");
  });

  it("never places an invoice after today, and keeps the lesson in every month of a year", () => {
    for (let month = 1; month <= 12; month++) {
      const m = String(month).padStart(2, "0");
      const today = `${monthEnd(`2027-${m}`).slice(0, 8)}${month === 2 ? "03" : "15"}`;
      const items = exampleItems(today);
      expect(items.every((item) => item.date <= today)).toBe(true);
      const first = firstMonthFor(today);
      const readings = readingsFor(items, 2027, windowEndAt(first, heaviestEnd(items, today)));
      expect(readings.year.total).toBeLessThan(4_800_000);
      expect(readings.rolling.total).toBeGreaterThan(4_000_000);
      expect(readings.rolling.total).toBeLessThan(8_000_000);
    }
  });

  it("puts every invoice on one of the 24 frames, foreign ones flagged out of the 365 days", () => {
    const today = "2026-12-23";
    const frames = buildFrames(firstMonthFor(today), today, exampleItems(today));
    expect(frames).toHaveLength(24);
    expect(frames.reduce((n, frame) => n + frame.items.length, 0)).toBe(exampleItems(today).length);
    expect(frames[23]).toMatchObject({ month: "2026-12", current: true, future: false });
    expect(frames.some((frame) => frame.items.some((item) => item.foreign))).toBe(true);
    expect(Math.max(...frames.map((frame) => frame.items.length))).toBeLessThanOrEqual(3);
  });
});

describe("positions on the strip", () => {
  it("measures days in frames", () => {
    expect(endPosition("2025-01", "2025-01-31")).toBe(1);
    expect(endPosition("2025-01", "2026-06-30")).toBe(18);
    expect(startPosition("2025-01", "2025-07-01")).toBe(6);
    expect(endPosition("2025-01", "2026-12-23")).toBeCloseTo(23 + 23 / 31, 10);
  });
});
