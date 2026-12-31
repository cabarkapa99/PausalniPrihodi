import { Sofia_Sans, Sofia_Sans_Condensed } from "next/font/google";

// One family, Sofia Sans (Lettersoup, drawn for the Balkan languages; SIL Open Font License): the
// regular width for everything people read (--font-text, as --font-sans in base.css), and the
// Condensed width only for the small chart and table labels (--font-label, as --font-narrow).
// next/font downloads the files at build time and serves them from this site; the browser never
// asks another origin. latin-ext carries š, č, ć, đ and ž. Variable weight axis.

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

export const fontVariables = [sofiaCondensed.variable, sofiaSans.variable].join(" ");
