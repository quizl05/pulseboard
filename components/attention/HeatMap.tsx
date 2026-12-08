"use client";

import { useRef } from "react";
import { useHeatCanvas } from "@/hooks/useHeatCanvas";
import { useHeatReveal } from "@/hooks/useHeatReveal";
import { useThrottledLabel } from "@/hooks/useThrottledLabel";
import { useSectionBands, type SectionBand } from "@/hooks/useSectionBands";
import { HEAT_COLS, HEAT_ROWS } from "@/lib/session/constants";
import { SAMPLE_HEAT } from "@/lib/session/sample";

interface HeatMapProps {
  /** Show live heat instead of the sample (crossfade) */
  live: boolean;
  /** Section the visitor has spent most time in */
  dwell: string;
  /** Band layout for the server / first render; measured from the page afterwards */
  fallbackBands: SectionBand[];
}

const FADE = "transition-opacity duration-300 motion-reduce:transition-none";

export function HeatMap({ live, dwell, fallbackBands }: HeatMapProps) {
  const label = useThrottledLabel(
    `Heat map of cursor attention down this page, ${live ? `this session, longest dwell in ${dwell}` : "sample data"}`,
  );
  const sampleRef = useRef<HTMLCanvasElement>(null);
  const liveRef = useRef<HTMLCanvasElement>(null);
  const reveal = useHeatReveal(sampleRef); // before the canvases: their first draw is already hidden
  useHeatCanvas(sampleRef, { staticHeat: SAMPLE_HEAT, reveal });
  useHeatCanvas(liveRef, { staticHeat: null, reveal });
  const bands = useSectionBands(fallbackBands);

  return (
    <figure className="min-w-0 flex-[0_1_560px] max-lg:basis-full">
      <div
        role="img"
        aria-label={label}
        className="relative h-[700px] overflow-hidden border border-fg/50"
      >
        <canvas
          ref={sampleRef}
          aria-hidden="true"
          className={`absolute inset-0 size-full ${FADE} ${live ? "opacity-0" : "opacity-100"}`}
        />
        <canvas
          ref={liveRef}
          aria-hidden="true"
          className={`absolute inset-0 size-full ${FADE} ${live ? "opacity-100" : "opacity-0"}`}
        />

        {/* section bands at their real place in the document; drawn over the cells */}
        {bands.map((band, i) => (
          <div
            key={band.id ?? `rest-${i}`}
            aria-hidden="true"
            className="absolute inset-x-0 border-t border-line px-2 pt-1 font-mono text-[11px] text-muted"
            style={{ top: `${band.top * 100}%`, height: `${band.height * 100}%` }}
          >
            {band.id && <span className="bg-bg/85 px-1.5 py-0.5">{band.id}</span>}
          </div>
        ))}
      </div>
      <figcaption className="mt-3 flex flex-wrap justify-between gap-x-4 font-mono text-[11px] text-muted">
        <span>FIG. 1 · THIS PAGE, TOP TO BOTTOM</span>
        <span>
          CELL {HEAT_COLS} × {HEAT_ROWS}
        </span>
      </figcaption>
    </figure>
  );
}
