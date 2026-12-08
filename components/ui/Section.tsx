import type { ReactNode } from "react";

interface SectionProps {
  /** Becomes data-section, used by the session tracker */
  id: string;
  className?: string;
  /** No top rule (first section, or the section above draws the line) */
  noBorder?: boolean;
  /** Color classes of the top rule */
  ruleClassName?: string;
  /** A11 calibration: the rule draws in, label and heading reveal, "Y 01920" in the corner. Off for the hero */
  calibrate?: boolean;
  children?: ReactNode;
}

/**
 * The top border is a 1px element (data-reveal="rule"), not a CSS border, so A11 can scale it in.
 * The Y offset label is filled by useSectionCalibration (empty without JS).
 */
export function Section({
  id,
  className = "",
  noBorder = false,
  ruleClassName = "bg-line",
  calibrate = true,
  children,
}: SectionProps) {
  return (
    <section
      id={id}
      data-section={id}
      data-calibrate={calibrate || undefined}
      className={`relative px-[clamp(20px,5.5vw,80px)] ${className}`}
    >
      {!noBorder && (
        <span
          aria-hidden="true"
          data-reveal={calibrate ? "rule" : undefined}
          className={`pointer-events-none absolute inset-x-0 top-0 h-px origin-left ${ruleClassName}`}
        />
      )}
      {calibrate && (
        <span
          aria-hidden="true"
          data-reveal="coord"
          className="absolute top-4 right-[clamp(20px,5.5vw,80px)] font-mono text-[10px] text-muted tabular-nums"
        />
      )}
      {children}
    </section>
  );
}
