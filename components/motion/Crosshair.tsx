"use client";

import { useRef } from "react";
import { useCrosshair } from "@/hooks/useCrosshair";

/**
 * A4: full-screen crosshair + "x 642 · y 418" label at the cursor (useCrosshair).
 * Decorative: aria-hidden, no pointer events, below the session panel (z-50). The system cursor stays.
 */
export function Crosshair() {
  const rootRef = useRef<HTMLDivElement>(null);
  useCrosshair(rootRef);

  return (
    <div ref={rootRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 opacity-0">
      <div data-line="h" className="absolute top-0 left-0 h-px w-full bg-fg/12" />
      <div data-line="v" className="absolute top-0 left-0 h-full w-px bg-fg/12" />
      <span
        data-label
        className="absolute top-0 left-0 font-mono text-[10px] whitespace-nowrap text-muted tabular-nums"
      />
    </div>
  );
}
