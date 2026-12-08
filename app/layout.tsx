import type { Metadata } from "next";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import { SessionProvider } from "@/lib/session/SessionProvider";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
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

export const metadata: Metadata = {
  title: "Pulseboard — You are the data",
  description:
    "A concept analytics product that measures your own visit, live. Nothing leaves your browser.",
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
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  );
}
