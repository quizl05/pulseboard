import { useEffect, useState } from "react";

export interface SectionBand {
  /** data-section id; null for the unlabeled remainder (footer) */
  id: string | null;
  /** Fractions of the document height, 0–1 */
  top: number;
  height: number;
}

/** Document height as the tracker sees it (layout height; ignores absolutely positioned overlays) */
export const documentHeight = () => document.body.offsetHeight;

function measure(): SectionBand[] {
  const total = documentHeight();
  if (total <= 0) return [];
  const bands: SectionBand[] = [];
  let end = 0;
  document.querySelectorAll<HTMLElement>("[data-section]").forEach((el) => {
    const rect = el.getBoundingClientRect();
    const top = (rect.top + window.scrollY) / total;
    const height = rect.height / total;
    bands.push({ id: el.dataset.section ?? null, top, height });
    end = Math.max(end, top + height);
  });
  if (end < 0.999) bands.push({ id: null, top: end, height: 1 - end });
  return bands;
}

const round = (bands: SectionBand[]) =>
  bands.map((b) => `${b.id}:${b.top.toFixed(4)}:${b.height.toFixed(4)}`).join("|");

/**
 * Real section positions relative to the whole document, in the same scale as heat rows
 * (pageY / document height). `fallback` is used on the server and in the first client
 * render (no hydration mismatch), then replaced by measurements on every layout resize.
 */
export function useSectionBands(fallback: SectionBand[]): SectionBand[] {
  const [bands, setBands] = useState(fallback);

  useEffect(() => {
    const observer = new ResizeObserver(() => {
      const next = measure();
      setBands((prev) => (round(prev) === round(next) ? prev : next));
    });
    observer.observe(document.body); // fires once on observe, then on every height change
    return () => observer.disconnect();
  }, []);

  return bands;
}
