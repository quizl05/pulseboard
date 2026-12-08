import { FunnelChart } from "@/components/funnel/FunnelChart";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SectionLabel } from "@/components/ui/SectionLabel";

// Sample data. 62% = share of step 3 that never reached step 4: (58 − 22) / 58.
const STEPS = [
  { label: "Landed", pct: 100 },
  { label: "Moved pointer", pct: 81 },
  { label: "Scrolled to here", pct: 58 },
  { label: "Reached pricing", pct: 22 },
  { label: "Started trial", pct: 6 },
];
const CURRENT_INDEX = 2;

export function Funnel() {
  return (
    <Section id="funnel" className="flex min-h-[860px] flex-col gap-14 py-[120px]">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="flex flex-col gap-6">
          <SectionLabel index="03" name="Funnel" />
          <SectionHeading>You are here.</SectionHeading>
        </div>
        <div className="flex items-end gap-5">
          <span className="font-mono text-[clamp(88px,11vw,168px)] leading-[0.85] font-light tracking-[-0.06em]">
            62%
          </span>
          <p className="max-w-[180px] text-lg leading-[1.4] text-body">
            of visitors left at this point.
          </p>
        </div>
      </div>

      <FunnelChart steps={STEPS} currentIndex={CURRENT_INDEX} />

      <p className="font-mono text-[11px] text-muted">
        STEP 3 OF 5 IS YOU, LIVE. OTHER VISITORS ARE SAMPLE DATA.
      </p>
    </Section>
  );
}
