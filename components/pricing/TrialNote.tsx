"use client";

import { useSession } from "@/lib/session/store";

/** Live caption under the trial button */
export function TrialNote() {
  const { converted } = useSession();

  return (
    <p aria-live="polite" className="font-mono text-xs text-muted">
      {converted
        ? "Conversion recorded. The trial is fictional."
        : "14 days · no card · conversion currently 0%"}
    </p>
  );
}
