// Small text helpers shared by server and client code.

/** Splits a plain-text field into paragraphs (separated by an empty line). */
export const paragraphs = (value: string): string[] =>
  value
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

const FOLD: Record<string, string> = { š: "s", č: "c", ć: "c", đ: "dj", ž: "z" };

/** "Šta se upisuje" -> "sta-se-upisuje": an id for a heading. */
export const slugify = (value: string) =>
  value
    .toLocaleLowerCase("sr-Latn")
    .replace(/[ščćđž]/g, (char) => FOLD[char] ?? char)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
