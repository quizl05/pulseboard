import { VelocityChart } from "@/components/hero/VelocityChart";
import { Section } from "@/components/ui/Section";
import { SAMPLE_VELOCITY } from "@/lib/session/sample";

// Static placeholders until live data is wired in (stage 2).
const READINGS = [
  { label: "CURSOR X", value: 642 },
  { label: "CURSOR Y", value: 418 },
  { label: "PEAK px/s", value: Math.max(...SAMPLE_VELOCITY) },
];

export function Hero() {
  return (
    <Section id="signal" noBorder className="flex min-h-svh flex-col">
      {/* top bar */}
      <header className="flex min-h-[72px] flex-wrap items-center justify-between gap-x-6 border-b border-line font-mono text-xs tracking-[0.08em]">
        <span className="font-medium">PULSEBOARD</span>
        <span className="text-muted max-sm:hidden">CH.01 · POINTER · 12 S WINDOW</span>
        <span className="text-signal">● SAMPLE · MOVE TO GO LIVE</span>
      </header>

      {/* headline */}
      <div className="flex flex-wrap items-end justify-between gap-6 pt-12 pb-8">
        <h1 className="text-[clamp(48px,7vw,104px)] leading-[0.95] font-medium tracking-[-0.045em]">
          Move your mouse.
        </h1>
        <p className="font-mono text-[13px]">
          Pulseboard is now measuring this session.
          <br />
          <span className="text-muted">Real time. Nothing leaves your browser.</span>
        </p>
      </div>

      <VelocityChart samples={SAMPLE_VELOCITY} />

      {/* readings */}
      <dl className="mt-auto flex flex-wrap gap-12 py-12 max-sm:grid max-sm:grid-cols-3 max-sm:gap-3">
        {READINGS.map(({ label, value }) => (
          <div key={label}>
            <dt className="font-mono text-[11px] text-muted">{label}</dt>
            <dd className="font-mono text-[40px] font-light text-signal tabular-nums max-sm:text-[28px]">{value}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
