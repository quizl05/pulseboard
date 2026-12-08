"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ReportCard, type ReportData } from "@/components/report/ReportCard";
import { useReportPrint } from "@/hooks/useReportPrint";
import { formatTime } from "@/lib/format";
import { SECTION_ORDER, VELOCITY_HISTORY_SIZE } from "@/lib/session/constants";
import { SAMPLE_REPORT, SAMPLE_VELOCITY } from "@/lib/session/sample";
import { getSnapshot, type SessionState } from "@/lib/session/store";

const REFRESH_MS = 1000;
const FILE_NAME = "pulseboard-session-report.png";

const SAMPLE_DATA: ReportData = { ...SAMPLE_REPORT, status: "SAMPLE", velocity: SAMPLE_VELOCITY };

function verdictFor(s: SessionState): string {
  if (s.converted) return "Converted. You saw the product work on you, then pressed the button.";
  if (s.alertSnapshot) return "A skimmer. Fast through the middle, slower where the numbers were about you.";
  return "A reader. Steady pace, no spikes. Not converted yet.";
}

function liveData(s: SessionState): ReportData {
  // Pad with zeros so the line always spans the full 12 s.
  const missing = Math.max(0, VELOCITY_HISTORY_SIZE - s.velocityHistory.length);
  return {
    status: "LIVE",
    time: formatTime(s.timeOnPage),
    scrolledPx: s.scrolledPx,
    clicks: s.clicks,
    conversion: s.converted ? "100%" : "0%",
    velocity: [...new Array<number>(missing).fill(0), ...s.velocityHistory],
    dwell: Object.fromEntries(SECTION_ORDER.map((id) => [id, Math.round(s.dwell[id] ?? 0)])),
    verdict: verdictFor(s),
  };
}

/** The report card on live data (refreshed once a second) and its PNG download. */
export function ReportLive() {
  // Sample on the server, during hydration and until the session is live.
  const [data, setData] = useState(SAMPLE_DATA);
  const [status, setStatus] = useState<"idle" | "rendering" | "failed">("idle");
  const cardRef = useRef<HTMLElement>(null);

  const printRef = useRef<HTMLDivElement>(null);
  const { finish, isPrinting } = useReportPrint(printRef);

  useEffect(() => {
    const id = setInterval(() => {
      const s = getSnapshot();
      if (s.isLive && !isPrinting()) setData(liveData(s));
    }, REFRESH_MS);
    return () => clearInterval(id);
  }, [isPrinting]);

  async function download() {
    const card = cardRef.current;
    if (!card) return;
    // A half-printed card must not end up in the PNG. Data was frozen while printing: refresh it too.
    if (isPrinting()) {
      finish();
      const s = getSnapshot();
      if (s.isLive) flushSync(() => setData(liveData(s)));
    }
    setStatus("rendering");
    try {
      const { toPng } = await import("html-to-image");
      await document.fonts.ready;
      const url = await toPng(card, {
        pixelRatio: 2,
        backgroundColor: getComputedStyle(card).backgroundColor, // paper
      });
      // Detached link: its click does not reach the session tracker.
      const link = document.createElement("a");
      link.href = url;
      link.download = FILE_NAME;
      link.click();
      setStatus("idle");
    } catch (error) {
      console.error("Report rendering failed", error);
      setStatus("failed");
    }
  }

  return (
    <>
      {/* data-heat-surface: the heat overlay draws in ink over this area */}
      <div ref={printRef} data-reveal="report" data-heat-surface="paper" className="relative flex w-full max-w-[840px] flex-col">
        {/* A10 printer slit, 20px past the card on each side; only ever shown by the animation */}
        <span aria-hidden="true" data-print-slit className="pointer-events-none absolute -inset-x-5 top-0 z-10 h-px bg-fg opacity-0" />
        <ReportCard ref={cardRef} data={data} />
      </div>
      <button
        type="button"
        onClick={download}
        disabled={status === "rendering"}
        className="min-h-12 border border-fg px-[22px] font-mono text-[13px] disabled:opacity-60"
      >
        {status === "rendering" ? "Rendering…" : status === "failed" ? "Try again" : "Download report (PNG)"}
      </button>
    </>
  );
}
