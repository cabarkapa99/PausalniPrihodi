"use client";

import { useEffect, useLayoutEffect, useRef } from "react";

import { formatAmount } from "@/lib/money";

// An amount that counts to its new value when it changes: dragging the 365-day window or switching
// a draft on moves the two "left" figures, and the count shows which way and how far.
//
// When the example arrives on the screen (SiteMotion sets data-seen="in" on it), the figures also
// count down from the limit while the months fill in (motion.css).

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Matches the start of the columns' arrival in motion.css. */
const INTRO_START = 260;
const INTRO_LENGTH = 1500;
const STEP_LENGTH = 420;

type Props = {
  value: number;
  /** Where the count starts when the example arrives: the limit. */
  introFrom?: number;
  className?: string;
};

export function AmountTween({ value, introFrom, className }: Props) {
  const node = useRef<HTMLSpanElement>(null);
  // The text React rendered; later values are written to the node directly, so a count is never
  // cut short by a re-render.
  const rendered = useRef(formatAmount(value)).current;
  const shown = useRef(value);
  const target = useRef(value);
  const frame = useRef(0);

  /** Counts from `from` to the current value, starting at `startAt` (a performance.now() time). */
  const count = useRef((from: number, length: number, startAt: number) => {
    const el = node.current;
    if (!el) return;
    window.cancelAnimationFrame(frame.current);
    el.textContent = formatAmount(from);
    const tick = (now: number) => {
      const to = target.current;
      const progress = Math.min(1, Math.max(0, (now - startAt) / length));
      // ease-out: most of the distance early, a slow arrival
      const eased = 1 - Math.pow(1 - progress, 4);
      const current = Math.round(from + (to - from) * eased);
      shown.current = current;
      el.textContent = formatAmount(progress === 1 ? to : current);
      if (progress < 1) frame.current = window.requestAnimationFrame(tick);
    };
    frame.current = window.requestAnimationFrame(tick);
  }).current;

  useIsoLayoutEffect(() => {
    const el = node.current;
    if (!el) return;
    target.current = value;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still || shown.current === value) {
      window.cancelAnimationFrame(frame.current);
      shown.current = value;
      el.textContent = formatAmount(value);
      return;
    }
    count(shown.current, STEP_LENGTH, performance.now());
    return () => window.cancelAnimationFrame(frame.current);
  }, [value, count]);

  // The arrival: once, when the piece this figure stands in comes into view.
  useEffect(() => {
    const piece = node.current?.closest("[data-seen]");
    if (!piece || introFrom === undefined || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const watcher = new MutationObserver(() => {
      if (piece.getAttribute("data-seen") !== "in") return;
      watcher.disconnect();
      count(introFrom, INTRO_LENGTH, performance.now() + INTRO_START);
    });
    watcher.observe(piece, { attributes: true, attributeFilter: ["data-seen"] });
    return () => watcher.disconnect();
  }, [introFrom, count]);

  return (
    <span ref={node} className={className} suppressHydrationWarning>
      {rendered}
    </span>
  );
}
