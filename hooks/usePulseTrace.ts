import { useEffect, type RefObject } from "react";
import { cssColorToRgb } from "@/lib/chart/color";
import { toY } from "@/lib/chart/trace";
import { VELOCITY_HISTORY_SIZE } from "@/lib/session/constants";
import { TICK_MS, getSnapshot, subscribe } from "@/lib/session/store";

/**
 * A1: live pulse line on a canvas, oscilloscope style.
 *
 * - Before the visitor goes live: draws `sample` once (and on resize).
 * - Live: rAF loop, the trace slides right→left between store ticks
 *   (interpolated, so no 100 ms jumps), glow + phosphor trail + head square.
 * - Reduced motion: no interpolation, no trail, redraw only on store ticks.
 * - The loop pauses while the plot is off screen or the tab is hidden.
 * No React state: the store is read through subscribe(), the canvas is drawn imperatively.
 */

const MAX = 3000; // px/s at the top grid line
const VB_H = 340; // same vertical mapping as the SVG grid (lib/chart/trace.ts)
/** Canvas extends this far (CSS px) past the plot box, so glow and head aren't clipped */
export const TRACE_BLEED = 12;
const TRAIL_POINTS = 18;

/** Last VELOCITY_HISTORY_SIZE values, left-padded with zeros */
function pad(history: number[]): number[] {
  if (history.length >= VELOCITY_HISTORY_SIZE) return history.slice(-VELOCITY_HISTORY_SIZE);
  return [...new Array<number>(VELOCITY_HISTORY_SIZE - history.length).fill(0), ...history];
}

export function usePulseTrace(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  /** SSR / no-JS fallback line, hidden once the canvas has drawn */
  fallbackRef: RefObject<SVGPolylineElement | null>,
  sample: number[],
): void {
  useEffect(() => {
    const canvas = canvasRef.current;
    const plot = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !plot || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sig = cssColorToRgb(ctx, getComputedStyle(canvas).getPropertyValue("--color-signal").trim());
    const rgba = (a: number) => `rgba(${sig}, ${a})`;

    let w = 0; // plot size, CSS px
    let h = 0;
    let dpr = 1;
    let snap = getSnapshot();
    let live = snap.isLive;
    let history = pad(snap.velocityHistory);
    let dropped = history[0]; // value that just slid off the left edge
    let tickAt = performance.now();
    let onScreen = true;
    let raf = 0;

    const animated = () => !reduced.matches;
    const shouldRun = () => live && animated() && onScreen && !document.hidden;

    function draw(p: number) {
      if (!ctx || !canvas || w === 0 || h === 0) return;
      const B = TRACE_BLEED;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w + 2 * B, h + 2 * B);

      const data = live ? history : sample;
      const n = data.length;
      if (n < 2) return;
      const step = w / (n - 1);
      // live: at p=0 the newest point sits one step past the right edge and slides in
      const shift = live ? (1 - p) * step : 0;
      const xAt = (i: number) => B + i * step + shift;
      const yAt = (v: number) => B + (toY(v, MAX, VB_H) / VB_H) * h;

      ctx.save();
      ctx.beginPath();
      ctx.rect(B, 0, w, h + 2 * B); // clip horizontally to the plot, let the glow breathe vertically
      ctx.clip();

      ctx.lineJoin = "round";
      ctx.lineCap = "round";

      // main trace
      ctx.beginPath();
      if (live) ctx.moveTo(xAt(-1), yAt(dropped));
      data.forEach((v, i) => (i === 0 && !live ? ctx.moveTo(xAt(i), yAt(v)) : ctx.lineTo(xAt(i), yAt(v))));
      if (live) {
        const grad = ctx.createLinearGradient(B, 0, B + w, 0);
        grad.addColorStop(0, rgba(0.55));
        grad.addColorStop(0.8, rgba(0.9));
        grad.addColorStop(1, rgba(1));
        ctx.strokeStyle = grad;
      } else {
        ctx.strokeStyle = rgba(1);
      }
      ctx.lineWidth = 1.75;
      ctx.shadowColor = rgba(0.75);
      ctx.shadowBlur = 6 * dpr; // shadowBlur ignores the transform
      ctx.stroke();

      // phosphor trail: the freshest stretch glows wider
      if (live && animated()) {
        const from = n - TRAIL_POINTS;
        const trail = ctx.createLinearGradient(xAt(from), 0, B + w, 0);
        trail.addColorStop(0, rgba(0));
        trail.addColorStop(1, rgba(0.3));
        ctx.beginPath();
        for (let i = from; i < n; i++) {
          if (i === from) ctx.moveTo(xAt(i), yAt(data[i]));
          else ctx.lineTo(xAt(i), yAt(data[i]));
        }
        ctx.strokeStyle = trail;
        ctx.lineWidth = 5;
        ctx.shadowBlur = 14 * dpr;
        ctx.stroke();
      }
      ctx.restore();

      // head: value where the trace crosses the right edge
      const head = live ? data[n - 2] + (data[n - 1] - data[n - 2]) * p : data[n - 1];
      ctx.fillStyle = rgba(1);
      ctx.shadowColor = rgba(0.75);
      ctx.shadowBlur = 6 * dpr;
      ctx.fillRect(B + w - 4, yAt(head) - 4, 8, 8);
      ctx.shadowBlur = 0;

      if (fallbackRef.current) fallbackRef.current.style.display = "none";
    }

    const progress = () => (animated() ? Math.min(1, (performance.now() - tickAt) / TICK_MS) : 1);

    function frame() {
      raf = 0;
      if (!shouldRun()) return;
      draw(progress());
      raf = requestAnimationFrame(frame);
    }

    function sync() {
      if (shouldRun()) {
        if (!raf) raf = requestAnimationFrame(frame);
      } else {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        if (onScreen && !document.hidden) draw(progress());
      }
    }

    const unsubscribe = subscribe(() => {
      const next = getSnapshot();
      if (!live && !next.isLive) {
        // still showing the static sample: keep history current, nothing to redraw
        history = pad(next.velocityHistory);
        snap = next;
        return;
      }
      if (next.velocityHistory !== snap.velocityHistory) {
        dropped = history[0];
        history = pad(next.velocityHistory);
        tickAt = performance.now();
      }
      live = next.isLive;
      snap = next;
      sync(); // not animating (reduced motion / sample): sync() redraws once per tick
    });

    const resize = new ResizeObserver(([entry]) => {
      w = entry.contentRect.width;
      h = entry.contentRect.height;
      dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round((w + 2 * TRACE_BLEED) * dpr);
      canvas.height = Math.round((h + 2 * TRACE_BLEED) * dpr);
      draw(progress());
    });
    resize.observe(plot);

    const visibility = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    visibility.observe(plot);

    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);

    return () => {
      unsubscribe();
      resize.disconnect();
      visibility.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", sync);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [canvasRef, fallbackRef, sample]);
}
