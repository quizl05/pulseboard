interface SectionLabelProps {
  /** e.g. "02" */
  index: string;
  /** e.g. "Attention" — rendered uppercase */
  name: string;
  className?: string;
}

/** Mono caption like "02 / ATTENTION". */
export function SectionLabel({ index, name, className = "" }: SectionLabelProps) {
  return (
    <p data-reveal="label" className={`font-mono text-xs text-muted uppercase ${className}`}>
      {index} / {name}
    </p>
  );
}
