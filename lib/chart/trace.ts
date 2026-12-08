/** Headroom above `max`, in viewBox units (keeps the glow from being clipped) */
const TOP_PAD = 20;

/** value → viewBox y: 0 sits on the bottom edge, `max` sits TOP_PAD below the top */
export function toY(value: number, max = 3000, height = 340): number {
  return height - (Math.min(Math.max(value, 0), max) / max) * (height - TOP_PAD);
}

/** `points` attribute for an SVG polyline spanning the full viewBox width */
export function toPolylinePoints(samples: number[], max = 3000, width = 1000, height = 340): string {
  const step = samples.length > 1 ? width / (samples.length - 1) : 0;
  return samples.map((v, i) => `${(i * step).toFixed(1)},${toY(v, max, height).toFixed(1)}`).join(" ");
}
