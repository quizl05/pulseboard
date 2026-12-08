"use client";

import { useSyncExternalStore } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useMotionLoaded } from "@/components/motion/MotionFeatures";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const ROLL = { duration: 0.15, ease: "easeOut" } as const;

const noop = () => () => {};
/** false during SSR and hydration, true after: digits present on first paint don't roll in */
const useHydrated = () =>
  useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );

interface RollingNumberProps {
  /** Already formatted value, e.g. "01:24", "11,058", "100%" */
  value: string;
  className?: string;
}

/**
 * A5: rolling digits. Each digit that changes slides up and out while the new one slides in from below
 * (150 ms); separators (":", ",", "%") stay still. Slots are keyed from the right, so units stay units
 * when the number grows. Each slot keeps the width of its digit (tabular-nums: all equal) and clips with
 * clip-path, which, unlike overflow: hidden, keeps the text baseline. Reduced motion: plain text.
 */
export function RollingNumber({ value, className = "" }: RollingNumberProps) {
  const reduced = useReducedMotion();
  const hydrated = useHydrated();
  const loaded = useMotionLoaded();

  if (reduced) return <span className={`tabular-nums ${className}`}>{value}</span>;

  const chars = [...value];
  return (
    <span className={`tabular-nums ${className}`}>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true">
        {chars.map((ch, i) => {
          const slot = chars.length - i; // position from the right
          if (ch < "0" || ch > "9") return <span key={slot}>{ch}</span>;
          return (
            <span key={slot} className="relative inline-block [clip-path:inset(0)]">
              {/* sizer: holds width, height and baseline */}
              <span className="invisible">{ch}</span>
              <AnimatePresence initial={hydrated}>
                <m.span
                  key={ch}
                  className="absolute inset-0"
                  initial={loaded ? { y: "100%" } : false}
                  animate={{ y: 0 }}
                  exit={{ y: "-100%" }}
                  transition={ROLL}
                >
                  {ch}
                </m.span>
              </AnimatePresence>
            </span>
          );
        })}
      </span>
    </span>
  );
}
