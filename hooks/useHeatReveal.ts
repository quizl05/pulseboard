import { useEffect, useState, type RefObject } from "react";
import { createHeatReveal, type HeatReveal } from "@/lib/chart/reveal";
import { gsap } from "@/lib/motion/gsap";
import { isMotionReady } from "@/lib/motion/ready";
import { useReducedMotion } from "./useReducedMotion";

/**
 * A6: on the first entry of the surrounding section (top 70%) the heat cells fade in over 900 ms,
 * each at its own deterministic moment. Call before useHeatCanvas, so the first draw is already hidden.
 */
export function useHeatReveal(anchorRef: RefObject<HTMLElement | null>): HeatReveal {
  const [reveal] = useState(createHeatReveal);
  const reduced = useReducedMotion();

  useEffect(() => {
    const section = anchorRef.current?.closest("section");
    if (!section || reduced || !isMotionReady()) return;

    reveal.set(0);
    const ctx = gsap.context(() => {
      const state = { p: 0 };
      gsap.to(state, {
        p: 1,
        duration: 0.9,
        ease: "none",
        onUpdate: () => reveal.set(state.p),
        scrollTrigger: { trigger: section, start: "top 70%", once: true },
      });
    });

    return () => {
      ctx.revert();
      reveal.set(1);
    };
  }, [anchorRef, reveal, reduced]);

  return reveal;
}
