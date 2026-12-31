"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { MONTHS_SHORT, rail } from "@/content/rail";
import { belgradeDate, monthsBetween, type CalendarDate } from "@/lib/limits";
import { formatAmount } from "@/lib/money";

import {
  buildFrames,
  endPosition,
  exampleItems,
  fill,
  firstMonthFor,
  formatDate,
  FRAME_COUNT,
  heaviestEnd,
  readingsFor,
  windowEndAt,
} from "@/components/rail/model";

import type { Running } from "./run";
import type { SceneData } from "./world";

export type StageStep = { figure: string; period: string; text: ReactNode };

type Props = {
  /** The server's date when it rendered the page; the browser's own date replaces it. */
  referenceDate: CalendarDate;
  /** The opening's words. */
  hero: ReactNode;
  /** The heading and the introduction of the two limits. */
  intro: ReactNode;
  /** The calendar year, then the 365 days. */
  steps: [StageStep, StageStep];
  more: ReactNode;
};

/** The example year as the model shows it, and the two sums the words quote. */
function sceneFor(today: CalendarDate) {
  const first = firstMonthFor(today);
  const items = exampleItems(today);
  const frames = buildFrames(first, today, items);
  const year = Number(today.slice(0, 4));
  const restEnd = endPosition(first, today);
  const lastEdge = monthsBetween(first, today.slice(0, 7)) + 1;
  // The story adds up the 365 days with the most domestic turnover, which is the lesson; when
  // those end today it takes an earlier stretch, so that the case is seen to move.
  const heaviest = heaviestEnd(items, today);
  const storyEnd = lastEdge - heaviest >= 2 ? heaviest : Math.max(FRAME_COUNT / 2, lastEdge - 4);
  const storyDay = windowEndAt(first, storyEnd);
  return {
    year,
    yearReading: readingsFor(items, year, today).year,
    daysReading: readingsFor(items, year, storyDay).rolling,
    data: {
      months: frames.map((frame) => ({
        label: MONTHS_SHORT[frame.monthNumber].toLowerCase(),
        domestic: frame.items.reduce((sum, item) => sum + (item.foreign ? 0 : item.amountRsd), 0),
        foreign: frame.items.reduce((sum, item) => sum + (item.foreign ? item.amountRsd : 0), 0),
      })),
      year: { from: FRAME_COUNT / 2, to: FRAME_COUNT },
      years: [
        [0, FRAME_COUNT / 2, String(year - 1)],
        [FRAME_COUNT / 2, FRAME_COUNT, String(year)],
      ],
      restEnd,
      storyEnd,
    } satisfies Omit<SceneData, "fontFamily" | "colors">,
  };
}

/**
 * The opening of the home page and the two limits, over one model of the example year. Without
 * WebGL or JavaScript the same words stand as an ordinary section; with reduced motion they do too,
 * and the model stands still behind the opening (stage.css).
 */
