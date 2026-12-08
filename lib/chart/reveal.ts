/**
 * A6: reveal state shared by the heat canvases and the animation that drives it.
 * progress 1 = fully drawn (the default: no animation).
 */
export interface HeatReveal {
  set(progress: number): void;
  subscribe(redraw: () => void): () => void;
  /** Opacity multiplier of a cell at the current progress */
  alpha(col: number, row: number): number;
}

/** Share of the timeline one cell takes to fade in */
const FADE = 0.25;

/** Deterministic pseudo-random 0..1 from the cell position */
function hash(col: number, row: number): number {
  let h = Math.imul(col + 1, 374761393) ^ Math.imul(row + 1, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function createHeatReveal(): HeatReveal {
  let progress = 1;
  const listeners = new Set<() => void>();
  return {
    set(next) {
      progress = next;
      listeners.forEach((redraw) => redraw());
    },
    subscribe(redraw) {
      listeners.add(redraw);
      return () => listeners.delete(redraw);
    },
    alpha(col, row) {
      if (progress >= 1) return 1;
      return Math.min(1, Math.max(0, (progress * (1 + FADE) - hash(col, row)) / FADE));
    },
  };
}
