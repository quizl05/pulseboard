import { AlertLive } from "@/components/alert/AlertLive";
import { Section } from "@/components/ui/Section";
import { SCROLL_ALERT_PX_S } from "@/lib/session/constants";

// Colors follow AlertLive's data-alert through :has(), so the section itself stays a server component.
// Frame = Section's top rule (A11 draws it in) + a bottom line element (Stream below has no rule);
// both are elements, not borders, so the A8 flash can blink them by opacity.
const RECOLOR = "transition-colors duration-300 motion-reduce:transition-none";
const LINE = `bg-line ${RECOLOR} group-has-[[data-alert=triggered]]:bg-alert`;

export function Alert() {
  return (
    <Section
      id="alert"
      ruleClassName={LINE}
      // isolate: the flash layer (-z-10) sits above the section background, below the content
      className={`group isolate flex min-h-[440px] flex-col justify-between gap-10 py-16 ${RECOLOR} has-data-[alert=triggered]:bg-alert/6`}
    >
      <span aria-hidden="true" data-alert-line className={`pointer-events-none absolute inset-x-0 bottom-0 h-px ${LINE}`} />
      {/* A8: alert/25% wash that fades to the section's alert/6% (useAlertFlash) */}
      <span aria-hidden="true" data-alert-flash className="pointer-events-none absolute inset-0 -z-10 bg-alert/25 opacity-0" />
      <AlertLive rule={`scroll_velocity > ${SCROLL_ALERT_PX_S} px/s`} />
    </Section>
  );
}
