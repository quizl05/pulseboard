import {
  HEAT_COLS,
  HEAT_ROWS,
  SCROLL_ALERT_PX_S,
  SCROLL_BUCKET_MS,
  SCROLL_HISTORY_SIZE,
  TICK_MS,
  VELOCITY_HISTORY_SIZE,
  createInitialState,
  getSnapshot,
  setState,
  withEvent,
  type SessionEventType,
  type SessionState,
} from "./store";
import { SECTION_ORDER } from "./constants";

const IDLE_PAUSE_MS = 3000;
const HEAT_IDLE_MS = 5000; // pointer idle longer than this stops adding heat
const HOVER_MIN_MS = 300; // dwell on a [data-track-hover] element before it is logged
const HOVER_REPEAT_MS = 5000; // at most one hover event per element in this period

/* ---------- mutable tracker state (never rendered directly) ---------- */

let running = false;
let intervalId: ReturnType<typeof setInterval> | null = null;

let t0 = 0; // performance.now() at start
let lastTick = 0;

// pointer
let px = 0;
let py = 0;
let hasPointer = false;
let lastTickPx = 0;
let lastTickPy = 0;
let lastMoveAt = 0; // performance.now() of last move, 0 = never

// scroll
let lastScrollY = 0;
let scrollAccum = 0; // px scrolled since last tick (abs)
let lastTickScrollY = 0;
let didScroll = false;
let alertFired = false;
let bucketStart = 0; // performance.now() at the start of the current scroll-history window
let bucketMax = 0; // max scroll velocity of the ticks in the current window

// hover over [data-track-hover]
let hoverEl: HTMLElement | null = null;
let hoverTimer: ReturnType<typeof setTimeout> | null = null;
let hoverLoggedAt = new WeakMap<HTMLElement, number>();

// events raised between ticks
let pendingEvents: { type: SessionEventType; detail: string; at: number }[] = [];
let pendingClicks = 0;

const elapsed = (at = performance.now()) => (at - t0) / 1000;

/* ---------- helpers ---------- */

/** Heat cell "col_row" for a viewport point, relative to the whole document (pageX / scrollWidth, pageY / scrollHeight). */
function heatCell(clientX: number, clientY: number): string {
  const doc = document.documentElement;
  const w = Math.max(doc.scrollWidth, 1);
  const h = Math.max(doc.scrollHeight, 1);
  const col = Math.min(HEAT_COLS - 1, Math.max(0, Math.floor(((clientX + window.scrollX) / w) * HEAT_COLS)));
  const row = Math.min(HEAT_ROWS - 1, Math.max(0, Math.floor(((clientY + window.scrollY) / h) * HEAT_ROWS)));
  return `${col}_${row}`;
}

function registerMove(x: number, y: number) {
  const now = performance.now();
  if (lastMoveAt === 0) {
    queueEvent("pointer", "first movement recorded", now);
  } else if (now - lastMoveAt > IDLE_PAUSE_MS) {
    queueEvent("pointer", `moved again after ${Math.round((now - lastMoveAt) / 1000)} s`, now);
  }
  lastMoveAt = now;
  px = x;
  py = y;
  if (!hasPointer) {
    hasPointer = true;
    lastTickPx = x;
    lastTickPy = y;
  }
}

function queueEvent(type: SessionEventType, detail: string, at = performance.now()) {
  pendingEvents.push({ type, detail, at });
}

const sectionIndex = (id: string | null) =>
  id ? (SECTION_ORDER as readonly string[]).indexOf(id) : -1;

/** Section whose box contains the vertical middle of the viewport. */
function detectSection(): string | null {
  const mid = window.innerHeight / 2;
  const nodes = document.querySelectorAll<HTMLElement>("[data-section]");
  for (const el of nodes) {
    const r = el.getBoundingClientRect();
    if (r.top <= mid && r.bottom > mid) return el.dataset.section ?? null;
  }
  return null;
}

function computeDepth(): number {
  const doc = document.documentElement;
  const total = doc.scrollHeight;
  if (total <= 0) return 0;
  return Math.min(100, Math.round(((window.scrollY + window.innerHeight) / total) * 100));
}

