"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode } from "react";

import { CornerMark, CrossMark, FlagMark, NotchMark, PinMark, ReturnMark, TapeMark } from "@/components/site/Marks";
import { rail } from "@/content/rail";
import { addMonths, belgradeDate, monthsBetween, type CalendarDate } from "@/lib/limits";
import { formatAmount } from "@/lib/money";

import {
  buildFrames,
  exampleDraftList,
  exampleItems,
  fill,
  firstMonthFor,
  heaviestEnd,
  MAX_END,
  MIN_END,
  monthName,
  readingsFor,
  type StripItem,
  windowEndAt,
} from "./model";
import { Readings, readingsSentence } from "./Readings";
import { Strip } from "./Strip";

const STORAGE_KEY = "pausalni-prihodi:traka:okvir";

type Draft = ReturnType<typeof exampleDraftList>[number];

type Props = {
  /** The server's date when it rendered the page; the browser's own date replaces it. */
  referenceDate: CalendarDate;
  /** The hook window (server-rendered copy). */
  hook: ReactNode;
  /** The orange field with the primary action. */
  action: ReactNode;
  overHref: string | null;
};

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The first viewport: hook, readings, the strip with the example year, drafts on pins, the action. */
export function ExampleRail({ referenceDate, hook, action, overHref }: Props) {
  const [today, setToday] = useState(referenceDate);
  const [items, setItems] = useState<StripItem[]>(() => exampleItems(referenceDate));
  const [hanging, setHanging] = useState<Draft[]>(() => exampleDraftList());
  const [end, setEnd] = useState(() => heaviestEnd(exampleItems(referenceDate), referenceDate));
  const [stopped, setStopped] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [freshId, setFreshId] = useState<string | null>(null);
  const [swinging, setSwinging] = useState<string | null>(null);
  const announceTimer = useRef(0);

  const first = firstMonthFor(today);
  const todayMonth = today.slice(0, 7);
  const lastPastEnd = monthsBetween(first, todayMonth) + 1;
  const frames = useMemo(() => buildFrames(first, today, items), [first, today, items]);
  const windowEnd = windowEndAt(first, end);
  const readings = useMemo(() => readingsFor(items, Number(today.slice(0, 4)), windowEnd), [items, today, windowEnd]);

  // The browser's own today, and where the visitor left the bracket last time.
  useEffect(() => {
    const actual = belgradeDate(new Date());
    let start = heaviestEnd(exampleItems(actual), actual);
    if (actual !== referenceDate) {
      setToday(actual);
      setItems(exampleItems(actual));
    }
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored && /^\d{4}-\d{2}$/.test(stored)) {
        const edge = monthsBetween(firstMonthFor(actual), stored) + 1;
        if (edge >= MIN_END && edge <= MAX_END) {
          start = edge;
          setStopped(true);
        }
      }
    } catch {
      // Storage unavailable (private mode): the bracket opens on the example's position.
    }
    setEnd(start);
  }, [referenceDate]);

  const announce = useCallback((text: string) => {
    window.clearTimeout(announceTimer.current);
    announceTimer.current = window.setTimeout(() => setAnnouncement(text), 250);
  }, []);

  const readingsRef = useRef(readings);
  readingsRef.current = readings;
  const pendingAnnounce = useRef(false);
  useEffect(() => {
    if (!pendingAnnounce.current) return;
    pendingAnnounce.current = false;
    announce(readingsSentence(readings));
  }, [announce, readings]);

  const itemsRef = useRef(items);
  itemsRef.current = items;

  const onBracket = useCallback(
    (edge: number, settled: boolean) => {
      setEnd(edge);
      setStopped(false);
      if (settled) {
        const year = Number(today.slice(0, 4));
        announce(readingsSentence(readingsFor(itemsRef.current, year, windowEndAt(firstMonthFor(today), edge))));
        try {
          window.localStorage.setItem(STORAGE_KEY, addMonths(firstMonthFor(today), edge - 1));
        } catch {
          // Not stored: nothing else depends on it.
        }
      }
    },
    [announce, today],
  );

  const onAmount = useCallback((id: string, amountRsd: number) => {
    pendingAnnounce.current = true;
    setItems((current) => current.map((item) => (item.id === id ? { ...item, amountRsd } : item)));
  }, []);

  /** The month a draft goes to from the keyboard: the bracket's last month, or this month if that is later. */
  const pinMonthIndex = Math.min(end, lastPastEnd) - 1;
  const pinMonth = addMonths(first, pinMonthIndex);

  const pin = useCallback(
    (draft: Draft, frameIndex: number) => {
      const month = addMonths(first, frameIndex);
      if (month > todayMonth) return false;
      const date = month === todayMonth ? today : `${month}-15`;
      const id = `pin-${draft.id}`;
      pendingAnnounce.current = true;
      setItems((current) => [
        ...current.filter((item) => item.id !== id),
        { id, date, amountRsd: draft.amountRsd, status: "sent", foreign: draft.foreign, pinned: true },
      ]);
      setHanging((current) => current.filter((entry) => entry.id !== draft.id));
      setFreshId(id);
      return true;
    },
    [first, today, todayMonth],
  );

  const unpin = useCallback((itemId: string) => {
    const draftId = itemId.replace(/^pin-/, "");
    const original = exampleDraftList().find((draft) => draft.id === draftId);
    pendingAnnounce.current = true;
    setItems((current) => current.filter((item) => item.id !== itemId));
    if (original) {
      setHanging((current) =>
        [...current.filter((draft) => draft.id !== draftId), original].sort((a, b) => a.id.localeCompare(b.id)),
      );
      setSwinging(draftId);
    }
  }, []);

  const reset = () => {
    pendingAnnounce.current = true;
    const fresh = exampleItems(today);
    setItems(fresh);
    setHanging(exampleDraftList());
    setEnd(heaviestEnd(fresh, today));
    setStopped(false);
    setFreshId(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Nothing stored.
    }
  };

  const allDrafts = exampleDraftList();

  return (
    <>
      <div className="stage__hook">{hook}</div>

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
        minEnd={MIN_END}
        maxEnd={MAX_END}
        onBracket={onBracket}
        label={fill(rail.sr.strip, {
          od: `${monthGenitiveOf(first)}`,
          do: `${monthGenitiveOf(addMonths(first, 23))}`,
        })}
        tag={rail.example.tag}
        stopped={stopped}
        editable
        onAmount={onAmount}
        onUnpin={unpin}
        freshId={freshId}
      />

      <div className="stage__bench">
        <div className="pins">
          <div className="pins__rod" aria-hidden="true" />
          <ul className="pins__list" aria-label={rail.legend.draft.label}>
            {allDrafts.map((draft) => {
              const isHanging = hanging.some((entry) => entry.id === draft.id);
              return (
                <li key={draft.id} className="pins__slot">
                  <PinMark className="pins__pin" />
                  {isHanging ? (
                    <HangingDraft
                      draft={draft}
                      monthLabel={monthName(Number(pinMonth.slice(5, 7)) - 1)}
                      swinging={swinging === draft.id}
                      onSwingEnd={() => setSwinging(null)}
                      onPinKeyboard={() => pin(draft, pinMonthIndex)}
                      onDrop={(frameIndex) => pin(draft, frameIndex)}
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

        <dl className="legend" aria-label={rail.legend.title}>
          <LegendItem glyph="paid" {...rail.legend.paid} />
          <LegendItem glyph="sent" {...rail.legend.sent} />
          <LegendItem glyph="foreign" {...rail.legend.foreign} />
          <LegendItem glyph="draft" {...rail.legend.draft} />
          <LegendItem glyph="today" {...rail.legend.today} />
          <LegendItem glyph="future" {...rail.legend.future} />
        </dl>

        <div className="stage__caption">
          <p>{rail.example.caption}</p>
          <p className="soft">{rail.example.captionApp}</p>
          <button type="button" className="tool" onClick={reset} aria-label={rail.example.resetLabel}>
            <ReturnMark />
            {rail.example.reset}
          </button>
        </div>
      </div>

      <div className="stage__action">{action}</div>
    </>
  );
}

function monthGenitiveOf(month: string) {
  // "januara 2025."
  const names = [
    "januara",
    "februara",
    "marta",
    "aprila",
    "maja",
    "juna",
    "jula",
    "avgusta",
    "septembra",
    "oktobra",
    "novembra",
    "decembra",
  ];
  return `${names[Number(month.slice(5, 7)) - 1]} ${month.slice(0, 4)}.`;
}

const glyphClass: Record<string, string> = {
  paid: "paid",
  sent: "sent",
  foreign: "foreign",
  draft: "pin",
  today: "flag",
  future: "corner",
};

function LegendItem({ glyph, label, text }: { glyph: string; label: string; text: string }) {
  const glyphs: Record<string, ReactNode> = {
    paid: (
      <>
        <TapeMark />
        <CrossMark />
      </>
    ),
    sent: <TapeMark />,
    foreign: <NotchMark />,
    draft: <PinMark />,
    today: <FlagMark />,
    future: <CornerMark />,
  };
  return (
    <div className="legend__item">
      <dt>
        <span className={`legend__glyph legend__glyph--${glyphClass[glyph]}`} aria-hidden="true">
          {glyphs[glyph]}
        </span>
        {label}
      </dt>
      <dd>{text}</dd>
    </div>
  );
}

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
  onDrop: (frameIndex: number) => boolean;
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
    if (d.target === frame) return;
    d.target?.classList.remove("is-drop-target");
    if (frame && !frame.dataset.future) frame.classList.add("is-drop-target");
    d.target = frame && !frame.dataset.future ? frame : null;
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
    const pinned = target ? onDrop(Number(target.dataset.frameIndex)) : false;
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
