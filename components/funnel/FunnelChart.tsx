"use client";

import { useRef } from "react";
import { useFunnelScrub } from "@/hooks/useFunnelScrub";

export interface FunnelStep {
  label: string;
  pct: number;
}

interface FunnelChartProps {
  steps: FunnelStep[];
  /** Step the visitor is on */
  currentIndex: number;
}

const ROW_H = 76; // px; rows are border-box, so row i starts at i × ROW_H

// Column widths shared by the rows and the marker layer, so the marker lines up with the bars.
const COL_NUM = "w-6 shrink-0 max-sm:hidden";
const COL_LABEL = "w-[clamp(96px,16vw,220px)] shrink-0 max-sm:w-[88px] max-sm:text-xs";
const COL_BAR = "relative h-8 min-w-0 flex-1";
const COL_PCT = "w-12 shrink-0 text-right tabular-nums";
const ROW = "flex items-center gap-5";

const MOVE = "duration-400 ease-out motion-reduce:transition-none";
const RECOLOR = `transition-colors ${MOVE}`;

const STYLES = {
  past: { text: "text-fg", bar: "border-fg/50 bg-fg/22" },
  current: { text: "text-signal", bar: "border-signal bg-signal" },
  future: { text: "text-muted", bar: "border-fg/50 bg-transparent" },
};

export function FunnelChart({ steps, currentIndex }: FunnelChartProps) {
  const current = steps[currentIndex];
  const listRef = useRef<HTMLOListElement>(null);
  useFunnelScrub(listRef, currentIndex);

  return (
    <ol ref={listRef} className="relative border-b border-line font-mono text-[13px]">
      {steps.map(({ label, pct }, i) => {
        const state = i < currentIndex ? "past" : i === currentIndex ? "current" : "future";
        const { text, bar } = STYLES[state];

        return (
          <li
            key={label}
            aria-current={state === "current" ? "step" : undefined}
            className={`${ROW} h-[76px] border-t border-line`}
          >
            <span className={`${COL_NUM} text-muted`}>{String(i + 1).padStart(2, "0")}</span>
            <span className={`${COL_LABEL} ${RECOLOR} ${text}`}>{label}</span>
            <div className={COL_BAR}>
              <div
                aria-hidden="true"
                data-funnel-bar
                className={`absolute inset-y-0 left-0 border ${RECOLOR} ${bar}`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className={`${COL_PCT} ${RECOLOR} ${text}`}>
              <span className="sr-only">{pct}%</span>
              <span aria-hidden="true" data-funnel-pct={pct}>{`${pct}%`}</span>
            </span>
          </li>
        );
      })}

      {/* «◂ YOU» marker: one element that slides between rows (transform only) */}
      {current && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-0 h-[76px] transition-transform ${MOVE} ${ROW}`}
          style={{ transform: `translateY(${currentIndex * ROW_H}px)` }}
        >
          <span className={COL_NUM} />
          <span className={COL_LABEL} />
          <div className={COL_BAR}>
            <div
              data-funnel-marker
              className={`absolute inset-0 transition-[transform,opacity] ${MOVE}`}
              style={{ transform: `translateX(${current.pct}%)` }}
            >
              <div className="absolute -top-3.5 -bottom-3.5 left-0 w-px bg-signal" />
              <span className="absolute top-2 left-3 leading-4 whitespace-nowrap text-signal">◂ YOU</span>
            </div>
          </div>
          <span className={COL_PCT} />
        </div>
      )}
    </ol>
  );
}
