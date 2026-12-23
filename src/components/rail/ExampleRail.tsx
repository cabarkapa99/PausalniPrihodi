"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode } from "react";

import { CornerMark, CrossMark, FlagMark, NotchMark, PinMark, ReturnMark, TapeMark } from "@/components/site/Marks";
import { rail } from "@/content/rail";
import { addMonths, belgradeDate, type CalendarDate } from "@/lib/limits";
import { formatAmount } from "@/lib/money";

import {
  buildFrames,
  exampleDraftList,
  fill,
  firstMonthFor,
  monthGenitive,
  monthName,
  readingsFor,
} from "./model";
import { Readings, readingsSentence } from "./Readings";
import {
  applyStored,
  exampleStops,
  pinnedItem,
  readStored,
  storedEnd,
  type StoredStrip,
  windowEndForStop,
  writeStored,
} from "./state";
import { Strip } from "./Strip";

type Draft = ReturnType<typeof exampleDraftList>[number];

type Props = {
  /** The server's date when it rendered the page; the browser's own date replaces it. */
  referenceDate: CalendarDate;
  /** The hook window (server-rendered copy). */
  hook: ReactNode;
  /** The orange field with the primary action. */
  action: ReactNode;
  /** The compact action under the hook on phones. */
  quick?: ReactNode;
  overHref: string | null;
};

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The first viewport: hook, the action, the readings, the strip with the example year, drafts on pins. */
export function ExampleRail({ referenceDate, hook, action, quick, overHref }: Props) {
  const [today, setToday] = useState(referenceDate);
  const initial = useMemo(() => applyStored(referenceDate, null), [referenceDate]);
  const [items, setItems] = useState(initial.items);
  const [hanging, setHanging] = useState<string[]>(initial.hanging);
  const [stop, setStop] = useState(initial.stop);
  const [stopped, setStopped] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [freshId, setFreshId] = useState<string | null>(null);
  const [swinging, setSwinging] = useState<string | null>(null);
  const announceTimer = useRef(0);
  const hydrated = useRef(false);

  const first = firstMonthFor(today);
  const todayMonth = today.slice(0, 7);
  const stops = useMemo(() => exampleStops(today), [today]);
  const frames = useMemo(() => buildFrames(first, today, items), [first, today, items]);
  const windowEnd = windowEndForStop(today, stop);
  const year = Number(today.slice(0, 4));
  const readings = useMemo(() => readingsFor(items, year, windowEnd), [items, year, windowEnd]);

  // The browser's own today, and the example as the visitor left it.
  useEffect(() => {
    const actual = belgradeDate(new Date());
    const state = applyStored(actual, readStored());
    setToday(actual);
    setItems(state.items);
    setHanging(state.hanging);
    setStop(state.stop);
    setStopped(state.stopped);
  }, []);

  // Keep the example in this browser, for the next visit and the strip on the other pages.
  useEffect(() => {
    // The first run is the server's state; the stored one is applied above and written from then on.
    if (!hydrated.current) {
      hydrated.current = true;
      return;
    }
    const amounts: Record<string, number> = {};
    const base = applyStored(today, null).items;
    for (const item of items) {
      const original = base.find((entry) => entry.id === item.id);
      if (item.pinned || (original && original.amountRsd !== item.amountRsd)) amounts[item.id] = item.amountRsd;
    }
    const pins: StoredStrip["pins"] = {};
    for (const item of items) if (item.pinned) pins[item.id.replace(/^pin-/, "")] = item.date.slice(0, 7);
    writeStored({ end: storedEnd(today, stop), amounts, pins });
  }, [items, stop, today]);

  const announce = useCallback((text: string) => {
    window.clearTimeout(announceTimer.current);
    announceTimer.current = window.setTimeout(() => setAnnouncement(text), 250);
  }, []);

  const itemsRef = useRef(items);
  itemsRef.current = items;
  const pendingAnnounce = useRef(false);
  useEffect(() => {
    if (!pendingAnnounce.current) return;
    pendingAnnounce.current = false;
    announce(readingsSentence(readings));
  }, [announce, readings]);

  const onBracket = useCallback(
    (next: number, settled: boolean) => {
      setStop(next);
      setStopped(false);
      if (settled) announce(readingsSentence(readingsFor(itemsRef.current, year, windowEndForStop(today, next))));
    },
    [announce, today, year],
  );

  const onAmount = useCallback((id: string, amountRsd: number) => {
    pendingAnnounce.current = true;
    setItems((current) => current.map((item) => (item.id === id ? { ...item, amountRsd } : item)));
  }, []);

  /** The month a draft goes to from the keyboard: the bracket's last month (never after today). */
  const pinMonth = windowEnd.slice(0, 7) > todayMonth ? todayMonth : windowEnd.slice(0, 7);

  const pin = useCallback(
    (draft: Draft, month: string) => {
      const item = pinnedItem(draft.id, month, today);
      if (!item) return false;
      pendingAnnounce.current = true;
      setItems((current) => [...current.filter((entry) => entry.id !== item.id), item]);
      setHanging((current) => current.filter((entry) => entry !== draft.id));
      setFreshId(item.id);
      return true;
    },
    [today],
  );

  const unpin = useCallback((itemId: string) => {
    const draftId = itemId.replace(/^pin-/, "");
    pendingAnnounce.current = true;
    setItems((current) => current.filter((item) => item.id !== itemId));
    setHanging((current) => [...current.filter((id) => id !== draftId), draftId].sort());
    setSwinging(draftId);
  }, []);

  const reset = () => {
    pendingAnnounce.current = true;
    const fresh = applyStored(today, null);
    setItems(fresh.items);
    setHanging(fresh.hanging);
    setStop(fresh.stop);
    setStopped(false);
    setFreshId(null);
  };

  const allDrafts = exampleDraftList();

  return (
    <>
      <div className="stage__hook">{hook}</div>

      {quick ? <div className="stage__quick">{quick}</div> : null}

      <div className="stage__action">{action}</div>

      <div className="stage__readings">
        <Readings readings={readings} overHref={overHref} idPrefix="traka" />
        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {announcement}
        </p>
      </div>

      <Strip
        firstMonth={first}
        today={today}
        frames={frames}
        windowEnd={windowEnd}
        stops={stops}
        onBracket={onBracket}
        label={fill(rail.sr.strip, { od: monthGenitive(first), do: monthGenitive(addMonths(first, 23)) })}
        tag={rail.example.tag}
        stopped={stopped}
        editable
        onAmount={onAmount}
        onUnpin={unpin}
        freshId={freshId}
        dragCue={rail.help.dragPointer}
        editCue={rail.help.edit}
      />

      <div className="stage__bench">
        <div className="pins">
          <div className="pins__rod" aria-hidden="true" />
          <ul className="pins__list" aria-label={rail.legend.draft.label}>
            {allDrafts.map((draft) => {
              const isHanging = hanging.includes(draft.id);
              return (
                <li key={draft.id} className="pins__slot">
                  <PinMark className="pins__pin" />
                  {isHanging ? (
                    <HangingDraft
                      draft={draft}
                      monthLabel={monthName(Number(pinMonth.slice(5, 7)) - 1)}
                      swinging={swinging === draft.id}
                      onSwingEnd={() => setSwinging(null)}
                      onPinKeyboard={() => pin(draft, pinMonth)}
                      onDrop={(month) => pin(draft, month)}
                    />
                  ) : (
                    <button
                      type="button"
                      className="tool pins__empty"
                      aria-label={fill(rail.help.unpinLabel, { iznos: formatAmount(draft.amountRsd) })}
                      onClick={() => unpin(`pin-${draft.id}`)}
                    >
                      <ReturnMark />
                      {rail.help.unpin}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="pins__help">
            {rail.help.pinPointer} {rail.help.pinKeys}
          </p>
        </div>

        <div className="stage__notes">
          <ul className="legend-line" aria-label={rail.legend.title}>
            {LEGEND.map((entry) => (
              <li key={entry.key}>
                <span className={`legend__glyph legend__glyph--${entry.glyph}`} aria-hidden="true">
                  {entry.icon}
                </span>
                {rail.legend[entry.key].label}
                <span className="sr-only">: {rail.legend[entry.key].text}</span>
              </li>
            ))}
          </ul>
          <details className="legend-more">
            <summary>{rail.legend.title}</summary>
            <dl>
              {LEGEND.map((entry) => (
                <div key={entry.key}>
                  <dt>{rail.legend[entry.key].label}</dt>
                  <dd>{rail.legend[entry.key].text}</dd>
                </div>
              ))}
            </dl>
          </details>
          <div className="stage__caption">
            <p>{rail.example.caption}</p>
            <p className="soft">{rail.example.captionApp}</p>
            <button type="button" className="tool" onClick={reset} aria-label={rail.example.resetLabel}>
              <ReturnMark />
              {rail.example.reset}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

const LEGEND: { key: "paid" | "sent" | "foreign" | "draft" | "today" | "future"; glyph: string; icon: ReactNode }[] = [
  {
    key: "paid",
    glyph: "paid",
    icon: (
      <>
        <TapeMark />
        <CrossMark />
      </>
    ),
  },
  { key: "sent", glyph: "sent", icon: <TapeMark /> },
  { key: "foreign", glyph: "foreign", icon: <NotchMark /> },
  { key: "draft", glyph: "pin", icon: <PinMark /> },
  { key: "today", glyph: "flag", icon: <FlagMark /> },
  { key: "future", glyph: "corner", icon: <CornerMark /> },
];

function HangingDraft({
  draft,
  monthLabel,
  swinging,
  onSwingEnd,
  onPinKeyboard,
  onDrop,
}: {
  draft: Draft;
  monthLabel: string;
  swinging: boolean;
  onSwingEnd: () => void;
  onPinKeyboard: () => boolean;
  onDrop: (month: string) => boolean;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const drag = useRef({ active: false, moved: false, x: 0, y: 0, id: -1, target: null as HTMLElement | null });
  const [isSwinging, setIsSwinging] = useState(false);

  useEffect(() => {
    if (swinging && !prefersReducedMotion()) setIsSwinging(true);
  }, [swinging]);

  const swing = () => {
    if (prefersReducedMotion()) return;
    setIsSwinging(false);
    requestAnimationFrame(() => setIsSwinging(true));
  };

  const frameAt = (x: number, y: number) => {
    const element = ref.current;
    if (!element) return null;
    element.style.visibility = "hidden";
    const hit = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-frame-index]") ?? null;
    element.style.visibility = "";
    return hit;
  };

  const highlight = (frame: HTMLElement | null) => {
    const d = drag.current;
    const target = frame && !frame.dataset.future ? frame : null;
    if (d.target === target) return;
    d.target?.classList.remove("is-drop-target");
    target?.classList.add("is-drop-target");
    d.target = target;
  };

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return;
    drag.current = { active: true, moved: false, x: event.clientX, y: event.clientY, id: event.pointerId, target: null };
    event.currentTarget.setPointerCapture(event.pointerId);
    swing();
  };

  const onPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d.active || event.pointerId !== d.id) return;
    const dx = event.clientX - d.x;
    const dy = event.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 6) return;
    d.moved = true;
    const element = ref.current;
    if (!element) return;
    setIsSwinging(false);
    element.classList.add("is-dragging");
    element.style.transform = `translate(${dx}px, ${dy}px) rotate(${Math.max(-8, Math.min(8, dx / 30))}deg)`;
    highlight(frameAt(event.clientX, event.clientY));
  };

  const finish = (event: PointerEvent<HTMLButtonElement>, cancelled: boolean) => {
    const d = drag.current;
    if (!d.active || event.pointerId !== d.id) return;
    d.active = false;
    const element = ref.current;
    const target = d.target;
    highlight(null);
    if (element) {
      element.classList.remove("is-dragging");
      element.style.transform = "";
    }
    if (!d.moved || cancelled) return;
    const pinned = target?.dataset.month ? onDrop(target.dataset.month) : false;
    if (!pinned) swing();
  };

  return (
    <button
      ref={ref}
      type="button"
      className={`draft${isSwinging ? " is-swinging" : ""}`}
      aria-label={fill(draft.foreign ? rail.sr.draftForeign : rail.sr.draft, {
        iznos: formatAmount(draft.amountRsd),
        mesec: monthLabel,
      })}
      onAnimationEnd={() => {
        setIsSwinging(false);
        onSwingEnd();
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(event) => finish(event, false)}
      onPointerCancel={(event) => finish(event, true)}
      onClick={(event) => {
        // A click without a drag issues the draft in the named month, as Enter does.
        if (drag.current.moved) {
          drag.current.moved = false;
          event.preventDefault();
          return;
        }
        onPinKeyboard();
      }}
    >
      <span className="draft__window">
        <span className="draft__label">{rail.legend.draft.label}</span>
        <span className="draft__amount">{formatAmount(draft.amountRsd)}</span>
        {draft.foreign ? <NotchMark className="draft__foreign" /> : null}
      </span>
    </button>
  );
}
