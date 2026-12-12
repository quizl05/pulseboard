"use client";

import { useEffect, useState } from "react";
import { RollingNumber } from "@/components/ui/RollingNumber";
import { formatTime } from "@/lib/format";
import { useSession } from "@/lib/session/store";

/** Whether any part of the first element matching `selector` is in the viewport */
function useInView(selector: string, initial: boolean): boolean {
  const [inView, setInView] = useState(initial);

  useEffect(() => {
    const el = document.querySelector(selector);
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, [selector]);

  return inView;
}

export function SessionPanel() {
  const { timeOnPage, scrolledPx, clicks, converted } = useSession();
  // shown between the hero and pricing: from pricing down it would cover the prices and the trial button
  const heroInView = useInView('[data-section="signal"]', true);
  const pricingInView = useInView('[data-section="pricing"]', false);
  const footerInView = useInView("footer", false);
  const visible = !heroInView && !pricingInView && !footerInView;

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
            <dd className="text-[22px] text-signal max-sm:text-base">
              <RollingNumber value={value} />
            </dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}
