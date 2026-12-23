"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";

import { LimitTiles } from "@/components/limits/LimitTiles";
import { MonthChart } from "@/components/limits/MonthChart";
import {
  buildFrames,
  exampleItems,
  fill,
  firstMonthFor,
  formatDate,
  MAX_END,
  MIN_END,
  readingsSentence,
  type StripItem,
  windowEndAt,
} from "@/components/rail/model";
import { ArrowMark } from "@/components/site/Marks";
import { calculatorUi } from "@/content/calculator";
import { rail } from "@/content/rail";
import type { CalculatorContent } from "@/content/types";
import {
  calculate,
  type CalculatorRow,
  type ClientKind,
  emptyRow,
  isBlankRow,
  type RowProblem,
} from "@/lib/calculator";
import { belgradeDate, type CalendarDate, type CalendarMonth } from "@/lib/limits";
import { CURRENCIES, type Currency, formatAmount, formatRate } from "@/lib/money";
import { pluralIndex } from "@/lib/plural";

const STORAGE_KEY = "pausalni-prihodi:kalkulator";
/** The 365-day window settles on month edges: windows ending on the last day of a month. */
const CALC_STOPS = Array.from({ length: MAX_END - MIN_END + 1 }, (_, index) => MIN_END + index);
const BLANK_ROWS = 3;

type Row = CalculatorRow & { key: string };

type Props = {
  content: CalculatorContent;
  primaryActionLabel: string;
  primaryActionNote: string;
  signUp: string;
  overHref: string | null;
  /** The server's date when it rendered the page. */
  referenceDate: CalendarDate;
  /** Rows read from the query string (the form submitted without JavaScript). */
  initialRows: CalculatorRow[];
  initialYear: number | null;
  initialReferenceDay: CalendarDate | null;
  /** The query string held entries: show them, then clean the address. */
  fromQuery: boolean;
};

const ui = calculatorUi;

const withKeys = (rows: CalculatorRow[], start = 0): Row[] => rows.map((row, index) => ({ ...row, key: `r${start + index}` }));

/** The eight latest invoices of the strip's example year. */
function exampleRows(today: CalendarDate): CalculatorRow[] {
  return exampleItems(today)
    .sort((a, b) => (a.date < b.date ? -1 : 1))
    .slice(-8)
    .map((item) =>
      item.foreign
        ? { date: item.date, amount: "1.800", currency: "EUR", rate: "117,2", client: "foreign", countsTowardRolling: false }
        : { date: item.date, amount: formatAmount(item.amountRsd), currency: "RSD", rate: "", client: "domestic", countsTowardRolling: true },
    );
}

