"use client";

import { useState, type ReactNode } from "react";
import { HeatMap } from "@/components/attention/HeatMap";
import { HeatOverlay } from "@/components/attention/HeatOverlay";
import type { SectionBand } from "@/hooks/useSectionBands";
import { useSessionValue, type SessionState } from "@/lib/session/store";

/** Live heat replaces the sample once it has this many cells */
const LIVE_MIN_CELLS = 15;

const hasLiveHeat = (s: SessionState) => Object.keys(s.heat).length >= LIVE_MIN_CELLS;

function longestDwell(s: SessionState): string | null {
  let best: string | null = null;
  let max = -1;
  for (const [section, seconds] of Object.entries(s.dwell)) {
    if (seconds > max) {
      best = section;
      max = seconds;
    }
  }
  return best;
}

interface AttentionLiveProps {
  /** Server-rendered label, heading and copy for the left column */
  intro: ReactNode;
  fallbackBands: SectionBand[];
}

/** Client part of the attention section: dwell readout, overlay toggle, live heat map. */
export function AttentionLive({ intro, fallbackBands }: AttentionLiveProps) {
  const live = useSessionValue(hasLiveHeat);
  const dwell = useSessionValue(longestDwell) ?? "signal";
  const [overlay, setOverlay] = useState(false);

  return (
    <>
      <div className="flex max-w-[520px] flex-[1_1_360px] flex-col items-start gap-8">
        {intro}
        <div className="self-stretch border-t border-line pt-6">
          <p className="font-mono text-[11px] text-muted">LONGEST DWELL</p>
          <p className="font-mono text-[32px] font-light text-signal">{dwell}</p>
        </div>
        <button
          type="button"
          aria-pressed={overlay}
          onClick={() => setOverlay((on) => !on)}
          className="min-h-12 border border-fg px-[22px] font-mono text-[13px]"
        >
          {overlay ? "Hide overlay" : "Overlay on this page"}
        </button>
      </div>

      <HeatMap live={live} dwell={dwell} fallbackBands={fallbackBands} />
      {overlay && <HeatOverlay live={live} />}
    </>
  );
}
