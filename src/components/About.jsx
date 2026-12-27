"use client";

import { useEffect, useRef, useState } from "react";

const IMAGES = ["/Frame13.png", "/Frame14.png", "/Frame15.png", "/Frame16.png"];

const STORY_SEGMENTS = [
  "The CSE is one of Algeria's largest scientific clubs.",
  "Active since 2008, it aims to provide innovative content",
  "through hackathons, workshops, training, and social media,",
  "fostering a dynamic and engaging learning environment",
  "for all passionate about technology and innovation.",
];

export default function About() {
  const sectionRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [activeGroup, setActiveGroup] = useState(-1);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = Math.min(Math.max((vh - rect.top) / (vh + rect.height), 0), 1);
      const textProgress = Math.min(Math.max((progress - 0.14) / 0.34, 0), 1);
      const next = Math.floor(textProgress * STORY_SEGMENTS.length);
      setActiveGroup((prev) => (prev === next ? prev : next));
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const stepPhoto = (dir) => {
    setActiveIdx((prev) => (prev + dir + IMAGES.length) % IMAGES.length);
  };

  return (
    <section
      id="About"
      ref={sectionRef}
      className="relative w-full bg-transparent py-24 sm:py-32 px-5 sm:px-8 lg:px-12 overflow-hidden"
    >
      {/* Ambient warm depth wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-1/2 -translate-y-1/2 h-[540px] w-[540px] rounded-full opacity-35 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(237,64,9,0.28) 0%, rgba(237,64,9,0.06) 45%, transparent 72%)",
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Left: Scroll-lit About CSE story */}
        <div className="lg:col-span-6 flex flex-col items-start gap-7">
          <div className="inline-flex items-center gap-3">
            <span className="h-px w-8 bg-gradient-to-r from-[#ED4009] to-[#FFAE38]" />
            <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-[#FFAE38]">
              About CSE
            </h2>
          </div>

          <p className="text-[clamp(1.45rem,2.45vw,2.2rem)] font-semibold leading-[1.38] tracking-tight">
            {STORY_SEGMENTS.map((seg, i) => (
              <span
                key={seg}
                className="transition-colors duration-500 ease-out"
                style={{
                  color: i <= activeGroup ? "#F5ECE2" : "rgba(245, 236, 226, 0.24)",
                }}
              >
                {seg}{" "}
              </span>
            ))}
          </p>

          {/* Sleek filmstrip deck controls */}
          <div className="flex items-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => stepPhoto(-1)}
              aria-label="Previous photo"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] hover:border-[#ED4009]/50 hover:bg-[#ED4009]/12 text-[#F5ECE2] transition-all duration-200 cursor-pointer"
            >
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M10 3.2L5.2 8L10 12.8"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            <div className="flex items-center gap-2">
              {IMAGES.map((src, i) => {
                const active = i === activeIdx;
                return (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setActiveIdx(i)}
                    aria-label={`View photo ${i + 1}`}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      active
                        ? "w-8 bg-gradient-to-r from-[#ED4009] to-[#FFAE38] shadow-[0_0_12px_rgba(237,64,9,0.65)]"
                        : "w-2 bg-white/20 hover:bg-white/40"
                    }`}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => stepPhoto(1)}
              aria-label="Next photo"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] hover:border-[#ED4009]/50 hover:bg-[#ED4009]/12 text-[#F5ECE2] transition-all duration-200 cursor-pointer"
            >
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M6 3.2L10.8 8L6 12.8"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            <span className="ml-2 text-xs font-mono tracking-widest text-white/40 tabular-nums">
              {String(activeIdx + 1).padStart(2, "0")} / {String(IMAGES.length).padStart(2, "0")}
            </span>
          </div>
        </div>

        {/* Right: 3D layered depth photo deck */}
        <div className="lg:col-span-6">
          <div
            className="relative mx-auto w-full max-w-[540px] aspect-[4/3]"
            style={{ perspective: "1400px" }}
          >
            {IMAGES.map((src, i) => {
              const offset = (i - activeIdx + IMAGES.length) % IMAGES.length;
              const isFront = offset === 0;
              const tx = offset * 18;
              const ty = offset * 10;
              const tz = -offset * 55;
              const rotY = offset * -2.2;
              const rotZ = offset === 0 ? 0 : offset % 2 === 1 ? 2.2 : -1.8;

              return (
                <button
                  key={src}
                  type="button"
                  onClick={() => setActiveIdx(i)}
                  aria-label={`Select photo ${i + 1}`}
                  style={{
                    transform: `translate3d(${tx}px, ${ty}px, ${tz}px) rotateY(${rotY}deg) rotateZ(${rotZ}deg)`,
                    zIndex: IMAGES.length - offset,
                    opacity: isFront ? 1 : Math.max(0.28, 0.72 - offset * 0.16),
                    boxShadow: isFront
                      ? "0 30px 70px -20px rgba(0,0,0,0.85), 0 0 0 1px rgba(237,64,9,0.28), 0 0 40px -16px rgba(237,64,9,0.4)"
                      : "0 20px 50px -24px rgba(0,0,0,0.8)",
                  }}
                  className="absolute inset-0 w-full h-full rounded-[22px] overflow-hidden border border-white/[0.1] bg-[#120A07] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer group"
                >
                  <img
                    src={src}
                    alt=""
                    className={`w-full h-full object-cover object-top transition-all duration-500 ${
                      isFront
                        ? "grayscale-0 scale-100"
                        : "grayscale brightness-50 group-hover:brightness-75"
                    }`}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0401]/65 via-transparent to-white/[0.04]"
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
