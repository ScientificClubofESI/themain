"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useBurnTransition } from "./BurnTransition";

const ArrowUp = () => (
  <svg width="20" height="20" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M9 15V3M9 3L3.5 8.5M9 3l5.5 5.5"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const socialLinks = [
  { label: "Facebook", href: "https://www.facebook.com/club.scientifique.esi/" },
  { label: "Instagram", href: "https://www.instagram.com/cse.club/" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/cse-club/" },
  { label: "Youtube", href: "https://www.youtube.com/channel/UCHgeF6ELJW0Pt1vYoAomCig" },
];

const contactLinks = [
  { label: "cse.club", href: "https://cse.club" },
  { label: "cse@esi.dz", href: "mailto:cse@esi.dz" },
];

export default function Footer() {
  const [glow, setGlow] = useState({ x: 50, y: 50, active: false });
  const burn = useBurnTransition();

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  const handleRegisterClick = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (!burn?.triggerBurn) return;
    e.preventDefault();
    burn.triggerBurn("/register", e.clientX, e.clientY);
  };

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setGlow({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  return (
    <footer
      onPointerMove={handleMove}
      onPointerLeave={() => setGlow((g) => ({ ...g, active: false }))}
      className="relative bg-transparent text-white px-5 sm:px-8 lg:px-12 pt-16 pb-10 overflow-hidden"
    >
      {/* Subtle cursor-following ambient ember wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: glow.active ? 1 : 0.45,
          background: `radial-gradient(640px circle at ${glow.x}% ${glow.y}%, rgba(237,64,9,0.12), transparent 68%)`,
        }}
      />

      {/* Hairline gradient top divider */}
      <div
        aria-hidden="true"
        className="relative z-10 max-w-7xl mx-auto h-px bg-gradient-to-r from-transparent via-white/15 to-transparent mb-14"
      />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Top Action Row: Register Now (burn effect only, no ball throw) + Scroll to Top */}
        <div className="flex items-center justify-between gap-4 mb-16">
          <Link
            href="/register"
            onClick={handleRegisterClick}
            className="group inline-flex items-center gap-4 rounded-full bg-[#ED4009] hover:bg-[#F06032] text-white text-base md:text-xl font-semibold px-8 py-3.5 transition-colors duration-200"
          >
            Register Now
            <span className="relative w-5 h-5 inline-block overflow-hidden">
              <Image
                src="/arrow1.svg"
                alt=""
                width={20}
                height={20}
                className="absolute inset-0 transition-transform duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] rotate-0 group-hover:rotate-45"
              />
            </span>
          </Link>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Scroll to top"
            className="flex items-center justify-center w-12 h-12 rounded-full border border-white/14 bg-white/[0.04] hover:border-[#ED4009]/55 hover:bg-[#ED4009]/12 text-[#F5ECE2] transition-all duration-200 shrink-0 cursor-pointer"
          >
            <ArrowUp />
          </button>
        </div>

        {/* Main Statement + Contact Column */}
        <div className="flex flex-col items-center text-center gap-12 md:flex-row md:items-end md:justify-between md:text-left mb-16">
          <div>
            <h2 className="text-[clamp(2.5rem,6.4vw,4.9rem)] font-bold leading-[1.08] tracking-tight text-[#F5ECE2]">
              Where Challenges
              <br />
              Find{" "}
              <span className="bg-gradient-to-r from-[#ED4009] via-[#FF7E2B] to-[#FFAE38] bg-clip-text text-transparent">
                Solutions
              </span>
            </h2>
          </div>

          <div className="flex flex-col items-center md:items-end shrink-0 gap-4">
            <div className="flex items-center gap-3">
              <Image src="/Vector.svg" alt="The main" width={96} height={96} />
              <Image src="/Simple.svg" alt="CSE logo" width={96} height={96} />
            </div>

            <p className="text-xl font-semibold text-[#F5ECE2]">Get in touch</p>

            <div className="flex flex-wrap justify-center md:justify-end gap-4 text-sm font-medium">
              {socialLinks.map((l) => (
                <a
                  key={l.label}
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white/55 hover:text-[#F5ECE2] transition-colors"
                >
                  {l.label}
                </a>
              ))}
            </div>

            <div className="flex flex-wrap justify-center md:justify-end gap-4 text-sm font-medium">
              {contactLinks.map((l) => (
                <a
                  key={l.label}
                  href={l.href}
                  className="text-[#FF8C4A] hover:text-[#FFAE38] transition-colors"
                >
                  {l.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Copyright */}
        <p className="text-center text-white/40 text-xs sm:text-sm border-t border-white/[0.08] pt-6">
          Copyright © 2026 Club Scientifique de l&rsquo;ESI. All Rights Reserved.
        </p>
      </div>
    </footer>
  );
}