export function Calculator(props: Props) {
  const { content, primaryActionLabel, primaryActionNote, signUp, overHref, referenceDate, fromQuery } = props;
  const { labels } = content;

  const [rows, setRows] = useState<Row[]>(() => {
    const given = withKeys(props.initialRows);
    const blanks = Array.from({ length: Math.max(1, BLANK_ROWS - given.length) }, (_, index) => ({
      ...emptyRow(),
      key: `b${index}`,
    }));
    return [...given, ...blanks];
  });
  const nextKey = useRef(100);
  const [referenceDay, setReferenceDay] = useState<CalendarDate>(props.initialReferenceDay ?? referenceDate);
  // The two years on the chart follow the reference day when it is typed, loaded or restored, but
  // not while the 365-day window is moved on the chart: the chart stays put under the pointer.
  const [first, setFirst] = useState<CalendarMonth>(() => firstMonthFor(props.initialReferenceDay ?? referenceDate));
  const chooseDay = useCallback((day: CalendarDate) => {
    setReferenceDay(day);
    setFirst(firstMonthFor(day));
  }, []);
  const [year, setYear] = useState<number>(props.initialYear ?? Number((props.initialReferenceDay ?? referenceDate).slice(0, 4)));
  const [showErrors, setShowErrors] = useState(props.fromQuery);
  const [today, setToday] = useState<CalendarDate>(referenceDate);
  const [announcement, setAnnouncement] = useState("");
  const loaded = useRef(false);
  const announceTimer = useRef(0);

  // The browser's own date and the entries kept in this browser.
  useEffect(() => {
    const today = belgradeDate(new Date());
    setToday(today);
    if (fromQuery) {
      // The entries came in the address: keep them here, and take them out of the address.
      window.history.replaceState(null, "", "/kalkulator");
    } else {
      try {
        const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null") as {
          rows?: CalculatorRow[];
          year?: number;
          referenceDay?: string;
        } | null;
        if (stored?.rows?.length) {
          setRows([...withKeys(stored.rows, 200), { ...emptyRow(), key: "b-stored" }]);
          if (typeof stored.year === "number") setYear(stored.year);
          if (typeof stored.referenceDay === "string" && /^\d{4}-\d{2}-\d{2}$/.test(stored.referenceDay)) {
            chooseDay(stored.referenceDay);
          }
        } else if (!props.initialReferenceDay && today !== referenceDate) {
          chooseDay(today);
          setYear(Number(today.slice(0, 4)));
        }
      } catch {
        // Nothing stored, or storage unavailable.
      }
    }
    loaded.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the entries in this browser only.
  useEffect(() => {
    if (!loaded.current) return;
    const keep = rows
      .filter((row) => !isBlankRow(row))
      .map((row): CalculatorRow => ({
        date: row.date,
        amount: row.amount,
        currency: row.currency,
        rate: row.rate,
        client: row.client,
        countsTowardRolling: row.countsTowardRolling,
      }));
    try {
      if (keep.length) window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ rows: keep, year, referenceDay }));
      else window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Not stored.
    }
  }, [rows, year, referenceDay]);

  const result = useMemo(() => {
    try {
      return calculate({ rows, year, referenceDay });
    } catch {
      return calculate({ rows, year, referenceDay: referenceDate });
    }
  }, [rows, year, referenceDay, referenceDate]);

  // The chart: entries around the reference day.
  const items: StripItem[] = useMemo(
    () =>
      result.rows.flatMap((rowResult, index) =>
        rowResult.amountRsd === null
          ? []
          : [
              {
                id: rows[index].key,
                date: rows[index].date,
                amountRsd: rowResult.amountRsd,
                status: "sent" as const,
                foreign: !rows[index].countsTowardRolling,
              },
            ],
      ),
    [result.rows, rows],
  );
  const frames = useMemo(() => buildFrames(first, today, items), [first, today, items]);

  const readings = {
    year: { ...result.year },
    rolling: { ...result.rolling },
  };

  useEffect(() => {
    if (!loaded.current) return;
    window.clearTimeout(announceTimer.current);
    announceTimer.current = window.setTimeout(() => setAnnouncement(readingsSentence(readings)), 700);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result.year.total, result.rolling.total, result.rolling.end, result.year.year]);

  const update = (key: string, patch: Partial<CalculatorRow>) =>
    setRows((current) =>
      current.map((row) => {
        if (row.key !== key) return row;
        const next = { ...row, ...patch };
        // A foreign currency suggests a foreign client; the client kind sets the 8M flag. Both stay editable.
        if (patch.currency && patch.currency !== row.currency && patch.client === undefined) {
          next.client = patch.currency === "RSD" ? row.client : "foreign";
          next.countsTowardRolling = next.client === "domestic";
        }
        if (patch.client && patch.countsTowardRolling === undefined) next.countsTowardRolling = patch.client === "domestic";
        return next;
      }),
    );

  const addRow = () => setRows((current) => [...current, { ...emptyRow(), key: `n${nextKey.current++}` }]);
  const removeRow = (key: string) =>
    setRows((current) => {
      const rest = current.filter((row) => row.key !== key);
      return rest.length ? rest : [{ ...emptyRow(), key: `n${nextKey.current++}` }];
    });
  const clearAll = () => {
    setRows(Array.from({ length: BLANK_ROWS }, () => ({ ...emptyRow(), key: `n${nextKey.current++}` })));
    setShowErrors(false);
  };
  const loadExample = () => {
    const today = belgradeDate(new Date());
    setRows([...withKeys(exampleRows(today), nextKey.current), { ...emptyRow(), key: `n${nextKey.current + 50}` }]);
    nextKey.current += 100;
    chooseDay(today);
    setYear(Number(today.slice(0, 4)));
    setShowErrors(false);
  };

  // The window moved on the chart: the reference day is the last day of the month it now ends in.
  const onWindow = useCallback((stop: number) => setReferenceDay(windowEndAt(first, Math.round(stop))), [first]);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    // With JavaScript the results are already live; the button only shows what still needs fixing.
    event.preventDefault();
    setShowErrors(true);
    setAnnouncement(readingsSentence(readings));
  };

  const problemText = (problem: RowProblem, row: CalculatorRow) =>
    problem === "date" ? ui.errors.date : problem === "amount" ? ui.errors.amount : fill(ui.errors.rate, { valuta: row.currency });

  // Result sentences
  const pct = (value: number) => `${value}%`;
  const sentences: string[] = [];
  const yearReading = result.year;
  const rollingReading = result.rolling;
  const od = formatDate(rollingReading.start);
  const doDay = formatDate(rollingReading.end);
  sentences.push(fill(ui.results.yearUsed, { godina: year, iznos: `${formatAmount(yearReading.total)} RSD`, procenat: pct(yearReading.percent) }));
  sentences.push(
    yearReading.over > 0
      ? fill(ui.results.yearOver, { godina: year, iznos: `${formatAmount(yearReading.over)} RSD` })
      : fill(ui.results.yearLeft, { iznos: `${formatAmount(yearReading.remaining)} RSD` }),
  );
  const rollingSentences = [
    fill(ui.results.rollingUsed, { od, do: doDay, iznos: `${formatAmount(rollingReading.total)} RSD`, procenat: pct(rollingReading.percent) }),
    rollingReading.over > 0
      ? fill(ui.results.rollingOver, { iznos: `${formatAmount(rollingReading.over)} RSD` })
      : fill(ui.results.rollingLeft, { iznos: `${formatAmount(rollingReading.remaining)} RSD` }),
  ];
  const excludedTemplate = [ui.results.excludedOne, ui.results.excludedFew, ui.results.excludedMany][pluralIndex(result.excluded.count)];
  const outsideTemplate = [ui.results.outsideOne, ui.results.outsideFew, ui.results.outsideMany][pluralIndex(result.outsideYear.count)];
  const hasEntries = result.entries.length > 0;

  return (
    <>
      <section className="calc-top" aria-labelledby="kalkulator-naslov">
        <div className="wrap">
          <div className="page-head">
            <h1 id="kalkulator-naslov" className="h1">
              {content.heading}
            </h1>
            <p className="lead">{content.intro}</p>
            <p className="page-head__note">{content.limitations}</p>
          </div>
          <div className="demo">
            <LimitTiles readings={readings} overHref={overHref} idPrefix="kalkulator" />
            <p className="sr-only" aria-live="polite" aria-atomic="true">
              {announcement}
            </p>
            <MonthChart
              firstMonth={first}
              today={today}
              frames={frames}
              windowEnd={referenceDay}
              stops={CALC_STOPS}
              onWindow={onWindow}
              label={fill(rail.sr.stripOwn, { od: `januara ${first.slice(0, 4)}.`, do: `decembra ${Number(first.slice(0, 4)) + 1}.` })}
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
              <p className="demo__hint">{rail.help.dragPointer}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="wrap calc">
        <form
          className="calc__form"
          method="get"
          action="/kalkulator"
          onSubmit={onSubmit}
          noValidate
          aria-labelledby="kalkulator-fakture"
        >
          <h2 id="kalkulator-fakture" className="h3">
            Fakture
          </h2>
          <div className="calc__globals">
            <div className="calc__field">
              <label htmlFor="calc-do">{ui.fields.referenceDay}</label>
              <input
                id="calc-do"
                className="input"
                type="date"
                name="do"
                value={referenceDay}
                aria-describedby="calc-do-hint"
                onChange={(event) => event.target.value && chooseDay(event.target.value)}
              />
              <p id="calc-do-hint" className="calc__hint">
                {ui.fields.referenceDayHint}
              </p>
            </div>
            <div className="calc__field">
              <label htmlFor="calc-g">{ui.fields.year}</label>
              <input
                id="calc-g"
                className="input"
                type="number"
                name="g"
                inputMode="numeric"
                min={2000}
                max={2100}
                value={year}
                aria-describedby="calc-g-hint"
                onChange={(event) => {
                  const value = Number(event.target.value);
                  if (Number.isInteger(value) && value >= 2000 && value <= 2100) setYear(value);
                }}
              />
              <p id="calc-g-hint" className="calc__hint">
                {ui.fields.yearHint}
              </p>
            </div>
          </div>

          <ol className="calc__rows">
            {rows.map((row, index) => {
              const rowResult = result.rows[index];
              const problems = showErrors && !isBlankRow(row) ? rowResult?.problems ?? [] : [];
              const id = `calc-${row.key}`;
              const errorId = `${id}-errors`;
              const foreignCurrency = row.currency !== "RSD";
              return (
                <li key={row.key} className="calc__row">
                  <fieldset>
                    <legend className="calc__row-title">{fill(ui.fields.row, { broj: index + 1 })}</legend>
                    <div className="calc__cells">
                      <div className="calc__field calc__field--date">
                        <label htmlFor={`${id}-d`}>{labels.entryDate}</label>
                        <input
                          id={`${id}-d`}
                          className="input"
                          type="date"
                          name={`d${index}`}
                          value={row.date}
                          aria-invalid={problems.includes("date") || undefined}
                          aria-describedby={problems.length ? errorId : undefined}
                          onChange={(event) => update(row.key, { date: event.target.value })}
                        />
                      </div>
                      <div className="calc__field calc__field--amount">
                        <label htmlFor={`${id}-a`}>{labels.entryAmount}</label>
                        <input
                          id={`${id}-a`}
                          className="input num"
                          name={`a${index}`}
                          inputMode="decimal"
                          autoComplete="off"
                          placeholder="250.000"
                          value={row.amount}
                          aria-invalid={problems.includes("amount") || undefined}
                          aria-describedby={problems.length ? errorId : undefined}
                          onChange={(event) => update(row.key, { amount: event.target.value })}
                          onBlur={() => setShowErrors(true)}
                        />
                      </div>
                      <div className="calc__field calc__field--currency">
                        <label htmlFor={`${id}-c`}>{ui.fields.currency}</label>
                        <select
                          id={`${id}-c`}
                          className="input input--select"
                          name={`c${index}`}
                          value={row.currency}
                          onChange={(event) => update(row.key, { currency: event.target.value as Currency })}
                        >
                          {CURRENCIES.map((currency) => (
                            <option key={currency} value={currency}>
                              {currency}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="calc__field calc__field--rate">
                        <label htmlFor={`${id}-r`}>{ui.fields.rate}</label>
                        <input
                          id={`${id}-r`}
                          className="input num"
                          name={`r${index}`}
                          inputMode="decimal"
                          autoComplete="off"
                          placeholder={foreignCurrency ? formatRate(117.2) : undefined}
                          value={row.rate}
                          aria-invalid={problems.includes("rate") || undefined}
                          aria-describedby={problems.length ? errorId : undefined}
                          onChange={(event) => update(row.key, { rate: event.target.value })}
                        />
                      </div>
                      <div className="calc__field calc__field--client">
                        <label htmlFor={`${id}-k`}>{ui.fields.client}</label>
                        <select
                          id={`${id}-k`}
                          className="input input--select"
                          name={`k${index}`}
                          value={row.client}
                          onChange={(event) => update(row.key, { client: event.target.value as ClientKind })}
                        >
                          <option value="domestic">{ui.fields.clientDomestic}</option>
                          <option value="foreign">{ui.fields.clientForeign}</option>
                        </select>
                      </div>
                      <div className="calc__field calc__field--flag">
                        <input type="hidden" name={`v${index}`} value="0" />
                        <label className="calc__check">
                          <input
                            type="checkbox"
                            name={`v${index}`}
                            value="1"
                            checked={row.countsTowardRolling}
                            onChange={(event) => update(row.key, { countsTowardRolling: event.target.checked })}
                          />
                          <span>{ui.fields.flag}</span>
                        </label>
                      </div>
                      <button type="button" className="calc__remove js-only" onClick={() => removeRow(row.key)}>
                        {ui.buttons.remove}
                        <span className="sr-only"> {fill(ui.fields.row, { broj: index + 1 })}</span>
                      </button>
                    </div>
                    {problems.length || rowResult?.afterReferenceDay ? (
                      <ul className="calc__errors" id={errorId}>
                        {problems.map((problem) => (
                          <li key={problem}>{problemText(problem, row)}</li>
                        ))}
                        {rowResult?.afterReferenceDay ? <li className="is-note">{ui.errors.afterReferenceDay}</li> : null}
                      </ul>
                    ) : null}
                  </fieldset>
                </li>
              );
            })}
          </ol>

          <div className="calc__buttons">
            <button type="button" className="btn btn--quiet btn--small js-only" onClick={addRow}>
              {labels.addEntry}
            </button>
            <button type="button" className="btn btn--quiet btn--small js-only" onClick={loadExample}>
              {ui.buttons.example}
            </button>
            <button type="button" className="btn btn--quiet btn--small js-only" onClick={clearAll}>
              {ui.buttons.clear}
            </button>
            <button type="submit" className="btn btn--primary btn--small calc__submit">
              {labels.calculate}
            </button>
          </div>
          <div className="calc__notes">
            <p className="js-only">{content.storageNote}</p>
            <noscript>
              <style>{".js-only{display:none!important}"}</style>
              <p>{content.noscript}</p>
            </noscript>
            <p>
              {ui.fields.flagHint} {ui.fields.clientHint}
            </p>
          </div>
        </form>

        <section className="calc__results" aria-labelledby="kalkulator-rezultat">
          <h2 id="kalkulator-rezultat" className="h3">
            Rezultat
          </h2>
          {hasEntries ? (
            <>
              <div className="calc__block">
                <h3 className="calc__block-title">{fill(ui.results.yearHeading, { godina: year })}</h3>
                {sentences.map((sentence) => (
                  <p key={sentence}>{sentence}</p>
                ))}
              </div>
              <div className="calc__block">
                <h3 className="calc__block-title">{fill(ui.results.rollingHeading, { od, do: doDay })}</h3>
                {rollingSentences.map((sentence) => (
                  <p key={sentence}>{sentence}</p>
                ))}
              </div>
              {result.stillAvailable ? (
                <div className="calc__block">
                  <p>{fill(ui.results.canDomestic, { iznos: `${formatAmount(result.stillAvailable.domestic)} RSD` })}</p>
                  <p>{fill(ui.results.canForeign, { iznos: `${formatAmount(result.stillAvailable.foreign)} RSD` })}</p>
                </div>
              ) : null}
              {result.excluded.count > 0 || result.outsideYear.count > 0 ? (
                <div className="calc__block calc__block--quiet">
                  {result.excluded.count > 0 ? (
                    <p>
                      {fill(excludedTemplate, {
                        broj: result.excluded.count,
                        iznos: `${formatAmount(result.excluded.total)} RSD`,
                      })}
                    </p>
                  ) : null}
                  {result.outsideYear.count > 0 ? (
                    <p>{fill(outsideTemplate, { broj: result.outsideYear.count, godina: year })}</p>
                  ) : null}
                </div>
              ) : null}
            </>
          ) : (
            <p className="calc__empty">{ui.results.empty}</p>
          )}
          <div className="calc__cta">
            <p>{content.ctaLine}</p>
            <a className="btn btn--primary" href={signUp}>
              {primaryActionLabel}
              <ArrowMark />
            </a>
            <p className="calc__cta-note">{primaryActionNote}</p>
          </div>
        </section>
      </div>
    </>
  );
}
