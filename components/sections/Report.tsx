import { ReportCard } from "@/components/report/ReportCard";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SectionLabel } from "@/components/ui/SectionLabel";

export function Report() {
  return (
    <Section id="report" className="flex min-h-[1140px] flex-col items-center gap-14 py-[120px]">
      <div className="flex flex-col gap-6 text-center">
        <SectionLabel index="05" name="Output" />
        <SectionHeading>Your visit, as a report.</SectionHeading>
      </div>

      <ReportCard />

      <button type="button" className="min-h-12 border border-fg px-[22px] font-mono text-[13px]">
        Download report (PNG)
      </button>
    </Section>
  );
}
