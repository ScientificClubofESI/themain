"use client";

import { useState, useEffect, useRef } from "react";
import {
  motion,
  AnimatePresence,
  useInView,
  useScroll,
  useTransform,
} from "framer-motion";
import { ABOUT_IMAGES, ABOUT_PARAGRAPH, ABOUT_STATS } from "@/data/eventData";
import { EASE_OUT_EXPO } from "@/components/MotionPrimitives";

const INTERVAL_MS = 3800;
const WORDS = ABOUT_PARAGRAPH.split(" ");

function ScrollWord({ word, index, total, progress }) {
  const start = (index / total) * 0.65;
  const end = start + 0.12;
  const opacity = useTransform(progress, [start, end], [0.22, 1]);
  const isAccent =
    word.startsWith("2008") ||
    word.startsWith("hackathons,") ||
    word.startsWith("innovation.");

  return (
    <motion.span
      style={{ opacity }}
      className={`inline-block mr-[0.28em] transition-colors ${
        isAccent ? "text-[#FF8A4D]" : "text-white"
      }`}
    >
      {word}
    </motion.span>
  );
}

function AnimatedStat({ value, suffix = "", label, raw = false, delay = 0 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const [display, setDisplay] = useState(raw ? value - 12 : 0);

  useEffect(() => {
    if (!inView) return;
    const from = raw ? value - 12 : 0;
    const duration = 1100;
    const start = performance.now();

    let raf;
    const step = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(from + (value - from) * eased));
      if (t < 1) raf = requestAnimationFrame(step);
    };

    const timer = setTimeout(() => {
      raf = requestAnimationFrame(step);
    }, delay * 1000);

    return () => {
      clearTimeout(timer);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [inView, value, raw, delay]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.6, delay, ease: EASE_OUT_EXPO }}
      className="flex flex-col items-center justify-center rounded-2xl bg-[#0A0401]/55 border border-white/[0.08] backdrop-blur-md px-5 py-6 text-center hover:border-[#ED4009]/40 transition-colors"
    >
      <span className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-white tabular-nums">
        {display}
        <span className="text-[#ED4009]">{suffix}</span>
      </span>
      <span className="mt-2 font-mono text-[11px] sm:text-xs uppercase tracking-[0.18em] text-white/55">
        {label}
      </span>
    </motion.div>
  );
}

