"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

import { ChevronMark, CrossMark, FlagMark, PinMark } from "@/components/site/Marks";
import { MONTHS_SHORT, rail } from "@/content/rail";
import type { CalendarDate, CalendarMonth } from "@/lib/limits";
import { windowStart } from "@/lib/limits";
import { formatAmount, parseAmount } from "@/lib/money";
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
  type StripItem,
} from "./model";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export type StripProps = {
  firstMonth: CalendarMonth;
  today: CalendarDate;
  frames: StripFrame[];
  /** Last day of the 365-day window. */
  windowEnd: CalendarDate;
  /**
   * Positions (in frames, ascending) where the bracket's right edge may settle: frame edges, and on
   * the example also today. The bracket never rests between them.
   */
  stops: number[];
  /** The bracket moved to a stop (live while dragging, and once when it settles). */
  onBracket: (stop: number, settled: boolean) => void;
  /** Accessible name of the strip region. */
  label: string;
  /**
   * The label for example figures, e.g. PRIMER. It stays in view at every width and scroll
   * position: above the scroller (before the drag cue) below 1100 px, in the bracket's bar from
   * 1100 px, where the whole strip fits and the bar is always on screen. CSS shows one of the two.
   */
  tag?: string;
  /** Show the folded flag on the bracket: where the visitor stopped last time. */
  stopped?: boolean;
  /** Amounts may be edited (the example on the home page). */
  editable?: boolean;
  onAmount?: (id: string, amountRsd: number) => void;
  onUnpin?: (id: string) => void;
  /** An item that just arrived (drop or pin): it settles with a small motion. */
  freshId?: string | null;
  /** The quiet line that invites the drag, until the bracket has moved once. */
  dragCue?: string | null;
  /** The cue that the amounts can be changed, under the latest frame with invoices. */
  editCue?: string | null;
  /** The compact strip at the top of the other pages. */
  compact?: boolean;
};

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const nearestIndex = (stops: number[], pos: number) => {
  let best = 0;
  for (let index = 1; index < stops.length; index++) {
    if (Math.abs(stops[index] - pos) < Math.abs(stops[best] - pos)) best = index;
  }
  return best;
};

function markLabel(item: StripItem) {
  const state = item.status === "paid" ? rail.sr.markStatePaid : rail.sr.markStateSent;
  const template = item.foreign ? rail.sr.markForeign : rail.sr.mark;
  return fill(template, { iznos: formatAmount(item.amountRsd), stanje: state });
}

function frameDescription(frame: StripFrame) {
  const mesec = capitalized(monthName(frame.monthNumber));
  if (frame.future) return fill(rail.sr.frameFuture, { mesec, godina: frame.year });
  if (frame.items.length === 0) return fill(rail.sr.frameEmpty, { mesec, godina: frame.year });
  const paid = frame.items.filter((item) => item.status === "paid").length;
  const stanje =
    paid === frame.items.length ? rail.sr.statePaid : paid === 0 ? rail.sr.stateSent : rail.sr.stateMixed;
  return fill(rail.sr.frame, {
    mesec,
    godina: frame.year,
    broj: frame.items.length,
    fakture: plural(frame.items.length, FAKTURA),
    iznos: formatAmount(frame.total),
    stanje,
  });
}

