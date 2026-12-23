"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";

import { ChevronMark } from "@/components/site/Marks";
import { MONTHS_SHORT, rail } from "@/content/rail";
import type { CalendarDate, CalendarMonth } from "@/lib/limits";
import { windowStart } from "@/lib/limits";
import { formatAmount } from "@/lib/money";
import { FAKTURA, plural } from "@/lib/plural";

import {
  capitalized,
  endPosition,
  fill,
  formatDate,
  FRAME_COUNT,
  monthName,
  startPosition,
  type StripFrame,
} from "@/components/rail/model";

export type MonthChartProps = {
  firstMonth: CalendarMonth;
  today: CalendarDate;
  frames: StripFrame[];
  /** Last day of the 365-day window. */
  windowEnd: CalendarDate;
  /** Positions (in months from the first, ascending) where the window's right edge may rest. */
  stops: number[];
  /** The window moved to a stop: live while dragging, and once more when it is released. */
  onWindow: (stop: number, settled: boolean) => void;
  /** Accessible name of the chart. */
  label: string;
};

const nearestIndex = (stops: number[], pos: number) => {
  let best = 0;
  for (let index = 1; index < stops.length; index++) {
    if (Math.abs(stops[index] - pos) < Math.abs(stops[best] - pos)) best = index;
  }
  return best;
};

const sums = (frame: StripFrame) => {
  let domestic = 0;
  let foreign = 0;
  let draft = 0;
  for (const item of frame.items) {
    if (item.pinned) draft += item.amountRsd;
    else if (item.foreign) foreign += item.amountRsd;
    else domestic += item.amountRsd;
  }
  return { domestic, foreign, draft };
};

function frameSentence(frame: StripFrame) {
  const mesec = capitalized(monthName(frame.monthNumber));
  if (frame.future) return fill(rail.sr.frameFuture, { mesec, godina: frame.year });
  if (frame.items.length === 0) return fill(rail.sr.frameEmpty, { mesec, godina: frame.year });
  const paid = frame.items.filter((item) => item.status === "paid").length;
  const stanje = paid === frame.items.length ? rail.sr.statePaid : paid === 0 ? rail.sr.stateSent : rail.sr.stateMixed;
  return fill(rail.sr.frame, {
    mesec,
    godina: frame.year,
    broj: frame.items.length,
    fakture: plural(frame.items.length, FAKTURA),
    iznos: formatAmount(frame.total),
    stanje,
  });
}

const HALF_MILLION = 500_000;

/**
 * Twenty-four months as columns, each month's invoices stacked (domestic, foreign, drafts), and the
 * 365-day window as a band that can be dragged, stepped with the buttons or moved with the arrow
 * keys. The window only rests on the stops it is given.
 */
