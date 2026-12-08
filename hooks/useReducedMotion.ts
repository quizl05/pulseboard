import { useSyncExternalStore } from "react";
import { REDUCED_MOTION_QUERY } from "@/lib/motion/ready";

function subscribe(onChange: () => void): () => void {
  const mq = window.matchMedia(REDUCED_MOTION_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

const getSnapshot = () => window.matchMedia(REDUCED_MOTION_QUERY).matches;
/** Server and hydration: motion allowed; the real value arrives right after hydration */
const getServerSnapshot = () => false;

/** prefers-reduced-motion: reduce, live (follows OS setting changes). false on the server. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
