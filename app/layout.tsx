import type { Metadata, Viewport } from "next";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import { SessionProvider } from "@/lib/session/SessionProvider";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { MotionFeatures } from "@/components/motion/MotionFeatures";
import { MotionReady } from "@/components/motion/MotionReady";
import { MOTION_READY_SCRIPT } from "@/lib/motion/ready";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  display: "swap",
});

const title = "Pulseboard — You are the data";
const description =
  "A concept analytics product that measures your own visit, live. Nothing leaves your browser.";

// Images come from the file conventions: app/opengraph-image.tsx and app/twitter-image.tsx
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title,
  description,
  openGraph: { type: "website", siteName: "Pulseboard", url: "/", title, description },
  twitter: { card: "summary_large_image", title, description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0B0B0A",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the inline script adds "motion-ready" to the class before React hydrates
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${jetbrainsMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Before the first paint: html.motion-ready unless reduced motion (lib/motion/ready.ts) */}
        <script dangerouslySetInnerHTML={{ __html: MOTION_READY_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">
        <MotionReady />
        <SmoothScroll />
        <MotionFeatures>
          <SessionProvider>{children}</SessionProvider>
        </MotionFeatures>
      </body>
    </html>
  );
}
