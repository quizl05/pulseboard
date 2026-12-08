"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useHeatCanvas } from "@/hooks/useHeatCanvas";
import { documentHeight } from "@/hooks/useSectionBands";
import { SAMPLE_HEAT } from "@/lib/session/sample";

/**
 * Heat cells over the whole document, each at its real place on the page.
 * Rendered into <body> only while enabled (client-only, so no SSR markup).
 */
export function HeatOverlay({ live }: { live: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const inkRef = useRef<HTMLCanvasElement>(null);
  const staticHeat = live ? null : SAMPLE_HEAT;
  useHeatCanvas(ref, { staticHeat, alpha: 0.45, resolution: "grid" });
  // same cells in ink, clipped to the light surfaces, where signal lime would wash out
  useHeatCanvas(inkRef, { staticHeat, alpha: 0.6, resolution: "grid", colorVar: "--color-ink" });

  // keep the overlay as tall as the document, and the ink layer clipped to the paper surface
  useEffect(() => {
    const canvas = ref.current;
    const ink = inkRef.current;
    if (!canvas || !ink) return;
    const paper = document.querySelector<HTMLElement>('[data-heat-surface="paper"]');
    const fit = () => {
      const height = documentHeight();
      canvas.style.height = ink.style.height = `${height}px`;
      if (!paper) {
        ink.style.clipPath = "inset(100%)";
        return;
      }
      const r = paper.getBoundingClientRect(); // the wrapper is never transformed, unlike the card
      const top = r.top + window.scrollY;
      const left = r.left + window.scrollX;
      ink.style.clipPath = `inset(${top}px ${ink.offsetWidth - left - r.width}px ${height - top - r.height}px ${left}px)`;
    };
    const observer = new ResizeObserver(fit);
    observer.observe(document.body);
    if (paper) observer.observe(paper);
    return () => observer.disconnect();
  }, []);

  const LAYER = "pointer-events-none absolute top-0 left-0 z-40 w-full [image-rendering:pixelated]";
  return createPortal(
    <>
      <canvas ref={ref} aria-hidden="true" className={LAYER} />
      <canvas ref={inkRef} aria-hidden="true" data-heat-ink className={LAYER} />
    </>,
    document.body,
  );
}
