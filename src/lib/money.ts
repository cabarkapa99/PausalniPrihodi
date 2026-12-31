// Amounts on this site: one formatter and one parser, Serbian style (6.000.000,00), and the
// conversion of foreign-currency invoices to dinars. Pure functions, no Intl: the server and the
// browser must print exactly the same characters (a different ICU build would otherwise change the
// output between the server HTML and the hydrated page).

export type Currency = "RSD" | "EUR" | "USD";
export const CURRENCIES: readonly Currency[] = ["RSD", "EUR", "USD"];

export const isCurrency = (value: unknown): value is Currency =>
  value === "RSD" || value === "EUR" || value === "USD";

const groupThousands = (digits: string) => digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

/**
 * "6.000.000" for whole amounts, "6.000.000,50" when there are paras. `paras: "always"` prints
 * two decimals for every amount ("180.000,00", as on an invoice).
 */
export function formatAmount(value: number, options: { paras?: "auto" | "always" } = {}): string {
  if (!Number.isFinite(value)) return "";
  const paras = Math.round(Math.abs(value) * 100);
  const whole = Math.floor(paras / 100);
  const rest = paras % 100;
  const sign = value < 0 && paras > 0 ? "-" : "";
  const decimals = options.paras === "always" || rest !== 0 ? `,${String(rest).padStart(2, "0")}` : "";
  return `${sign}${groupThousands(String(whole))}${decimals}`;
}

/** "6.000.000 RSD" */
export const formatRsd = (value: number, options?: { paras?: "auto" | "always" }) =>
  `${formatAmount(value, options)} RSD`;

/** An exchange rate as typed on an invoice: "117,2", "117,25". */
export function formatRate(value: number): string {
  if (!Number.isFinite(value)) return "";
  const fixed = value.toFixed(4).replace(/0+$/, "").replace(/\.$/, "");
  const [whole, decimals] = fixed.split(".");
  return decimals ? `${groupThousands(whole)},${decimals}` : groupThousands(whole);
}

/**
 * Reads an amount the way a Serbian visitor types it: "250.000", "250000", "250 000",
 * "250.000,50", "0,5". A comma is the decimal separator and dots group thousands. Without a
 * comma, a single dot followed by one or two digits is read as a decimal point ("117.25"), any
 * other dots must group thousands correctly. Returns null for anything else.
 */
export function parseAmount(input: string): number | null {
  const text = input.trim().replace(/[\s\u00a0\u202f]/g, "").replace(/(RSD|EUR|USD|din\.?|€|\$)$/i, "");
  if (text === "") return null;
  const sign = text.startsWith("-") ? -1 : 1;
  const body = text.replace(/^[-+]/, "");
  if (!/^[\d.,]+$/.test(body)) return null;

  let whole: string;
  let decimals = "";
  if (body.includes(",")) {
    const parts = body.split(",");
    if (parts.length !== 2) return null;
    [whole, decimals] = parts;
    if (!/^\d{1,}$/.test(decimals)) return null;
  } else {
    const dots = body.split(".");
    if (dots.length === 2 && /^\d{1,2}$/.test(dots[1]) && dots[0] !== "") {
      // "117.25": a decimal point, typed the English way.
      [whole, decimals] = dots;
    } else {
      whole = body;
    }
  }

  if (whole.includes(".")) {
    if (!/^\d{1,3}(\.\d{3})+$/.test(whole)) return null;
    whole = whole.replace(/\./g, "");
  }
  if (!/^\d+$/.test(whole)) return null;

  const value = Number(`${whole}.${decimals || "0"}`);
  return Number.isFinite(value) ? sign * value : null;
}

/**
 * The dinar amount of an invoice: RSD as it is, EUR and USD multiplied by the rate entered on the
 * invoice, rounded to whole paras. Throws RangeError for a foreign currency without a positive
 * rate.
 */
export function toRsd(amount: number, currency: Currency, rate?: number | null): number {
  if (!Number.isFinite(amount)) throw new RangeError(`Not a finite amount: ${amount}`);
  if (currency === "RSD") return Math.round(amount * 100) / 100;
  if (typeof rate !== "number" || !Number.isFinite(rate) || rate <= 0) {
    throw new RangeError(`A ${currency} amount needs a positive exchange rate`);
  }
  // Multiply in paras and in ten-thousandths of the rate, so 0.1-style float errors cannot tip the
  // rounding.
  const paras = Math.round(amount * 100);
  const rateUnits = Math.round(rate * 10_000);
  return Math.round((paras * rateUnits) / 10_000) / 100;
}

/** Whole percent of the limit used, rounded down ("81%"); never negative. */
export const percentUsed = (total: number, limit: number): number =>
  limit > 0 && total > 0 ? Math.floor((Math.round(total * 100) * 100) / Math.round(limit * 100)) : 0;
