"use client";

import { useEffect, useRef, useState } from "react";

import { FlagMark } from "@/components/site/Marks";
import { MONTHS_SHORT, rail } from "@/content/rail";
import { belgradeDate, type CalendarDate } from "@/lib/limits";

import { buildFrames, fill, firstMonthFor, formatDate, FRAME_COUNT, startPosition } from "./model";

/**
 * The strip at the top of every other page: the same film, fixed height, last year and this year,
 * today flagged and this year's span marked. It carries no invoices.
 */
export function CompactStrip({ referenceDate }: { referenceDate: CalendarDate }) {
  const [today, setToday] = useState(referenceDate);
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const actual = belgradeDate(new Date());
    if (actual !== referenceDate) setToday(actual);
  }, [referenceDate]);

  const first = firstMonthFor(today);
  const frames = buildFrames(first, today, []);
  const todayIndex = frames.findIndex((frame) => frame.current);

  // On a narrow screen, show the months up to today.
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || scroller.scrollWidth <= scroller.clientWidth) return;
    const frameWidth = scroller.scrollWidth / FRAME_COUNT;
    scroller.scrollLeft = Math.max(0, (todayIndex + 1.5) * frameWidth - scroller.clientWidth);
  }, [todayIndex]);

  const todayPos = startPosition(first, today) + 0.5 / 31;
  const thisYearStart = 12;

  return (
    <div className="strip strip--compact" aria-hidden="true">
      <div className="strip__scroller" ref={scrollerRef}>
        <div className="strip__track">
          <div className="strip__film">
            <ol className="strip__frames">
              {frames.map((frame) => (
                <li key={frame.month} className={`frame${frame.future ? " is-future" : ""}`}>
                  <span className="frame__edge">{MONTHS_SHORT[frame.monthNumber]}</span>
                  {frame.monthNumber === 0 ? <span className="frame__year">{frame.year}</span> : null}
                  <div className="frame__window" />
                </li>
              ))}
            </ol>
          </div>
          <div className="strip__today" style={{ left: `${(todayPos / FRAME_COUNT) * 100}%` }} title={fill(rail.sr.today, { datum: formatDate(today) })}>
            <FlagMark />
          </div>
          <div className="strip__below">
            <span
              className="strip__year-span"
              style={{
                left: `calc(${(thisYearStart / FRAME_COUNT) * 100}% + 3px)`,
                width: `calc(${(12 / FRAME_COUNT) * 100}% - 6px)`,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
