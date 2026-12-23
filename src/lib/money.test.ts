import { describe, expect, it } from "vitest";

import { formatAmount, formatRate, formatRsd, parseAmount, percentUsed, toRsd } from "./money";
import { FAKTURA, plural } from "./plural";

describe("formatAmount", () => {
  it("groups thousands with dots and uses a decimal comma", () => {
    expect(formatAmount(6_000_000)).toBe("6.000.000");
    expect(formatAmount(6_000_000, { paras: "always" })).toBe("6.000.000,00");
    expect(formatAmount(250_000.5)).toBe("250.000,50");
    expect(formatAmount(999)).toBe("999");
    expect(formatAmount(0)).toBe("0");
    expect(formatAmount(1234.567)).toBe("1.234,57");
    expect(formatAmount(-250_000)).toBe("-250.000");
  });

  it("prints RSD after the amount", () => {
    expect(formatRsd(8_000_000)).toBe("8.000.000 RSD");
  });

  it("prints a rate the way it is typed", () => {
    expect(formatRate(117.2)).toBe("117,2");
    expect(formatRate(117.25)).toBe("117,25");
    expect(formatRate(117)).toBe("117");
  });
});

describe("parseAmount", () => {
  it("reads Serbian input", () => {
    expect(parseAmount("250.000")).toBe(250_000);
    expect(parseAmount("250000")).toBe(250_000);
    expect(parseAmount("250 000")).toBe(250_000);
    expect(parseAmount("250.000,50")).toBe(250_000.5);
    expect(parseAmount("1.234.567,8")).toBe(1_234_567.8);
    expect(parseAmount("0,5")).toBe(0.5);
    expect(parseAmount(" 117,25 ")).toBe(117.25);
    expect(parseAmount("250.000 RSD")).toBe(250_000);
  });

  it("reads a decimal point typed the English way", () => {
    expect(parseAmount("117.25")).toBe(117.25);
    expect(parseAmount("117.2")).toBe(117.2);
  });

  it("refuses what it cannot read", () => {
    expect(parseAmount("")).toBeNull();
    expect(parseAmount("abc")).toBeNull();
    expect(parseAmount("1,2,3")).toBeNull();
    expect(parseAmount("25.00.000")).toBeNull();
    expect(parseAmount("2.50")).toBe(2.5);
    expect(parseAmount("250.0000")).toBeNull();
    expect(parseAmount("1.2345,00")).toBeNull();
  });
});

describe("toRsd: the calculator's conversion", () => {
  it("keeps dinars as they are", () => {
    expect(toRsd(250_000, "RSD")).toBe(250_000);
    expect(toRsd(0.1 + 0.2, "RSD")).toBe(0.3);
  });

  it("multiplies EUR and USD by the rate and rounds to paras", () => {
    expect(toRsd(1_000, "EUR", 117.2)).toBe(117_200);
    expect(toRsd(600, "EUR", 117.2)).toBe(70_320);
    expect(toRsd(1_234.56, "USD", 108.3456)).toBe(133_759.14);
    expect(toRsd(0.1, "EUR", 117.25)).toBe(11.73);
  });

  it("refuses a foreign amount without a positive rate", () => {
    expect(() => toRsd(100, "EUR")).toThrow(RangeError);
    expect(() => toRsd(100, "USD", 0)).toThrow(RangeError);
    expect(() => toRsd(100, "EUR", Number.NaN)).toThrow(RangeError);
    expect(() => toRsd(Number.POSITIVE_INFINITY, "RSD")).toThrow(RangeError);
  });
});

describe("percentUsed", () => {
  it("rounds down to whole percent", () => {
    expect(percentUsed(6_480_000, 8_000_000)).toBe(81);
    expect(percentUsed(7_999_999, 8_000_000)).toBe(99);
    expect(percentUsed(8_000_000, 8_000_000)).toBe(100);
    expect(percentUsed(0, 6_000_000)).toBe(0);
    expect(percentUsed(-5, 6_000_000)).toBe(0);
  });
});

describe("Serbian plural", () => {
  it("picks one, few or many", () => {
    expect([1, 2, 4, 5, 11, 12, 14, 21, 22, 25, 101, 111].map((n) => `${n} ${plural(n, FAKTURA)}`)).toEqual([
      "1 faktura",
      "2 fakture",
      "4 fakture",
      "5 faktura",
      "11 faktura",
      "12 faktura",
      "14 faktura",
      "21 faktura",
      "22 fakture",
      "25 faktura",
      "101 faktura",
      "111 faktura",
    ]);
  });
});
