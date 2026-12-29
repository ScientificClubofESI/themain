"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import ProfileCard from "@/components/ProfileCard";
import { MENTORS } from "@/data/eventData";
import { EASE_OUT_EXPO, Reveal } from "@/components/MotionPrimitives";

const COUNT = MENTORS.length;
const CARD_W = 264;
const GAP = 34;
const SPACING = CARD_W + GAP;
const TRACK_LEN = COUNT * SPACING;
const BEND = 2.4; // Matches CircularGallery's curved arc vibe
const AUTO_SPEED = 24; // px/s gentle drift

const wrapOffset = (val, span) => {
  const half = span / 2;
  return ((((val + half) % span) + span) % span) - half;
};

const wrapIndex = (i) => ((i % COUNT) + COUNT) % COUNT;

export default function Mentors() {
  const stageRef = useRef(null);
  const cardRefs = useRef([]);
  const scrollRef = useRef(0);
  const targetRef = useRef(null);
  const velRef = useRef(0);
  const dragRef = useRef(null);
  const hoverRef = useRef(false);
  const lastInputRef = useRef(0);
  const activeRef = useRef(0);
  const suppressClickRef = useRef(false);

  const [activeIndex, setActiveIndex] = useState(0);
  const [expandedIndex, setExpandedIndex] = useState(null);
  const expandedRef = useRef(null);

  useEffect(() => {
    expandedRef.current = expandedIndex;
  }, [expandedIndex]);

  const snapToNearest = useCallback(() => {
    const nearestSlot = Math.round(scrollRef.current / SPACING);
    targetRef.current = nearestSlot * SPACING;
  }, []);

  const focusStep = useCallback((delta) => {
    const base =
      targetRef.current !== null
        ? Math.round(targetRef.current / SPACING)
        : Math.round(scrollRef.current / SPACING);
    targetRef.current = (base + delta) * SPACING;
    lastInputRef.current = performance.now();
  }, []);

  // ESC + Arrow key support when the expanded ProfileCard spotlight is open.
  useEffect(() => {
    if (expandedIndex === null) return;
    const onKey = (e) => {
      if (e.key === "Escape") setExpandedIndex(null);
      else if (e.key === "ArrowRight")
        setExpandedIndex((prev) => wrapIndex((prev ?? 0) + 1));
      else if (e.key === "ArrowLeft")
        setExpandedIndex((prev) => wrapIndex((prev ?? 0) - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [expandedIndex]);

  // Curved CircularGallery layout engine driving real ProfileCard DOM nodes.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;

    const prefersReduced = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let raf = 0;
    let last = performance.now();
    let visible = true;

    const applyLayout = (viewW, viewH) => {
      const depth = (BEND * viewH) / 14;
      const half = Math.max(viewW, viewH * 1.6) / 2;
      const radius = (half * half + depth * depth) / (2 * Math.max(depth, 1));
      const scroll = scrollRef.current;

      for (let i = 0; i < COUNT; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        const x = wrapOffset(i * SPACING - scroll, TRACK_LEN);
        const absX = Math.abs(x);
        const reach = Math.min(absX, half, radius * 0.99);
        const arc = radius - Math.sqrt(radius * radius - reach * reach);
        const angleDeg = (Math.sign(x) * Math.asin(reach / radius) * 180) / Math.PI;
        const norm = Math.min(absX / (SPACING * 2.2), 1);
        const scale = 1.04 - norm * 0.14;
        const opacity = absX > viewW * 0.62 ? 0 : Math.max(0.28, 1 - norm * 0.68);
        const gray = Math.min(1, norm * 1.15);

        el.style.transform = `translate3d(calc(-50% + ${x.toFixed(2)}px), calc(-50% + ${arc.toFixed(2)}px), 0) rotate(${angleDeg.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(Math.round((1 - norm) * 40));
        el.style.filter =
          gray > 0.08 ? `grayscale(${(gray * 0.92).toFixed(2)})` : "none";
        el.style.pointerEvents = absX > viewW * 0.58 ? "none" : "auto";
      }
    };

    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      if (visible && !document.hidden) {
        const dragging = Boolean(dragRef.current?.moved);
        const idle = now - lastInputRef.current > 1600;
        const autoActive =
          !prefersReduced &&
          !dragging &&
          !hoverRef.current &&
          expandedRef.current === null &&
          idle &&
          targetRef.current === null;

        if (autoActive) {
          scrollRef.current += AUTO_SPEED * dt;
        } else if (!dragging && targetRef.current !== null) {
          const diff = targetRef.current - scrollRef.current;
          const k = prefersReduced ? 1 : 1 - Math.exp(-dt * 8.5);
          scrollRef.current += diff * k;
          if (Math.abs(diff) < 0.35) {
            scrollRef.current = targetRef.current;
            targetRef.current = null;
          }
        } else if (!dragging && Math.abs(velRef.current) > 2) {
          scrollRef.current += velRef.current * dt;
          velRef.current *= Math.exp(-dt * 4.5);
          if (Math.abs(velRef.current) <= 45) {
            velRef.current = 0;
            snapToNearest();
          }
        }

        const nearestIdx = wrapIndex(Math.round(scrollRef.current / SPACING));
        if (nearestIdx !== activeRef.current) {
          activeRef.current = nearestIdx;
          setActiveIndex(nearestIdx);
        }

        applyLayout(stage.clientWidth || 1280, stage.clientHeight || 520);
      }

      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
    });
    io.observe(stage);

    applyLayout(stage.clientWidth || 1280, stage.clientHeight || 520);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [snapToNearest]);

  const handlePointerDown = (e) => {
    if (e.button !== 0 || expandedIndex !== null) return;
    suppressClickRef.current = false;
    targetRef.current = null;
    velRef.current = 0;
    dragRef.current = {
      id: e.pointerId,
      x0: e.clientX,
      y0: e.clientY,
      start: scrollRef.current,
      moved: false,
      samples: [],
    };
    lastInputRef.current = performance.now();
  };

  const handlePointerMove = (e) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x0;
    const dy = e.clientY - drag.y0;
    if (!drag.moved && Math.hypot(dx, dy) > 6) {
      if (Math.abs(dy) > Math.abs(dx) && e.pointerType !== "mouse") {
        dragRef.current = null;
        return;
      }
      drag.moved = true;
      suppressClickRef.current = true;
      stageRef.current?.setPointerCapture?.(e.pointerId);
    }
    if (drag.moved) {
      scrollRef.current = drag.start - dx * 1.15;
      drag.samples.push({ x: e.clientX, t: performance.now() });
      if (drag.samples.length > 6) drag.samples.shift();
      lastInputRef.current = performance.now();
    }
  };

  const handlePointerUp = (e) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== e.pointerId) return;
    dragRef.current = null;
    if (stageRef.current?.hasPointerCapture?.(e.pointerId)) {
      stageRef.current.releasePointerCapture(e.pointerId);
    }
    if (drag.moved) {
      if (drag.samples.length > 1) {
        const a = drag.samples[0];
        const b = drag.samples[drag.samples.length - 1];
        const span = Math.max(b.t - a.t, 16);
        velRef.current = -((b.x - a.x) / span) * 780;
      } else {
        snapToNearest();
      }
      lastInputRef.current = performance.now();
    }
  };

  const handleWheel = (e) => {
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : 0;
    if (!delta) return;
    e.preventDefault();
    targetRef.current = null;
    scrollRef.current += delta * 1.1;
    velRef.current = delta * 8;
    lastInputRef.current = performance.now();
  };

  const activeMentor = MENTORS[activeIndex] ?? MENTORS[0];
  const expandedMentor =
    expandedIndex !== null ? MENTORS[expandedIndex] : null;

  return (
    <section
      id="Mentors"
      className="relative min-h-[100svh] flex flex-col justify-center bg-[#080503] py-20 md:py-24 w-full overflow-hidden"
    >
      {/* Ambient molten floor glow under the curved gallery */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: [0.22, 0.38, 0.22], scale: [0.96, 1.05, 0.96] }}
        transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute left-1/2 bottom-[6%] -translate-x-1/2 w-[92vw] max-w-[1200px] h-[440px] rounded-full"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(237,64,9,0.58) 0%, rgba(255,107,26,0.22) 40%, rgba(237,64,9,0) 68%)",
        }}
      />

      {/* Section Header + Controls */}
      <div className="relative z-10 w-full max-w-[1400px] mx-auto px-6 md:px-12 lg:px-16 mb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <Reveal>
          <span className="inline-flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.22em] text-[#FF8A4D] mb-3">
            <span className="h-[1px] w-7 bg-gradient-to-r from-[#FF2A00] to-[#FFA62B]" />
            Guidance &amp; Jury
          </span>
          <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-medium tracking-tight text-white">
            Meet the{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ED4009] via-[#FF6B1A] to-[#FFA62B]">
              Mentors
            </span>
          </h2>
        </Reveal>

        <Reveal delay={0.1} className="flex items-center gap-4">
          <div className="hidden sm:flex flex-col items-end gap-1 mr-1">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#FF9B66]/85 tabular-nums">
              {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(COUNT).padStart(2, "0")}
            </span>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">
              Drag · Tilt · Click to inspect
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous mentor"
              onClick={() => focusStep(-1)}
              className="flex items-center justify-center w-11 h-11 rounded-full bg-white/[0.04] border border-white/[0.12] text-white hover:bg-[#ED4009] hover:border-[#ED4009] transition-all duration-300 cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              aria-label="Next mentor"
              onClick={() => focusStep(1)}
              className="flex items-center justify-center w-11 h-11 rounded-full bg-white/[0.04] border border-white/[0.12] text-white hover:bg-[#ED4009] hover:border-[#ED4009] transition-all duration-300 cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </Reveal>
      </div>

      {/* Curved CircularGallery ribbon populated with live flame ProfileCards */}
      <div
        ref={stageRef}
        onPointerEnter={() => {
          hoverRef.current = true;
        }}
        onPointerLeave={() => {
          hoverRef.current = false;
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
        className="relative z-10 w-full shrink-0 overflow-hidden cursor-grab active:cursor-grabbing select-none touch-pan-y"
        style={{
          height: "clamp(470px, 60vh, 580px)",
          maskImage:
            "linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)",
        }}
      >
        {MENTORS.map((mentor, index) => {
          const isActive = index === activeIndex;
          return (
            <div
              key={mentor.id}
              ref={(el) => {
                cardRefs.current[index] = el;
              }}
              onClick={() => {
                if (suppressClickRef.current) return;
                if (index === activeIndex) {
                  setExpandedIndex(index);
                } else {
                  const diff = wrapOffset(
                    index * SPACING - scrollRef.current,
                    TRACK_LEN,
                  );
                  targetRef.current = scrollRef.current + diff;
                  lastInputRef.current = performance.now();
                }
              }}
              className="absolute left-1/2 top-1/2 will-change-[transform,opacity] transition-[filter] duration-300 cursor-pointer"
              style={{ width: CARD_W, top: "46%" }}
            >
              <ProfileCard
                avatarUrl={mentor.image}
                name={mentor.name}
                title={mentor.education}
                showUserInfo={false}
                theme="flame"
                radius={20}
                holo={isActive ? 0.95 : 0.55}
                glare={isActive ? 0.55 : 0.35}
                enableTilt
                tiltStrength={isActive ? 14 : 9}
                parallax={isActive ? 8 : 4}
                intro={false}
                className="!w-full"
              />
            </div>
          );
        })}
      </div>

      {/* Active mentor highlight strip underneath */}
      <motion.div
        key={activeMentor.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
        className="relative z-10 max-w-xl mx-auto px-6 text-center mt-1"
      >
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#FF8A4D]">
          {activeMentor.track}
        </p>
        <h3 className="font-display text-2xl sm:text-3xl font-semibold text-white mt-1">
          {activeMentor.name}
        </h3>
        <p className="text-sm text-white/55 mt-1.5">{activeMentor.education}</p>
      </motion.div>

      {/* Expanded ProfileCard Spotlight Modal */}
      <AnimatePresence>
        {expandedMentor && (
          <motion.div
            key="mentor-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setExpandedIndex(null)}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 backdrop-blur-xl px-4 py-8"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 16 }}
              transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex flex-col items-center gap-6"
            >
              <button
                type="button"
                aria-label="Close mentor card"
                onClick={() => setExpandedIndex(null)}
                className="absolute -top-3 -right-3 z-20 flex items-center justify-center w-10 h-10 rounded-full bg-[#1C0E08] border border-[#ED4009]/45 text-white hover:bg-[#ED4009] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <ProfileCard
                avatarUrl={expandedMentor.image}
                name={expandedMentor.name}
                title={expandedMentor.education}
                showUserInfo={false}
                theme="flame"
                radius={22}
                holo={1}
                glare={0.6}
                enableTilt
                tiltStrength={15}
                parallax={8}
                intro
                className="!w-[320px] sm:!w-[350px]"
              />

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  aria-label="Previous mentor"
                  onClick={() =>
                    setExpandedIndex((prev) => wrapIndex((prev ?? 0) - 1))
                  }
                  className="flex items-center justify-center w-10 h-10 rounded-full bg-white/[0.06] border border-white/[0.15] text-white hover:bg-[#ED4009] hover:border-[#ED4009] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-white/60 tabular-nums px-2">
                  {String((expandedIndex ?? 0) + 1).padStart(2, "0")} /{" "}
                  {String(COUNT).padStart(2, "0")}
                </span>
                <button
                  type="button"
                  aria-label="Next mentor"
                  onClick={() =>
                    setExpandedIndex((prev) => wrapIndex((prev ?? 0) + 1))
                  }
                  className="flex items-center justify-center w-10 h-10 rounded-full bg-white/[0.06] border border-white/[0.15] text-white hover:bg-[#ED4009] hover:border-[#ED4009] transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
