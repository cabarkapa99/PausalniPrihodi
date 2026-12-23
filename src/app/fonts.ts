import { Sofia_Sans, Sofia_Sans_Condensed, Sofia_Sans_Extra_Condensed } from "next/font/google";

// One family, Sofia Sans (Lettersoup, drawn for the Balkan languages; SIL Open Font License), in
// three widths: Extra Condensed for the readings, the hook and the headings on the strip, Condensed
// for labels, links and buttons, and the regular width for running text in the white windows.
// next/font downloads the files at build time and serves them from this site; the browser never
// asks another origin. latin-ext carries š, č, ć, đ and ž. Variable weight axis.

export const sofiaExtraCondensed = Sofia_Sans_Extra_Condensed({
  variable: "--font-display",
  subsets: ["latin", "latin-ext"],
  display: "swap",
  adjustFontFallback: true,
  fallback: ["Arial Narrow", "sans-serif"],
});

export const sofiaCondensed = Sofia_Sans_Condensed({
  variable: "--font-label",
  subsets: ["latin", "latin-ext"],
  display: "swap",
  fallback: ["Arial Narrow", "sans-serif"],
});

export const sofiaSans = Sofia_Sans({
  variable: "--font-text",
  subsets: ["latin", "latin-ext"],
  display: "swap",
  fallback: ["Arial", "sans-serif"],
});

export const fontVariables = [sofiaExtraCondensed.variable, sofiaCondensed.variable, sofiaSans.variable].join(" ");
