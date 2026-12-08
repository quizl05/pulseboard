"use client";

import { SAMPLE_SCROLL_HIST, SAMPLE_SCROLL_PEAK } from "@/lib/session/sample";
import { useSessionValue, type SessionState } from "@/lib/session/store";

const HIST_MAX = 5000; // px/s that fills the histogram height
const RECOLOR = "transition-colors duration-300 motion-reduce:transition-none";

/* Selectors return primitives or stable references (module constants, store arrays replaced only on change). */
// Before isLive: the design state (sample, triggered). Server render and hydration get the same values.
const selectTriggered = (s: SessionState) => !s.isLive || s.alertSnapshot !== null;
const selectPeak = (s: SessionState) => (s.isLive ? s.scrollPeak : SAMPLE_SCROLL_PEAK);
const selectHistory = (s: SessionState) =>
  s.isLive ? (s.alertSnapshot ?? s.scrollHistory) : SAMPLE_SCROLL_HIST;

/**
 * Live content of the alert section: status, headline, peak, histogram.
 * Marks the state with data-alert on the first row; the server section restyles itself via :has().
 */
export function AlertLive({ rule }: { rule: string }) {
  const triggered = useSessionValue(selectTriggered);
  const peak = useSessionValue(selectPeak);
  const history = useSessionValue(selectHistory);

  return (
    <>
      <div
        data-alert={triggered ? "triggered" : "armed"}
        data-reveal="label"
        className="flex flex-wrap justify-between gap-x-6 gap-y-2 font-mono text-xs"
      >
        <span className={`${RECOLOR} ${triggered ? "text-alert" : "text-muted"}`}>
          {triggered ? "▲ ALERT 001 · TRIGGERED" : "● ALERT 001 · ARMED"}
        </span>
        <span className="text-muted">RULE: {rule}</span>
      </div>

      <h2 data-reveal="heading" className="max-w-[1100px] text-[clamp(40px,5.4vw,78px)] leading-[1.02] font-medium tracking-[-0.04em]">
        {triggered
          ? "Scroll velocity spike detected — you’re skimming."
          : "No spike yet — you’re actually reading."}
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
          aria-hidden="true"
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
