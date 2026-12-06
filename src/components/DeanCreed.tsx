import React from "react";
import { Scale } from "lucide-react";

export function DeanCreed({ className = "bg-white" }: { className?: string }) {
  return (
    <section
      id="dekan"
      className={`border-y border-[#E2D9C8] py-16 lg:py-20 relative ${className}`}
      aria-label="Amanat Dekan Fakultas Hukum"
    >
      <div id="tentang" className="absolute -top-24 left-0 pointer-events-none" aria-hidden="true" />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Subtle Institutional Seal Mark in Academic Maroon */}
        <div className="w-10 h-10 mx-auto mb-8 border border-[#710912] bg-white flex items-center justify-center text-[#710912]">
          <Scale className="w-5 h-5 stroke-[1.5]" />
        </div>

        <blockquote className="font-serif text-2xl sm:text-3xl md:text-4xl text-[#0D0D0D] italic font-normal leading-relaxed mb-3 max-w-4xl mx-auto text-balance">
          &ldquo;Fiat justitia ruat caelum.&rdquo;
        </blockquote>
        <p className="font-serif text-base sm:text-lg md:text-xl text-[#544942] leading-relaxed mb-8 max-w-3xl mx-auto">
          (Hendaklah keadilan ditegakkan, walaupun langit akan runtuh.)
        </p>

        <div className="inline-flex flex-col items-center border-t-2 border-[#C28D39] pt-4">
          <p className="font-serif text-base sm:text-lg font-bold text-[#710912]">
            &mdash; Lucius Calpurnius Piso Caesoninus
          </p>
        </div>
      </div>
    </section>
  );
}
