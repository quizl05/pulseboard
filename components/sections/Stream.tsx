import { EventFeed } from "@/components/stream/EventFeed";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { SAMPLE_EVENTS } from "@/lib/session/sample";

export function Stream() {
  return (
    // noBorder: Alert above already draws the dividing line
    <Section id="stream" noBorder className="flex min-h-[880px] flex-wrap items-start gap-16 py-[120px]">
      <div className="flex max-w-[520px] flex-[1_1_440px] flex-col gap-8">
        <SectionLabel index="04" name="Stream" />
        <SectionHeading>Every move is an event.</SectionHeading>
        <p className="text-lg leading-[1.55] text-body">
          Scroll, hover, click, pause. It lands here as it happens, with a timestamp and a name you
          can query.
        </p>
        <p className="flex items-baseline gap-3 font-mono">
          <span className="text-[72px] font-light text-signal tabular-nums">{SAMPLE_EVENTS.length}</span>
          <span className="text-xs text-muted">events this session</span>
        </p>
      </div>

      <EventFeed events={SAMPLE_EVENTS} />
    </Section>
  );
}
