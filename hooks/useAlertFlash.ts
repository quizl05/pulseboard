import { useEffect, type RefObject } from "react";
import { animate } from "motion/mini"; // WAAPI-only animate: opacity needs nothing more
import { useReducedMotion } from "./useReducedMotion";

/** Part of the section that must be on screen for the flash to play */
const VISIBLE = 0.3;

/**
 * A8: the alert section flashes once per real armed → triggered transition (`flashes` counts them;
 * 0 = never, so sample state and page load don't flash).
 * - [data-alert-flash] (alert/25% layer) fades out over 600 ms, uncovering the section's alert/6%;
 * - the frame (top rule + [data-alert-line]) blinks 3 times by opacity.
 * The spike usually happens while scrolling elsewhere: the flash waits until the section is on screen.
 * Off with reduced motion. Stopped (jumped to the end state) on unmount.
 */
export function useAlertFlash(anchorRef: RefObject<HTMLElement | null>, flashes: number): void {
  const reduced = useReducedMotion();

  useEffect(() => {
    if (flashes === 0 || reduced) return;
    const section = anchorRef.current?.closest("section");
    const wash = section?.querySelector<HTMLElement>(":scope > [data-alert-flash]");
    if (!section || !wash) return;
    const frame = section.querySelectorAll<HTMLElement>(':scope > [data-reveal="rule"], :scope > [data-alert-line]');

    let controls: ReturnType<typeof animate>[] = [];
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        controls = [
          animate(wash, { opacity: [1, 0] }, { duration: 0.6, ease: "easeOut" }),
          animate(frame, { opacity: [1, 0, 1, 0, 1, 0, 1] }, { duration: 0.6, ease: "linear" }),
        ];
      },
      { threshold: VISIBLE },
    );
    io.observe(section);

    return () => {
      io.disconnect();
      controls.forEach((c) => c.complete());
    };
  }, [anchorRef, flashes, reduced]);
}
