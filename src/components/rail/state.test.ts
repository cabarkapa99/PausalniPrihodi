import { describe, expect, it } from "vitest";

import { endPosition, exampleItems, firstMonthFor, readingsFor } from "./model";
import { applyStored, exampleStops, pinnedItem, storedEnd, windowEndForStop } from "./state";

const TODAY = "2026-12-23";

describe("the example opens calm, on the 365 days ending today", () => {
  it("ends the bracket on today, and neither reading reaches 80%", () => {
    const state = applyStored(TODAY, null);
    const stops = exampleStops(TODAY);
    expect(state.stop).toBe(stops[stops.length - 1]);
    expect(windowEndForStop(TODAY, state.stop)).toBe(TODAY);
    const readings = readingsFor(state.items, 2026, TODAY);
    expect(readings.rolling.start).toBe("2025-12-24");
    expect(readings.rolling.total).toBe(3_700_000);
    expect(readings.rolling.level).toBe("none");
    expect(readings.year.total).toBe(4_543_840);
    expect(readings.year.level).toBe("none");
  });

  it("has a position the visitor can drag to that comes near 8.000.000, while the year stays put", () => {
    const state = applyStored(TODAY, null);
    const levels = exampleStops(TODAY).map((stop) => readingsFor(state.items, 2026, windowEndForStop(TODAY, stop)));
    const heaviest = Math.max(...levels.map((reading) => reading.rolling.total));
    expect(heaviest).toBe(7_600_000);
    expect(levels.some((reading) => reading.rolling.level === "near")).toBe(true);
    expect(new Set(levels.map((reading) => reading.year.total)).size).toBe(1);
  });

  it("settles only on frame edges and today", () => {
    const stops = exampleStops(TODAY);
    expect(stops.slice(0, -1).every((stop) => Number.isInteger(stop))).toBe(true);
    expect(stops[0]).toBe(12);
    expect(stops[stops.length - 2]).toBe(23); // end of November 2026
    expect(stops[stops.length - 1]).toBeCloseTo(endPosition(firstMonthFor(TODAY), TODAY), 10);
  });

  it("keeps a single stop at the month's end when today is the last day", () => {
    const stops = exampleStops("2026-11-30");
    expect(stops[stops.length - 1]).toBe(23);
    expect(windowEndForStop("2026-11-30", 23)).toBe("2026-11-30");
  });
});

describe("the stored example", () => {
  it("round-trips the bracket position", () => {
    expect(storedEnd(TODAY, exampleStops(TODAY).at(-1)!)).toBe("today");
    expect(storedEnd(TODAY, 18)).toBe("2026-06");
    expect(applyStored(TODAY, { end: "2026-06", amounts: {}, pins: {} })).toMatchObject({ stop: 18, stopped: true });
    expect(applyStored(TODAY, { end: "today", amounts: {}, pins: {} }).stopped).toBe(false);
  });

  it("applies changed amounts and pinned drafts, and ignores what no longer fits", () => {
    const first = exampleItems(TODAY)[0];
    const state = applyStored(TODAY, {
      end: "1999-01",
      amounts: { [first.id]: 123_456, "pin-n2": 99_000 },
      pins: { n1: "2026-06", n2: "2026-12", n3: "2027-03" },
    });
    expect(state.items.find((item) => item.id === first.id)?.amountRsd).toBe(123_456);
    expect(state.items.find((item) => item.id === "pin-n1")).toMatchObject({ date: "2026-06-15", amountRsd: 250_000, status: "sent" });
    expect(state.items.find((item) => item.id === "pin-n2")).toMatchObject({ date: TODAY, amountRsd: 99_000 });
    expect(state.hanging).toEqual(["n3"]); // a future month cannot take a draft
    expect(state.stopped).toBe(false); // an end outside the strip opens on today
  });

  it("does not pin a draft into a future month", () => {
    expect(pinnedItem("n1", "2027-01", TODAY)).toBeNull();
  });
});
