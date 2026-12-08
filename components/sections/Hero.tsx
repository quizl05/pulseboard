import { HeroIntro } from "@/components/hero/HeroIntro";
import { HeroReadings } from "@/components/hero/HeroReadings";
import { HeroStatus } from "@/components/hero/HeroStatus";
import { TypedHeadline } from "@/components/hero/TypedHeadline";
import { VelocityChart } from "@/components/hero/VelocityChart";
import { Section } from "@/components/ui/Section";
import { SAMPLE_VELOCITY } from "@/lib/session/sample";

const SAMPLE_PEAK = Math.max(...SAMPLE_VELOCITY);

// Server component; the live parts (status, chart, readings) are client islands.
// data-reveal / data-caret mark the A3 intro targets (HeroIntro → useHeroIntro).

export function Hero() {
  return (
    <Section id="signal" noBorder calibrate={false} className="flex min-h-svh flex-col">
      <HeroIntro />

      {/* top bar */}
      <header className="flex min-h-[72px] flex-wrap items-center justify-between gap-x-6 border-b border-line font-mono text-xs tracking-[0.08em]">
        <span data-reveal="hero-head" className="font-medium">
          PULSEBOARD
        </span>
        <span data-reveal="hero-head" className="text-muted max-sm:hidden">
          CH.01 · POINTER · 12 S WINDOW
        </span>
        <HeroStatus />
      </header>

      {/* headline */}
      <div className="flex flex-wrap items-end justify-between gap-6 pt-12 pb-8">
        <TypedHeadline />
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
