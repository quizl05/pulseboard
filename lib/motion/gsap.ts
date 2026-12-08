import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Single entry point for GSAP: import { gsap, ScrollTrigger } from "@/lib/motion/gsap".
 * ScrollTrigger is registered once, in the browser only (the module may also be evaluated during SSR).
 */
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export { gsap, ScrollTrigger };
