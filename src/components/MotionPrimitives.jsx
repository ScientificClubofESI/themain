"use client";

import { useRef } from "react";
import {
  motion,
  MotionConfig,
  useMotionValue,
  useScroll,
  useSpring,
} from "framer-motion";

export const EASE_OUT_EXPO = [0.22, 1, 0.36, 1];

export function MotionProvider({ children }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

/**
 * Scroll-linked top progress indicator bar.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[2px] z-[60] origin-left pointer-events-none bg-gradient-to-r from-[#ED4009] via-[#FF8A4D] to-[#ED4009] shadow-[0_0_12px_rgba(237,64,9,0.75)]"
      style={{ scaleX }}
    />
  );
}

/**
 * Subtle viewport reveal wrapper.
 */
export function Reveal({
  children,
  className = "",
  delay = 0,
  y = 28,
  duration = 0.7,
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration, delay, ease: EASE_OUT_EXPO }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Tactile cursor-magnetic wrapper for buttons and CTAs.
 */
export function MagneticButton({ children, className = "", strength = 0.28 }) {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 18, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 260, damping: 18, mass: 0.4 });

  const handleMove = (e) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * strength);
    y.set(dy * strength);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ x: sx, y: sy }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * Pointer-aware radial spotlight card (zero React re-renders on mousemove).
 */
export function SpotlightCard({ children, className = "", onClick, ...props }) {
  const ref = useRef(null);

  const handleMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onClick={onClick}
      className={`relative group overflow-hidden ${className}`}
      {...props}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background:
            "radial-gradient(320px circle at var(--mx, 50%) var(--my, 50%), rgba(237, 64, 9, 0.16), transparent 65%)",
        }}
      />
      {children}
    </div>
  );
}

// Deterministic seeded particles to prevent React hydration mismatches.
const EMBERS = [
  { id: 0, left: 6, size: 3, dur: 9, delay: 0.4, drift: 26, opacity: 0.45 },
  { id: 1, left: 14, size: 2, dur: 12, delay: 2.1, drift: -18, opacity: 0.35 },
  { id: 2, left: 22, size: 4, dur: 11, delay: 4.0, drift: 30, opacity: 0.5 },
  { id: 3, left: 31, size: 2, dur: 14, delay: 1.2, drift: -24, opacity: 0.3 },
  { id: 4, left: 40, size: 3, dur: 10, delay: 3.5, drift: 16, opacity: 0.4 },
  { id: 5, left: 48, size: 2, dur: 13, delay: 0.9, drift: -22, opacity: 0.35 },
  { id: 6, left: 57, size: 4, dur: 11.5, delay: 2.8, drift: 28, opacity: 0.48 },
  { id: 7, left: 66, size: 2, dur: 9.5, delay: 4.7, drift: -14, opacity: 0.32 },
  { id: 8, left: 74, size: 3, dur: 12.5, delay: 1.6, drift: 20, opacity: 0.44 },
  { id: 9, left: 82, size: 2, dur: 10.5, delay: 3.1, drift: -26, opacity: 0.36 },
  { id: 10, left: 89, size: 4, dur: 13.5, delay: 0.2, drift: 14, opacity: 0.45 },
  { id: 11, left: 94, size: 2, dur: 11, delay: 2.4, drift: -20, opacity: 0.3 },
];

export function EmberParticles({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {EMBERS.map((e) => (
        <motion.span
          key={e.id}
          className="absolute bottom-[-12px] rounded-full bg-[#FF6B35]"
          style={{
            left: `${e.left}%`,
            width: e.size,
            height: e.size,
            boxShadow: `0 0 ${e.size * 4}px rgba(237, 64, 9, 0.85)`,
          }}
          initial={{ y: 0, x: 0, opacity: 0 }}
          animate={{
            y: -760,
            x: [0, e.drift, -e.drift * 0.6, e.drift * 0.3],
            opacity: [0, e.opacity, e.opacity * 0.75, 0],
          }}
          transition={{
            duration: e.dur,
            delay: e.delay,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      ))}
    </div>
  );
}

/**
 * Ultra-subtle fixed film grain overlay for tactile cinematic depth.
 */
export function AmbientNoise() {
  return (
    <div
      aria-hidden="true"
      className="noise-overlay pointer-events-none fixed inset-0 z-[55] opacity-[0.025]"
    />
  );
}
