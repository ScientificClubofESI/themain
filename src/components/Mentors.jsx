"use client";

import { useRef, useState } from "react";

const MENTORS = Array(12).fill({
  name: "FirstNameLastName",
  education: "5th year intelligent Systems and Data student at ESI",
  image: "/person.png",
});

function SpotlightMentorCard({ mentor, index, isActive, onToggle }) {
  const cardRef = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hover: false });

  const handleMove = (e) => {
    const el = cardRef.current;
    if (!el || e.pointerType !== "mouse") return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 10,
      ry: (px - 0.5) * 12,
      gx: px * 100,
      gy: py * 100,
      hover: true,
    });
  };

  const handleLeave = () => {
    setTilt((prev) => ({ ...prev, rx: 0, ry: 0, hover: false }));
  };

  return (
    <button
      ref={cardRef}
      type="button"
      onClick={onToggle}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{
        transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(${
          tilt.hover || isActive ? 6 : 0
        }px)`,
        boxShadow: isActive
          ? "0 24px 60px -20px rgba(237,64,9,0.5), 0 0 0 1px rgba(237,64,9,0.55)"
          : tilt.hover
          ? "0 20px 50px -20px rgba(0,0,0,0.85), 0 0 0 1px rgba(255,174,56,0.28)"
          : "0 16px 40px -22px rgba(0,0,0,0.75)",
      }}
      className={`group relative shrink-0 w-[268px] h-[390px] sm:w-[300px] sm:h-[430px] rounded-[22px] overflow-hidden text-left border snap-center transition-[transform,box-shadow,border-color] duration-300 ease-out cursor-pointer ${
        isActive
          ? "border-[#ED4009]/60 bg-gradient-to-b from-[#2A1008] via-[#170A05] to-[#0D0603]"
          : "border-white/[0.08] bg-gradient-to-b from-[#160D09] via-[#110906] to-[#0A0503]"
      }`}
    >
      {/* Dynamic cursor-tracked spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: tilt.hover || isActive ? 1 : 0,
          background: `radial-gradient(280px circle at ${tilt.gx}% ${tilt.gy}%, rgba(237,64,9,0.26), rgba(255,174,56,0.06) 42%, transparent 72%)`,
        }}
      />

      {/* Index badge */}
      <span
        className={`absolute top-4 right-4 z-20 font-mono text-[11px] tracking-widest tabular-nums transition-colors duration-300 ${
          isActive || tilt.hover ? "text-[#FFAE38]" : "text-white/30"
        }`}
      >
        {String(index + 1).padStart(2, "0")}
      </span>

      {/* Portrait */}
      <img
        src={mentor.image}
        alt={mentor.name}
        className={`absolute bottom-[84px] left-1/2 -translate-x-1/2 h-[68%] object-cover object-top transition-all duration-500 z-10 pointer-events-none ${
          isActive || tilt.hover
            ? "grayscale-0 scale-[1.04] brightness-105"
            : "grayscale brightness-75 contrast-105"
        }`}
        style={{
          WebkitMaskImage: "linear-gradient(to top, black 70%, transparent 100%)",
          maskImage: "linear-gradient(to top, black 70%, transparent 100%)",
        }}
      />

      {/* Subtle bottom fade + hairline glass nameplate */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#0A0401] via-[#0A0401]/88 to-transparent z-10"
      />
      <div className="absolute inset-x-0 bottom-0 z-20 border-t border-white/[0.08] bg-[#0F0805]/70 backdrop-blur-md px-5 py-4">
        <h3 className="text-base sm:text-lg font-semibold text-[#F5ECE2] leading-tight truncate">
          {mentor.name}
        </h3>
        <p className="text-xs text-white/55 leading-snug mt-1 line-clamp-2">
          {mentor.education}
        </p>
      </div>
    </button>
  );
}

export default function Mentors() {
  const [activeIndex, setActiveIndex] = useState(null);
  const [scrollRatio, setScrollRatio] = useState(0);
  const railRef = useRef(null);
  const dragRef = useRef({ active: false, startX: 0, startScroll: 0, moved: false });

  const handleScroll = () => {
    const el = railRef.current;
    if (!el) return;
    const max = Math.max(1, el.scrollWidth - el.clientWidth);
    setScrollRatio(Math.min(1, Math.max(0, el.scrollLeft / max)));
  };

  const scrollRail = (dir) => {
    railRef.current?.scrollBy({ left: dir * 340, behavior: "smooth" });
  };

  const handleRailDown = (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || !railRef.current) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startScroll: railRef.current.scrollLeft,
      moved: false,
    };
  };

  const handleRailMove = (e) => {
    const d = dragRef.current;
    if (!d.active || !railRef.current) return;
    const dx = e.clientX - d.startX;
    if (Math.abs(dx) > 6) d.moved = true;
    if (d.moved) railRef.current.scrollLeft = d.startScroll - dx;
  };

  const handleRailUp = () => {
    dragRef.current.active = false;
  };

  return (
    <section
      id="Mentors"
      className="relative bg-transparent py-24 sm:py-32 w-full overflow-hidden"
    >
      {/* Header + Controls */}
      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 flex items-end justify-between gap-4 mb-12">
        <div>
          <div className="inline-flex items-center gap-3 mb-3">
            <span className="h-px w-8 bg-gradient-to-r from-[#ED4009] to-[#FFAE38]" />
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#FFAE38]">
              02
            </span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#F5ECE2]">
            Mentors
          </h2>
        </div>

        <div className="hidden sm:flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => scrollRail(-1)}
            aria-label="Scroll mentors left"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] hover:border-[#ED4009]/50 hover:bg-[#ED4009]/12 text-[#F5ECE2] transition-all duration-200 cursor-pointer"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M10 3.2L5.2 8L10 12.8"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => scrollRail(1)}
            aria-label="Scroll mentors right"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] hover:border-[#ED4009]/50 hover:bg-[#ED4009]/12 text-[#F5ECE2] transition-all duration-200 cursor-pointer"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M6 3.2L10.8 8L6 12.8"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Horizontal spotlight carousel */}
      <div
        ref={railRef}
        onScroll={handleScroll}
        onPointerDown={handleRailDown}
        onPointerMove={handleRailMove}
        onPointerUp={handleRailUp}
        onPointerLeave={handleRailUp}
        className="relative z-10 flex overflow-x-auto gap-6 py-4 pb-8 px-5 sm:px-8 lg:px-12 scroll-smooth snap-x snap-mandatory no-scrollbar max-w-[1440px] mx-auto cursor-grab active:cursor-grabbing"
      >
        {MENTORS.map((mentor, index) => (
          <SpotlightMentorCard
            key={index}
            mentor={mentor}
            index={index}
            isActive={activeIndex === index}
            onToggle={() => {
              if (dragRef.current.moved) {
                dragRef.current.moved = false;
                return;
              }
              setActiveIndex(activeIndex === index ? null : index);
            }}
          />
        ))}
      </div>

      {/* Sleek glowing ember scroll-progress rail */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 mt-2">
        <div className="relative h-[2px] w-full rounded-full bg-white/[0.08] overflow-hidden">
          <div
            className="absolute top-0 bottom-0 left-0 w-1/4 rounded-full bg-gradient-to-r from-[#ED4009] via-[#FF8524] to-[#FFAE38] shadow-[0_0_14px_rgba(237,64,9,0.85)] transition-transform duration-150 ease-out"
            style={{ transform: `translateX(${scrollRatio * 300}%)` }}
          />
        </div>
      </div>
    </section>
  );
}