function clickLabel(target: EventTarget | null): string {
  const el = target instanceof Element ? target : null;
  const control = el?.closest("button, a, [role='button']");
  const text = control?.textContent?.trim().replace(/\s+/g, " ");
  // Decorative trailing arrow is not part of the label.
  if (text) return `“${text.replace(/\s*→$/, "").slice(0, 40)}”`;
  const section = el?.closest<HTMLElement>("[data-section]")?.dataset.section;
  return section ? `in ${section}` : "on page";
}

function setHover(el: HTMLElement | null) {
  if (el === hoverEl) return; // moving between children keeps the timer
  if (hoverTimer !== null) clearTimeout(hoverTimer);
  hoverTimer = null;
  hoverEl = el;
  if (!el) return;
  hoverTimer = setTimeout(() => {
    const now = performance.now();
    if (now - (hoverLoggedAt.get(el) ?? -Infinity) < HOVER_REPEAT_MS) return;
    hoverLoggedAt.set(el, now);
    queueEvent("hover", el.dataset.trackHover ?? "", now);
  }, HOVER_MIN_MS);
}

/* ---------- listeners ---------- */

// Mouse and pen only: a tap is not a hover.
function onPointerOver(e: PointerEvent) {
  if (e.pointerType === "touch") return;
  setHover(e.target instanceof Element ? e.target.closest<HTMLElement>("[data-track-hover]") : null);
}

function onPointerOut(e: PointerEvent) {
  if (e.relatedTarget === null) setHover(null); // left the window
}

function onMouseMove(e: MouseEvent) {
  registerMove(e.clientX, e.clientY);
}

function onPointerDown(e: PointerEvent) {
  // Touch devices: taps stand in for the cursor.
  if (e.pointerType !== "mouse") registerMove(e.clientX, e.clientY);
}

function onClick(e: MouseEvent) {
  pendingClicks += 1;
  queueEvent("click", clickLabel(e.target));
  if (e.target instanceof Element && e.target.closest('[data-cta="trial"]')) {
    markConverted("trial started");
  }
}

function onScroll() {
  const y = window.scrollY;
  scrollAccum += Math.abs(y - lastScrollY);
  lastScrollY = y;
  didScroll = true;
}

/* ---------- tick: the only place that writes to the store ---------- */

