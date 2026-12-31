import { describe, expect, it } from "vitest";

import { calculate, type CalculatorRow, emptyRow, parseCalculatorQuery } from "./calculator";

const row = (overrides: Partial<CalculatorRow>): CalculatorRow => ({ ...emptyRow(), ...overrides });

describe("calculate", () => {
  it("counts domestic and converted foreign invoices toward the year, only domestic toward 365 days", () => {
    const result = calculate({
      year: 2026,
      referenceDay: "2026-12-23",
      rows: [
        row({ date: "2026-02-10", amount: "1.500.000" }),
        row({ date: "2026-03-01", amount: "2.000", currency: "EUR", rate: "117,2", client: "foreign", countsTowardRolling: false }),
        row({ date: "2026-06-30", amount: "250.000,50" }),
      ],
    });
    expect(result.year.total).toBe(1_984_400.5);
    expect(result.rolling.total).toBe(1_750_000.5);
    expect(result.excluded).toEqual({ count: 1, total: 234_400 });
    expect(result.rolling.start).toBe("2025-12-24");
    expect(result.stillAvailable).toEqual({ domestic: 4_015_599.5, foreign: 4_015_599.5 });
  });

  it("lets a foreign-currency invoice to a domestic client count toward 8M when flagged", () => {
    const result = calculate({
      year: 2026,
      referenceDay: "2026-12-31",
      rows: [row({ date: "2026-05-05", amount: "1.000", currency: "EUR", rate: "117", countsTowardRolling: true })],
    });
    expect(result.rolling.total).toBe(117_000);
  });

  it("reports rows it cannot count, and rows after the reference day", () => {
    const result = calculate({
      year: 2026,
      referenceDay: "2026-06-30",
      rows: [
        row({ date: "", amount: "100" }),
        row({ date: "2026-02-30", amount: "100" }),
        row({ date: "2026-01-01", amount: "0" }),
        row({ date: "2026-01-01", amount: "100", currency: "USD", rate: "" }),
        row({ date: "2026-08-01", amount: "500.000" }),
        row({ date: "", amount: "" }),
      ],
    });
    expect(result.rows.map((r) => r.problems)).toEqual([["date"], ["date"], ["amount"], ["rate"], [], []]);
    expect(result.rows[4].afterReferenceDay).toBe(true);
    expect(result.year.total).toBe(500_000);
    expect(result.rolling.total).toBe(0);
  });

  it("marks 80% as near and 100% as over, and then offers nothing more to invoice", () => {
    const near = calculate({ year: 2026, referenceDay: "2026-12-31", rows: [row({ date: "2026-04-01", amount: "6.500.000" })] });
    expect(near.rolling).toMatchObject({ percent: 81, level: "near" });
    expect(near.year).toMatchObject({ level: "over", over: 500_000, remaining: 0 });
    expect(near.stillAvailable).toBeNull();
  });

  it("counts rows outside the selected year", () => {
    const result = calculate({
      year: 2026,
      referenceDay: "2026-03-31",
      rows: [row({ date: "2025-11-01", amount: "300.000" }), row({ date: "2026-01-15", amount: "100.000" })],
    });
    expect(result.outsideYear.count).toBe(1);
    expect(result.year.total).toBe(100_000);
    expect(result.rolling.total).toBe(400_000);
  });
});

describe("parseCalculatorQuery", () => {
  it("reads indexed rows; the checkbox's last value wins", () => {
    const parsed = parseCalculatorQuery({
      d0: "2026-03-10",
      a0: "250.000",
      c0: "RSD",
      r0: "",
      k0: "domestic",
      v0: ["0", "1"],
      d2: "2026-04-01",
      a2: "1.000",
      c2: "eur",
      r2: "117,2",
      k2: "foreign",
      v2: "0",
      d3: "",
      a3: "",
      g: "2026",
      do: "2026-12-23",
    });
    expect(parsed.submitted).toBe(true);
    expect(parsed.year).toBe(2026);
    expect(parsed.referenceDay).toBe("2026-12-23");
    expect(parsed.rows).toEqual([
      { date: "2026-03-10", amount: "250.000", currency: "RSD", rate: "", client: "domestic", countsTowardRolling: true },
      { date: "2026-04-01", amount: "1.000", currency: "EUR", rate: "117,2", client: "foreign", countsTowardRolling: false },
    ]);
  });

  it("defaults the flag from the client kind and ignores bad years and days", () => {
    const parsed = parseCalculatorQuery({ d0: "2026-01-01", a0: "1", k0: "foreign", g: "abc", do: "2026-02-30" });
    expect(parsed.rows[0].countsTowardRolling).toBe(false);
    expect(parsed.year).toBeNull();
    expect(parsed.referenceDay).toBeNull();
  });

  it("is not submitted without fields", () => {
    expect(parseCalculatorQuery({}).submitted).toBe(false);
  });
});
