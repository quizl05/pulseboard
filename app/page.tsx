import { Footer } from "@/components/layout/Footer";
import { Crosshair } from "@/components/motion/Crosshair";
import { SectionCalibration } from "@/components/motion/SectionCalibration";
import { Alert } from "@/components/sections/Alert";
import { Attention } from "@/components/sections/Attention";
import { Funnel } from "@/components/sections/Funnel";
import { Hero } from "@/components/sections/Hero";
import { Pricing } from "@/components/sections/Pricing";
import { Report } from "@/components/sections/Report";
import { Stream } from "@/components/sections/Stream";
import { Announcer } from "@/components/session/Announcer";
import { SessionPanel } from "@/components/session/SessionPanel";

export default function Home() {
  return (
    <>
      <main>
        <Hero />
        <Attention />
        <Funnel />
        <Alert />

        <Stream />

        <Report />
        <Pricing />
      </main>
      <Footer />
      <SessionPanel />
      <Announcer />
      <Crosshair />
      <SectionCalibration />
    </>
  );
}
