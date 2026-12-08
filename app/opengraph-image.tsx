import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { SAMPLE_VELOCITY } from "@/lib/session/sample";

export const alt = "Pulseboard — You are the data";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Satori cannot read CSS variables or woff2: tokens are repeated here, fonts are local TTF files
const BG = "#0B0B0A";
const FG = "#EDEDE8";
const SIGNAL = "#D4FF3A";
const GRID = "rgba(237,237,232,0.045)";
const CELL = 40;

// the pulse line occupies the band between these two y positions (lower third)
const LINE_TOP = 420;
const LINE_BOTTOM = 530;

// Read at module level: inside the component it counts as uncached I/O and the image stops being prerendered
const [grotesk, mono] = await Promise.all([
  readFile(join(process.cwd(), "assets/fonts/SpaceGrotesk-Medium.ttf")),
  readFile(join(process.cwd(), "assets/fonts/JetBrainsMono-Regular.ttf")),
]);

function pulsePath(): string {
  const peak = Math.max(...SAMPLE_VELOCITY);
  const step = size.width / (SAMPLE_VELOCITY.length - 1);
  return SAMPLE_VELOCITY.map((v, i) => {
    const y = LINE_BOTTOM - (v / peak) * (LINE_BOTTOM - LINE_TOP);
    return `${i === 0 ? "M" : "L"}${(i * step).toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ");
}

function gridPath(): string {
  let d = "";
  for (let x = CELL; x < size.width; x += CELL) d += `M${x + 0.5} 0V${size.height}`;
  for (let y = CELL; y < size.height; y += CELL) d += `M0 ${y + 0.5}H${size.width}`;
  return d;
}

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          position: "relative",
          background: BG,
          color: FG,
          fontFamily: "JetBrains Mono",
        }}
      >
        <svg width={size.width} height={size.height} style={{ position: "absolute", top: 0, left: 0 }}>
          <path d={gridPath()} stroke={GRID} strokeWidth={1} fill="none" />
          <path d={pulsePath()} stroke={SIGNAL} strokeWidth={3} strokeLinejoin="round" fill="none" />
        </svg>
        <div style={{ position: "absolute", top: 64, left: 80, fontSize: 24, letterSpacing: 4 }}>
          PULSEBOARD · CH.01 · LIVE
        </div>
        <div
          style={{
            position: "absolute",
            top: 180,
            left: 74,
            fontFamily: "Space Grotesk",
            fontSize: 124,
            letterSpacing: -4,
          }}
        >
          You are the data.
        </div>
        <div style={{ position: "absolute", bottom: 40, left: 80, fontSize: 20, opacity: 0.6 }}>
          Concept project by morphhr
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Space Grotesk", data: grotesk, weight: 500, style: "normal" },
        { name: "JetBrains Mono", data: mono, weight: 400, style: "normal" },
      ],
    },
  );
}
