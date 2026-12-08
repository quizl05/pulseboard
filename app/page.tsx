import { Footer } from "@/components/layout/Footer";
import { Alert } from "@/components/sections/Alert";
import { Attention } from "@/components/sections/Attention";
import { Funnel } from "@/components/sections/Funnel";
import { Hero } from "@/components/sections/Hero";
import { Pricing } from "@/components/sections/Pricing";
import { Report } from "@/components/sections/Report";
import { Stream } from "@/components/sections/Stream";
import { SessionPanel } from "@/components/session/SessionPanel";
import { SAMPLE_SCROLL_HIST, SAMPLE_SCROLL_PEAK } from "@/lib/session/sample";

export default function Home() {
  return (
    <>
      <main>
        <Hero />
        <Attention />
        <Funnel />
        <Alert triggered peak={SAMPLE_SCROLL_PEAK} history={SAMPLE_SCROLL_HIST} />

        <Stream />

        <Report />
        <Pricing />
      </main>
      <Footer />
      <SessionPanel />
    </>
  );
}
