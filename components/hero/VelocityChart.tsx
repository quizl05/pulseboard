import type { CSSProperties } from "react";
import { toPolylinePoints, toY } from "@/lib/chart/trace";

const VB_W = 1000;
const VB_H = 340;
const MAX = 3000;
const Y_TICKS = [3000, 2000, 1000, 0];
const X_LABELS = ["−12 s", "−9 s", "−6 s", "−3 s", "0"];

const SIGNAL_GLOW = "color-mix(in srgb, var(--color-signal) 75%, transparent)";

const yFor = (v: number) => toY(v, MAX, VB_H);
/** value → % from top of the plot box */
const topPct = (v: number) => `${(yFor(v) / VB_H) * 100}%`;

interface VelocityChartProps {
  samples: number[];
}

export function VelocityChart({ samples }: VelocityChartProps) {
  const last = samples.at(-1) ?? 0;
  const points = toPolylinePoints(samples, MAX, VB_W, VB_H);

  const ticksStyle: CSSProperties = {
    backgroundImage:
      "repeating-linear-gradient(90deg, var(--color-muted) 0 1px, transparent 1px calc(100% / 48))",
  };

  return (
    <div className="font-mono">
      {/* caption */}
      <div className="mb-3 flex justify-between text-[11px] text-muted">
        <span>POINTER VELOCITY · px/s</span>
        <span>
          NOW <span className="text-signal tabular-nums">{last}</span>
        </span>
      </div>

      <div className="flex">
        {/* Y axis */}
        <div className="relative h-[300px] w-9 shrink-0 text-[11px] text-muted">
          {Y_TICKS.map((v) => (
            <span
              key={v}
              className="absolute right-2 -translate-y-1/2 tabular-nums"
              style={{ top: topPct(v) }}
            >
              {v}
            </span>
          ))}
        </div>

        {/* plot */}
        <div className="relative h-[300px] flex-1 border-b border-l border-fg">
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
            <polyline
              points={points}
              fill="none"
              stroke="var(--color-signal)"
              strokeWidth={1.75}
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              style={{ filter: `drop-shadow(0 0 6px ${SIGNAL_GLOW})` }}
            />
          </svg>

          {/* head marker */}
          <span
            className="absolute right-0 size-2 translate-x-1/2 -translate-y-1/2 bg-signal"
            style={{ top: topPct(last), boxShadow: `0 0 6px ${SIGNAL_GLOW}` }}
          />
        </div>
      </div>

      {/* X axis ticks + labels */}
      <div className="ml-9 h-1.5" style={ticksStyle} />
      <div className="mt-2 flex justify-between pl-12 text-[11px] text-muted">
        {X_LABELS.map((l) => (
          <span key={l}>{l}</span>
        ))}
      </div>
    </div>
  );
}
