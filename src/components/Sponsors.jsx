"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { SPONSORS } from "@/data/eventData";
import { EASE_OUT_EXPO, Reveal } from "@/components/MotionPrimitives";

const MARQUEE_WORDS = [
  "THE MAIN 2026",
  "POWERED BY INNOVATION",
  "ESI ALGIERS",
  "3 DAYS · 72 HOURS",
  "BUILD · PITCH · WIN",
  "CSE CLUB",
];

export default function Sponsors() {
  return (
    <section
      id="Sponsor"
      className="relative bg-[#0A0401] pt-24 pb-16 md:pt-32 md:pb-20 overflow-hidden"
    >
      {/* Side ambient breathing glows */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: [0.22, 0.38, 0.22], scale: [0.95, 1.06, 0.95] }}
        transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -left-48 top-1/2 -translate-y-1/2 w-[560px] h-[560px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(240,96,50,0.68) 0%, rgba(240,96,50,0) 68%)",
        }}
      />
      <motion.div
        aria-hidden="true"
        animate={{ opacity: [0.26, 0.44, 0.26], scale: [1.05, 0.95, 1.05] }}
        transition={{ duration: 7.5, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -right-48 top-1/2 -translate-y-1/2 w-[560px] h-[560px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(237,64,9,0.68) 0%, rgba(237,64,9,0) 68%)",
        }}
      />

      <div className="relative z-10 max-w-[1400px] mx-auto px-6 md:px-12 text-center">
        <Reveal>
          <span className="inline-flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.22em] text-[#FF8A4D] mb-4">
            <span className="h-[1px] w-7 bg-[#ED4009]" />
            Official Partner
            <span className="h-[1px] w-7 bg-[#ED4009]" />
          </span>
          <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-medium tracking-tight text-white">
            Our <span className="text-[#ED4009]">Sponsor</span>
          </h2>
        </Reveal>

        {/* Spotlight stage */}
        <div className="relative flex items-center justify-center my-16 md:my-24">
          {/* Slow rotating dashed halo ring */}
          <div
            aria-hidden="true"
            className="animate-spin-slow pointer-events-none absolute w-[260px] h-[260px] sm:w-[380px] sm:h-[380px] rounded-full border border-dashed border-[#ED4009]/25"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute w-[480px] h-[280px] sm:w-[760px] sm:h-[380px] rounded-full opacity-25"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(237,64,9,0.72) 0%, rgba(237,64,9,0) 68%)",
            }}
          />

          <div className="relative flex flex-wrap items-center justify-center gap-12">
            {SPONSORS.map((sponsor) => (
              <motion.div
                key={sponsor.name}
                initial={{ opacity: 0, scale: 0.92, y: 20 }}
                whileInView={{ opacity: 1, scale: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.8, ease: EASE_OUT_EXPO }}
                whileHover={{ scale: 1.05 }}
                className="group relative flex flex-col items-center justify-center px-10 py-10 sm:px-16 sm:py-12 rounded-[32px] bg-white/[0.03] border border-white/[0.09] backdrop-blur-md hover:border-[#ED4009]/45 hover:bg-white/[0.05] transition-colors duration-500 shadow-[0_24px_80px_rgba(0,0,0,0.45)]"
              >
                <Image
                  src={sponsor.logo}
                  width={sponsor.width}
                  height={sponsor.height}
                  alt={sponsor.name}
                  className="w-56 sm:w-80 md:w-[420px] h-auto object-contain transition-all duration-500 group-hover:drop-shadow-[0_0_32px_rgba(237,64,9,0.4)]"
                />
                <span className="mt-5 font-mono text-[11px] uppercase tracking-[0.22em] text-white/45 group-hover:text-[#FF8A4D] transition-colors">
                  {sponsor.tier}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Live kinetic marquee ticker */}
      <div className="relative mt-6 border-y border-white/[0.07] bg-white/[0.015] py-5 overflow-hidden select-none">
        <div className="animate-marquee flex items-center gap-10">
          {[...MARQUEE_WORDS, ...MARQUEE_WORDS].map((word, i) => (
            <span
              key={`${word}-${i}`}
              className="flex items-center gap-10 font-display text-lg sm:text-2xl font-medium tracking-wider uppercase text-white/30 whitespace-nowrap"
            >
              <span>{word}</span>
              <span className="inline-block w-2 h-2 rounded-full bg-[#ED4009]" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
