import { AttentionLive } from "@/components/attention/AttentionLive";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SectionLabel } from "@/components/ui/SectionLabel";
import type { SectionBand } from "@/hooks/useSectionBands";

// Approximate section heights: band layout for the server render, replaced by real measurements.
const FALLBACK_WEIGHTS: [string, number][] = [
  ["signal", 900],
  ["attention", 1000],
  ["funnel", 860],
  ["alert", 440],
  ["stream", 880],
  ["report", 1140],
  ["pricing", 840],
];
const TOTAL = FALLBACK_WEIGHTS.reduce((sum, [, w]) => sum + w, 0);
const FALLBACK_BANDS: SectionBand[] = FALLBACK_WEIGHTS.reduce<SectionBand[]>((bands, [id, w]) => {
  const top = bands.length ? bands[bands.length - 1].top + bands[bands.length - 1].height : 0;
  return [...bands, { id, top, height: w / TOTAL }];
}, []);

export function Attention() {
  return (
    <Section id="attention" className="flex min-h-[1000px] flex-wrap justify-between gap-16 py-[120px]">
      <AttentionLive
        fallbackBands={FALLBACK_BANDS}
        intro={
          <>
            <SectionLabel index="02" name="Attention" />
            <SectionHeading>Where you looked.</SectionHeading>
            <p className="text-lg leading-[1.55] text-body">
              This is a map of the page you are on. Each cell fills while your cursor rests in it.
              The cursor stands in for your eyes: no camera, nothing sent anywhere.
            </p>
          </>
        }
      />
    </Section>
  );
}
