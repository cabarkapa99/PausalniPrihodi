"use client";

import { useEffect, useLayoutEffect, useRef } from "react";

import { formatAmount } from "@/lib/money";

// An amount that counts to its new value when it changes: dragging the 365-day window or switching
// a draft on moves the two "left" figures, and the count shows which way and how far.
//
// On the first screen the figures also count down from the limit while the months fill in (the
// intro in motion.css). That only happens when the page came alive before the example had faded
// in; later than that the figure is already being read, and it stays put.

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Matches the start of the columns' intro in motion.css. */
const INTRO_START = 620;
const INTRO_LENGTH = 1500;
/** The example is still close to invisible this long after the page starts loading. */
const INTRO_WINDOW = 520;
const STEP_LENGTH = 420;

/** When the first amount on this page load mounted; amounts mounting with it share its intro. */
let firstMountAt = -1;

type Props = {
  value: number;
  /** Where the first-screen count starts: the limit. */
  introFrom?: number;
  className?: string;
};

export function AmountTween({ value, introFrom, className }: Props) {
  const node = useRef<HTMLSpanElement>(null);
  // The text React rendered; later values are written to the node directly, so a count is never
  // cut short by a re-render.
  const rendered = useRef(formatAmount(value)).current;
  const shown = useRef(value);
  const frame = useRef(0);
  const first = useRef(true);

  useIsoLayoutEffect(() => {
    const el = node.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let from = shown.current;
    let length = STEP_LENGTH;
    let startAt = performance.now();

    if (first.current) {
      first.current = false;
      if (firstMountAt < 0) firstMountAt = performance.now();
      const hardLoad = performance.now() - firstMountAt < 50;
      const inHero = Boolean(el.closest(".hero"));
      if (!still && inHero && hardLoad && introFrom !== undefined && performance.now() < INTRO_WINDOW) {
        from = introFrom;
        length = INTRO_LENGTH;
        startAt = INTRO_START;
      }
    }

    window.cancelAnimationFrame(frame.current);
    if (still || from === value) {
      shown.current = value;
      el.textContent = formatAmount(value);
      return;
    }

    el.textContent = formatAmount(from);
    const tick = (now: number) => {
      const progress = Math.min(1, Math.max(0, (now - startAt) / length));
      // ease-out: most of the distance early, a slow arrival
      const eased = 1 - Math.pow(1 - progress, 4);
      const current = Math.round(from + (value - from) * eased);
      shown.current = current;
      el.textContent = formatAmount(progress === 1 ? value : current);
      if (progress < 1) frame.current = window.requestAnimationFrame(tick);
    };
    frame.current = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame.current);
  }, [value, introFrom]);

  return (
    <span ref={node} className={className} suppressHydrationWarning>
      {rendered}
    </span>
  );
}
