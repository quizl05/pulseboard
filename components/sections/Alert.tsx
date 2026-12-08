import { AlertLive } from "@/components/alert/AlertLive";
import { Section } from "@/components/ui/Section";
import { SCROLL_ALERT_PX_S } from "@/lib/session/constants";

// Frame colors follow AlertLive's data-alert through :has(), so the section itself stays a server component.
// Top line = Section's rule (A11 draws it in), bottom line = border-b (Stream below has no rule).
const RECOLOR = "transition-colors duration-300 motion-reduce:transition-none";
const FRAME = `border-line ${RECOLOR} has-data-[alert=triggered]:border-alert has-data-[alert=triggered]:bg-alert/6`;
const RULE = `bg-line ${RECOLOR} group-has-[[data-alert=triggered]]:bg-alert`;

export function Alert() {
  return (
    <Section
      id="alert"
      ruleClassName={RULE}
      className={`group flex min-h-[440px] flex-col justify-between gap-10 border-b py-16 ${FRAME}`}
    >
      <AlertLive rule={`scroll_velocity > ${SCROLL_ALERT_PX_S} px/s`} />
    </Section>
  );
}
