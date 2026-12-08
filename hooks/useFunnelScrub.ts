import { useEffect, useRef, type RefObject } from "react";
import { gsap } from "@/lib/motion/gsap";
import { isMotionReady } from "@/lib/motion/ready";
import { useReducedMotion } from "./useReducedMotion";

/** Timeline units: start of bar i = i × STAGGER, each fills in FILL */
const STAGGER = 0.15;
const FILL = 0.4;

/**
 * A7: scrubbed from the section entering (top 80%) to its middle reaching the viewport middle.
 * Bars fill from the left (clip-path), percentages count up from 0, the «◂ YOU» marker shows once
 * the bar of the visitor's step is full. Reversible. Targets inside the list:
 * [data-funnel-bar], [data-funnel-pct="58"], [data-funnel-marker].
 */
export function useFunnelScrub(listRef: RefObject<HTMLElement | null>, currentIndex: number): void {
  const reduced = useReducedMotion();
  const indexRef = useRef(currentIndex);
  const renderRef = useRef<() => void>(() => {});

  useEffect(() => {
    indexRef.current = currentIndex;
    renderRef.current(); // the marker moved: is its new bar full?
  }, [currentIndex]);

  useEffect(() => {
    const list = listRef.current;
    const section = list?.closest("section");
    if (!list || !section || reduced || !isMotionReady()) return;

    const bars = [...list.querySelectorAll<HTMLElement>("[data-funnel-bar]")];
    const pcts = [...list.querySelectorAll<HTMLElement>("[data-funnel-pct]")];
    const marker = list.querySelector<HTMLElement>("[data-funnel-marker]");
    const fills = bars.map(() => ({ p: 0 }));

    function render() {
      fills.forEach(({ p }, i) => {
        bars[i].style.clipPath = `inset(0 ${(1 - p) * 100}% 0 0)`;
        const text = pcts[i]?.firstChild; // keep React's text node, change only its value
        if (text) text.nodeValue = `${Math.round(Number(pcts[i].dataset.funnelPct) * p)}%`;
      });
      if (marker) marker.style.opacity = (fills[indexRef.current]?.p ?? 0) >= 0.999 ? "1" : "0";
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onUpdate: render,
        scrollTrigger: { trigger: section, start: "top 80%", end: "center center", scrub: true },
      });
      fills.forEach((fill, i) => tl.to(fill, { p: 1, duration: FILL, ease: "none" }, i * STAGGER));
    });
    renderRef.current = render;
    render();

    return () => {
      ctx.revert();
      renderRef.current = () => {};
      bars.forEach((bar) => (bar.style.clipPath = ""));
      pcts.forEach((el) => {
        if (el.firstChild) el.firstChild.nodeValue = `${el.dataset.funnelPct}%`;
      });
      if (marker) marker.style.opacity = "";
    };
  }, [listRef, reduced]);
}
