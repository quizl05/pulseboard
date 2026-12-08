import type { ReactNode } from "react";

interface SectionProps {
  /** Becomes data-section, used by the session tracker */
  id: string;
  className?: string;
  /** Drop the top border (first section) */
  noBorder?: boolean;
  children?: ReactNode;
}

export function Section({ id, className = "", noBorder = false, children }: SectionProps) {
  return (
    <section
      id={id}
      data-section={id}
      className={`px-[clamp(20px,5.5vw,80px)] ${noBorder ? "" : "border-t border-line"} ${className}`}
    >
      {children}
    </section>
  );
}
