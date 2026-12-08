"use client";

import type { Ref } from "react";
import { useThrottledLabel } from "@/hooks/useThrottledLabel";
import { toPolylinePoints } from "@/lib/chart/trace";

export interface ReportData {
  status: "SAMPLE" | "LIVE";
  /** "mm:ss" */
  time: string;
  scrolledPx: number;
  clicks: number;
  conversion: string;
  /** Pointer speeds, px/s, oldest first */
  velocity: number[];
  /** section → seconds */
  dwell: Record<string, number>;
  verdict: string;
}

export function ReportCard({ data, ref }: { data: ReportData; ref?: Ref<HTMLElement> }) {
  const { status, time, scrolledPx, clicks, conversion, velocity, dwell, verdict } = data;
  const stats = [
    { label: "TIME ON PAGE", value: time },
    { label: "PX SCROLLED", value: scrolledPx.toLocaleString("en-US") },
    { label: "CLICKS", value: clicks },
    { label: "CONVERSION", value: conversion },
  ];
  const sections = Object.entries(dwell);
  const maxDwell = Math.max(1, ...sections.map(([, s]) => s));
  const sample = status === "SAMPLE" ? ", sample data" : "";
  const velocityLabel = useThrottledLabel(
    `Pointer velocity over the last 12 seconds${sample}, peak ${Math.max(0, ...velocity).toLocaleString("en-US")} px/s`,
  );
  const dwellLabel = useThrottledLabel(
    `Seconds per section${sample}: ${sections.map(([name, s]) => `${name} ${s}`).join(", ")}`,
  );

  return (
    <article ref={ref} className="flex w-full max-w-[840px] flex-col gap-8 bg-paper p-[clamp(24px,4vw,56px)] font-mono text-ink">
      <header className="flex flex-wrap justify-between gap-x-6 gap-y-1 border-b border-ink pb-3.5 text-[11px]">
        <span>PULSEBOARD · SESSION REPORT</span>
        <span>NO. 000001 · {status}</span>
      </header>

      <dl className="flex flex-wrap justify-between gap-6 max-sm:grid max-sm:grid-cols-2">
        {stats.map(({ label, value }) => (
          <div key={label}>
            <dt className="text-[11px] text-ink-muted">{label}</dt>
            <dd className="text-[44px] font-light tabular-nums max-sm:text-[32px]">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-col gap-2.5 border-t border-ink/30 pt-5">
        <h3 className="text-[11px] text-ink-muted">A · POINTER VELOCITY, LAST 12 S</h3>
        <svg
          className="h-[100px] w-full border-b border-ink"
          viewBox="0 0 1000 340"
          preserveAspectRatio="none"
          role="img"
          aria-label={velocityLabel}
        >
          <polyline
            data-print-line
            points={toPolylinePoints(velocity)}
            fill="none"
            stroke="var(--color-ink)"
            strokeWidth={1.25}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>

      <div className="flex flex-col gap-2 border-t border-ink/30 pt-5">
        <h3 className="text-[11px] text-ink-muted">B · SECONDS PER SECTION</h3>
        <div role="img" aria-label={dwellLabel}>
          <ul className="flex flex-col gap-2 text-xs">
            {sections.map(([name, seconds]) => (
              <li key={name} className="flex items-center gap-3">
                <span className="w-[120px] shrink-0">{name}</span>
                <div className="min-w-0 flex-1" aria-hidden="true">
                  <div data-print-bar className="h-2.5 origin-left bg-ink" style={{ width: `${(seconds / maxDwell) * 100}%` }} />
                </div>
                <span className="w-11 shrink-0 text-right tabular-nums">{seconds} s</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div data-print-verdict className="flex flex-col gap-2.5 border-t border-ink pt-5">
        <h3 className="text-[11px] text-ink-muted">VERDICT</h3>
        <p className="font-sans text-[28px] leading-[1.2] tracking-[-0.02em]">{verdict}</p>
      </div>
    </article>
  );
}
