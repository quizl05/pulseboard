import type { ReactNode } from "react";

export function SectionHeading({ children }: { children: ReactNode }) {
  return (
    <h2 data-reveal="heading" className="m-0 text-[clamp(44px,5vw,72px)] leading-none font-medium tracking-[-0.04em]">
      {children}
    </h2>
  );
}
