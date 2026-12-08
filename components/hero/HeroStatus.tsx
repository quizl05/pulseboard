"use client";

import { useSession } from "@/lib/session/store";

/** Top-bar badge: SAMPLE until the first move or scroll, then LIVE */
export function HeroStatus() {
  const { isLive } = useSession();
  return (
    <span data-reveal="hero-head" className="text-signal">
      {isLive ? "● LIVE" : "● SAMPLE · MOVE TO GO LIVE"}
    </span>
  );
}
