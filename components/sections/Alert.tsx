import { Section } from "@/components/ui/Section";

const HIST_MAX = 5000; // px/s that fills the histogram height

interface AlertProps {
  triggered: boolean;
  /** Peak scroll velocity, px/s */
  peak: number;
  /** Scroll velocity samples, px/s, oldest first */
  history: number[];
}

export function Alert({ triggered, peak, history }: AlertProps) {
  return (
    <Section
      id="alert"
      noBorder
      className={`flex min-h-[440px] flex-col justify-between gap-10 border-y py-16 ${
        triggered ? "border-alert bg-alert/6" : "border-line"
      }`}
    >
      <div className="flex flex-wrap justify-between gap-x-6 gap-y-2 font-mono text-xs">
        <span className={triggered ? "text-alert" : "text-muted"}>
          {triggered ? "▲ ALERT 001 · TRIGGERED" : "● ALERT 001 · ARMED"}
        </span>
        <span className="text-muted">RULE: scroll_velocity &gt; 2500 px/s</span>
      </div>

      <h2 className="max-w-[1100px] text-[clamp(40px,5.4vw,78px)] leading-[1.02] font-medium tracking-[-0.04em]">
        {triggered
          ? "Scroll velocity spike detected — you’re skimming."
          : "No spike yet — you’re actually reading."}
      </h2>

      <div className="flex flex-wrap items-end justify-between gap-6">
        <p className="flex flex-wrap items-baseline gap-x-3">
          <span
            className={`font-mono text-[clamp(56px,7vw,104px)] leading-[0.9] font-light tabular-nums ${
              triggered ? "text-alert" : "text-signal"
            }`}
          >
            {peak.toLocaleString("en-US")}
          </span>
          <span className="text-sm text-muted">px/s peak</span>
        </p>

        <div aria-hidden="true" className="flex h-20 flex-[1_1_320px] items-end gap-[3px] border-b border-fg max-lg:basis-full lg:max-w-[420px]">
          {history.map((v, i) => (
            <div
              key={i}
              className={`flex-1 ${triggered ? "bg-alert" : "bg-signal"}`}
              style={{ height: `${Math.min(100, Math.max(2, (v / HIST_MAX) * 100))}%` }}
            />
          ))}
        </div>
      </div>
    </Section>
  );
}
