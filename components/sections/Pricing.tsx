import { PricingRows } from "@/components/pricing/PricingRows";
import { TrialNote } from "@/components/pricing/TrialNote";
import { Section } from "@/components/ui/Section";

export function Pricing() {
  return (
    <Section id="pricing" className="flex min-h-[840px] flex-col gap-[72px] pt-[140px] pb-[100px]">
      <div className="flex flex-wrap items-end justify-between gap-8">
        <h2 data-reveal="heading" className="max-w-[860px] text-[clamp(48px,6.4vw,92px)] leading-[0.98] font-medium tracking-[-0.045em]">
          Now imagine this on your users.
        </h2>
        <div className="flex flex-col gap-3">
          {/* data-cta: the session tracker records the conversion on click */}
          <button
            type="button"
            data-cta="trial"
            className="min-h-16 bg-fg px-9 font-sans text-xl font-semibold text-ink hover:bg-white"
          >
            Start free trial →
          </button>
          <TrialNote />
        </div>
      </div>

      <PricingRows />
    </Section>
  );
}
