"use client";

import { Calendar } from "@/components/ui/calendar";
import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock } from "lucide-react";
import { AGENDA_DAYS, EVENT } from "@/data/eventData";
import { EASE_OUT_EXPO, Reveal } from "@/components/MotionPrimitives";

const AUTO_CYCLE_MS = 5500;

export default function Agenda() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);

  const bookedDates = useMemo(
    () =>
      Array.from(
        { length: EVENT.daysCount },
        (_, i) => new Date(EVENT.year, EVENT.monthIndex, EVENT.startDay + i),
      ),
    [],
  );

  const selectDay = (nextIdx) => {
    if (nextIdx === selectedIndex) return;
    setDirection(nextIdx > selectedIndex ? 1 : -1);
    setSelectedIndex(nextIdx);
  };

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setDirection(1);
      setSelectedIndex((prev) => (prev + 1) % AGENDA_DAYS.length);
    }, AUTO_CYCLE_MS);
    return () => clearInterval(timer);
  }, [paused, selectedIndex]);

  const selectedDay = AGENDA_DAYS[selectedIndex];

  return (
    <section
      id="Agenda"
      className="relative bg-[#050302] py-24 md:py-32 px-6 md:px-12 lg:px-16 overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Subtle orange glow behind panel */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-48 top-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full opacity-[0.2]"
        style={{
          background:
            "radial-gradient(circle, rgba(237,64,9,0.72) 0%, rgba(237,64,9,0.2) 42%, rgba(237,64,9,0) 68%)",
        }}
      />

      <div className="relative z-10 w-full max-w-[1400px] mx-auto">
        {/* Header + Day Switcher */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 md:mb-16">
          <Reveal>
            <span className="inline-flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.22em] text-[#FF8A4D] mb-3">
              <span className="h-[1px] w-7 bg-[#ED4009]" />
              Schedule
            </span>
            <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-medium tracking-tight text-white">
              Event <span className="text-[#ED4009]">Agenda</span>
            </h2>
          </Reveal>

          {/* Animated Pill Tabs */}
          <Reveal delay={0.1}>
            <div className="inline-flex items-center gap-1 p-1.5 rounded-full bg-white/[0.04] border border-white/[0.1] backdrop-blur-md">
              {AGENDA_DAYS.map((d, idx) => {
                const isActive = idx === selectedIndex;
                return (
                  <button
                    key={d.day}
                    type="button"
                    onClick={() => selectDay(idx)}
                    className={`relative px-5 py-2.5 rounded-full font-mono text-xs sm:text-sm uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                      isActive ? "text-white" : "text-white/55 hover:text-white"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="agenda-day-pill"
                        transition={{
                          type: "spring",
                          stiffness: 360,
                          damping: 30,
                        }}
                        className="absolute inset-0 rounded-full bg-[#ED4009] shadow-[0_0_24px_rgba(237,64,9,0.5)]"
                      />
                    )}
                    <span className="relative z-10">{d.day}</span>
                  </button>
                );
              })}
            </div>
          </Reveal>
        </div>

        {/* Main Split Layout: Calendar + Timeline Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Calendar Column (hidden on mobile; Day pills handle switching) */}
          <Reveal className="hidden lg:flex lg:col-span-5 flex-col items-start">
            <div className="w-fit rounded-[28px] bg-[#0F0A07] border border-white/[0.09] p-4 sm:p-6 shadow-[0_24px_70px_rgba(0,0,0,0.55)]">
              <Calendar
                mode="single"
                defaultMonth={bookedDates[0]}
                selected={bookedDates[selectedIndex]}
                onSelect={(selectedDate) => {
                  if (!selectedDate) return;
                  const idx = bookedDates.findIndex(
                    (d) =>
                      d.getDate() === selectedDate.getDate() &&
                      d.getMonth() === selectedDate.getMonth() &&
                      d.getFullYear() === selectedDate.getFullYear(),
                  );
                  if (idx !== -1) selectDay(idx);
                }}
                modifiers={{ booked: bookedDates }}
                modifiersClassNames={{
                  booked: "text-[#FF8A4D] font-bold",
                }}
                className="bg-transparent"
              />
              <div className="mt-4 pt-4 border-t border-white/[0.08] flex items-center justify-between text-xs font-mono text-white/50">
                <span className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#ED4009]" />
                  Hackathon days
                </span>
                <span>{EVENT.dateLabel}</span>
              </div>
            </div>
          </Reveal>

          {/* Layered Agenda Timeline Card */}
          <Reveal delay={0.12} className="lg:col-span-7 relative">
            {/* Offset signature orange backing slab */}
            <motion.div
              aria-hidden="true"
              animate={{
                rotate: selectedIndex === 1 ? 1.5 : selectedIndex === 2 ? -1.5 : 0.6,
              }}
              transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
              className="hidden sm:block absolute -inset-0 translate-x-4 translate-y-4 rounded-[28px] bg-gradient-to-br from-[#FF5B24] to-[#C82F00] opacity-90"
            />

            <div className="relative rounded-[28px] bg-[#120D0A] border border-white/[0.1] p-6 sm:p-9 min-h-[440px] flex flex-col justify-between overflow-hidden shadow-[0_30px_90px_rgba(0,0,0,0.7)]">
              {/* Auto-cycle progress bar */}
              <div className="absolute top-0 left-0 right-0 h-[3px] bg-white/[0.06] overflow-hidden">
                {!paused && (
                  <motion.div
                    key={`agenda-progress-${selectedIndex}`}
                    className="h-full bg-gradient-to-r from-[#ED4009] to-[#FF9B66]"
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{
                      duration: AUTO_CYCLE_MS / 1000,
                      ease: "linear",
                    }}
                  />
                )}
              </div>

              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={selectedDay.day}
                  custom={direction}
                  initial={{ opacity: 0, x: direction * 28 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: direction * -28 }}
                  transition={{ duration: 0.38, ease: EASE_OUT_EXPO }}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-6 border-b border-white/[0.08]">
                    <div>
                      <p className="font-mono text-sm uppercase tracking-[0.2em] text-[#FF8A4D]">
                        {"// "}
                        {selectedDay.day}
                      </p>
                      <h3 className="font-display text-2xl sm:text-3xl font-semibold text-white mt-1.5">
                        {selectedDay.date}
                      </h3>
                    </div>
                    <p className="text-xs sm:text-sm text-white/50 max-w-xs">
                      {selectedDay.summary}
                    </p>
                  </div>

                  {/* Vertical timeline rail */}
                  <ul className="relative mt-7 space-y-5 pl-6">
                    <span
                      aria-hidden="true"
                      className="absolute left-[7px] top-2 bottom-2 w-[1px] bg-gradient-to-b from-[#ED4009] via-white/15 to-transparent"
                    />
                    {selectedDay.details.map((item, idx) => (
                      <motion.li
                        key={item.detail}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          delay: 0.05 + idx * 0.055,
                          duration: 0.35,
                          ease: EASE_OUT_EXPO,
                        }}
                        className="group relative flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-2xl px-4 py-3 -ml-1 hover:bg-white/[0.04] transition-colors"
                      >
                        {/* Timeline node dot */}
                        <span
                          aria-hidden="true"
                          className="absolute -left-[21px] top-4 sm:top-1/2 sm:-translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#120D0A] border-2 border-[#ED4009] group-hover:bg-[#ED4009] group-hover:shadow-[0_0_12px_rgba(237,64,9,0.9)] transition-all"
                        />

                        <div className="flex items-center gap-3 flex-wrap">
                          <span className="font-medium text-base sm:text-lg text-white/90 group-hover:text-white transition-colors">
                            {item.detail}
                          </span>
                          <span className="rounded-full bg-white/[0.05] border border-white/[0.08] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/50 group-hover:text-[#FF8A4D] group-hover:border-[#ED4009]/35 transition-colors">
                            {item.tag}
                          </span>
                        </div>

                        <time className="inline-flex items-center gap-1.5 font-mono text-xs sm:text-sm text-white/60 group-hover:text-[#FF8A4D] whitespace-nowrap transition-colors">
                          <Clock className="w-3.5 h-3.5 opacity-65" />
                          {item.time}
                        </time>
                      </motion.li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>

              <p className="mt-8 pt-4 border-t border-white/[0.06] font-mono text-[11px] text-white/35 flex items-center justify-between">
                <span>{paused ? "Auto-cycle paused" : "Hover to pause"}</span>
                <span>
                  0{selectedIndex + 1} / 0{AGENDA_DAYS.length}
                </span>
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
