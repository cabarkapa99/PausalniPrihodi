// Serbian plural forms for counted nouns: 1 faktura, 2 fakture, 5 faktura, 21 faktura, 22 fakture,
// 11 to 14 faktura.

export type PluralForms = readonly [one: string, few: string, many: string];

export function pluralIndex(count: number): 0 | 1 | 2 {
  const n = Math.abs(Math.trunc(count));
  const lastTwo = n % 100;
  const last = n % 10;
  if (last === 1 && lastTwo !== 11) return 0;
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return 1;
  return 2;
}

export const plural = (count: number, forms: PluralForms) => forms[pluralIndex(count)];

export const FAKTURA: PluralForms = ["faktura", "fakture", "faktura"];
