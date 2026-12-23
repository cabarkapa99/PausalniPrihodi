import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { BLACK, ORANGE, WHITE } from "./palette";

const read = (...parts: string[]) => readFileSync(path.join(process.cwd(), ...parts), "utf8");

describe("one orange", () => {
  const world = read("src", "styles", "world.css");

  it("the CSS tokens hold the palette's values", () => {
    expect(world).toContain(`--orange: ${ORANGE};`);
    expect(world).toContain(`--black: ${BLACK};`);
    expect(world).toContain(`--white: ${WHITE};`);
  });

  it("every colour in a data-URI perforation is the orange or black", () => {
    const encoded = `%23${ORANGE.slice(1)}`.toLowerCase();
    for (const file of ["world.css", "site.css", "rail.css", "pages.css", "calculator.css"]) {
      const css = read("src", "styles", file).toLowerCase();
      for (const [, hex] of css.matchAll(/fill='(%23[0-9a-f]{3,6})'/g)) {
        expect([encoded, "%23000"], `${file}: ${hex}`).toContain(hex);
      }
    }
  });

  it("no hex orange is written out in components or the share image", () => {
    for (const file of [["src", "components", "site", "Marks.tsx"], ["src", "app", "(frontend)", "opengraph-image.tsx"]]) {
      expect(read(...file).toLowerCase()).not.toContain(ORANGE);
    }
  });
});
