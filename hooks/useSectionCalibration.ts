import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/motion/gsap";
import { isMotionReady } from "@/lib/motion/ready";
import { useReducedMotion } from "./useReducedMotion";

/** A section calibrates once its top is 20% into the viewport */
const START = "top 80%";

const sections = () => [...document.querySelectorAll<HTMLElement>("section[data-calibrate]")];

/** "Y 01920": offset of the section from the top of the document, 5 digits */
function writeOffsets() {
  for (const s of sections()) {
    const el = s.querySelector<HTMLElement>(':scope > [data-reveal="coord"]');
    if (!el) continue;
    const y = Math.max(0, Math.round(s.getBoundingClientRect().top + window.scrollY));
    el.textContent = `Y ${String(y).padStart(5, "0")}`;
  }
}

/**
 * A11: instrument calibration of each section[data-calibrate].
 * - Always: fills the "Y 01920" corner label, recomputed when the page resizes.
 * - Animated (not reduced motion): once per section, when its top is 20% into the viewport,
 *   the top rule draws left → right (scaleX, 800 ms), the label and coord fade in,
 *   the heading rises 16px with a fade. Sections already past their start on mount play right away.
 *   ScrollTriggers and inline styles are reverted on unmount.
 */
export function useSectionCalibration(): void {
  const reduced = useReducedMotion();

  useEffect(() => {
    writeOffsets();
    const ro = new ResizeObserver(writeOffsets);
    ro.observe(document.body); // section offsets change only when something above changes height
    window.addEventListener("resize", writeOffsets);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", writeOffsets);
    };
  }, []);

  useEffect(() => {
    if (reduced || !isMotionReady()) return;

    const ctx = gsap.context(() => {
      for (const section of sections()) {
        const rule = section.querySelectorAll(':scope > [data-reveal="rule"]');
        const labels = section.querySelectorAll('[data-reveal="label"], :scope > [data-reveal="coord"]');
        const headings = section.querySelectorAll('[data-reveal="heading"]');

        const tl = gsap.timeline({ paused: true, defaults: { ease: "power2.out" } });
        if (rule.length) tl.fromTo(rule, { opacity: 1, scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: "power2.inOut" }, 0);
        if (labels.length) tl.fromTo(labels, { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 0.08 }, 0.2);
        if (headings.length) tl.fromTo(headings, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6 }, 0.3);

        let played = false;
        const reveal = () => {
          if (played) return;
          played = true;
          tl.play();
        };
        const st = ScrollTrigger.create({ trigger: section, start: START, onEnter: reveal });
        if (st.progress > 0) reveal(); // opened below the start (reload, anchor)
      }
    });

    return () => ctx.revert();
  }, [reduced]);
}
