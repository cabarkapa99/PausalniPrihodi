// The example strip's state, the same on every page: where the bracket stands, the amounts the
// visitor changed and the drafts pinned onto the strip. Kept in this browser only (localStorage).
// Pure functions apply it to the example year; the storage helpers are the only side effects.

import { addMonths, type CalendarDate, type CalendarMonth, monthsBetween } from "@/lib/limits";

import {
  endPosition,
  exampleDraftList,
  exampleItems,
  firstMonthFor,
  MIN_END,
  type StripItem,
  windowEndAt,
} from "./model";

export const STORAGE_KEY = "pausalni-prihodi:traka";

export type StoredStrip = {
  /** "today", or the month ("YYYY-MM") whose last day ends the 365-day window. */
  end: string;
  /** Changed amounts by invoice id. */
  amounts: Record<string, number>;
  /** Pinned drafts: draft id -> month. */
  pins: Record<string, CalendarMonth>;
};

export type ExampleState = {
  items: StripItem[];
  /** Drafts still hanging on their pins. */
  hanging: string[];
  /** Where the bracket's right edge stands (one of `stops`). */
  stop: number;
  /** The visitor left the bracket here on an earlier visit. */
  stopped: boolean;
};

const EPSILON = 1e-9;

/**
 * Where the example bracket may settle: the frame edges from the twelfth to the end of last month,
 * and today. The 365 days ending today come first; dragging shows any earlier 365 days.
 */
export function exampleStops(today: CalendarDate): number[] {
  const first = firstMonthFor(today);
  const currentIndex = monthsBetween(first, today.slice(0, 7));
  const stops: number[] = [];
  for (let edge = MIN_END; edge <= currentIndex; edge++) stops.push(edge);
  const todayStop = endPosition(first, today);
  if (stops.length === 0 || todayStop > stops[stops.length - 1] + EPSILON) stops.push(todayStop);
  return stops;
}

/** The last day of the window whose right edge is at `stop`. */
export function windowEndForStop(today: CalendarDate, stop: number): CalendarDate {
  const first = firstMonthFor(today);
  if (Math.abs(stop - endPosition(first, today)) < EPSILON) return today;
  return windowEndAt(first, Math.round(stop));
}

/** The stored form of a bracket position. */
export function storedEnd(today: CalendarDate, stop: number): string {
  const first = firstMonthFor(today);
  if (Math.abs(stop - endPosition(first, today)) < EPSILON) return "today";
  return addMonths(first, Math.round(stop) - 1);
}

export function pinnedItem(draftId: string, month: CalendarMonth, today: CalendarDate): StripItem | null {
  const draft = exampleDraftList().find((entry) => entry.id === draftId);
  if (!draft || month > today.slice(0, 7)) return null;
  return {
    id: `pin-${draft.id}`,
    date: month === today.slice(0, 7) ? today : `${month}-15`,
    amountRsd: draft.amountRsd,
    status: "sent",
    foreign: draft.foreign,
    pinned: true,
  };
}

/** The example year as the visitor left it, or as it starts. */
export function applyStored(today: CalendarDate, stored: StoredStrip | null): ExampleState {
  const stops = exampleStops(today);
  const base = exampleItems(today);
  const first = firstMonthFor(today);
  const defaultStop = stops[stops.length - 1];
  if (!stored) {
    return { items: base, hanging: exampleDraftList().map((draft) => draft.id), stop: defaultStop, stopped: false };
  }

  const items = base.map((item) =>
    typeof stored.amounts?.[item.id] === "number" && stored.amounts[item.id] > 0
      ? { ...item, amountRsd: stored.amounts[item.id] }
      : item,
  );
  const hanging: string[] = [];
  for (const draft of exampleDraftList()) {
    const month = stored.pins?.[draft.id];
    const pinned = month ? pinnedItem(draft.id, month, today) : null;
    if (pinned) {
      const amount = stored.amounts?.[pinned.id];
      items.push(typeof amount === "number" && amount > 0 ? { ...pinned, amountRsd: amount } : pinned);
    } else hanging.push(draft.id);
  }

  let stop = defaultStop;
  let stopped = false;
  if (stored.end && stored.end !== "today" && /^\d{4}-\d{2}$/.test(stored.end)) {
    const edge = monthsBetween(first, stored.end) + 1;
    const match = stops.find((candidate) => Math.abs(candidate - edge) < EPSILON);
    if (match !== undefined) {
      stop = match;
      stopped = true;
    }
  }
  return { items, hanging, stop, stopped };
}

export function readStored(): StoredStrip | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<StoredStrip>;
    return {
      end: typeof value.end === "string" ? value.end : "today",
      amounts: value.amounts && typeof value.amounts === "object" ? value.amounts : {},
      pins: value.pins && typeof value.pins === "object" ? value.pins : {},
    };
  } catch {
    return null;
  }
}

export function writeStored(value: StoredStrip | null) {
  try {
    if (value) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage unavailable (private mode): the strip still works for this visit.
  }
}
