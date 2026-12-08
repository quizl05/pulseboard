import { HEAT_COLS, HEAT_ROWS } from "@/lib/session/constants";

/**
 * Paint a HEAT_COLS × HEAT_ROWS heat grid over the whole canvas buffer (device pixels).
 * Cell opacity: (0.18 + 0.82·√(v/max)) × alphaScale. Edges snap to whole pixels, so
 * neighbouring cells meet without hairline seams.
 */
export function drawHeat(
  ctx: CanvasRenderingContext2D,
  heat: Record<string, number>,
  alphaScale: number,
  rgb: string,
  /** Per-cell opacity multiplier (A6 reveal) */
  cellAlpha?: (col: number, row: number) => number,
): void {
  const { width, height } = ctx.canvas;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, width, height);

  let max = 1;
  for (const key in heat) if (heat[key] > max) max = heat[key];

  for (const key in heat) {
    const [col, row] = key.split("_").map(Number);
    const x0 = Math.round((col * width) / HEAT_COLS);
    const x1 = Math.round(((col + 1) * width) / HEAT_COLS);
    const y0 = Math.round((row * height) / HEAT_ROWS);
    const y1 = Math.round(((row + 1) * height) / HEAT_ROWS);
    ctx.fillStyle = `rgba(${rgb}, ${(0.18 + 0.82 * Math.sqrt(heat[key] / max)) * alphaScale * (cellAlpha?.(col, row) ?? 1)})`;
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  }
}
