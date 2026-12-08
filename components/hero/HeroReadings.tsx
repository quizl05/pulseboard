"use client";

import { useSession } from "@/lib/session/store";

// Placeholders shown until the visitor goes live (and on the server).
const SAMPLE_X = 642;
const SAMPLE_Y = 418;

export function HeroReadings({ samplePeak }: { samplePeak: number }) {
  const { isLive, pointer, pointerPeak } = useSession();
  const readings = [
    { label: "CURSOR X", value: isLive ? Math.round(pointer.x) : SAMPLE_X },
    { label: "CURSOR Y", value: isLive ? Math.round(pointer.y) : SAMPLE_Y },
    { label: "PEAK px/s", value: isLive ? pointerPeak : samplePeak },
  ];

  return (
    <dl className="mt-auto flex flex-wrap gap-12 py-12 max-sm:grid max-sm:grid-cols-3 max-sm:gap-3">
      {readings.map(({ label, value }) => (
        <div key={label}>
          <dt className="font-mono text-[11px] text-muted">{label}</dt>
          <dd className="font-mono text-[40px] font-light text-signal tabular-nums max-sm:text-[28px]">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
