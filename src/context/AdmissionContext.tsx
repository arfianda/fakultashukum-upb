"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";
import { PMB_HUKUM_URL } from "@/lib/constants";

interface AdmissionContextType {
  isOpen: boolean;
  openAdmission: () => void;
  closeAdmission: () => void;
}

const AdmissionContext = createContext<AdmissionContextType>({
  isOpen: false,
  openAdmission: () => {},
  closeAdmission: () => {},
});

export function AdmissionProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  const openAdmission = () => {
    if (typeof window !== "undefined") {
      window.open(PMB_HUKUM_URL, "_blank", "noopener,noreferrer");
    }
  };
  const closeAdmission = () => setIsOpen(false);

  return (
    <AdmissionContext.Provider value={{ isOpen, openAdmission, closeAdmission }}>
      {children}
    </AdmissionContext.Provider>
  );
}

export function useAdmission() {
  return useContext(AdmissionContext);
}
