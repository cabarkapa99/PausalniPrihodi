// Type fitted to its window. The width of a line of capitals, in ems, from the advance widths of
// Sofia Sans Extra Condensed ExtraBold (read from the font file, units per em 1000). The page sets
// the line's font size to the window's width divided by this number (CSS: .fit__line), so a
// twelve-cell hook is large because its window is wide, without measuring in the browser and
// without a layout shift.

const EXTRA_CONDENSED_800: Record<string, number> = {
  "0": 416, "1": 354, "2": 378, "3": 389, "4": 421, "5": 390, "6": 414, "7": 383, "8": 415, "9": 414,
  A: 428, B: 417, C: 446, D: 448, E: 376, F: 369, G: 453, H: 460, I: 202, J: 202, K: 434, L: 344,
  M: 553, N: 461, O: 451, P: 398, Q: 451, R: 429, S: 388, T: 380, U: 451, V: 434, W: 610, X: 415,
  Y: 415, Z: 383, Š: 388, Đ: 454, Č: 446, Ć: 446, Ž: 383, " ": 126, ".": 222, ",": 238, ":": 215,
  ";": 231, "-": 328, "–": 495, "!": 219, "?": 355, "'": 173, '"': 342, "(": 207, ")": 207,
  "/": 304, "%": 651, "€": 443, "+": 420, "&": 452,
};

const FALLBACK = 420;

/** Width of `text` set in capitals, in ems, plus letter spacing (in ems) between characters. */
export function capsWidthEm(text: string, letterSpacingEm = 0): number {
  const chars = [...text.toLocaleUpperCase("sr-Latn")];
  const units = chars.reduce((sum, char) => sum + (EXTRA_CONDENSED_800[char] ?? FALLBACK), 0);
  return units / 1000 + Math.max(0, chars.length - 1) * letterSpacingEm;
}

/** The CSS custom property for a fitted line, with a little room so rounding never wraps it. */
export const fitStyle = (text: string, slack = 1.03) =>
  ({ "--em": (capsWidthEm(text) * slack).toFixed(3) }) as Record<string, string>;
