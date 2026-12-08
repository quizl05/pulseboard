"use client";

import { useRef, type CSSProperties } from "react";
import { useThrottledLabel } from "@/hooks/useThrottledLabel";
import { TRACE_BLEED, usePulseTrace } from "@/hooks/usePulseTrace";
import { toPolylinePoints, toY } from "@/lib/chart/trace";
import { useSession } from "@/lib/session/store";

const VB_W = 1000;
const VB_H = 340;
const MAX = 3000;
const Y_TICKS = [3000, 2000, 1000, 0];
const X_LABELS = ["−12 s", "−9 s", "−6 s", "−3 s", "0"];

/** A2: ticks of zero velocity (100 ms each) before the "flat" hint shows */
const FLAT_TICKS = 20;

const SIGNAL_GLOW = "color-mix(in srgb, var(--color-signal) 75%, transparent)";
/** Sample → live: the SVG sample fades out while the live canvas fades in */
const CROSSFADE = "transition-opacity duration-400 motion-reduce:transition-none";

const yFor = (v: number) => toY(v, MAX, VB_H);
/** value → % from top of the plot box */
const topPct = (v: number) => `${(yFor(v) / VB_H) * 100}%`;

interface VelocityChartProps {
  /** Shown until the visitor goes live (and on the server) */
  samples: number[];
}

export function VelocityChart({ samples }: VelocityChartProps) {
  const { isLive, pointerVelocity, pointerPeak, velocityHistory } = useSession();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  usePulseTrace(canvasRef);

  const last = isLive ? pointerVelocity : (samples.at(-1) ?? 0);
  const peak = isLive ? pointerPeak : Math.max(...samples);
  const label = useThrottledLabel(
    `Pointer velocity${isLive ? "" : ", sample data"}, now ${last.toLocaleString("en-US")} px/s, peak ${peak.toLocaleString("en-US")}`,
  );
  const points = toPolylinePoints(samples, MAX, VB_W, VB_H);
  const flat =
    isLive &&
    velocityHistory.length >= FLAT_TICKS &&
    velocityHistory.slice(-FLAT_TICKS).every((v) => v === 0);

  const ticksStyle: CSSProperties = {
    backgroundImage:
      "repeating-linear-gradient(90deg, var(--color-muted) 0 1px, transparent 1px calc(100% / 48))",
  };

  return (
    <div className="flex flex-1 flex-col font-mono">
      {/* caption */}
      <div aria-hidden="true" className="mb-3 flex justify-between text-[11px] text-muted">
        <span>POINTER VELOCITY · px/s</span>
        <span>
          NOW <span className="text-signal tabular-nums">{last}</span>
        </span>
      </div>

      {/* takes the free height; Y axis and plot stretch with it */}
      <div role="img" aria-label={label} className="flex max-h-[520px] min-h-[240px] flex-1">
        {/* Y axis */}
        <div className="relative w-9 shrink-0 text-[11px] text-muted">
          {Y_TICKS.map((v) => (
            <span
              key={v}
              data-reveal="y-label"
              className="absolute right-2 -translate-y-1/2 tabular-nums"
              style={{ top: topPct(v) }}
            >
              {v}
            </span>
          ))}
        </div>

        {/* plot */}
        <div className="relative flex-1 border-b border-l border-fg">
          <svg
            className="absolute inset-0 h-full w-full overflow-visible"
            viewBox={`0 0 ${VB_W} ${VB_H}`}
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {Y_TICKS.filter((v) => v > 0).map((v) => (
              <line
                key={v}
                x1={0}
                x2={VB_W}
                y1={yFor(v)}
                y2={yFor(v)}
                stroke="var(--color-line)"
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
              />
            ))}
            {/* sample (also the SSR / no-JS line); fades out when the visitor goes live */}
            <polyline
              points={points}
              className={`${CROSSFADE} ${isLive ? "opacity-0" : "opacity-100"}`}
              fill="none"
              stroke="var(--color-signal)"
              strokeWidth={1.75}
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              style={{ filter: `drop-shadow(0 0 6px ${SIGNAL_GLOW})` }}
            />
          </svg>

          {/* live trace + head marker; bleeds past the plot so the glow isn't clipped; fades in on going live */}
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className={`pointer-events-none absolute ${CROSSFADE} ${isLive ? "opacity-100" : "opacity-0"}`}
            style={{
              inset: -TRACE_BLEED,
              width: `calc(100% + ${2 * TRACE_BLEED}px)`,
              height: `calc(100% + ${2 * TRACE_BLEED}px)`,
            }}
          />
        </div>
      </div>

      {/* X axis ticks + labels */}
      <div aria-hidden="true" data-reveal="x-ticks" className="ml-9 h-1.5 origin-left" style={ticksStyle} />
      <div aria-hidden="true" className="mt-2 flex justify-between pl-12 text-[11px] text-muted">
        {X_LABELS.map((l) => (
          <span key={l}>{l}</span>
        ))}
      </div>

      {/* A2: hint when the signal goes flat */}
      <p
        aria-hidden={!flat}
        className={`mt-3 pl-12 text-[11px] text-muted transition-[opacity,visibility] duration-500 motion-reduce:transition-none ${
          flat ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        Signal flat. Move your mouse.
      </p>
    </div>
  );
}
