"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useSpring } from "framer-motion";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import SlingButton from "@/components/SlingButton";
import { CONTACT_LINKS, SOCIAL_LINKS } from "@/data/eventData";
import {
  EASE_OUT_EXPO,
  MagneticButton,
  Reveal,
} from "@/components/MotionPrimitives";

function ScrollToTopRing() {
  const { scrollYProgress } = useScroll();
  const pathLength = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 28,
  });

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <div className="flex flex-col items-center gap-2 shrink-0">
      <div className="relative flex items-center justify-center w-20 h-20">
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full -rotate-90"
          viewBox="0 0 80 80"
        >
          <circle
            cx="40"
            cy="40"
            r="38"
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="2"
          />
          <motion.circle
            cx="40"
            cy="40"
            r="38"
            fill="none"
            stroke="#ED4009"
            strokeWidth="2"
            strokeLinecap="round"
            style={{ pathLength }}
          />
        </svg>
        <SlingButton
          onSend={scrollToTop}
          padColor="#ED4009"
          iconColor="#FFFFFF"
          accentColor="#FFD166"
          wellColor="#1B0A04"
          bandColor="#7C2D12"
          size={58}
          strokeWidth={3}
          armAt={46}
          maxPull={140}
          particles={18}
          spread={76}
          flight={140}
          hintDir={[0, 1]}
          hintLabel="Pull down to top"
          ariaLabel="Pull and release to scroll back to top"
        >
          <ArrowUp className="w-5 h-5" />
        </SlingButton>
      </div>
      <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#FF9B66]/75">
        Pull
      </span>
    </div>
  );
}

export default function Footer() {
  return (
    <footer className="relative bg-[#070301] text-white px-6 pt-16 pb-10 md:px-16 lg:px-24 md:pt-24 md:pb-12 border-t border-white/[0.07] overflow-hidden">
      {/* Subtle bottom ember glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 -bottom-56 -translate-x-1/2 w-[90vw] max-w-[1200px] h-[480px] rounded-full opacity-[0.22]"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(237,64,9,0.72) 0%, rgba(237,64,9,0) 68%)",
        }}
      />

      <div className="relative z-10 max-w-[1400px] mx-auto">
        {/* Top CTA bar */}
        <div className="flex items-center justify-between gap-6 mb-14 md:mb-16">
          <MagneticButton>
            <Link
              href="/register"
              className="group inline-flex items-center gap-3.5 rounded-full bg-white/[0.07] hover:bg-[#ED4009] border border-white/[0.12] hover:border-[#ED4009] text-white font-display font-medium text-base sm:text-xl px-7 py-3.5 md:px-9 md:py-4 transition-all duration-300 shadow-[0_0_0_rgba(237,64,9,0)] hover:shadow-[0_0_36px_rgba(237,64,9,0.45)]"
            >
              <span>Register Now</span>
              <ArrowUpRight className="w-5 h-5 transition-transform duration-300 group-hover:rotate-45" />
            </Link>
          </MagneticButton>

          <ScrollToTopRing />
        </div>

        {/* Center Headline & Contact */}
        <div className="flex flex-col items-center text-center gap-12 md:flex-row md:items-end md:justify-between md:text-left mb-14">
          <Reveal>
            <h2 className="font-display text-[clamp(2.6rem,6vw,5.2rem)] font-medium leading-[1.08] tracking-tight">
              Where Challenges
              <br />
              Find{" "}
              <span className="relative inline-block text-transparent bg-clip-text bg-gradient-to-r from-[#ED4009] via-[#FF6B35] to-[#FF9B66]">
                Solutions
                <motion.span
                  aria-hidden="true"
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, amount: 0.6 }}
                  transition={{
                    duration: 0.85,
                    delay: 0.2,
                    ease: EASE_OUT_EXPO,
                  }}
                  className="absolute -bottom-1 left-0 right-0 h-[3px] origin-left rounded-full bg-gradient-to-r from-[#ED4009] to-[#FF8A4D]"
                />
              </span>
            </h2>
          </Reveal>

          <Reveal
            delay={0.12}
            className="flex flex-col items-center md:items-end shrink-0"
          >
            <div className="flex items-center gap-5 mb-5">
              <Image
                src="/Vector.svg"
                alt="THE MAIN"
                width={96}
                height={96}
                className="w-20 sm:w-24 h-auto opacity-95"
              />
              <span className="h-10 w-px bg-white/15" />
              <Image
                src="/Simple.svg"
                alt="CSE logo"
                width={96}
                height={96}
                className="w-20 sm:w-24 h-auto opacity-95"
              />
            </div>

            <p className="font-display text-2xl font-medium mb-3">
              Get in touch
            </p>

            <div className="flex flex-wrap justify-center md:justify-end gap-x-5 gap-y-2 mb-2">
              {SOCIAL_LINKS.map((l) => (
                <a
                  key={l.label}
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1 text-white/55 hover:text-white transition-colors text-sm"
                >
                  <span>{l.label}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 text-[#ED4009] transition-all" />
                </a>
              ))}
            </div>

            <div className="flex flex-wrap justify-center md:justify-end gap-x-5 gap-y-1">
              {CONTACT_LINKS.map((l) => (
                <a
                  key={l.label}
                  href={l.href}
                  className="font-mono text-xs sm:text-sm text-white/45 hover:text-[#FF8A4D] transition-colors"
                >
                  {l.label}
                </a>
              ))}
            </div>
          </Reveal>
        </div>

        {/* Copyright */}
        <p className="text-center text-white/35 text-xs sm:text-sm border-t border-white/[0.08] pt-6 font-mono tracking-wide">
          Copyright © 2026 Club Scientifique de l&rsquo;ESI. All Rights Reserved.
        </p>
      </div>
    </footer>
  );
}
