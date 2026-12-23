import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

import { exampleInvoices } from "@/content/rail";
import { getLanding } from "@/lib/content";

// The share image, in the site's light design: the hook in ink on paper, the two limits under it,
// and the example year as 24 small columns with the 365-day window as the one orange accent. Drawn
// in code at build time (and on revalidation). The fonts are static instances of Sofia Sans 800 and
// 600 (SIL Open Font License, src/assets/fonts/OFL.txt), downloaded from Google Fonts on
// 23 December 2026 and read from disk: no request leaves the server.

export const alt = "Paušalni Prihodi: fakture za paušalce, limit pred očima";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const revalidate = 43200;

// The same values as the tokens in src/styles/base.css.
const PAPER = "#f6f6f3";
const SURFACE = "#ffffff";
const INK = "#15171a";
const INK_2 = "#4a4f57";
const INK_3 = "#6b717b";
const LINE = "#e3e3dd";
const ACCENT = "#f2541b";
const ACCENT_SOFT = "#ffe8dc";
const FOREIGN = "#a3a8b1";

const asset = (...parts: string[]) => readFile(path.join(process.cwd(), "src", "assets", ...parts));

/** The example year (src/content/rail.ts) as 24 months ending with the current one. */
function exampleMonths() {
  const months = Array.from({ length: 24 }, () => ({ domestic: 0, foreign: 0 }));
  for (const invoice of exampleInvoices) {
    const month = months[23 - invoice.monthsAgo];
    if (!month) continue;
    if (invoice.foreign) month.foreign += invoice.amountRsd;
    else month.domestic += invoice.amountRsd;
  }
  // The window sits on the twelve months with the most domestic turnover, as the example opens.
  let start = 0;
  let best = -1;
  for (let first = 0; first <= 12; first++) {
    const sum = months.slice(first, first + 12).reduce((total, month) => total + month.domestic, 0);
    if (sum >= best) {
      best = sum;
      start = first;
    }
  }
  return { months, start };
}

export default async function OpenGraphImage() {
  const [bold, semi, logo, landing] = await Promise.all([
    asset("fonts", "SofiaSans-ExtraBold.ttf"),
    asset("fonts", "SofiaSans-SemiBold.ttf"),
    asset("logos", "logo.png"),
    getLanding(),
  ]);
  const comma = landing.hook.indexOf(", ");
  const lead = comma > 0 ? landing.hook.slice(0, comma + 1) : landing.hook;
  const rest = comma > 0 ? landing.hook.slice(comma + 2) : "";
  const { months, start } = exampleMonths();
  const top = Math.max(1_000_000, ...months.map((month) => month.domestic + month.foreign));
  const plot = 118;
  const column = 1056 / 24;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: "60px 72px 56px",
          background: PAPER,
          color: INK,
          fontFamily: "Sofia Sans",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 52,
                height: 52,
                borderRadius: 13,
                background: SURFACE,
                border: `1.5px solid ${LINE}`,
              }}
            >
              <img src={`data:image/png;base64,${logo.toString("base64")}`} alt="" width={29} height={30} />
            </div>
            <div style={{ marginLeft: 16, fontSize: 28, fontWeight: 800, letterSpacing: -0.3 }}>Paušalni Prihodi</div>
          </div>
          <div style={{ fontSize: 24, fontWeight: 600, color: INK_3 }}>pausalni-prihodi.com</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", marginTop: 54, fontSize: 74, fontWeight: 800, letterSpacing: -2, lineHeight: 1.04 }}>
          <div style={{ display: "flex" }}>{lead}</div>
          {rest ? <div style={{ display: "flex", color: INK_3 }}>{rest}</div> : null}
        </div>
        <div style={{ display: "flex", marginTop: 22, fontSize: 30, fontWeight: 600, color: INK_2 }}>
          6.000.000 RSD u godini · 8.000.000 RSD u 365 dana
        </div>

        <div style={{ display: "flex", position: "relative", marginTop: "auto", height: plot + 14, borderBottom: `2px solid ${INK}` }}>
          <div
            style={{
              position: "absolute",
              left: start * column,
              top: 0,
              width: column * 12,
              height: plot + 14,
              display: "flex",
              background: ACCENT_SOFT,
              borderTop: `4px solid ${ACCENT}`,
              borderLeft: `3px solid ${ACCENT}`,
              borderRight: `3px solid ${ACCENT}`,
              borderRadius: "12px 12px 0 0",
            }}
          />
          {months.map((month, index) => {
            const height = Math.round(((month.domestic + month.foreign) / top) * plot);
            const foreign = Math.round((month.foreign / top) * plot);
            return (
              <div
                key={index}
                style={{
                  position: "absolute",
                  left: index * column + column * 0.2,
                  bottom: 0,
                  width: column * 0.6,
                  height: Math.max(height, 0),
                  display: "flex",
                  flexDirection: "column",
                  borderRadius: "5px 5px 0 0",
                  overflow: "hidden",
                }}
              >
                {foreign > 0 ? <div style={{ display: "flex", height: foreign, background: FOREIGN }} /> : null}
                <div style={{ display: "flex", flexGrow: 1, background: INK }} />
              </div>
            );
          })}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Sofia Sans", data: bold, weight: 800, style: "normal" },
        { name: "Sofia Sans", data: semi, weight: 600, style: "normal" },
      ],
    },
  );
}