export function YearStage({ referenceDate, hero, intro, steps, more }: Props) {
  const [today, setToday] = useState(referenceDate);
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const yearCap = useRef<HTMLSpanElement>(null);
  const windowCap = useRef<HTMLSpanElement>(null);
  const yearSum = useRef<HTMLSpanElement>(null);
  const windowSum = useRef<HTMLSpanElement>(null);
  const slab = useRef<HTMLSpanElement>(null);
  const introStep = useRef<HTMLDivElement>(null);
  const yearStep = useRef<HTMLDivElement>(null);
  const daysStep = useRef<HTMLDivElement>(null);

  const model = useMemo(() => sceneFor(today), [today]);

  useEffect(() => setToday(belgradeDate(new Date())), []);

  useEffect(() => {
    const root = document.documentElement;
    const stage = host.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let running: Running | null = null;
    let cancelled = false;

    const close = () => {
      running?.stop();
      running = null;
      stage?.classList.remove("is-live");
    };
    const giveUp = () => {
      close();
      root.removeAttribute("data-scene");
    };
    const open = async () => {
      if (!stage || !canvas.current || running) return;
      const standing = still.matches;
      root.setAttribute("data-scene", standing ? "still" : "on");
      try {
        const { startScene } = await import("./run");
        if (cancelled || running || standing !== still.matches) return;
        const face = getComputedStyle(document.body).fontFamily;
        const tokens = getComputedStyle(root);
        const token = (name: string) => tokens.getPropertyValue(name).trim();
        running = startScene({
          host: stage,
          canvas: canvas.current,
          labels: {
            yearCap: yearCap.current!,
            windowCap: windowCap.current!,
            yearSum: yearSum.current!,
            windowSum: windowSum.current!,
            slab: slab.current!,
          },
          words: stage.querySelector<HTMLElement>(".hero__text") ?? stage,
          steps: [introStep.current!, yearStep.current!, daysStep.current!],
          data: {
            ...model.data,
            fontFamily: face,
            colors: { ink: token("--ink"), label: token("--ink-3"), accent: token("--accent"), line: token("--line-strong") },
          },
          amount: (value) => formatAmount(value),
          standing,
          lost: giveUp,
        });
        if (!running) throw new Error("No WebGL");
        stage.classList.add("is-live");
      } catch {
        // The same words stand without it.
        giveUp();
      }
    };
    // Asked for less motion, or for it again: the model starts over in the other way.
    const apply = () => {
      close();
      void open();
    };
    still.addEventListener("change", apply);
    apply();
    return () => {
      cancelled = true;
      still.removeEventListener("change", apply);
      close();
    };
  }, [model]);

  const { story } = rail;
  const months = (
    <div className="span" aria-hidden="true">
      {Array.from({ length: FRAME_COUNT }, (_, cell) => (
        <i key={cell} />
      ))}
    </div>
  );
  const [yearText, daysText] = steps;
  return (
    <div className="stage" ref={host}>
      <div className="stage__scene" aria-hidden="true">
        <div className="stage__window">
          <canvas ref={canvas} className="stage__canvas" />
          <span ref={slab} className="tag tag--days">
            <b>{rail.chart.window}</b>
          </span>
          <span ref={yearCap} className="tag tag--cap">
            <b className="num">{story.yearCap}</b>
            <i>{story.yearCapUnit}</i>
          </span>
          <span ref={windowCap} className="tag tag--cap tag--cap-days">
            <b className="num">{story.daysCap}</b>
            <i>{story.daysCapUnit}</i>
          </span>
          <span ref={yearSum} className="tag tag--sum num" />
          <span ref={windowSum} className="tag tag--sum tag--sum-days num" />
        </div>
      </div>

      {hero}

      <section className="story" aria-labelledby="limiti">
        <div className="story__step story__step--intro" ref={introStep}>
          <div className="wrap">
            <div className="cap cap--intro">
              {intro}
              {more}
            </div>
          </div>
        </div>
        <div className="story__step" ref={yearStep}>
          <div className="wrap">
            <article className="cap cap--year">
              <h3 className="cap__title">
                <span className="cap__figure num">{yearText.figure}</span>
                <span className="cap__period">RSD {yearText.period}</span>
              </h3>
              {months}
              <p className="cap__text">{yearText.text}</p>
              <p className="cap__example" suppressHydrationWarning>
                {fill(story.yearLine, {
                  godina: model.year,
                  iznos: formatAmount(model.yearReading.total),
                  ostatak: formatAmount(model.yearReading.remaining),
                })}
              </p>
            </article>
          </div>
        </div>
        <div className="story__step" ref={daysStep}>
          <div className="wrap">
            <article className="cap cap--days">
              <h3 className="cap__title">
                <span className="cap__figure num">{daysText.figure}</span>
                <span className="cap__period">RSD {daysText.period}</span>
              </h3>
              {months}
              <p className="cap__text">{daysText.text}</p>
              <p className="cap__example" suppressHydrationWarning>
                {fill(story.daysLine, {
                  od: formatDate(model.daysReading.start),
                  do: formatDate(model.daysReading.end),
                  iznos: formatAmount(model.daysReading.total),
                  ostatak: formatAmount(model.daysReading.remaining),
                })}
              </p>
            </article>
          </div>
        </div>
      </section>
    </div>
  );
}
