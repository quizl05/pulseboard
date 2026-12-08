"use client";

import { useLayoutEffect } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { MOTION_READY_CLASS, REDUCED_MOTION_QUERY } from "@/lib/motion/ready";

/**
 * Keeps html.motion-ready in sync after the inline <head> script set it:
 * - re-applies it after React resets <html> attributes (dev Strict Mode remount);
 * - drops it when reduced motion is switched on (hidden states vanish), restores it when switched off.
 * Layout effect: runs before paint and before the animation hooks' effects read isMotionReady().
 */
export function MotionReady() {
  const reduced = useReducedMotion(); // subscription only; the value is read directly below (hydration gives false)

  useLayoutEffect(() => {
    window.__pbMotion = true;
    const on = !window.__pbMotionOff && !window.matchMedia(REDUCED_MOTION_QUERY).matches;
    document.documentElement.classList.toggle(MOTION_READY_CLASS, on);
  }, [reduced]);

  return null;
}