function tick() {
  const now = performance.now();
  const dt = Math.max((now - lastTick) / 1000, 0.001);
  lastTick = now;

  const scrollY = window.scrollY;
  const scrollVelocity = Math.round(Math.abs(scrollY - lastTickScrollY) / dt);
  lastTickScrollY = scrollY;

  const pointerVelocity = hasPointer ? Math.round(Math.hypot(px - lastTickPx, py - lastTickPy) / dt) : 0;
  lastTickPx = px;
  lastTickPy = py;

  // Scroll history: a tick's velocity counts toward the window it ends in; each window that closes pushes its max.
  // A throttled tick (background tab) can span several windows: the extra ones get its average velocity.
  bucketMax = Math.max(bucketMax, scrollVelocity);
  const closed = Math.floor((now - bucketStart) / SCROLL_BUCKET_MS);
  const pushed: number[] = [];
  if (closed > 0) {
    pushed.push(bucketMax);
    for (let i = 1; i < Math.min(closed, SCROLL_HISTORY_SIZE); i++) pushed.push(scrollVelocity);
    bucketStart += closed * SCROLL_BUCKET_MS;
    bucketMax = 0;
  }
  const openBucket = bucketMax; // window in progress (0 if one just closed)

  const section = detectSection();

  // Heat = time: +1 per tick in the cursor cell, unless idle for more than HEAT_IDLE_MS.
  const heatKey = hasPointer && now - lastMoveAt < HEAT_IDLE_MS ? heatCell(px, py) : null;

  setState((prev) => {
    let s: SessionState = {
      ...prev,
      timeOnPage: Math.round(elapsed(now) * 10) / 10,
      scrolledPx: prev.scrolledPx + Math.round(scrollAccum),
      scrollDepth: Math.max(prev.scrollDepth, computeDepth()),
      scrollVelocity,
      scrollPeak: Math.max(prev.scrollPeak, scrollVelocity),
      scrollHistory: pushed.length
        ? [...prev.scrollHistory, ...pushed].slice(-SCROLL_HISTORY_SIZE)
        : prev.scrollHistory,
      clicks: prev.clicks + pendingClicks,
      pointer: hasPointer && (px !== prev.pointer.x || py !== prev.pointer.y) ? { x: px, y: py } : prev.pointer,
      pointerVelocity,
      pointerPeak: Math.max(prev.pointerPeak, pointerVelocity),
      velocityHistory: [...prev.velocityHistory, pointerVelocity].slice(-VELOCITY_HISTORY_SIZE),
      isLive: prev.isLive || lastMoveAt !== 0 || didScroll,
      currentSection: section,
      maxSectionIndex: Math.max(prev.maxSectionIndex, sectionIndex(section)),
    };

    if (heatKey) {
      s.heat = { ...prev.heat, [heatKey]: (prev.heat[heatKey] ?? 0) + 1 };
    }

    if (section) {
      s.dwell = { ...prev.dwell, [section]: Math.round(((prev.dwell[section] ?? 0) + dt) * 10) / 10 };
    }

    for (const ev of pendingEvents) s = withEvent(s, ev.type, ev.detail, elapsed(ev.at));

    // Skip the initial assignment on load; log only real transitions.
    if (section && prev.currentSection !== null && section !== prev.currentSection) {
      s = withEvent(s, "scroll", `reached section · ${section}`, elapsed(now));
    }

    if (!alertFired && scrollVelocity > SCROLL_ALERT_PX_S) {
      alertFired = true;
      // If the spike's window is still open it is not in scrollHistory yet: append it to the copy.
      s.alertSnapshot = pushed.length
        ? [...s.scrollHistory]
        : [...s.scrollHistory, openBucket].slice(-SCROLL_HISTORY_SIZE);
      s = withEvent(s, "alert", "scroll velocity spike", elapsed(now));
    }

    return s;
  });

  scrollAccum = 0;
  pendingClicks = 0;
  pendingEvents = [];
}

/* ---------- public API ---------- */

export function startTracking(): void {
  if (running || typeof window === "undefined") return;
  running = true;

  t0 = performance.now();
  lastTick = t0;
  hasPointer = false;
  lastMoveAt = 0;
  lastScrollY = lastTickScrollY = window.scrollY;
  scrollAccum = 0;
  didScroll = false;
  alertFired = false;
  bucketStart = t0;
  bucketMax = 0;
  pendingEvents = [];
  pendingClicks = 0;
  hoverLoggedAt = new WeakMap();

  setState(createInitialState(Date.now()));

  const opts: AddEventListenerOptions = { passive: true };
  window.addEventListener("mousemove", onMouseMove, opts);
  window.addEventListener("pointerdown", onPointerDown, opts);
  // Capture: read the control's label before its own handler can change it.
  window.addEventListener("click", onClick, { passive: true, capture: true });
  window.addEventListener("scroll", onScroll, opts);
  window.addEventListener("pointerover", onPointerOver, opts);
  window.addEventListener("pointerout", onPointerOut, opts);

  intervalId = setInterval(tick, TICK_MS);
}

export function stopTracking(): void {
  if (!running) return;
  running = false;

  window.removeEventListener("mousemove", onMouseMove);
  window.removeEventListener("pointerdown", onPointerDown);
  window.removeEventListener("click", onClick, { capture: true });
  window.removeEventListener("scroll", onScroll);
  window.removeEventListener("pointerover", onPointerOver);
  window.removeEventListener("pointerout", onPointerOut);
  setHover(null);

  if (intervalId !== null) clearInterval(intervalId);
  intervalId = null;
}

/** Mark the session as converted (e.g. CTA pressed). Idempotent. */
export function markConverted(detail = "trial started"): void {
  if (getSnapshot().converted) return;
  const at = running ? elapsed() : 0;
  // Flush queued events first, so the click that converted is logged before the conversion.
  const queued = pendingEvents;
  pendingEvents = [];
  setState((prev) => {
    let s: SessionState = { ...prev, converted: true };
    for (const ev of queued) s = withEvent(s, ev.type, ev.detail, elapsed(ev.at));
    return withEvent(s, "convert", detail, at);
  });
}