export default function About() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const sectionRef = useRef(null);
  const textRef = useRef(null);

  const { scrollYProgress: sectionProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const glowY = useTransform(sectionProgress, [0, 1], [-40, 50]);
  const glowBottomY = useTransform(sectionProgress, [0, 1], [40, -40]);
  const slashX = useTransform(sectionProgress, [0, 1], [-36, 36]);

  const { scrollYProgress: textProgress } = useScroll({
    target: textRef,
    offset: ["start 0.85", "end 0.45"],
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % ABOUT_IMAGES.length);
    }, INTERVAL_MS);
    return () => clearInterval(timer);
  }, [currentIndex]);

  return (
    <section
      id="About"
      ref={sectionRef}
      className="relative w-full bg-[#0A0401] flex justify-center items-center py-20 md:py-28 px-4 sm:px-6 lg:px-8 overflow-x-clip"
    >
      <div className="relative w-full max-w-[1400px] min-h-[82vh] md:min-h-[88vh] flex flex-col justify-between rounded-[28px] md:rounded-[36px] border border-white/[0.08] bg-[#0F0703] overflow-hidden shadow-[0_30px_100px_rgba(0,0,0,0.65)]">
        {/* Crossfading Ken Burns background slideshow */}
        <div className="absolute inset-0 z-0">
          <AnimatePresence mode="sync">
            <motion.div
              key={ABOUT_IMAGES[currentIndex]}
              className="absolute inset-0 bg-cover bg-top"
              style={{
                backgroundImage: `url(${ABOUT_IMAGES[currentIndex]})`,
                filter: "brightness(1.65) contrast(1.08) saturate(1.08)",
              }}
              initial={{ opacity: 0, scale: 1.09 }}
              animate={{ opacity: 1, scale: 1.01 }}
              exit={{ opacity: 0 }}
              transition={{
                opacity: { duration: 1.0, ease: "easeInOut" },
                scale: { duration: 5.5, ease: "easeOut" },
              }}
            />
          </AnimatePresence>
        </div>

        {/* Subtle warm edge vignette for text legibility without hiding the photos */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[1] bg-gradient-to-b from-[#0A0401]/45 via-transparent to-[#0A0401]/60"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[1] bg-gradient-to-r from-[#0A0401]/35 via-transparent to-[#0A0401]/35"
        />

        {/* Parallax decorative orange glows */}
        <motion.div
          aria-hidden="true"
          style={{
            y: glowY,
            background:
              "radial-gradient(circle, rgba(240,96,50,0.68) 0%, rgba(240,96,50,0) 68%)",
          }}
          className="pointer-events-none absolute -top-40 -left-40 h-[480px] w-[480px] rounded-full opacity-40 z-[2]"
        />
        <motion.div
          aria-hidden="true"
          style={{
            y: glowBottomY,
            background:
              "radial-gradient(circle, rgba(237,64,9,0.68) 0%, rgba(237,64,9,0) 68%)",
          }}
          className="pointer-events-none absolute -bottom-40 -right-40 h-[500px] w-[500px] rounded-full opacity-40 z-[2]"
        />

        {/* Top header bar */}
        <div className="relative z-10 flex items-center justify-between px-6 sm:px-10 md:px-14 pt-8 md:pt-12">
          <span className="inline-flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.22em] text-[#FF8A4D]">
            <span className="h-[1px] w-7 bg-[#ED4009]" />
            About CSE
          </span>

          {/* Interactive slideshow indicators */}
          <div className="flex items-center gap-2">
            {ABOUT_IMAGES.map((_, i) => {
              const active = i === currentIndex;
              return (
                <button
                  key={i}
                  type="button"
                  aria-label={`Show photo ${i + 1}`}
                  onClick={() => setCurrentIndex(i)}
                  className="relative h-1.5 w-7 sm:w-9 rounded-full bg-white/15 overflow-hidden cursor-pointer hover:bg-white/25 transition-colors"
                >
                  {active && (
                    <motion.span
                      key={`bar-${currentIndex}`}
                      className="absolute inset-y-0 left-0 bg-[#ED4009] rounded-full"
                      initial={{ width: "0%" }}
                      animate={{ width: "100%" }}
                      transition={{ duration: INTERVAL_MS / 1000, ease: "linear" }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Center scroll-linked editorial paragraph */}
        <div
          ref={textRef}
          className="relative z-10 flex flex-col items-center justify-center text-center px-6 sm:px-12 md:px-20 py-14 md:py-20"
        >
          <p className="font-display text-[clamp(1.35rem,2.6vw,2.35rem)] font-medium leading-[1.42] tracking-[-0.015em] uppercase max-w-[980px]">
            {WORDS.map((word, i) => (
              <ScrollWord
                key={`${word}-${i}`}
                word={word}
                index={i}
                total={WORDS.length}
                progress={textProgress}
              />
            ))}
          </p>
        </div>

        {/* Bottom stats strip */}
        <div className="relative z-10 px-6 sm:px-10 md:px-14 pb-10 md:pb-14">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {ABOUT_STATS.map((stat, i) => (
              <AnimatedStat
                key={stat.label}
                value={stat.value}
                suffix={stat.suffix}
                label={stat.label}
                raw={stat.raw}
                delay={i * 0.08}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Signature slanted orange accent bridging into Mentors */}
      <motion.div
        aria-hidden="true"
        style={{
          x: slashX,
          clipPath: "polygon(0% 35%, 100% 0%, 93% 100%, 3% 88%)",
        }}
        className="pointer-events-none absolute bottom-10 md:bottom-14 left-1/2 -ml-[130px] sm:-ml-[160px] w-[260px] sm:w-[320px] h-[64px] sm:h-[82px] bg-[#ED4009] shadow-[0_12px_50px_rgba(237,64,9,0.5)] z-20 -skew-x-[-25deg]"
      />
    </section>
  );
}
