"use client";

import React from "react";
import { useAdmission } from "@/context/AdmissionContext";
import { CurriculumSection } from "@/components/CurriculumSection";
import { AdmissionSection } from "@/components/AdmissionSection";

export function CurriculumSectionWithContext() {
  const { openAdmission } = useAdmission();
  return <CurriculumSection onOpenAdmission={openAdmission} />;
}

export function AdmissionSectionWithContext() {
  const { openAdmission } = useAdmission();
  return <AdmissionSection onOpenAdmission={openAdmission} />;
}