export function MonthChart({ firstMonth, today, frames, windowEnd, stops, onWindow, label }: MonthChartProps) {
  const areaRef = useRef<HTMLDivElement>(null);
  const drag = useRef({ active: false, id: -1, startX: 0, startPos: 0, colWidth: 1, last: -1 });
  const [dragging, setDragging] = useState(false);
  const [hover, setHover] = useState<number | null>(null);

  const endPos = endPosition(firstMonth, windowEnd);
  const startPos = startPosition(firstMonth, windowStart(windowEnd));
  const todayPos = endPosition(firstMonth, today);
  const stopIndex = nearestIndex(stops, endPos);

  const top = Math.max(...frames.map((frame) => frame.total), 0);
  const scale = Math.max(2 * HALF_MILLION, Math.ceil(top / HALF_MILLION) * HALF_MILLION);

  const moveTo = (index: number, settled: boolean) => {
    const clamped = Math.max(0, Math.min(stops.length - 1, index));
    onWindow(stops[clamped], settled);
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const area = areaRef.current;
    if (!area) return;
    drag.current = {
      active: true,
      id: event.pointerId,
      startX: event.clientX,
      startPos: endPos,
      colWidth: area.getBoundingClientRect().width / FRAME_COUNT,
      last: stopIndex,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d.active || event.pointerId !== d.id) return;
    const index = nearestIndex(stops, d.startPos + (event.clientX - d.startX) / d.colWidth);
    if (index === d.last) return;
    d.last = index;
    onWindow(stops[index], false);
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d.active || event.pointerId !== d.id) return;
    d.active = false;
    setDragging(false);
    onWindow(stops[d.last], true);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = {
      ArrowLeft: stopIndex - 1,
      ArrowDown: stopIndex - 1,
      ArrowRight: stopIndex + 1,
      ArrowUp: stopIndex + 1,
      PageDown: stopIndex - 3,
      PageUp: stopIndex + 3,
      Home: 0,
      End: stops.length - 1,
    };
    if (!(event.key in keys)) return;
    event.preventDefault();
    moveTo(keys[event.key], true);
  };

  const onAreaMove = (event: PointerEvent<HTMLDivElement>) => {
    if (drag.current.active) return;
    const box = event.currentTarget.getBoundingClientRect();
    const index = Math.floor(((event.clientX - box.left) / box.width) * FRAME_COUNT);
    setHover(index >= 0 && index < FRAME_COUNT ? index : null);
  };

  const period = `${formatDate(windowStart(windowEnd))} – ${formatDate(windowEnd)}`;
  const periodText = fill(rail.sr.bracketValue, { od: formatDate(windowStart(windowEnd)), do: formatDate(windowEnd) });
  const shown = hover !== null && !dragging ? frames[hover] : null;
  const shownSums = shown ? sums(shown) : null;

  const vars = {
    "--win-left": `${(startPos / FRAME_COUNT) * 100}%`,
    "--win-width": `${((endPos - startPos) / FRAME_COUNT) * 100}%`,
    "--today": `${(todayPos / FRAME_COUNT) * 100}%`,
  } as CSSProperties;

  return (
    <div className={`chart${dragging ? " is-dragging" : ""}`} role="group" aria-label={label} style={vars}>
      <div className="chart__top">
        <p className="chart__period">
          <span className="chart__key" aria-hidden="true" />
          <strong>{rail.chart.window}</strong>
          <span className="num">{period}</span>
        </p>
        <div className="chart__steps js-only">
          <button
            type="button"
            className="chart__step"
            aria-label={rail.help.stepBack}
            disabled={stopIndex === 0}
            onClick={() => moveTo(stopIndex - 1, true)}
          >
            <ChevronMark direction="left" />
          </button>
          <button
            type="button"
            className="chart__step"
            aria-label={rail.help.stepForward}
            disabled={stopIndex === stops.length - 1}
            onClick={() => moveTo(stopIndex + 1, true)}
          >
            <ChevronMark />
          </button>
        </div>
      </div>

      <div className="chart__body">
        <div className="chart__y" aria-hidden="true">
          <span style={{ bottom: "100%" }}>{formatAmount(scale)}</span>
          <span style={{ bottom: "50%" }}>{formatAmount(scale / 2)}</span>
          <span style={{ bottom: "0%" }}>0</span>
        </div>

        <div className="chart__area" ref={areaRef} onPointerMove={onAreaMove} onPointerLeave={() => setHover(null)}>
          <div className="chart__band" aria-hidden="true" />
          <div className="chart__lines" aria-hidden="true">
            <i style={{ bottom: "100%" }} />
            <i style={{ bottom: "50%" }} />
          </div>

          <ol className="chart__cols">
            {frames.map((frame) => {
              const part = sums(frame);
              return (
                <li
                  key={frame.month}
                  className={`col${frame.future ? " is-future" : ""}${hover === frame.index ? " is-shown" : ""}`}
                  style={{ "--i": frame.index } as CSSProperties}
                >
                  {frame.total > 0 ? <span className="col__value">{formatAmount(frame.total)}</span> : null}
                  <span className="col__bar" style={{ height: `${(frame.total / scale) * 100}%` }} aria-hidden="true">
                    {part.draft > 0 ? <i className="seg seg--draft" style={{ flexGrow: part.draft }} /> : null}
                    {part.foreign > 0 ? <i className="seg seg--foreign" style={{ flexGrow: part.foreign }} /> : null}
                    {part.domestic > 0 ? <i className="seg seg--domestic" style={{ flexGrow: part.domestic }} /> : null}
                  </span>
                  <span className="sr-only">{frameSentence(frame)}</span>
                </li>
              );
            })}
          </ol>

          {/* The calculator may show two years that do not include today. */}
          {todayPos > 0 && todayPos <= FRAME_COUNT ? (
            <div className="chart__today" aria-hidden="true">
              <span>{rail.chart.today}</span>
            </div>
          ) : null}

          <div
            className="chart__window"
            role="slider"
            tabIndex={0}
            aria-label={rail.sr.bracket}
            aria-valuemin={0}
            aria-valuemax={stops.length - 1}
            aria-valuenow={stopIndex}
            aria-valuetext={periodText}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onKeyDown={onKeyDown}
          >
            <span className="chart__grip js-only" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          </div>

          {shown && shownSums ? (
            <div
              className={`tip${shown.index < 4 ? " tip--left" : shown.index > FRAME_COUNT - 5 ? " tip--right" : ""}`}
              style={{ left: `${((shown.index + 0.5) / FRAME_COUNT) * 100}%` }}
              aria-hidden="true"
            >
              <p className="tip__title">
                {capitalized(monthName(shown.monthNumber))} {shown.year}.
              </p>
              {shown.future ? (
                <p className="tip__row">{rail.chart.future}</p>
              ) : shown.total === 0 ? (
                <p className="tip__row">{rail.chart.empty}</p>
              ) : (
                <>
                  {shownSums.domestic > 0 ? (
                    <p className="tip__row">
                      <i className="swatch swatch--domestic" />
                      {rail.chart.domestic}
                      <b className="num">{formatAmount(shownSums.domestic)}</b>
                    </p>
                  ) : null}
                  {shownSums.foreign > 0 ? (
                    <p className="tip__row">
                      <i className="swatch swatch--foreign" />
                      {rail.chart.foreign}
                      <b className="num">{formatAmount(shownSums.foreign)}</b>
                    </p>
                  ) : null}
                  {shownSums.draft > 0 ? (
                    <p className="tip__row">
                      <i className="swatch swatch--draft" />
                      {rail.chart.draft}
                      <b className="num">{formatAmount(shownSums.draft)}</b>
                    </p>
                  ) : null}
                </>
              )}
            </div>
          ) : null}
        </div>

        <ol className="chart__months" aria-hidden="true">
          {frames.map((frame) => (
            <li key={frame.month} className={frame.future ? "is-future" : undefined}>
              {MONTHS_SHORT[frame.monthNumber].toLowerCase()}
            </li>
          ))}
        </ol>

        <div className="chart__years" aria-hidden="true">
          <span>{frames[0].year}.</span>
          <span>{frames[FRAME_COUNT - 1].year}.</span>
        </div>
      </div>
    </div>
  );
}