export function Strip(props: StripProps) {
  const {
    firstMonth,
    today,
    frames,
    windowEnd,
    stops,
    onBracket,
    label,
    tag,
    stopped,
    editable = false,
    onAmount,
    onUnpin,
    freshId,
    dragCue,
    editCue,
    compact = false,
  } = props;
  const uid = useId();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const bracketRef = useRef<HTMLDivElement>(null);

  const endPos = endPosition(firstMonth, windowEnd);
  const startPos = startPosition(firstMonth, windowStart(windowEnd));
  const width = endPos - startPos;
  const first = stops[0];
  const last = stops[stops.length - 1];

  // ------------------------------------------------------------------------------------------
  // The bracket: drag with inertia, settle on a stop. Position in frames, written straight to the
  // element while it moves; React hears about it only when the stop nearest to it changes.

  const motion = useRef({
    pos: endPos,
    dragging: false,
    pointerId: -1,
    startX: 0,
    startPos: endPos,
    frameWidth: 1,
    samples: [] as { t: number; pos: number }[],
    raf: 0,
    lastStop: nearestIndex(stops, endPos),
  });
  const [dragging, setDragging] = useState(false);
  const [moved, setMoved] = useState(false);

  const paint = useCallback(
    (pos: number) => {
      const element = bracketRef.current;
      if (!element) return;
      element.style.left = `${((pos - width) / FRAME_COUNT) * 100}%`;
    },
    [width],
  );

  // Follow the window end when it changes from outside (keyboard, reset, calculator form).
  useIsoLayoutEffect(() => {
    const m = motion.current;
    if (m.dragging || m.raf) return;
    m.pos = endPos;
    m.lastStop = nearestIndex(stops, endPos);
    paint(endPos);
  }, [endPos, paint, stops]);

  const report = useCallback(
    (pos: number, settled: boolean) => {
      const index = nearestIndex(stops, pos);
      const m = motion.current;
      if (settled || index !== m.lastStop) {
        m.lastStop = index;
        onBracket(stops[index], settled);
      }
    },
    [onBracket, stops],
  );

  const stopAnimation = () => {
    const m = motion.current;
    if (m.raf) cancelAnimationFrame(m.raf);
    m.raf = 0;
  };

  const settleTo = useCallback(
    (target: number, initialVelocity: number) => {
      const m = motion.current;
      stopAnimation();
      setMoved(true);
      if (prefersReducedMotion()) {
        m.pos = target;
        paint(target);
        report(target, true);
        return;
      }
      // A spring, slightly under-damped: it lands on the stop and rests there exactly.
      const stiffness = 320;
      const damping = 2 * Math.sqrt(stiffness) * 0.78;
      let velocity = initialVelocity;
      let previous = performance.now();
      const step = (now: number) => {
        const dt = Math.min(0.032, (now - previous) / 1000);
        previous = now;
        const force = -stiffness * (m.pos - target) - damping * velocity;
        velocity += force * dt;
        m.pos += velocity * dt;
        paint(m.pos);
        report(m.pos, false);
        if (Math.abs(m.pos - target) < 0.002 && Math.abs(velocity) < 0.01) {
          m.pos = target;
          m.raf = 0;
          paint(target);
          report(target, true);
          return;
        }
        m.raf = requestAnimationFrame(step);
      };
      m.raf = requestAnimationFrame(step);
    },
    [paint, report],
  );

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || (event.target as HTMLElement).closest("button")) return;
    const track = trackRef.current;
    if (!track) return;
    stopAnimation();
    const m = motion.current;
    m.dragging = true;
    m.pointerId = event.pointerId;
    m.startX = event.clientX;
    m.startPos = m.pos;
    m.frameWidth = track.getBoundingClientRect().width / FRAME_COUNT;
    m.samples = [{ t: performance.now(), pos: m.pos }];
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const m = motion.current;
    if (!m.dragging || event.pointerId !== m.pointerId) return;
    const raw = m.startPos + (event.clientX - m.startX) / m.frameWidth;
    // Past the ends the strip resists instead of stopping dead.
    let pos = raw < first ? first - (first - raw) * 0.3 : raw > last ? last + (raw - last) * 0.3 : raw;
    // Without motion the bracket steps from stop to stop under the pointer.
    if (prefersReducedMotion()) pos = stops[nearestIndex(stops, pos)];
    m.pos = pos;
    const now = performance.now();
    m.samples.push({ t: now, pos });
    while (m.samples.length > 2 && now - m.samples[0].t > 90) m.samples.shift();
    paint(pos);
    report(pos, false);
    if (!moved) setMoved(true);

    // Near the edge of a narrow screen, the strip follows the bracket.
    const scroller = scrollerRef.current;
    if (scroller && scroller.scrollWidth > scroller.clientWidth) {
      const box = scroller.getBoundingClientRect();
      if (event.clientX > box.right - 40) scroller.scrollLeft += 10;
      else if (event.clientX < box.left + 40) scroller.scrollLeft -= 10;
    }
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    const m = motion.current;
    if (!m.dragging || event.pointerId !== m.pointerId) return;
    m.dragging = false;
    setDragging(false);
    const firstSample = m.samples[0];
    const lastSample = m.samples[m.samples.length - 1];
    const dt = (lastSample.t - firstSample.t) / 1000;
    const velocity = dt > 0.008 && !prefersReducedMotion() ? (lastSample.pos - firstSample.pos) / dt : 0;
    // Throw: where the bracket would coast to, then the nearest stop.
    const projected = m.pos + velocity * 0.18;
    settleTo(stops[nearestIndex(stops, projected)], velocity);
  };

  useEffect(() => () => stopAnimation(), []);

  const stepBy = (delta: number) => {
    stopAnimation();
    const m = motion.current;
    // From a position between stops, the first step goes to the neighbour in that direction.
    let index = nearestIndex(stops, m.pos);
    if (delta > 0 && stops[index] < m.pos - 1e-6) index -= 1;
    if (delta < 0 && stops[index] > m.pos + 1e-6) index += 1;
    const target = stops[Math.max(0, Math.min(stops.length - 1, index + delta))];
    settleTo(target, 0);
  };

  const onBarKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, () => void> = {
      ArrowLeft: () => stepBy(-1),
      ArrowDown: () => stepBy(-1),
      ArrowRight: () => stepBy(1),
      ArrowUp: () => stepBy(1),
      PageDown: () => stepBy(-3),
      PageUp: () => stepBy(3),
      Home: () => settleTo(first, 0),
      End: () => settleTo(last, 0),
    };
    const action = keys[event.key];
    if (!action) return;
    event.preventDefault();
    action();
  };

  // On a narrow screen, open the strip where the bracket ends.
  useEffect(() => {
    const scroller = scrollerRef.current;
    const track = trackRef.current;
    if (!scroller || !track || scroller.scrollWidth <= scroller.clientWidth) return;
    const frameWidth = track.scrollWidth / FRAME_COUNT;
    scroller.scrollLeft = Math.max(0, endPos * frameWidth - scroller.clientWidth + frameWidth * 0.6);
    // Only on mount: later the visitor's own scrolling wins.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const periodText = fill(rail.sr.bracketValue, {
    od: formatDate(windowStart(windowEnd)),
    do: formatDate(windowEnd),
  });

  // ------------------------------------------------------------------------------------------
  // Marks: one tab stop for all of them, arrows move between them, Enter opens the inline field.
  // Hovering or focusing a mark shows its amount in the frame, where the frame's total stands.

  const allItems = frames.flatMap((frame) => frame.items);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [shownId, setShownId] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const markRefs = useRef(new Map<string, HTMLButtonElement>());
  const rovingId = activeId && allItems.some((item) => item.id === activeId) ? activeId : allItems[0]?.id ?? null;

  const focusMark = (id: string | undefined) => {
    if (!id) return;
    setActiveId(id);
    markRefs.current.get(id)?.focus();
  };

  const onMarkKey = (event: KeyboardEvent<HTMLButtonElement>, item: StripItem, frame: StripFrame) => {
    const index = allItems.findIndex((entry) => entry.id === item.id);
    const within = frame.items.findIndex((entry) => entry.id === item.id);
    const moves: Record<string, () => string | undefined> = {
      ArrowRight: () => allItems[index + 1]?.id,
      ArrowLeft: () => allItems[index - 1]?.id,
      ArrowDown: () => frame.items[within + 1]?.id ?? allItems[index + 1]?.id,
      ArrowUp: () => frame.items[within - 1]?.id ?? allItems[index - 1]?.id,
      Home: () => allItems[0]?.id,
      End: () => allItems[allItems.length - 1]?.id,
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    focusMark(move());
  };

  const todayPos = startPosition(firstMonth, today) + 0.5 / 31;
  const todayNearEnd = todayPos > FRAME_COUNT - 3;
  const thisYearStart = frames.findIndex((frame) => frame.year === Number(today.slice(0, 4)) && frame.monthNumber === 0);
  // The editing cue hangs under a frame with invoices at least two frames before today's, so it never
  // meets the today label or the bracket's end.
  const todayIndex = frames.findIndex((frame) => frame.current);
  const cueFrame = [...frames]
    .reverse()
    .find((frame) => frame.items.length > 0 && !frame.future && (todayIndex < 0 || frame.index <= todayIndex - 2));
  const helpId = `${uid}-help`;
  const valueIndex = nearestIndex(stops, endPos);

  return (
    <div className={`strip${compact ? " strip--compact" : ""}${editable ? " strip--editable" : ""}`} role="region" aria-label={label}>
      <p className="sr-only" id={helpId}>
        {editable ? `${rail.help.edit} ` : ""}
        {rail.help.dragKeys}
      </p>
      {dragCue || tag ? (
        <div className="strip__head">
          {tag ? (
            <span className="example-tag strip__head-tag" aria-hidden="true">
              {tag}
            </span>
          ) : null}
          {dragCue ? (
            <p className={`strip__cue${moved || stopped ? " is-done" : ""}`} aria-hidden="true">
              <ChevronMark direction="left" />
              {dragCue}
              <ChevronMark />
            </p>
          ) : null}
        </div>
      ) : null}
      <div className="strip__scroller" ref={scrollerRef}>
        <div className="strip__track" ref={trackRef}>
          <div
            className={`bracket${dragging ? " is-dragging" : ""}`}
            ref={bracketRef}
            style={{
              left: `${(startPos / FRAME_COUNT) * 100}%`,
              width: `${(width / FRAME_COUNT) * 100}%`,
            }}
          >
            <div
              className="bracket__bar"
              role="slider"
              tabIndex={0}
              aria-label={rail.sr.bracket}
              aria-valuemin={0}
              aria-valuemax={stops.length - 1}
              aria-valuenow={valueIndex}
              aria-valuetext={periodText}
              aria-describedby={helpId}
              onKeyDown={onBarKey}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
            >
              <span className="bracket__label">
                {tag ? (
                  <span className="example-tag bracket__tag" aria-hidden="true">
                    {tag}
                  </span>
                ) : null}
                {stopped ? (
                  <span className="bracket__stopped">
                    <FlagMark />
                    <span className="bracket__stopped-text">{rail.help.stopped}</span>
                  </span>
                ) : null}
                <span className="bracket__name">{rail.readings.rollingShort}</span>
                <span className="bracket__period" aria-hidden="true">
                  {formatDate(windowStart(windowEnd))} – {formatDate(windowEnd)}
                </span>
              </span>
              <button
                type="button"
                className="bracket__step"
                tabIndex={-1}
                aria-hidden="true"
                title={rail.help.stepBack}
                onClick={() => stepBy(-1)}
              >
                <ChevronMark direction="left" />
              </button>
              <span className="bracket__grip" aria-hidden="true" />
              <button
                type="button"
                className="bracket__step"
                tabIndex={-1}
                aria-hidden="true"
                title={rail.help.stepForward}
                onClick={() => stepBy(1)}
              >
                <ChevronMark />
              </button>
            </div>
          </div>

          <div className="strip__film">
            <ol className="strip__frames" role="list">
              {frames.map((frame) => {
                const shown = frame.items.find((item) => item.id === shownId) ?? null;
                return (
                  <li
                    key={frame.month}
                    className={`frame${frame.future ? " is-future" : ""}${frame.current ? " is-current" : ""}${shown ? " is-showing" : ""}`}
                    data-frame-index={frame.index}
                    data-month={frame.month}
                    data-future={frame.future ? "true" : undefined}
                  >
                    <span className="frame__edge" aria-hidden="true">
                      {MONTHS_SHORT[frame.monthNumber]}
                    </span>
                    {frame.monthNumber === 0 ? (
                      <span className="frame__year" aria-hidden="true">
                        {frame.year}
                      </span>
                    ) : null}
                    <span className="sr-only">{frameDescription(frame)}</span>
                    <div className="frame__window">
                      <span className={`frame__total${frame.items.length ? "" : " is-empty"}`} aria-hidden="true">
                        {frame.future ? "" : shown ? formatAmount(shown.amountRsd) : frame.items.length ? formatAmount(frame.total) : "–"}
                      </span>
                      {frame.items.length > 0 ? (
                        <ul className="frame__marks">
                          {frame.items.map((item) => (
                            <li key={item.id}>
                              {editable ? (
                                <button
                                  type="button"
                                  ref={(node) => {
                                    if (node) markRefs.current.set(item.id, node);
                                    else markRefs.current.delete(item.id);
                                  }}
                                  className={`mark mark--${item.status}${item.foreign ? " mark--foreign" : ""}${freshId === item.id ? " is-new" : ""}${shownId === item.id ? " is-shown" : ""}`}
                                  tabIndex={rovingId === item.id ? 0 : -1}
                                  aria-label={markLabel(item)}
                                  aria-describedby={helpId}
                                  aria-expanded={editing === item.id}
                                  onFocus={() => {
                                    setActiveId(item.id);
                                    setShownId(item.id);
                                  }}
                                  onBlur={() => setShownId((current) => (current === item.id ? null : current))}
                                  onPointerEnter={() => setShownId(item.id)}
                                  onPointerLeave={() => setShownId((current) => (current === item.id ? null : current))}
                                  onKeyDown={(event) => onMarkKey(event, item, frame)}
                                  onClick={() => setEditing(editing === item.id ? null : item.id)}
                                >
                                  {item.status === "paid" ? <CrossMark className="mark__cross" /> : null}
                                  {item.pinned ? <PinMark className="mark__pin" /> : null}
                                </button>
                              ) : (
                                <span className={`mark mark--${item.status}${item.foreign ? " mark--foreign" : ""}`} aria-hidden="true">
                                  {item.status === "paid" ? <CrossMark className="mark__cross" /> : null}
                                </span>
                              )}
                              {editable && editing === item.id ? (
                                <AmountEditor
                                  item={item}
                                  frame={frame}
                                  onSave={(amount) => {
                                    onAmount?.(item.id, amount);
                                    setEditing(null);
                                    requestAnimationFrame(() => markRefs.current.get(item.id)?.focus());
                                  }}
                                  onCancel={() => {
                                    setEditing(null);
                                    requestAnimationFrame(() => markRefs.current.get(item.id)?.focus());
                                  }}
                                  onUnpin={
                                    item.pinned && onUnpin
                                      ? () => {
                                          setEditing(null);
                                          onUnpin(item.id);
                                        }
                                      : undefined
                                  }
                                />
                              ) : null}
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </div>
                    {editCue && cueFrame?.index === frame.index ? (
                      <span className="frame__cue" aria-hidden="true">
                        {editCue}
                      </span>
                    ) : null}
                  </li>
                );
              })}
            </ol>
          </div>

          {todayPos >= 0 && todayPos <= FRAME_COUNT ? (
            <div className="strip__today" style={{ left: `${(todayPos / FRAME_COUNT) * 100}%` }}>
              <FlagMark />
              <span className="sr-only">{fill(rail.sr.today, { datum: formatDate(today) })}</span>
            </div>
          ) : null}

          <div className="strip__below" aria-hidden="true">
            {todayPos >= 0 && todayPos <= FRAME_COUNT ? (
              <span
                className={`strip__today-label${todayNearEnd ? " is-near-end" : ""}`}
                style={{ left: `${(todayPos / FRAME_COUNT) * 100}%` }}
              >
                {rail.legend.today.label} {formatDate(today).replace(/\s?\d{4}\.$/, "")}
              </span>
            ) : null}
            {thisYearStart >= 0 ? (
              <span
                className="strip__year-span"
                style={{
                  left: `calc(${(thisYearStart / FRAME_COUNT) * 100}% + 3px)`,
                  width: `calc(${(12 / FRAME_COUNT) * 100}% - 6px)`,
                }}
              >
                <span>{fill(rail.readings.yearShort, { godina: today.slice(0, 4) })}</span>
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

function AmountEditor({
  item,
  frame,
  onSave,
  onCancel,
  onUnpin,
}: {
  item: StripItem;
  frame: StripFrame;
  onSave: (amount: number) => void;
  onCancel: () => void;
  onUnpin?: () => void;
}) {
  const uid = useId();
  const [value, setValue] = useState(formatAmount(item.amountRsd));
  const [error, setError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  const save = () => {
    const amount = parseAmount(value);
    if (amount === null || amount <= 0) {
      setError(true);
      inputRef.current?.focus();
      return;
    }
    onSave(Math.round(amount * 100) / 100);
  };

  const label = fill(rail.sr.amountInput, { mesec: monthName(frame.monthNumber), godina: frame.year });

  return (
    <div
      className="frame__editor"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          onCancel();
        }
      }}
    >
      <label className="frame__editor-label" htmlFor={`${uid}-amount`}>
        {label}
      </label>
      <div className="frame__editor-row">
        <input
          ref={inputRef}
          id={`${uid}-amount`}
          className="input"
          inputMode="decimal"
          autoComplete="off"
          value={value}
          aria-invalid={error}
          aria-describedby={error ? `${uid}-error` : undefined}
          onChange={(event) => {
            setValue(event.target.value);
            if (error) setError(false);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              save();
            }
          }}
        />
      </div>
      {error ? (
        <p className="frame__editor-error" id={`${uid}-error`} role="alert">
          {rail.help.amountError}
        </p>
      ) : null}
      <div className="frame__editor-actions">
        <button type="button" className="tool" onClick={save}>
          {rail.help.save}
        </button>
        <button type="button" className="tool" onClick={onCancel}>
          {rail.help.cancel}
        </button>
        {onUnpin ? (
          <button type="button" className="tool" onClick={onUnpin}>
            {rail.help.unpin}
          </button>
        ) : null}
      </div>
    </div>
  );
}
