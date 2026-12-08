import { HEAT_COLS, HEAT_ROWS, VELOCITY_HISTORY_SIZE } from "./constants";
// type-only: erased at build, so Server Components can still import this file
import type { SessionEvent } from "./store";

/**
 * Static stand-in for velocityHistory before the visitor goes live.
 * Deterministic (no Math.random) and rounded to integers, so server and
 * client render the same markup.
 */
const BURSTS = [
  { center: 22.4, width: 6, amp: 1500 },
  { center: 49.6, width: 4, amp: 2400 },
  { center: 76.8, width: 10, amp: 900 },
  { center: 104.8, width: 5, amp: 1900 },
];

function sampleAt(i: number): number {
  let v = 0;
  for (const { center, width, amp } of BURSTS) {
    v += amp * Math.exp(-((i - center) ** 2) / (2 * width ** 2));
  }
  // light ripple, baseline keeps it above zero
  v += 70 + 35 * Math.sin(i * 0.55) + 20 * Math.sin(i * 1.7);
  return Math.round(Math.min(3000, Math.max(0, v)));
}

export const SAMPLE_VELOCITY: number[] = Array.from({ length: VELOCITY_HISTORY_SIZE }, (_, i) =>
  sampleAt(i),
);

/** [col, row, weight] */
const HEAT_CLUSTERS = [
  [5, 3, 30],
  [12, 5, 16],
  [4, 15, 22],
  [17, 18, 34],
  [9, 29, 18],
  [3, 46, 20],
  [14, 58, 12],
  [11, 72, 14],
  [18, 74, 26],
];
const HEAT_RADIUS = 2;

function buildSampleHeat(): Record<`${number}_${number}`, number> {
  const heat: Record<`${number}_${number}`, number> = {};
  for (const [col, row, weight] of HEAT_CLUSTERS) {
    // diamond: cells within Manhattan distance HEAT_RADIUS, minus weight/4 per step
    for (let dc = -HEAT_RADIUS; dc <= HEAT_RADIUS; dc++) {
      for (let dr = -HEAT_RADIUS; dr <= HEAT_RADIUS; dr++) {
        const dist = Math.abs(dc) + Math.abs(dr);
        const v = weight - (dist * weight) / 4;
        const c = col + dc;
        const r = row + dr;
        if (dist > HEAT_RADIUS || v <= 0 || c < 0 || c >= HEAT_COLS || r < 0 || r >= HEAT_ROWS) continue;
        heat[`${c}_${r}`] = (heat[`${c}_${r}`] ?? 0) + v;
      }
    }
  }
  return heat;
}

export const SAMPLE_HEAT = buildSampleHeat();

/** Scroll speed history (px/s) for the alert section: ripple with one spike around i = 27 */
export const SAMPLE_SCROLL_HIST: number[] = Array.from({ length: 40 }, (_, i) =>
  Math.round(200 + 4600 * Math.exp(-(((i - 27) / 4) ** 2)) + 500 * Math.abs(Math.sin(i))),
);

export const SAMPLE_SCROLL_PEAK = 4820;

/** Newest first, like events in the store; t is seconds since session start */
export const SAMPLE_EVENTS: SessionEvent[] = [
  { t: 41.2, type: "click", detail: "“Start free trial”" },
  { t: 38.0, type: "hover", detail: "pricing · Lab" },
  { t: 31.7, type: "scroll", detail: "reached section · pricing" },
  { t: 24.9, type: "scroll", detail: "reached section · alert" },
  { t: 23.1, type: "alert", detail: "scroll velocity spike" },
  { t: 19.4, type: "pointer", detail: "moved again after 4 s" },
  { t: 12.8, type: "scroll", detail: "reached section · funnel" },
  { t: 8.3, type: "click", detail: "in attention" },
  { t: 3.6, type: "scroll", detail: "reached section · attention" },
  { t: 0.9, type: "pointer", detail: "first movement recorded" },
];

export const SAMPLE_REPORT = {
  time: "00:41",
  scrolledPx: 6320,
  clicks: 3,
  conversion: "0%",
  /** section → seconds */
  dwell: { signal: 11, attention: 9, funnel: 7, alert: 2, stream: 8, report: 3, pricing: 4 },
  verdict: "A skimmer. Fast through the middle, slower where the numbers were about you.",
};
