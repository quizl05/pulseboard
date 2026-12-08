import { ReportLive } from "@/components/report/ReportLive";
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

      <ReportLive />
    </Section>
  );
}
