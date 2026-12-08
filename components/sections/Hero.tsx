import { HeroReadings } from "@/components/hero/HeroReadings";
import { HeroStatus } from "@/components/hero/HeroStatus";
import { VelocityChart } from "@/components/hero/VelocityChart";
import { Section } from "@/components/ui/Section";
import { SAMPLE_VELOCITY } from "@/lib/session/sample";

const SAMPLE_PEAK = Math.max(...SAMPLE_VELOCITY);

// Server component; the live parts (status, chart, readings) are client islands.

export function Hero() {
  return (
    <Section id="signal" noBorder className="flex min-h-svh flex-col">
      {/* top bar */}
      <header className="flex min-h-[72px] flex-wrap items-center justify-between gap-x-6 border-b border-line font-mono text-xs tracking-[0.08em]">
        <span className="font-medium">PULSEBOARD</span>
        <span className="text-muted max-sm:hidden">CH.01 · POINTER · 12 S WINDOW</span>
        <HeroStatus />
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

      <HeroReadings samplePeak={SAMPLE_PEAK} />
    </Section>
  );
}
