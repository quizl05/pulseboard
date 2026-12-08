"use client";

import { useHeroIntro } from "@/hooks/useHeroIntro";

/** Runs the A3 hero intro (useHeroIntro); renders nothing */
export function HeroIntro() {
  useHeroIntro();
  return null;
}
