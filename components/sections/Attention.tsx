import { HeatMap } from "@/components/attention/HeatMap";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { SAMPLE_HEAT } from "@/lib/session/sample";

const HEAT_SECTIONS = [
  ["signal", 900],
  ["attention", 1000],
  ["funnel", 860],
  ["alert", 440],
  ["stream", 880],
  ["report", 1140],
  ["pricing", 840],
].map(([id, weight]) => ({
  id: String(id),
  label: String(id),
  weight: Number(weight),
}));

export function Attention() {
  return (
    <Section id="attention" className="flex min-h-[1000px] flex-wrap justify-between gap-16 py-[120px]">
      <div className="flex max-w-[520px] flex-[1_1_360px] flex-col items-start gap-8">
        <SectionLabel index="02" name="Attention" />
        <SectionHeading>Where you looked.</SectionHeading>
        <p className="text-lg leading-[1.55] text-body">
          This is a map of the page you are on. Each cell fills while your cursor rests in it. The
          cursor stands in for your eyes: no camera, nothing sent anywhere.
        </p>
        <div className="self-stretch border-t border-line pt-6">
          <p className="font-mono text-[11px] text-muted">LONGEST DWELL</p>
          {/* static placeholder until live data (stage 2) */}
          <p className="font-mono text-[32px] font-light text-signal">signal</p>
        </div>
        <button type="button" className="min-h-12 border border-fg px-[22px] font-mono text-[13px]">
          Overlay on this page
        </button>
      </div>

      <HeatMap heat={SAMPLE_HEAT} sections={HEAT_SECTIONS} />
    </Section>
  );
}
