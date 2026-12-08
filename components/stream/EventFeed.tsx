"use client";

import { useState } from "react";
import * as m from "motion/react-m";
import { useMotionLoaded } from "@/components/motion/MotionFeatures";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import type { SessionEvent } from "@/lib/session/store";

/** Seconds → "mm:ss.s" */
function formatStamp(seconds: number): string {
  const tenths = Math.round(seconds * 10);
  const mm = String(Math.floor(tenths / 600)).padStart(2, "0");
  const ss = ((tenths % 600) / 10).toFixed(1).padStart(4, "0");
  return `${mm}:${ss}`;
}

interface EventFeedProps {
  /** Newest first */
  events: SessionEvent[];
  /** Events logged in total; keeps row keys stable as new ones arrive */
  total: number;
}

const TYPE_COLOR: Partial<Record<SessionEvent["type"], string>> = {
  convert: "text-signal",
  alert: "text-alert",
};

const ENTER = { duration: 0.25, ease: "easeOut" } as const;
const SHIFT = { duration: 0.25, ease: "easeOut" } as const;
const HIGHLIGHT = { duration: 1, ease: "easeOut" } as const;

/**
 * Event table, newest on top.
 * A9: a row that arrives after the first render slides in from above (y −8 → 0, fade, 250 ms) with an
 * fg/6% wash that fades over 1 s; the rows below move down smoothly (layout="position", transform only).
 * Rows pushed past the visible count unmount at once (no exit animation).
 * Rows present on the first render never animate: remount the feed (key) to switch sample → live silently.
 * Reduced motion: no entrance, no shift, no wash.
 */
export function EventFeed({ events, total }: EventFeedProps) {
  const reduced = useReducedMotion();
  const loaded = useMotionLoaded();
  // Row keys of the first render: those rows are already there, they don't slide in
  const [initialKeys] = useState(() => new Set(events.map((_, i) => total - i)));

  return (
    <div className="min-w-0 flex-[999_1_520px] border-b border-line font-mono text-sm">
      <div className="flex gap-6 pb-3 text-[11px] text-muted max-sm:hidden">
        <span className="w-20 shrink-0">T+</span>
        <span className="w-[110px] shrink-0">EVENT</span>
        <span>DETAIL</span>
      </div>
      <ol>
        {events.map(({ t, type, detail }, i) => {
          const key = total - i;
          const enters = !reduced && !initialKeys.has(key);
          return (
            <m.li
              key={key}
              layout={reduced ? false : "position"}
              initial={enters && loaded ? { opacity: 0, y: -8 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...ENTER, layout: SHIFT }}
              className="relative isolate flex min-h-14 items-center gap-6 border-t border-line max-sm:flex-wrap max-sm:content-center max-sm:gap-x-3 max-sm:gap-y-1 max-sm:py-3"
            >
              {enters && (
                <m.span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -z-10 bg-fg/6"
                  initial={loaded ? { opacity: 1 } : false}
                  animate={{ opacity: 0 }}
                  transition={HIGHLIGHT}
                />
              )}
              <span className="w-20 shrink-0 text-muted tabular-nums max-sm:w-auto">{formatStamp(t)}</span>
              <span className={`w-[110px] shrink-0 max-sm:w-auto ${TYPE_COLOR[type] ?? "text-body"}`}>
                {type}
              </span>
              <span className="min-w-0 flex-1 break-words max-sm:basis-full">{detail}</span>
            </m.li>
          );
        })}
      </ol>
    </div>
  );
}
