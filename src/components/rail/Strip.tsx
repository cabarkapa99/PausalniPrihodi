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
  id?: string;
  firstMonth: CalendarMonth;
  today: CalendarDate;
  frames: StripFrame[];
  /** Last day of the 365-day window. */
  windowEnd: CalendarDate;
  /** Frame edges the bracket may settle on (inclusive). */
  minEnd: number;
  maxEnd: number;
  /** The bracket moved to a frame edge (live while dragging, and when it settles). */
  onBracket: (endFrame: number, settled: boolean) => void;
  /** Accessible name of the strip region. */
  label: string;
  /** Tag under the strip, e.g. PRIMER. */
  tag?: string;
  /** Show the folded flag on the bracket: where the visitor stopped last time. */
  stopped?: boolean;
  /** Amounts may be edited (the example). */
  editable?: boolean;
  onAmount?: (id: string, amountRsd: number) => void;
  onUnpin?: (id: string) => void;
  /** An item that just arrived (drop or pin): it settles with a small motion. */
  freshId?: string | null;
};

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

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
    minEnd,
    maxEnd,
    onBracket,
    label,
    tag,
    stopped,
    editable = false,
    onAmount,
    onUnpin,
    freshId,
  } = props;
  const uid = useId();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const bracketRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  const endPos = endPosition(firstMonth, windowEnd);
  const startPos = startPosition(firstMonth, windowStart(windowEnd));
  const width = endPos - startPos;

  // ------------------------------------------------------------------------------------------
  // The bracket: drag with inertia, settle on frame pitch. Position in frames, written straight to
  // the element while it moves; React hears about it only when the frame edge under it changes.

  const motion = useRef({
    pos: endPos,
    velocity: 0,
    dragging: false,
    pointerId: -1,
    startX: 0,
    startPos: endPos,
    frameWidth: 1,
    samples: [] as { t: number; pos: number }[],
    raf: 0,
    lastEdge: Math.round(endPos),
  });
  const [dragging, setDragging] = useState(false);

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
    m.lastEdge = Math.round(endPos);
    paint(endPos);
  }, [endPos, paint]);

  const reportEdge = useCallback(
    (pos: number, settled: boolean) => {
      const edge = clamp(Math.round(pos), minEnd, maxEnd);
      const m = motion.current;
      if (settled || edge !== m.lastEdge) {
        m.lastEdge = edge;
        onBracket(edge, settled);
      }
    },
    [maxEnd, minEnd, onBracket],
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
      if (prefersReducedMotion()) {
        m.pos = target;
        paint(target);
        reportEdge(target, true);
        return;
      }
      // A spring, slightly under-damped: it lands on the frame edge and rests there.
      const stiffness = 320;
      const damping = 2 * Math.sqrt(stiffness) * 0.78;
      let velocity = initialVelocity;
      let last = performance.now();
      const step = (now: number) => {
        const dt = Math.min(0.032, (now - last) / 1000);
        last = now;
        const force = -stiffness * (m.pos - target) - damping * velocity;
        velocity += force * dt;
        m.pos += velocity * dt;
        paint(m.pos);
        reportEdge(m.pos, false);
        if (Math.abs(m.pos - target) < 0.002 && Math.abs(velocity) < 0.01) {
          m.pos = target;
          m.raf = 0;
          paint(target);
          reportEdge(target, true);
          return;
        }
        m.raf = requestAnimationFrame(step);
      };
      m.raf = requestAnimationFrame(step);
    },
    [paint, reportEdge],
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
    const lo = minEnd;
    const hi = maxEnd;
    let pos = raw < lo ? lo - (lo - raw) * 0.3 : raw > hi ? hi + (raw - hi) * 0.3 : raw;
    if (prefersReducedMotion()) pos = clamp(Math.round(pos), lo, hi);
    m.pos = pos;
    const now = performance.now();
    m.samples.push({ t: now, pos });
    while (m.samples.length > 2 && now - m.samples[0].t > 90) m.samples.shift();
    paint(pos);
    reportEdge(pos, false);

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
    const first = m.samples[0];
    const lastSample = m.samples[m.samples.length - 1];
    const dt = (lastSample.t - first.t) / 1000;
    const velocity = dt > 0.008 ? (lastSample.pos - first.pos) / dt : 0; // frames per second
    // Throw: where the bracket would coast to, then the nearest frame edge.
    const projected = m.pos + velocity * 0.18;
    const target = clamp(Math.round(projected), minEnd, maxEnd);
    settleTo(target, velocity);
  };

  useEffect(() => () => stopAnimation(), []);

  const step = (delta: number) => {
    stopAnimation();
    const m = motion.current;
    const base = delta > 0 ? Math.floor(m.pos + 1e-6) : Math.ceil(m.pos - 1e-6);
    const target = clamp(base + delta, minEnd, maxEnd);
    settleTo(target, 0);
  };

  const onBarKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, () => void> = {
      ArrowLeft: () => step(-1),
      ArrowDown: () => step(-1),
      ArrowRight: () => step(1),
      ArrowUp: () => step(1),
      PageDown: () => step(-3),
      PageUp: () => step(3),
      Home: () => settleTo(minEnd, 0),
      End: () => settleTo(maxEnd, 0),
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
    scroller.scrollLeft = Math.max(0, endPos * frameWidth - scroller.clientWidth + frameWidth * 0.5);
    // Only on mount: later the visitor's own scrolling wins.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const periodText = fill(rail.sr.bracketValue, {
    od: formatDate(windowStart(windowEnd)),
    do: formatDate(windowEnd),
  });

  // ------------------------------------------------------------------------------------------
  // Marks: one tab stop for all of them, arrows move between them, Enter opens the inline field.

  const allItems = frames.flatMap((frame) => frame.items);
  const [activeId, setActiveId] = useState<string | null>(null);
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

  const firstOfYear = (frame: StripFrame) => frame.monthNumber === 0;
  const todayPos = startPosition(firstMonth, today) + 0.5 / 31;
  const thisYearStart = frames.findIndex((frame) => frame.year === Number(today.slice(0, 4)) && frame.monthNumber === 0);
  const helpId = `${uid}-help`;

  return (
    <div className="strip" role="region" aria-label={label}>
      <p className="sr-only" id={helpId}>
        {editable ? `${rail.help.edit} ` : ""}
        {rail.help.dragKeys}
      </p>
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
              ref={barRef}
              className="bracket__bar"
              role="slider"
              tabIndex={0}
              aria-label={rail.sr.bracket}
              aria-valuemin={minEnd - 12}
              aria-valuemax={maxEnd - 12}
              aria-valuenow={clamp(Math.round(endPos), minEnd, maxEnd) - 12}
              aria-valuetext={periodText}
              aria-describedby={helpId}
              onKeyDown={onBarKey}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              title={rail.help.dragPointer}
            >
              <span className="bracket__label">
                {stopped ? (
                  <span className="bracket__stopped" title={rail.help.stopped}>
                    <FlagMark />
                    <span className="sr-only">{rail.help.stopped}</span>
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
                onClick={() => step(-1)}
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
                onClick={() => step(1)}
              >
                <ChevronMark />
              </button>
            </div>
          </div>

          <div className="strip__film">
            <ol className="strip__frames" role="list">
              {frames.map((frame) => (
                <li
                  key={frame.month}
                  className={`frame${frame.future ? " is-future" : ""}${frame.current ? " is-current" : ""}`}
                  data-frame-index={frame.index}
                  data-month={frame.month}
                  data-future={frame.future ? "true" : undefined}
                >
                  <span className="frame__edge" aria-hidden="true">
                    {MONTHS_SHORT[frame.monthNumber]}
                  </span>
                  {firstOfYear(frame) ? (
                    <span className="frame__year" aria-hidden="true">
                      {frame.year}
                    </span>
                  ) : null}
                  <span className="sr-only">{frameDescription(frame)}</span>
                  <div className="frame__window">
                    <span className={`frame__total${frame.items.length ? "" : " is-empty"}`} aria-hidden="true">
                      {frame.future ? "" : frame.items.length ? formatAmount(frame.total) : "–"}
                    </span>
                    {frame.items.length > 0 ? (
                      <ul className="frame__marks">
                        {frame.items.map((item) => (
                          <li key={item.id}>
                            <button
                              type="button"
                              ref={(node) => {
                                if (node) markRefs.current.set(item.id, node);
                                else markRefs.current.delete(item.id);
                              }}
                              className={`mark mark--${item.status}${item.foreign ? " mark--foreign" : ""}${freshId === item.id ? " is-new" : ""}`}
                              tabIndex={rovingId === item.id ? 0 : -1}
                              aria-label={markLabel(item)}
                              aria-describedby={editable ? helpId : undefined}
                              aria-expanded={editable ? editing === item.id : undefined}
                              title={`${formatAmount(item.amountRsd)} RSD`}
                              onFocus={() => setActiveId(item.id)}
                              onKeyDown={(event) => onMarkKey(event, item, frame)}
                              onClick={() => (editable ? setEditing(editing === item.id ? null : item.id) : undefined)}
                            >
                              {item.status === "paid" ? <CrossMark className="mark__cross" /> : null}
                              {item.pinned ? <PinMark className="mark__pin" /> : null}
                            </button>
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
                </li>
              ))}
            </ol>
          </div>

          {todayPos >= 0 && todayPos <= FRAME_COUNT ? (
            <div className="strip__today" style={{ left: `${(todayPos / FRAME_COUNT) * 100}%` }}>
              <FlagMark />
              <span className="sr-only">{fill(rail.sr.today, { datum: formatDate(today) })}</span>
            </div>
          ) : null}

          <div className="strip__below" aria-hidden="true">
            {tag ? <span className="strip__tag">{tag}</span> : null}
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
