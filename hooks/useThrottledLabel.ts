import { useEffect, useRef, useState } from "react";

/** Chart descriptions change at most this often: screen readers re-read a changed name */
const INTERVAL_MS = 5000;

/** `label`, updated at most once per INTERVAL_MS; the latest value always arrives in the end */
export function useThrottledLabel(label: string): string {
  const [shown, setShown] = useState(label);
  const changedAt = useRef(-Infinity);

  useEffect(() => {
    if (label === shown) return;
    // re-created on every new label, but the deadline stays the same, so frequent changes cannot postpone it
    const wait = Math.max(0, changedAt.current + INTERVAL_MS - performance.now());
    const id = setTimeout(() => {
      changedAt.current = performance.now();
      setShown(label);
    }, wait);
    return () => clearTimeout(id);
  }, [label, shown]);

  return shown;
}
