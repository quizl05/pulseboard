import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// Same drawing as app/icon.svg. No rounded corners: iOS applies its own mask.
export default function AppleIcon() {
  return new ImageResponse(
    (
      <svg width="180" height="180" viewBox="0 0 32 32">
        <rect width="32" height="32" fill="#0B0B0A" />
        <path d="M4 19H10L14 7L19 25L22 16H28" fill="none" stroke="#D4FF3A" strokeWidth="2.5" strokeLinejoin="round" />
      </svg>
    ),
    size,
  );
}
