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
  useHeatCanvas(ref, { staticHeat: live ? null : SAMPLE_HEAT, alpha: 0.45, resolution: "grid" });

  // keep the overlay as tall as the document
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const fit = () => {
      canvas.style.height = `${documentHeight()}px`;
    };
    const observer = new ResizeObserver(fit);
    observer.observe(document.body);
    return () => observer.disconnect();
  }, []);

  return createPortal(
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute top-0 left-0 z-40 w-full [image-rendering:pixelated]"
    />,
    document.body,
  );
}
