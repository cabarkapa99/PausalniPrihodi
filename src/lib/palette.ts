// The palette for code that CSS cannot reach: inline SVG marks (src/components/site/Marks.tsx) and
// the generated share image (src/app/(frontend)/opengraph-image.tsx). CSS uses the custom
// properties in src/styles/world.css (--orange, --black, --white), which must hold the same values;
// src/lib/palette.test.ts checks them, and the three static data-URI perforations listed there.
export const ORANGE = "#ff6113";
export const BLACK = "#000";
export const WHITE = "#fff";
