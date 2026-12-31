import type { CSSProperties } from "react";

import { calculatorUi } from "@/content/calculator";
import { rail } from "@/content/rail";
import { formatAmount } from "@/lib/money";

import { fill, formatDate, type Readings } from "@/components/rail/model";

import { AmountTween } from "./AmountTween";

type Props = {
  readings: Readings;
  /** The limits guide, when it may be linked; the "over" sentences point to it. */
  overHref: string | null;
  headingLevel?: "h2" | "h3";
  idPrefix: string;
};

/** The two limits side by side: what is left, a meter, what is used, and the period it covers. */
export function LimitTiles({ readings, overHref, headingLevel = "h2", idPrefix }: Props) {
  const Heading = headingLevel;
  const { year, rolling } = readings;

  const tiles = [
    {
      key: "year" as const,
      name: fill(rail.chart.yearName, { godina: year.year }),
      full: fill(rail.readings.yearFull, { godina: year.year }),
      cap: rail.chart.yearCap,
      data: year,
      period: `1. 1. – 31. 12. ${year.year}.`,
      over: calculatorUi.thresholds.overYear,
      limitText: "6.000.000 RSD",
    },
    {
      key: "rolling" as const,
      name: rail.chart.rollingName,
      full: rail.readings.rollingFull,
      cap: rail.chart.rollingCap,
      data: rolling,
      period: `${formatDate(rolling.start)} – ${formatDate(rolling.end)}`,
      over: calculatorUi.thresholds.overRolling,
      limitText: "8.000.000 RSD",
    },
  ];

  return (
    <div className="tiles">
      {tiles.map((tile) => {
        const { data } = tile;
        const isOver = data.level === "over";
        const isNear = data.level === "near";
        const headingId = `${idPrefix}-${tile.key}`;
        const fraction = Math.max(0, Math.min(1, data.total / data.limit));
        return (
          <section
            key={tile.key}
            className={`tile tile--${tile.key}${isOver ? " is-over" : ""}${isNear ? " is-near" : ""}`}
            aria-labelledby={headingId}
          >
            <div className="tile__head">
              <Heading className="tile__name" id={headingId}>
                <span className="tile__key" aria-hidden="true" />
                <span aria-hidden="true">{tile.name}</span>
                <span className="sr-only">{tile.full}</span>
              </Heading>
              <span className="tile__cap" aria-hidden="true">
                {tile.cap}
              </span>
            </div>
            <p className="tile__left">
              <AmountTween className="tile__num num" value={isOver ? data.over : data.remaining} introFrom={data.limit} />
              <span className="tile__unit">{isOver ? rail.chart.overUnit : rail.chart.leftUnit}</span>
            </p>
            <div className="meter" aria-hidden="true">
              <span style={{ "--v": fraction } as CSSProperties} />
            </div>
            <p className="tile__meta">
              <span>
                {fill(rail.chart.usedOf, { iznos: formatAmount(data.total) })}
                <span className="tile__pct num"> · {data.percent}%</span>
              </span>
              <span className="num">{tile.period}</span>
            </p>
            {isNear ? (
              <p className="tile__note">
                {fill(calculatorUi.thresholds.near, {
                  procenat: `${data.percent}%`,
                  limit: tile.limitText,
                  iznos: `${formatAmount(data.remaining)} RSD`,
                })}
              </p>
            ) : null}
            {isOver ? (
              <p className="tile__note">
                {tile.over}
                {overHref ? (
                  <>
                    {" "}
                    <a href={overHref}>{calculatorUi.thresholds.overLink}</a>
                  </>
                ) : null}
              </p>
            ) : null}
          </section>
        );
      })}
    </div>
  );
}
