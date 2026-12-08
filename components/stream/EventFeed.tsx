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

export function EventFeed({ events, total }: EventFeedProps) {
  return (
    <div className="min-w-0 flex-[999_1_520px] border-b border-line font-mono text-sm">
      <div className="flex gap-6 pb-3 text-[11px] text-muted max-sm:hidden">
        <span className="w-20 shrink-0">T+</span>
        <span className="w-[110px] shrink-0">EVENT</span>
        <span>DETAIL</span>
      </div>
      <ol>
        {events.map(({ t, type, detail }, i) => (
          <li key={total - i} className="flex min-h-14 items-center gap-6 border-t border-line max-sm:flex-wrap max-sm:content-center max-sm:gap-x-3 max-sm:gap-y-1 max-sm:py-3">
            <span className="w-20 shrink-0 text-muted tabular-nums max-sm:w-auto">{formatStamp(t)}</span>
            <span className={`w-[110px] shrink-0 max-sm:w-auto ${TYPE_COLOR[type] ?? "text-body"}`}>
              {type}
            </span>
            <span className="min-w-0 flex-1 break-words max-sm:basis-full">{detail}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
