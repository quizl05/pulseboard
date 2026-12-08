"use client";

import { useSectionCalibration } from "@/hooks/useSectionCalibration";

/** Runs A11 section calibration (useSectionCalibration); renders nothing */
export function SectionCalibration() {
  useSectionCalibration();
  return null;
}
