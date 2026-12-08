"use client";

import { useRef, useState } from "react";
import * as m from "motion/react-m";
import { useAlertFlash } from "@/hooks/useAlertFlash";
import { useThrottledLabel } from "@/hooks/useThrottledLabel";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { SAMPLE_SCROLL_HIST, SAMPLE_SCROLL_PEAK } from "@/lib/session/sample";
import { useSessionValue, type SessionState } from "@/lib/session/store";

const HIST_MAX = 5000; // px/s that fills the histogram height
const RECOLOR = "transition-colors duration-300 motion-reduce:transition-none";
const HEADLINE_TRIGGERED = "Scroll velocity spike detected — you’re skimming.";
const HEADLINE_ARMED = "No spike yet — you’re actually reading.";

/* Selectors return primitives or stable references (module constants, store arrays replaced only on change). */
// Before isLive: the design state (sample, triggered). Server render and hydration get the same values.
type Phase = "sample" | "armed" | "triggered";
const selectPhase = (s: SessionState): Phase =>
  !s.isLive ? "sample" : s.alertSnapshot !== null ? "triggered" : "armed";
const selectPeak = (s: SessionState) => (s.isLive ? s.scrollPeak : SAMPLE_SCROLL_PEAK);
const selectHistory = (s: SessionState) =>
  s.isLive ? (s.alertSnapshot ?? s.scrollHistory) : SAMPLE_SCROLL_HIST;

/**
 * Live content of the alert section: status, headline, peak, histogram.
 * Marks the state with data-alert on the first row; the server section restyles itself via :has().
 * A8: a real armed → triggered transition (never sample → anything, never on load) crossfades the
 * headline (250 ms) and flashes the section (useAlertFlash).
 */
export function AlertLive({ rule }: { rule: string }) {
  const phase = useSessionValue(selectPhase);
  const triggered = phase !== "armed"; // the sample shows the triggered design
  const peak = useSessionValue(selectPeak);
  const history = useSessionValue(selectHistory);
  const reduced = useReducedMotion();
  const rowRef = useRef<HTMLDivElement>(null);

  // Count real armed → triggered transitions (previous-render state, React's documented pattern)
  const [prevPhase, setPrevPhase] = useState(phase);
  const [flashes, setFlashes] = useState(0);
  if (phase !== prevPhase) {
    setPrevPhase(phase);
    if (prevPhase === "armed" && phase === "triggered") setFlashes((n) => n + 1);
  }
  useAlertFlash(rowRef, flashes);
  const histogramLabel = useThrottledLabel(
    `Scroll velocity history${phase === "sample" ? ", sample data" : ""}, peak ${peak.toLocaleString("en-US")} px/s, ` +
      `alert ${triggered ? "triggered" : "armed"}`,
  );

  // Both headlines stay stacked in one grid cell (constant height); only opacity changes.
  const fade = { duration: flashes > 0 && !reduced ? 0.25 : 0 };

  return (
    <>
      <div
        ref={rowRef}
        data-alert={triggered ? "triggered" : "armed"}
        data-reveal="label"
        className="flex flex-wrap justify-between gap-x-6 gap-y-2 font-mono text-xs"
      >
        <span className={`${RECOLOR} ${triggered ? "text-alert" : "text-muted"}`}>
          {triggered ? "▲ ALERT 001 · TRIGGERED" : "● ALERT 001 · ARMED"}
        </span>
        <span className="text-muted">RULE: {rule}</span>
      </div>

      <h2
        data-reveal="heading"
        className="grid max-w-[1100px] text-[clamp(40px,5.4vw,78px)] leading-[1.02] font-medium tracking-[-0.04em]"
      >
        <m.span
          className="[grid-area:1/1]"
          aria-hidden={!triggered}
          initial={false}
          animate={{ opacity: triggered ? 1 : 0 }}
          transition={fade}
        >
          {HEADLINE_TRIGGERED}
        </m.span>
        <m.span
          className="[grid-area:1/1]"
          aria-hidden={triggered}
          initial={false}
          animate={{ opacity: triggered ? 0 : 1 }}
          transition={fade}
        >
          {HEADLINE_ARMED}
        </m.span>
      </h2>

      <div className="flex flex-wrap items-end justify-between gap-6">
        <p className="flex flex-wrap items-baseline gap-x-3">
          <span
            className={`font-mono text-[clamp(56px,7vw,104px)] leading-[0.9] font-light tabular-nums ${RECOLOR} ${
              triggered ? "text-alert" : "text-signal"
            }`}
          >
            {peak.toLocaleString("en-US")}
          </span>
          <span className="text-sm text-muted">px/s peak</span>
        </p>

        <div
          role="img"
          aria-label={histogramLabel}
          className="flex h-20 flex-[1_1_320px] items-end gap-[3px] border-b border-fg max-lg:basis-full lg:max-w-[420px]"
        >
          {history.map((v, i) => (
            <div
              key={i}
              className={`flex-1 ${RECOLOR} ${triggered ? "bg-alert" : "bg-signal"}`}
              style={{ height: `${Math.min(100, Math.max(2, (v / HIST_MAX) * 100))}%` }}
            />
          ))}
        </div>
      </div>
    </>
  );
}
