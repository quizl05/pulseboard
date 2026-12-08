import { useEffect, type RefObject } from "react";
import { useReducedMotion } from "./useReducedMotion";

/** Label offset from the cursor, px; flips to the other side near the right / bottom edge */
const OFFSET = 10;
const FLIP_X = 140;
const FLIP_Y = 32;

/**
 * A4: crosshair that follows the mouse. Only for a fine pointer and without reduced motion.
 * The root holds [data-line="h"], [data-line="v"] and [data-label]; they move by transform,
 * written in rAF (at most once per frame, only after a move). No React state.
 * Hidden (root opacity 0) until the first move and whenever the mouse leaves the window.
 */
export function useCrosshair(rootRef: RefObject<HTMLElement | null>): void {
  const reduced = useReducedMotion();

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reduced || !window.matchMedia("(pointer: fine)").matches) return;
    const h = root.querySelector<HTMLElement>('[data-line="h"]');
    const v = root.querySelector<HTMLElement>('[data-line="v"]');
    const label = root.querySelector<HTMLElement>("[data-label]");
    if (!h || !v || !label) return;

    let x = 0;
    let y = 0;
    let raf = 0;
    let shown = false;

    function frame() {
      raf = 0;
      h!.style.transform = `translate3d(0, ${y}px, 0)`;
      v!.style.transform = `translate3d(${x}px, 0, 0)`;
      const flipX = x > window.innerWidth - FLIP_X;
      const flipY = y > window.innerHeight - FLIP_Y;
      label!.style.transform =
        `translate3d(${flipX ? x - OFFSET : x + OFFSET}px, ${flipY ? y - OFFSET : y + OFFSET}px, 0)` +
        ` translate(${flipX ? -100 : 0}%, ${flipY ? -100 : 0}%)`;
      label!.textContent = `x ${Math.round(x)} · y ${Math.round(y)}`;
      if (!shown) {
        shown = true;
        root!.style.opacity = "1";
      }
    }

    function onMove(e: MouseEvent) {
      x = e.clientX;
      y = e.clientY;
      if (!raf) raf = requestAnimationFrame(frame);
    }

    function onOut(e: MouseEvent) {
      if (e.relatedTarget !== null) return; // still inside the page
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      shown = false;
      root!.style.opacity = "0";
    }

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseout", onOut, { passive: true });
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseout", onOut);
      if (raf) cancelAnimationFrame(raf);
      root.style.opacity = "";
    };
  }, [rootRef, reduced]);
}
