"use client";

import { FunnelChart, type FunnelStep } from "@/components/funnel/FunnelChart";
import { SECTION_ORDER } from "@/lib/session/constants";
import { useSessionValue, type SessionState } from "@/lib/session/store";

const PRICING = SECTION_ORDER.indexOf("pricing");
const FUNNEL = SECTION_ORDER.indexOf("funnel");

/** The furthest funnel step this visitor has reached (0 Landed … 4 Started trial) */
function visitorStep(s: SessionState): number {
  if (s.converted) return 4;
  if (s.maxSectionIndex >= PRICING) return 3;
  if (s.maxSectionIndex >= FUNNEL) return 2;
  if (s.isLive) return 1;
  return 0;
}

/** Design state for the server render and hydration: «Scrolled to here» */
const SERVER_STEP = 2;

export function FunnelLive({ steps }: { steps: FunnelStep[] }) {
  const step = useSessionValue(visitorStep, SERVER_STEP);

  return (
    <>
      <FunnelChart steps={steps} currentIndex={step} />
      <p aria-live="polite" className="font-mono text-[11px] text-muted">
        STEP {step + 1} OF {steps.length} IS YOU, LIVE. OTHER VISITORS ARE SAMPLE DATA.
      </p>
    </>
  );
}
