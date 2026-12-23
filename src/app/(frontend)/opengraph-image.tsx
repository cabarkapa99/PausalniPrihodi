import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

import { getLanding } from "@/lib/content";
import { ORANGE } from "@/lib/palette";

// The share image: the hook in a white window above the strip, in the world's palette. Drawn in code
// at build time (and on revalidation). The fonts are static instances of Sofia Sans Extra Condensed
// 800 and Sofia Sans Condensed 600 (SIL Open Font License, src/assets/fonts/OFL.txt), downloaded
// from Google Fonts on 23 December 2026 and read from disk: no request leaves the server.

export const alt = "Paušalni Prihodi: fakture za paušalce, limit pred očima";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const revalidate = 43200;

const font = (file: string) => readFile(path.join(process.cwd(), "src", "assets", "fonts", file));

// A plausible year on the strip: which frames carry tape (an invoice) and which a second one.
const MARKS = [0, 1, 0, 1, 1, 0, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 0, 1, 0, 1, 1];

export default async function OpenGraphImage() {
  const [display, label, landing] = await Promise.all([
    font("SofiaSansExtraCondensed-ExtraBold.ttf"),
    font("SofiaSansCondensed-SemiBold.ttf"),
    getLanding(),
  ]);
  const hook = landing.hook.toLocaleUpperCase("sr-Latn");
  const frameWidth = 1200 / 24;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#000", position: "relative" }}>
        <div style={{ display: "flex", padding: "56px 56px 0 56px" }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              background: "#fff",
              borderRadius: 18,
              padding: "30px 36px 34px",
              width: 760,
            }}
          >
            <div style={{ fontFamily: "Display", fontSize: 50, lineHeight: 1, color: "#000" }}>{hook}</div>
            <div style={{ fontFamily: "Label", fontSize: 26, marginTop: 18, color: "#000" }}>
              6.000.000 RSD u godini · 8.000.000 RSD u 365 dana
            </div>
          </div>
        </div>

        <div style={{ position: "absolute", left: frameWidth * 8, top: 318, width: frameWidth * 12, height: 30, display: "flex", alignItems: "center", background: "#fff", borderRadius: "8px 8px 2px 2px", paddingLeft: 14 }}>
          <div style={{ fontFamily: "Display", fontSize: 22, color: "#000" }}>365 DANA</div>
        </div>

        <div style={{ position: "absolute", left: 0, top: 352, width: 1200, height: 150, display: "flex", background: ORANGE }}>
          {MARKS.map((count, index) => (
            <div key={index} style={{ width: frameWidth, height: 150, display: "flex", flexDirection: "column", position: "relative" }}>
              <div style={{ display: "flex", height: 26, justifyContent: "space-around", alignItems: "flex-start", paddingTop: 4 }}>
                {[0, 1, 2].map((perf) => (
                  <div key={perf} style={{ width: 9, height: 7, background: "#000", borderRadius: 2 }} />
                ))}
              </div>
              <div style={{ display: "flex", flexDirection: "column", margin: "0 3px", height: 98, background: "#000", borderRadius: 2, padding: "26px 5px 0" }}>
                {Array.from({ length: count }, (_, mark) => (
                  <div key={mark} style={{ height: 13, background: ORANGE, borderRadius: 2, marginBottom: 5 }} />
                ))}
              </div>
              <div style={{ display: "flex", height: 26, justifyContent: "space-around", alignItems: "flex-end", paddingBottom: 4 }}>
                {[0, 1, 2].map((perf) => (
                  <div key={perf} style={{ width: 9, height: 7, background: "#000", borderRadius: 2 }} />
                ))}
              </div>
            </div>
          ))}
        </div>

        <div style={{ position: "absolute", left: frameWidth * 8 - 2, top: 344, width: 4, height: 158, background: "#fff" }} />
        <div style={{ position: "absolute", left: frameWidth * 20 - 2, top: 344, width: 4, height: 158, background: "#fff" }} />

        <div style={{ position: "absolute", left: 56, bottom: 44, display: "flex", alignItems: "baseline" }}>
          <div style={{ fontFamily: "Display", fontSize: 40, color: "#fff" }}>PAUŠALNI PRIHODI</div>
          <div style={{ fontFamily: "Label", fontSize: 26, color: ORANGE, marginLeft: 22 }}>pausalni-prihodi.com</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Display", data: display, weight: 800, style: "normal" },
        { name: "Label", data: label, weight: 600, style: "normal" },
      ],
    },
  );
}
