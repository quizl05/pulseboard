import { useEffect, type RefObject } from "react";
import { cssColorToRgb } from "@/lib/chart/color";
import { drawHeat } from "@/lib/chart/heat";
import type { HeatReveal } from "@/lib/chart/reveal";
import { HEAT_COLS, HEAT_ROWS } from "@/lib/session/constants";
import { getSnapshot, subscribe } from "@/lib/session/store";

/** Live redraws at most twice a second */
const MIN_INTERVAL_MS = 500;

interface HeatCanvasOptions {
  /** Static grid (sample); null = live heat from the store */
  staticHeat: Record<string, number> | null;
  /** Multiplies every cell's opacity */
  alpha?: number;
  /**
   * "fit": buffer = CSS size × devicePixelRatio (the attention map).
   * "grid": 1 px per cell, stretched by CSS with image-rendering: pixelated (page overlay:
   * a document-sized buffer would be huge, and solid cells lose nothing).
   */
  resolution?: "fit" | "grid";
  /** CSS custom property with the cell color */
  colorVar?: string;
  /** A6: per-cell fade-in; redraws on every progress change */
  reveal?: HeatReveal;
}

/**
 * Draws a heat grid on a canvas imperatively: no React state per update.
 * Live data is read via subscribe(), throttled, and only drawn while the canvas
 * is in the viewport; a skipped update is drawn when it scrolls back in.
 */
export function useHeatCanvas(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  { staticHeat, alpha = 1, resolution = "fit", colorVar = "--color-signal", reveal }: HeatCanvasOptions,
): void {
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const rgb = cssColorToRgb(ctx, getComputedStyle(canvas).getPropertyValue(colorVar).trim());
    let heat = staticHeat ?? getSnapshot().heat;
    let visible = false;
    let dirty = true;
    let lastDraw = -Infinity;
    let timer: ReturnType<typeof setTimeout> | null = null;

    function draw() {
      timer = null;
      if (!visible || !ctx) {
        dirty = true;
        return;
      }
      drawHeat(ctx, heat, alpha, rgb, reveal?.alpha);
      lastDraw = performance.now();
      dirty = false;
    }

    function request() {
      if (!visible) {
        dirty = true;
        return;
      }
      if (timer) return;
      const wait = MIN_INTERVAL_MS - (performance.now() - lastDraw);
      if (wait <= 0) draw();
      else timer = setTimeout(draw, wait);
    }

    let resize: ResizeObserver | null = null;
    if (resolution === "grid") {
      canvas.width = HEAT_COLS;
      canvas.height = HEAT_ROWS;
    } else {
      resize = new ResizeObserver(([entry]) => {
        const dpr = window.devicePixelRatio || 1;
        canvas.width = Math.round(entry.contentRect.width * dpr);
        canvas.height = Math.round(entry.contentRect.height * dpr);
        draw(); // resizing clears the buffer: redraw now, outside the throttle
      });
      resize.observe(canvas);
    }

    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && dirty) draw();
    });
    view.observe(canvas);

    // reveal frames bypass the throttle
    const unreveal = reveal?.subscribe(() => {
      if (visible) draw();
      else dirty = true;
    });

    const unsubscribe = staticHeat
      ? () => {}
      : subscribe(() => {
          const next = getSnapshot().heat;
          if (next === heat) return;
          heat = next;
          request();
        });

    return () => {
      unsubscribe();
      unreveal?.();
      resize?.disconnect();
      view.disconnect();
      if (timer) clearTimeout(timer);
    };
  }, [canvasRef, staticHeat, alpha, resolution, colorVar, reveal]);
}
