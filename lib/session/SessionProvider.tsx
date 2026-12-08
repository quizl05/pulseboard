"use client";

import { useEffect, type ReactNode } from "react";
import { startTracking, stopTracking } from "./tracker";

export function SessionProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    startTracking();
    return () => stopTracking();
  }, []);

  return <>{children}</>;
}
