import { useCallback, useEffect, useRef, type RefObject } from "react";
import { gsap, ScrollTrigger } from "@/lib/motion/gsap";
import { isMotionReady } from "@/lib/motion/ready";
import { useReducedMotion } from "./useReducedMotion";

/** Length of the polyline on screen: with non-scaling-stroke, dashes are measured in screen px */
function screenLength(line: SVGPolylineElement): number {
  const svg = line.ownerSVGElement;
  if (!svg) return 0;
  const { width, height } = svg.getBoundingClientRect();
  const sx = width / svg.viewBox.baseVal.width;
  const sy = height / svg.viewBox.baseVal.height;
  const points = [...line.points];
  return points.slice(1).reduce((sum, p, i) => sum + Math.hypot((p.x - points[i].x) * sx, (p.y - points[i].y) * sy), 0);
}

/**
 * A10: on the first entry of the card (top 75%): the printer slit appears, the card comes out of it
 * top → bottom (clip-path + y 24 → 0, 1.2 s), then chart A draws, bars B grow, the verdict fades in.
 * Targets inside the root: [data-print-slit], article, [data-print-line], [data-print-bar], [data-print-verdict].
 * Inline styles are cleared when it ends, so the PNG export sees a plain card.
 */
export function useReportPrint(rootRef: RefObject<HTMLElement | null>) {
  const reduced = useReducedMotion();
  const timeline = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reduced || !isMotionReady()) return;
    const q = gsap.utils.selector(root);
    const slit = q("[data-print-slit]");
    const card = q("article");
    const line = root.querySelector<SVGPolylineElement>("[data-print-line]");
    const bars = q("[data-print-bar]");
    const verdict = q("[data-print-verdict]");

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        paused: true,
        onComplete: () => {
          gsap.set(card, { clearProps: "clipPath,transform" });
          gsap.set(bars, { clearProps: "transform" });
          gsap.set(verdict, { clearProps: "opacity" });
          if (line) gsap.set(line, { clearProps: "strokeDasharray,strokeDashoffset" });
        },
      });
      tl.set(root, { opacity: 1 }, 0); // undo the [data-reveal] hiding; parts below start hidden on their own
      tl.fromTo(slit, { opacity: 0, scaleX: 0.6 }, { opacity: 1, scaleX: 1, duration: 0.3, ease: "power2.out" }, 0);
      tl.fromTo(
        card,
        { clipPath: "inset(0% 0% 100% 0%)", y: 24 },
        { clipPath: "inset(0% 0% 0% 0%)", y: 0, duration: 1.2, ease: "power1.inOut" },
        0.3,
      );
      if (line) {
        const length = () => screenLength(line);
        tl.fromTo(
          line,
          { strokeDasharray: length, strokeDashoffset: length },
          { strokeDashoffset: 0, duration: 0.8, ease: "power1.inOut" },
          1.5,
        );
      }
      tl.fromTo(bars, { scaleX: 0 }, { scaleX: 1, duration: 0.5, stagger: 0.07, ease: "power2.out" }, 1.7);
      tl.fromTo(verdict, { opacity: 0 }, { opacity: 1, duration: 0.5 }, 2.3);
      timeline.current = tl;

      const st = ScrollTrigger.create({ trigger: root, start: "top 75%", once: true, onEnter: () => tl.play() });
      if (st.progress > 0) tl.play(); // opened below the start
    });

    return () => {
      timeline.current = null;
      ctx.revert();
    };
  }, [rootRef, reduced]);

  /** Jump to the end state (before the PNG export) */
  const finish = useCallback(() => {
    timeline.current?.progress(1).pause();
  }, []);
  /** While true the card's data should not change (the chart length is being drawn) */
  const isPrinting = useCallback(() => timeline.current?.isActive() ?? false, []);

  return { finish, isPrinting };
}
