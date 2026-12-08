"use client";

import { useSessionValue, type SessionState } from "@/lib/session/store";

const selectAlerted = (s: SessionState) => s.alertSnapshot !== null;
const selectConverted = (s: SessionState) => s.converted;

/**
 * The only live region of the page. Both facts happen once per session, so each is announced once.
 * Nothing else is aria-live: the other readouts change too often.
 */
export function Announcer() {
  const alerted = useSessionValue(selectAlerted);
  const converted = useSessionValue(selectConverted);

  return (
    <div aria-live="polite" className="sr-only">
      <p>{alerted && "Alert: scroll velocity spike detected."}</p>
      <p>{converted && "Conversion recorded. The trial is fictional."}</p>
    </div>
  );
}
