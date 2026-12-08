import { useEffect } from "react";
import { gsap } from "@/lib/motion/gsap";
import { isMotionReady } from "@/lib/motion/ready";
import { useReducedMotion } from "./useReducedMotion";

/** Typing speed, s per character */
const CHAR_S = 0.035;
/** Caret blink half-period, s */
const BLINK_S = 0.53;

/** The caret goes away for good on the first pointer move (or tap); survives effect re-runs */
let caretDismissed = false;

/**
 * A3: hero intro, once on load. Header items stagger in, the h1 types out character by character,
 * then a block caret blinks until the pointer first moves. X-axis ticks draw left → right (scaleX),
 * Y-axis labels appear bottom → top. Targets are found by data attributes inside [data-section="signal"]:
 * data-reveal="hero-head" | "char" | "y-label" | "x-ticks", data-caret.
 * Off with reduced motion (nothing is hidden then). Everything is reverted on unmount.
 */
export function useHeroIntro(): void {
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced || !isMotionReady()) return;
    const root = document.querySelector<HTMLElement>('[data-section="signal"]');
    if (!root) return;
    const all = (sel: string) => [...root.querySelectorAll<HTMLElement>(sel)];
    const head = all('[data-reveal="hero-head"]');
    const chars = all('[data-reveal="char"]');
    const yLabels = all('[data-reveal="y-label"]').reverse(); // DOM is top → bottom
    const ticks = all('[data-reveal="x-ticks"]');
    const caret = root.querySelector<HTMLElement>("[data-caret]");
    let blink: gsap.core.Timeline | null = null;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power2.out" } });
      tl.fromTo(head, { opacity: 0, y: -6 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.12 }, 0);
      tl.fromTo(ticks, { opacity: 1, scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: "power2.inOut" }, 0.15);
      tl.fromTo(yLabels, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.35, stagger: 0.12 }, 0.2);
      // letters are hidden by color (globals.css); each one takes the h1 color in turn
      const ink = getComputedStyle(chars[0].parentElement!).color;
      tl.to(chars, { color: ink, duration: 0.01, stagger: CHAR_S, ease: "none" }, 0.35);
      tl.call(() => {
        if (caretDismissed || !caret) return;
        ctx.add(() => {
          blink = gsap
            .timeline({ repeat: -1 })
            .set(caret, { opacity: 1 }, 0)
            .set(caret, { opacity: 0 }, BLINK_S)
            .set(caret, { opacity: 1 }, BLINK_S * 2);
        });
      });
    });

    function dismiss() {
      caretDismissed = true;
      stopListening();
      blink?.kill();
      if (caret) ctx.add(() => gsap.to(caret, { opacity: 0, duration: 0.15 }));
    }
    function stopListening() {
      window.removeEventListener("mousemove", dismiss);
      window.removeEventListener("pointerdown", dismiss);
    }
    if (!caretDismissed) {
      window.addEventListener("mousemove", dismiss, { passive: true });
      // touch: a tap stands in for the cursor (same as the session tracker)
      window.addEventListener("pointerdown", dismiss, { passive: true });
    }

    return () => {
      stopListening();
      ctx.revert();
    };
  }, [reduced]);
}
