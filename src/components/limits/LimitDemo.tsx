"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { rail } from "@/content/rail";
import { addMonths, belgradeDate, type CalendarDate } from "@/lib/limits";
import { formatAmount } from "@/lib/money";

import {
  buildFrames,
  exampleDraftList,
  fill,
  firstMonthFor,
  monthGenitive,
  readingsFor,
  readingsSentence,
} from "@/components/rail/model";
import {
  applyStored,
  exampleStops,
  pinnedItem,
  readStored,
  storedEnd,
  type StoredStrip,
  windowEndForStop,
  writeStored,
} from "@/components/rail/state";

import { LimitTiles } from "./LimitTiles";
import { MonthChart } from "./MonthChart";

type Props = {
  /** The server's date when it rendered the page; the browser's own date replaces it. */
  referenceDate: CalendarDate;
  overHref: string | null;
};

/**
 * The example on the home page: an invented year, the two limits it adds up to, the 365-day window
 * to drag, and three drafts to switch on and see what issuing them would do.
 */
export function LimitDemo({ referenceDate, overHref }: Props) {
  const [today, setToday] = useState(referenceDate);
  const initial = useMemo(() => applyStored(referenceDate, null), [referenceDate]);
  const [items, setItems] = useState(initial.items);
  const [hanging, setHanging] = useState<string[]>(initial.hanging);
  const [stop, setStop] = useState(initial.stop);
  const [announcement, setAnnouncement] = useState("");
  // A drag ends on the stop it last moved to, so releasing it changes no reading: this asks for
  // the announcement anyway.
  const [settledAt, setSettledAt] = useState(0);
  const announceTimer = useRef(0);
  const hydrated = useRef(false);
  const pendingAnnounce = useRef(false);

  const first = firstMonthFor(today);
  const todayMonth = today.slice(0, 7);
  const stops = useMemo(() => exampleStops(today), [today]);
  const frames = useMemo(() => buildFrames(first, today, items), [first, today, items]);
  const windowEnd = windowEndForStop(today, stop);
  const year = Number(today.slice(0, 4));
  const readings = useMemo(() => readingsFor(items, year, windowEnd), [items, year, windowEnd]);
  const drafts = exampleDraftList();
  const untouched = hanging.length === drafts.length && stop === stops[stops.length - 1];

  // The browser's own today, and the example as the visitor left it.
  useEffect(() => {
    const actual = belgradeDate(new Date());
    const state = applyStored(actual, readStored());
    setToday(actual);
    setItems(state.items);
    setHanging(state.hanging);
    setStop(state.stop);
  }, []);

  // Keep the example in this browser for the next visit.
  useEffect(() => {
    if (!hydrated.current) {
      hydrated.current = true;
      return;
    }
    const pins: StoredStrip["pins"] = {};
    for (const item of items) if (item.pinned) pins[item.id.replace(/^pin-/, "")] = item.date.slice(0, 7);
    writeStored({ end: storedEnd(today, stop), amounts: {}, pins });
  }, [items, stop, today]);

  const announce = useCallback((text: string) => {
    window.clearTimeout(announceTimer.current);
    announceTimer.current = window.setTimeout(() => setAnnouncement(text), 250);
  }, []);

  useEffect(() => {
    if (!pendingAnnounce.current) return;
    pendingAnnounce.current = false;
    announce(readingsSentence(readings));
  }, [announce, readings, settledAt]);

  const onWindow = useCallback((next: number, settled: boolean) => {
    setStop(next);
    if (settled) {
      pendingAnnounce.current = true;
      setSettledAt((count) => count + 1);
    }
  }, []);

  const toggle = (draftId: string) => {
    pendingAnnounce.current = true;
    if (hanging.includes(draftId)) {
      const item = pinnedItem(draftId, todayMonth, today);
      if (!item) return;
      setItems((current) => [...current.filter((entry) => entry.id !== item.id), item]);
      setHanging((current) => current.filter((id) => id !== draftId));
    } else {
      setItems((current) => current.filter((entry) => entry.id !== `pin-${draftId}`));
      setHanging((current) => [...current, draftId].sort());
    }
  };

  const reset = () => {
    pendingAnnounce.current = true;
    const fresh = applyStored(today, null);
    setItems(fresh.items);
    setHanging(fresh.hanging);
    setStop(fresh.stop);
  };

  return (
    <div className="demo" data-seen="">
      {/* Without JavaScript the example is a still picture: its controls are not drawn. */}
      <noscript>
        <style>{".js-only{display:none!important}"}</style>
      </noscript>
      <div className="demo__head">
        <p className="demo__title">
          <span className="chip">{rail.example.tag}</span>
          {rail.example.title}
        </p>
        {untouched ? (
          <p className="demo__hint js-only">{rail.example.caption}</p>
        ) : (
          <button type="button" className="demo__reset" onClick={reset} aria-label={rail.example.resetLabel}>
            {rail.example.reset}
          </button>
        )}
      </div>

      <LimitTiles readings={readings} overHref={overHref} idPrefix="primer" />
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </p>

      <MonthChart
        firstMonth={first}
        today={today}
        frames={frames}
        windowEnd={windowEnd}
        stops={stops}
        onWindow={onWindow}
        label={fill(rail.sr.strip, { od: monthGenitive(first), do: monthGenitive(addMonths(first, 23)) })}
      />

      <div className="demo__foot">
        <ul className="keys" aria-label={rail.legend.title}>
          <li>
            <i className="swatch swatch--domestic" aria-hidden="true" />
            {rail.chart.domestic}
          </li>
          <li>
            <i className="swatch swatch--foreign" aria-hidden="true" />
            {rail.chart.foreign}
            <span className="keys__note">{rail.chart.foreignNote}</span>
          </li>
        </ul>
        <div className="whatif js-only">
          <p className="whatif__title" id="primer-nacrti">
            {rail.whatIf.title}
          </p>
          <ul className="whatif__list" aria-labelledby="primer-nacrti">
            {drafts.map((draft) => {
              const on = !hanging.includes(draft.id);
              return (
                <li key={draft.id}>
                  <button
                    type="button"
                    className="draft-toggle"
                    aria-pressed={on}
                    aria-label={fill(rail.whatIf.add, { iznos: formatAmount(draft.amountRsd) })}
                    onClick={() => toggle(draft.id)}
                  >
                    <span className="draft-toggle__box" aria-hidden="true" />
                    <span className="num">{formatAmount(draft.amountRsd)}</span>
                    {draft.foreign ? <span className="draft-toggle__tag">{rail.whatIf.foreign}</span> : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
