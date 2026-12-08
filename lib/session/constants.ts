/** Plain constants, safe to import from Server and Client Components. */

/** Length of velocityHistory: 120 × 100 ms = 12 s */
export const VELOCITY_HISTORY_SIZE = 120;

/** Scroll speed for the alert histogram: one value per SCROLL_BUCKET_MS window (max of the ticks in it), last 40 = 10 s */
export const SCROLL_BUCKET_MS = 250;
export const SCROLL_HISTORY_SIZE = 40;

/**
 * Alert rule: scroll velocity above this, px/s.
 * Measured (Playwright, 100 ms ticks): reading (1 notch / 250 ms) peaks ~600 with Lenis, ~1150 native;
 * a wheel flick peaks 2400–4000. Lenis smooths a flick to roughly its average input rate, so 2500 missed slow flicks.
 */
export const SCROLL_ALERT_PX_S = 1500;

/** Attention heat grid over the whole page */
export const HEAT_COLS = 24;
export const HEAT_ROWS = 80;

/** Page sections top to bottom, same order as app/page.tsx (keep in sync) */
export const SECTION_ORDER = ["signal", "attention", "funnel", "alert", "stream", "report", "pricing"] as const;
