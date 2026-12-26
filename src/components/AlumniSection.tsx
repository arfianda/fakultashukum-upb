import React from "react";
import { Briefcase, Building, Landmark, Scale } from "lucide-react";

export function AlumniSection() {
  const placementAreas = [
    {
      title: "Lembaga Peradilan & Penegak Hukum",
      desc: "Hakim Pengadilan Negeri & Agama, Jaksa Penuntut Umum Kejaksaan RI, serta Panitera Pengganti.",
      icon: Scale,
    },
    {
      title: "Firma Hukum & Praktik Advokat",
      desc: "Partner dan Senior Associate di kantor hukum komersial, arbiter, serta konsultan hak kekayaan intelektual.",
      icon: Briefcase,
    },
    {
      title: "Perbankan & Korporasi Multinasional",
      desc: "Legal Specialist, Compliance Director, dan Contract Manager di BUMN dan perusahaan multinasional.",
      icon: Building,
    },
    {
      title: "Lembaga Negara & Kementerian",
      desc: "Analis hukum di Kementerian Hukum & HAM, Mahkamah Konstitusi, Komisi Kejaksaan, dan Otoritas Jasa Keuangan.",
      icon: Landmark,
    },
  ];

  return (
    <section id="alumni" className="bg-white border-t border-[#E2D9C8] py-16 lg:py-20" aria-label="Kiprah Alumni dan Penempatan Karir">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header with UPB Architectural Motif */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-6 border-b border-[#E2D9C8]">
          <div>
            <div className="relative inline-flex items-center mb-2">
              <div className="absolute inset-0 -m-1 border border-[#E2D9C8] dotted-matrix-bg opacity-45 pointer-events-none" />
              <span className="relative text-[10px] uppercase tracking-widest text-[#710912] font-bold bg-[#FAF7F2] px-2 py-0.5">
                ALUMNI &bull; REKAM JEJAK LULUSAN
              </span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl text-[#0D0D0D] font-normal">
              Kiprah Para Lulusan di Panggung Hukum
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#544942] max-w-md mt-4 md:mt-0 leading-relaxed font-light">
            Mencetak praktisi hukum tangguh yang berkontribusi nyata menjaga integritas keadilan dan kepastian regulasi di tingkat nasional maupun internasional.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {placementAreas.map((area, i) => {
            const Icon = area.icon;
            return (
              <div
                key={i}
                className="p-6 bg-white border border-[#E2D9C8] hover:border-[#710912] transition-colors"
              >
                <div className="w-9 h-9 border border-[#710912] bg-[#FAF7F2] flex items-center justify-center text-[#710912] mb-4">
                  <Icon className="w-4 h-4 stroke-[1.5]" />
                </div>
                <h4 className="font-serif text-base font-semibold text-[#0D0D0D] mb-2">
                  {area.title}
                </h4>
                <p className="text-xs text-[#544942] leading-relaxed font-light">
                  {area.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
