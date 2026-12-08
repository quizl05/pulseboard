export interface FunnelStep {
  label: string;
  pct: number;
}

interface FunnelChartProps {
  steps: FunnelStep[];
  /** Step the visitor is on */
  currentIndex: number;
}

const STYLES = {
  past: { text: "text-fg", bar: "border-fg/50 bg-fg/22" },
  current: { text: "text-signal", bar: "border-signal bg-signal" },
  future: { text: "text-muted", bar: "border-fg/50" },
};

export function FunnelChart({ steps, currentIndex }: FunnelChartProps) {
  return (
    <ol className="border-b border-line font-mono text-[13px]">
      {steps.map(({ label, pct }, i) => {
        const state = i < currentIndex ? "past" : i === currentIndex ? "current" : "future";
        const { text, bar } = STYLES[state];

        return (
          <li
            key={label}
            aria-current={state === "current" ? "step" : undefined}
            className="flex h-[76px] items-center gap-5 border-t border-line"
          >
            <span className="w-6 shrink-0 text-muted max-sm:hidden">{String(i + 1).padStart(2, "0")}</span>
            <span className={`w-[clamp(96px,16vw,220px)] shrink-0 max-sm:w-[88px] max-sm:text-xs ${text}`}>{label}</span>
            <div className="relative h-8 min-w-0 flex-1">
              <div
                aria-hidden="true"
                className={`absolute inset-y-0 left-0 border ${bar}`}
                style={{ width: `${pct}%` }}
              />
              {state === "current" && (
                <>
                  <div
                    aria-hidden="true"
                    className="absolute -top-3.5 -bottom-3.5 w-px bg-signal"
                    style={{ left: `${pct}%` }}
                  />
                  <span
                    className="absolute top-2 ml-3 leading-4 whitespace-nowrap text-signal"
                    style={{ left: `${pct}%` }}
                  >
                    ◂ YOU
                  </span>
                </>
              )}
            </div>
            <span className={`w-12 shrink-0 text-right tabular-nums ${text}`}>{pct}%</span>
          </li>
        );
      })}
    </ol>
  );
}
