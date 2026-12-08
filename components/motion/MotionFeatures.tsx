"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { LazyMotion } from "motion/react";

const MotionLoaded = createContext(false);

/**
 * Whether the lazy Motion features have arrived. An `m.*` element mounted before that does not animate,
 * so it must be given `initial={false}` then, or it stays at its initial (hidden) state.
 */
export const useMotionLoaded = () => useContext(MotionLoaded);

/**
 * Motion features are fetched after hydration instead of with the page. Use `m.*` from "motion/react-m",
 * never `motion.*` (strict mode throws): that would pull everything back into the first load.
 */
export function MotionFeatures({ children }: { children: ReactNode }) {
  const [loaded, setLoaded] = useState(false);
  // a stable function: LazyMotion calls it once, after mount
  const [loadFeatures] = useState(() => async () => {
    const features = (await import("@/lib/motion/features")).default;
    setLoaded(true);
    return features;
  });

  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionLoaded value={loaded}>{children}</MotionLoaded>
    </LazyMotion>
  );
}
