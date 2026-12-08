/** Plain constants, safe to import from Server and Client Components. */

/** Length of velocityHistory: 120 × 100 ms = 12 s */
export const VELOCITY_HISTORY_SIZE = 120;

/** Attention heat grid over the whole page */
export const HEAT_COLS = 24;
export const HEAT_ROWS = 80;

/** Page sections top to bottom, same order as app/page.tsx (keep in sync) */
export const SECTION_ORDER = ["signal", "attention", "funnel", "alert", "stream", "report", "pricing"] as const;
