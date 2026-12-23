"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

import { ChevronMark } from "@/components/site/Marks";
import { rail } from "@/content/rail";
import { addMonths, belgradeDate, type CalendarDate } from "@/lib/limits";
import { formatAmount } from "@/lib/money";

import { buildFrames, fill, firstMonthFor, formatDate, monthGenitive, readingsFor } from "./model";
import { applyStored, exampleStops, readStored, storedEnd, windowEndForStop, writeStored } from "./state";
import { Strip } from "./Strip";

/**
 * The strip at the top of every other page: the same example year at a fixed height, as the
 * visitor left it on the home page (or as it starts), with the two readings in small type and the
 * way to the calculator. The bracket can be moved here too; amounts are changed on the home page.
 */
export function InnerRail({ referenceDate, calculatorLabel }: { referenceDate: CalendarDate; calculatorLabel: string }) {
  const [today, setToday] = useState(referenceDate);
  const [state, setState] = useState(() => applyStored(referenceDate, null));

  useEffect(() => {
    const actual = belgradeDate(new Date());
    setToday(actual);
    setState(applyStored(actual, readStored()));
  }, []);

  const first = firstMonthFor(today);
  const stops = useMemo(() => exampleStops(today), [today]);
  const frames = useMemo(() => buildFrames(first, today, state.items), [first, today, state.items]);
  const windowEnd = windowEndForStop(today, state.stop);
  const readings = readingsFor(state.items, Number(today.slice(0, 4)), windowEnd);

  const onBracket = useCallback(
    (stop: number, settled: boolean) => {
      setState((current) => ({ ...current, stop, stopped: false }));
      if (settled) {
        const stored = readStored();
        writeStored({ end: storedEnd(today, stop), amounts: stored?.amounts ?? {}, pins: stored?.pins ?? {} });
      }
    },
    [today],
  );

  const yearLeft = readings.year.over > 0 ? readings.year.over : readings.year.remaining;
  const rollingLeft = readings.rolling.over > 0 ? readings.rolling.over : readings.rolling.remaining;

  return (
    <div className="inner-rail">
      <div className="inner-rail__readings">
        <span className="example-tag inner-rail__tag">{rail.example.tag}</span>
        <p className="inner-rail__reading">
          <span className="label">{fill(rail.readings.yearShort, { godina: readings.year.year })}</span>
          <span className="inner-rail__pair">
            <span className="soft">{rail.readings.used}</span> <span className="num">{formatAmount(readings.year.total)}</span>
          </span>
          <span className="inner-rail__pair">
            <span className="soft">{readings.year.over > 0 ? rail.readings.over : rail.readings.left}</span>{" "}
            <span className="num inner-rail__left">{formatAmount(yearLeft)}</span>
          </span>
        </p>
        <p className="inner-rail__reading">
          <span className="label">{rail.readings.rollingShort}</span>
          <span className="inner-rail__pair">
            <span className="soft">{rail.readings.used}</span> <span className="num">{formatAmount(readings.rolling.total)}</span>
          </span>
          <span className="inner-rail__pair">
            <span className="soft">{readings.rolling.over > 0 ? rail.readings.over : rail.readings.left}</span>{" "}
            <span className="num inner-rail__left">{formatAmount(rollingLeft)}</span>
          </span>
          <span className="inner-rail__period soft">
            {formatDate(readings.rolling.start)} – {formatDate(readings.rolling.end)}
          </span>
        </p>
        <Link className="cue inner-rail__cue" href="/kalkulator">
          {calculatorLabel}
          <ChevronMark />
        </Link>
      </div>
      <Strip
        compact
        firstMonth={first}
        today={today}
        frames={frames}
        windowEnd={windowEnd}
        stops={stops}
        onBracket={onBracket}
        label={fill(rail.sr.strip, { od: monthGenitive(first), do: monthGenitive(addMonths(first, 23)) })}
        stopped={state.stopped}
      />
    </div>
  );
}
