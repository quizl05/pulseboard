"use client";

import { EventFeed } from "@/components/stream/EventFeed";
import { SAMPLE_EVENTS } from "@/lib/session/sample";
import { useSessionValue, type SessionState } from "@/lib/session/store";

const VISIBLE = 10;

/* Sample until isLive (also the server render and hydration). store.events is replaced only
   when an event is added, i.e. together with eventCount, so there are no per-tick re-renders. */
const selectCount = (s: SessionState) => (s.isLive ? s.eventCount : SAMPLE_EVENTS.length);
const selectEvents = (s: SessionState) => (s.isLive ? s.events : SAMPLE_EVENTS);

export function StreamCount() {
  const count = useSessionValue(selectCount);
  return <span className="text-[72px] font-light text-signal tabular-nums">{count}</span>;
}

const selectLive = (s: SessionState) => s.isLive;

export function StreamFeed() {
  const count = useSessionValue(selectCount);
  const events = useSessionValue(selectEvents);
  const live = useSessionValue(selectLive);
  // key: sample → live remounts the feed, so the live rows appear without the A9 entrance
  return <EventFeed key={live ? "live" : "sample"} events={events.slice(0, VISIBLE)} total={count} />;
}
