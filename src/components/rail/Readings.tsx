import { calculatorUi } from "@/content/calculator";
import { rail } from "@/content/rail";
import { formatAmount } from "@/lib/money";

import { fill, formatDate, type Readings as ReadingsData } from "./model";

type Props = {
  readings: ReadingsData;
  /** The limits guide, when it may be linked; the "over" sentences point to it. */
  overHref: string | null;
  headingLevel?: "h2" | "h3";
  idPrefix: string;
};

/** The two readings above the strip: used and left of 6.000.000 (this year) and of 8.000.000 (the bracket). */
export function Readings({ readings, overHref, headingLevel = "h2", idPrefix }: Props) {
  const Heading = headingLevel;
  const { year, rolling } = readings;

  const blocks = [
    {
      key: "year",
      short: fill(rail.readings.yearShort, { godina: year.year }),
      full: fill(rail.readings.yearFull, { godina: year.year }),
      limit: rail.readings.yearLimit,
      data: year,
      period: null as string | null,
      over: calculatorUi.thresholds.overYear,
      limitText: "6.000.000 RSD",
    },
    {
      key: "rolling",
      short: rail.readings.rollingShort,
      full: rail.readings.rollingFull,
      limit: rail.readings.rollingLimit,
      data: rolling,
      period: fill(rail.readings.period, { od: formatDate(rolling.start), do: formatDate(rolling.end) }),
      over: calculatorUi.thresholds.overRolling,
      limitText: "8.000.000 RSD",
    },
  ];

  return (
    <div className="readings">
      {blocks.map((block) => {
        const { data } = block;
        const isOver = data.level === "over";
        const isNear = data.level === "near";
        const headingId = `${idPrefix}-${block.key}`;
        return (
          <section
            key={block.key}
            className={`reading${isNear ? " is-near" : ""}${isOver ? " is-over" : ""}`}
            aria-labelledby={headingId}
          >
            {isNear ? (
              <span className="reading__tape" aria-hidden="true">
                {data.percent}%
              </span>
            ) : null}
            <div className="reading__head">
              <Heading className="reading__name" id={headingId}>
                <span aria-hidden="true">{block.short}</span>
                <span className="sr-only">{block.full}</span>
              </Heading>
              <span className="reading__limit" aria-hidden="true">
                {block.limit}
              </span>
            </div>
            <p className="reading__used">
              <span className="label">{rail.readings.used}</span>
              <span className="num">{formatAmount(data.total)}</span>
            </p>
            <p className="reading__left">
              <span className="label">
                {isOver ? rail.readings.over : rail.readings.left}
                <span className="reading__unit">RSD</span>
              </span>
              <span className="reading__big">{formatAmount(isOver ? data.over : data.remaining)}</span>
            </p>
            {block.period ? <p className="reading__period">{block.period}</p> : null}
            {isNear ? (
              <p className="reading__note">
                {fill(calculatorUi.thresholds.near, {
                  procenat: `${data.percent}%`,
                  limit: block.limitText,
                  iznos: `${formatAmount(data.remaining)} RSD`,
                })}
              </p>
            ) : null}
            {isOver ? (
              <p className="reading__note">
                {block.over}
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

/** The readings as one sentence, for the live region. */
export function readingsSentence(readings: ReadingsData) {
  const { year, rolling } = readings;
  return fill(rail.sr.readings, {
    godina: year.year,
    godinaIznos: formatAmount(year.total),
    godinaOstatak:
      year.over > 0
        ? fill(rail.sr.overYear, { iznos: formatAmount(year.over) })
        : fill(rail.sr.remainingYear, { iznos: formatAmount(year.remaining) }),
    od: formatDate(rolling.start),
    do: formatDate(rolling.end),
    danaIznos: formatAmount(rolling.total),
    danaOstatak:
      rolling.over > 0
        ? fill(rail.sr.overRolling, { iznos: formatAmount(rolling.over) })
        : fill(rail.sr.remainingRolling, { iznos: formatAmount(rolling.remaining) }),
  });
}
