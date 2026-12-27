"use client";

import Image from "next/image";

export default function Sponsors() {
  return (
    <section
      id="Sponsor"
      className="relative bg-transparent py-28 sm:py-36 px-5 sm:px-8 lg:px-12 overflow-hidden"
    >
      {/* Overhead stage beam */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[min(90vw,780px)] h-[460px] opacity-60"
        style={{
          background:
            "conic-gradient(from 180deg at 50% 0%, transparent 150deg, rgba(237,64,9,0.22) 174deg, rgba(255,174,56,0.18) 180deg, rgba(237,64,9,0.22) 186deg, transparent 210deg)",
          filter: "blur(32px)",
        }}
      />

      <div className="relative z-10 max-w-4xl mx-auto text-center">
        <div className="inline-flex items-center gap-3 mb-3">
          <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#ED4009]" />
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#FFAE38]">
            04
          </span>
          <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#ED4009]" />
        </div>
        <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#F5ECE2] mb-16">
          Our Sponsor
        </h2>

        {/* Breathing orbital ember halo + Mobilis mark */}
        <div className="relative mx-auto flex items-center justify-center py-12 sm:py-16">
          <div
            aria-hidden="true"
            className="sponsor-halo-breathe pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[220px] w-[220px] sm:h-[300px] sm:w-[300px] rounded-full blur-3xl"
            style={{
              background:
                "radial-gradient(circle, rgba(237,64,9,0.34) 0%, rgba(255,138,40,0.12) 45%, transparent 72%)",
            }}
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[200px] w-[340px] sm:h-[240px] sm:w-[520px] rounded-full border border-[#ED4009]/20"
          />

          <div className="group relative z-10 inline-flex items-center justify-center rounded-3xl border border-white/[0.1] bg-[#120A07]/65 backdrop-blur-md px-10 py-9 sm:px-16 sm:py-12 shadow-[0_24px_70px_-22px_rgba(0,0,0,0.85)] transition-all duration-500 hover:border-[#ED4009]/40">
            <Image
              src="/mobilis.svg"
              width={618}
              height={146}
              alt="Mobilis"
              className="w-[220px] sm:w-[360px] md:w-[420px] h-auto opacity-95 transition-all duration-500 group-hover:opacity-100 group-hover:scale-[1.03]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
