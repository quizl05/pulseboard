import { useSyncExternalStore } from "react";
import {
  HEAT_COLS,
  HEAT_ROWS,
  SCROLL_ALERT_PX_S,
  SCROLL_BUCKET_MS,
  SCROLL_HISTORY_SIZE,
  VELOCITY_HISTORY_SIZE,
} from "./constants";

/* ---------- constants ---------- */

export const TICK_MS = 100;
export { HEAT_COLS, HEAT_ROWS, SCROLL_ALERT_PX_S, SCROLL_BUCKET_MS, SCROLL_HISTORY_SIZE, VELOCITY_HISTORY_SIZE };
export const EVENTS_LIMIT = 20;

/* ---------- types ---------- */

export type SessionEventType = "pointer" | "click" | "hover" | "scroll" | "alert" | "convert";

export interface SessionEvent {
  /** Seconds since session start */
  t: number;
  type: SessionEventType;
  detail: string;
}

export interface SessionState {
  /** Wall-clock start (Date.now()), 0 until tracking starts */
  startedAt: number;
  /** Seconds, one decimal */
  timeOnPage: number;
  /** Total distance scrolled, px (both directions) */
  scrolledPx: number;
  /** Max depth reached, % of the page (0–100) */
  scrollDepth: number;
  /** Current scroll speed, px/s */
  scrollVelocity: number;
  scrollPeak: number;
  /** Last SCROLL_HISTORY_SIZE scroll speeds, px/s, one per SCROLL_BUCKET_MS window (max in it), oldest first; starts as zeros */
  scrollHistory: number[];
  /** Copy of scrollHistory (plus the window in progress) when scrollVelocity first exceeded SCROLL_ALERT_PX_S; null until then, never changes after */
  alertSnapshot: number[] | null;
  clicks: number;
  /** Last pointer position, viewport (client) coords */
  pointer: { x: number; y: number };
  /** Current pointer speed, px/s */
  pointerVelocity: number;
  pointerPeak: number;
  /** Last VELOCITY_HISTORY_SIZE pointer speeds, one per tick, oldest first */
  velocityHistory: number[];
  /** "col_row" → hits, HEAT_COLS × HEAT_ROWS grid over the whole page */
  heat: Record<string, number>;
  currentSection: string | null;
  /** Furthest section reached, index in SECTION_ORDER; -1 until one is detected */
  maxSectionIndex: number;
  /** section → seconds */
  dwell: Record<string, number>;
  /** Last EVENTS_LIMIT events, newest first */
  events: SessionEvent[];
  eventCount: number;
  /** true after first pointer move or scroll */
  isLive: boolean;
  converted: boolean;
}

export function createInitialState(startedAt = 0): SessionState {
  return {
    startedAt,
    timeOnPage: 0,
    scrolledPx: 0,
    scrollDepth: 0,
    scrollVelocity: 0,
    scrollPeak: 0,
    scrollHistory: new Array<number>(SCROLL_HISTORY_SIZE).fill(0),
    alertSnapshot: null,
    clicks: 0,
    pointer: { x: 0, y: 0 },
    pointerVelocity: 0,
    pointerPeak: 0,
    velocityHistory: [],
    heat: {},
    currentSection: null,
    maxSectionIndex: -1,
    dwell: {},
    events: [],
    eventCount: 0,
    isLive: false,
    converted: false,
  };
}

/* ---------- external store ---------- */

const SERVER_SNAPSHOT: SessionState = createInitialState();

let state: SessionState = SERVER_SNAPSHOT;
const listeners = new Set<() => void>();

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getSnapshot(): SessionState {
  return state;
}

export function getServerSnapshot(): SessionState {
  return SERVER_SNAPSHOT;
}

/** Replace the snapshot (immutably) and notify subscribers. */
export function setState(next: SessionState | ((prev: SessionState) => SessionState)): void {
  const value = typeof next === "function" ? next(state) : next;
  if (value === state) return;
  state = value;
  listeners.forEach((l) => l());
}

/** Returns a new state with the event prepended to the log. */
export function withEvent(
  s: SessionState,
  type: SessionEventType,
  detail: string,
  t: number,
): SessionState {
  const event: SessionEvent = { t: Math.round(t * 10) / 10, type, detail };
  return {
    ...s,
    events: [event, ...s.events].slice(0, EVENTS_LIMIT),
    eventCount: s.eventCount + 1,
  };
}

/* ---------- hook ---------- */

export function useSession(): SessionState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/**
 * Subscribe to one derived value; the component re-renders only when it changes.
 * `select` must return a primitive (or a stable reference), not a fresh object.
 * `serverValue`, if given, is used on the server and during hydration instead of
 * select(initial state), e.g. to keep a static design state until the client takes over.
 */
export function useSessionValue<T>(select: (s: SessionState) => T, serverValue?: T): T {
  return useSyncExternalStore(
    subscribe,
    () => select(getSnapshot()),
    () => (serverValue !== undefined ? serverValue : select(getServerSnapshot())),
  );
}
