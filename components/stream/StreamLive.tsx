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

export function StreamFeed() {
  const count = useSessionValue(selectCount);
  const events = useSessionValue(selectEvents);
  return <EventFeed events={events.slice(0, VISIBLE)} total={count} />;
}
