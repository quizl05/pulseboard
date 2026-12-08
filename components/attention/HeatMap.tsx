import { HEAT_COLS, HEAT_ROWS } from "@/lib/session/constants";

export interface HeatSection {
  id: string;
  label: string;
  /** Relative height of the band */
  weight: number;
}

interface HeatMapProps {
  /** "col_row" → value, HEAT_COLS × HEAT_ROWS grid */
  heat: Record<string, number>;
  sections: HeatSection[];
}

export function HeatMap({ heat, sections }: HeatMapProps) {
  const cells = Object.entries(heat);
  const max = Math.max(1, ...cells.map(([, v]) => v));

  return (
    <figure className="min-w-0 flex-[0_1_560px] max-lg:basis-full">
      <div
        role="img"
        aria-label="Heat map of cursor attention across this page, top to bottom"
        className="relative h-[700px] overflow-hidden border border-fg/50"
      >
        {cells.map(([key, v]) => {
          const [col, row] = key.split("_").map(Number);
          return (
            <div
              key={key}
              aria-hidden="true"
              className="absolute bg-signal"
              style={{
                left: `${(col / HEAT_COLS) * 100}%`,
                top: `${(row / HEAT_ROWS) * 100}%`,
                width: `${100 / HEAT_COLS}%`,
                height: `${100 / HEAT_ROWS}%`,
                opacity: 0.18 + 0.82 * Math.sqrt(v / max),
              }}
            />
          );
        })}

        {/* section bands, drawn over the cells so labels stay readable */}
        <div className="absolute inset-0 flex flex-col">
          {sections.map(({ id, label, weight }) => (
            <div
              key={id}
              className="min-h-0 basis-0 border-t border-line px-2 pt-1 font-mono text-[11px] text-muted"
              style={{ flexGrow: weight }}
            >
              <span className="bg-bg/85 px-1.5 py-0.5">{label}</span>
            </div>
          ))}
        </div>
      </div>
      <figcaption className="mt-3 flex flex-wrap justify-between gap-x-4 font-mono text-[11px] text-muted">
        <span>FIG. 1 · THIS PAGE, TOP TO BOTTOM</span>
        <span>
          CELL {HEAT_COLS} × {HEAT_ROWS}
        </span>
      </figcaption>
    </figure>
  );
}
