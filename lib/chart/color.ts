/** Any CSS color the canvas understands (hex, rgb(), named) → "r, g, b" for rgba() strings */
export function cssColorToRgb(ctx: CanvasRenderingContext2D, color: string): string {
  ctx.fillStyle = "#d4ff3a"; // fallback if `color` is invalid
  ctx.fillStyle = color;
  const value = String(ctx.fillStyle);
  const hex = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(value);
  if (hex) return hex.slice(1, 4).map((h) => parseInt(h, 16)).join(", ");
  const rgb = /rgba?\(([^)]+)\)/.exec(value);
  return rgb ? rgb[1].split(",").slice(0, 3).join(",") : "212, 255, 58";
}
