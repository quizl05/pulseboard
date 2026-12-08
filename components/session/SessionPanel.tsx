"use client";

import { useEffect, useState } from "react";
import { useSession } from "@/lib/session/store";

/** Seconds → "mm:ss" */
function formatTime(seconds: number): string {
  const total = Math.floor(seconds);
  const mm = String(Math.floor(total / 60)).padStart(2, "0");
  const ss = String(total % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

/** true once the hero (data-section="signal") has completely left the viewport */
function useHeroGone(): boolean {
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const hero = document.querySelector('[data-section="signal"]');
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => setGone(!entry.isIntersecting));
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  return gone;
}

export function SessionPanel() {
  const { timeOnPage, scrolledPx, clicks, converted } = useSession();
  const visible = useHeroGone();

  const rows = [
    { label: "time on page", value: formatTime(timeOnPage) },
    { label: "px scrolled", value: scrolledPx.toLocaleString("en-US") },
    { label: "clicks", value: clicks.toLocaleString("en-US") },
    { label: "conversion", value: converted ? "100%" : "0%" },
  ];

  return (
    <aside
      aria-label="Your session"
      aria-hidden={!visible}
      className={`fixed right-6 bottom-6 z-50 w-[264px] border border-fg bg-bg font-mono text-xs transition-[opacity,translate] duration-300 motion-reduce:translate-y-0 motion-reduce:transition-[opacity] max-sm:right-0 max-sm:bottom-0 max-sm:left-0 max-sm:w-auto max-sm:border-b-0 ${
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
      }`}
    >
      <div className="flex justify-between border-b border-fg px-3.5 py-2.5 tracking-[0.08em] max-sm:hidden">
        <span>YOUR SESSION</span>
        <span className="text-signal" aria-hidden="true">
          ●
        </span>
      </div>
      <dl className="divide-y divide-line max-sm:grid max-sm:grid-cols-4 max-sm:divide-y-0">
        {rows.map(({ label, value }) => (
          <div
            key={label}
            className="flex items-baseline justify-between px-3.5 py-2.5 max-sm:min-w-0 max-sm:flex-col max-sm:items-start max-sm:px-2"
          >
            <dt className="text-muted max-sm:text-[10px] max-sm:whitespace-nowrap">{label}</dt>
            <dd className="text-[22px] text-signal tabular-nums max-sm:text-base">{value}</dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}
