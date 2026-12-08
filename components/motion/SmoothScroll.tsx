"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { gsap, ScrollTrigger } from "@/lib/motion/gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/** Primary input is a finger: keep native (momentum) scrolling */
const TOUCH_QUERY = "(pointer: coarse)";

/**
 * Lenis smooth scroll, driven by the GSAP ticker so ScrollTrigger and Lenis share one frame.
 * Off with reduced motion and on touch devices (native scroll there). Renders nothing.
 * In-page links (href="#id") scroll through lenis.scrollTo instead of jumping.
 */
export function SmoothScroll() {
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced || window.matchMedia(TOUCH_QUERY).matches) return;

    const lenis = new Lenis({ autoRaf: false, anchors: false });
    lenis.on("scroll", ScrollTrigger.update);

    const raf = (time: number) => lenis.raf(time * 1000); // gsap ticker time is in seconds
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0); // no time jumps after a long frame: Lenis and the page stay in step

    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a[href^="#"]') : null;
      if (!link) return;
      const hash = link.getAttribute("href") ?? "#";
      const target = hash === "#" ? 0 : document.getElementById(decodeURIComponent(hash.slice(1)));
      if (target === null) return; // unknown id: leave it to the browser
      e.preventDefault();
      lenis.scrollTo(target);
      if (hash !== "#") history.pushState(null, "", hash);
    }
    document.addEventListener("click", onClick);

    return () => {
      document.removeEventListener("click", onClick);
      gsap.ticker.remove(raf);
      gsap.ticker.lagSmoothing(500, 33); // GSAP defaults
      lenis.destroy();
    };
  }, [reduced]);

  return null;
}
