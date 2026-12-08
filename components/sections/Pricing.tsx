import { PricingRows } from "@/components/pricing/PricingRows";
import { Section } from "@/components/ui/Section";

export function Pricing() {
  return (
    <Section id="pricing" className="flex min-h-[840px] flex-col gap-[72px] pt-[140px] pb-[100px]">
      <div className="flex flex-wrap items-end justify-between gap-8">
        <h2 className="max-w-[860px] text-[clamp(48px,6.4vw,92px)] leading-[0.98] font-medium tracking-[-0.045em]">
          Now imagine this on your users.
        </h2>
        <div className="flex flex-col gap-3">
          {/* data-cta: stage 2 hooks the conversion on it */}
          <button
            type="button"
            data-cta="trial"
            className="min-h-16 bg-fg px-9 font-sans text-xl font-semibold text-ink hover:bg-white"
          >
            Start free trial →
          </button>
          <p className="font-mono text-xs text-muted">14 days · no card · conversion currently 0%</p>
        </div>
      </div>

      <PricingRows />
    </Section>
  );
}
