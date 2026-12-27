"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import CampfireCanvas from "./campfire/CampfireCanvas";

function subscribeReducedMotion(callback) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

export default function CurtainReveal({ children }) {
  // Phases: "unlit" -> "igniting" -> "burning" -> "done"
  const [phase, setPhase] = useState("unlit");
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  // Lock page scroll until the campfire burns open
  useEffect(() => {
    if (phase === "done") return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [phase]);

  const handleIgnite = useCallback(() => {
    setPhase((prev) => (prev === "unlit" ? "igniting" : prev));
  }, []);

  const handleStartBurn = useCallback(() => {
    setPhase((prev) => (prev === "igniting" ? "burning" : prev));
  }, []);

  const handleComplete = useCallback(() => {
    setPhase("done");
  }, []);

  const handleKeyDown = useCallback(
    (e) => {
      if (phase === "unlit" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        handleIgnite();
      }
    },
    [phase, handleIgnite]
  );

  if (phase === "done") {
    return <>{children}</>;
  }

  return (
    <>
      <style>{`
        @keyframes swipeSpark {
          0% {
            transform: translateX(-22px);
            opacity: 0;
          }
          20% {
            opacity: 1;
          }
          80% {
            opacity: 1;
          }
          100% {
            transform: translateX(22px);
            opacity: 0;
          }
        }
        @keyframes emberPulse {
          0%, 100% {
            opacity: 0.65;
            transform: scale(1);
          }
          50% {
            opacity: 1;
            transform: scale(1.06);
          }
        }
      `}</style>

      {/* Real live website sits right beneath the burning overlay */}
      {children}

      {/* Fullscreen interactive 3D campfire + radial screen-burn transition */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Interactive campfire intro. Swipe across the screen to ignite the fire and enter the site."
        tabIndex={0}
        onKeyDown={handleKeyDown}
        className="fixed inset-0 z-50 h-dvh w-screen overflow-hidden outline-none"
        style={{
          backgroundColor: phase === "burning" ? "transparent" : "#0A0401",
          pointerEvents: phase === "burning" ? "none" : "auto",
        }}
      >
        <CampfireCanvas
          phase={phase}
          reducedMotion={reducedMotion}
          onIgnite={handleIgnite}
          onStartBurn={handleStartBurn}
          onComplete={handleComplete}
        />

        {/* Discrete skip button top-right so visitors are never blocked */}
        {phase === "unlit" && (
          <button
            type="button"
            onClick={handleComplete}
            className="absolute right-5 sm:right-7 md:right-10 text-[10px] sm:text-xs uppercase tracking-[0.22em] text-[#B4B0AF]/70 hover:text-white transition-colors px-3 py-1.5 rounded-full border border-white/10 hover:border-white/25 backdrop-blur-sm bg-black/25 cursor-pointer"
            style={{ top: "max(1.5rem, env(safe-area-inset-top))" }}
          >
            Skip
          </button>
        )}

        {/* Minimal swipe-to-ignite cue anchored beneath the unlit campfire */}
        <div
          className="pointer-events-none absolute inset-x-0 flex flex-col items-center gap-3 px-6 transition-all duration-500"
          style={{
            bottom: "max(2.25rem, calc(env(safe-area-inset-bottom) + 1.25rem))",
            opacity: phase === "unlit" ? 1 : 0,
            transform: phase === "unlit" ? "translateY(0)" : "translateY(12px)",
          }}
        >
          {/* Animated spark track */}
          <div className="relative h-6 sm:h-7 w-20 sm:w-24 flex items-center justify-center rounded-full border border-[#ED4009]/35 bg-[#0A0401]/55 backdrop-blur-sm">
            <div className="h-[1.5px] w-10 sm:w-12 rounded-full bg-gradient-to-r from-transparent via-[#ED4009]/50 to-transparent" />
            <div
              className="absolute h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full bg-[#FFB454] shadow-[0_0_12px_4px_rgba(237,64,9,0.85)]"
              style={{
                animation: reducedMotion ? "emberPulse 2s ease-in-out infinite" : "swipeSpark 1.65s ease-in-out infinite",
              }}
            />
          </div>

          <p className="text-[10px] sm:text-xs font-medium uppercase tracking-[0.28em] sm:tracking-[0.32em] text-[#E6DDD8]/85 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] text-center">
            Swipe to light the fire
          </p>
        </div>
      </div>
    </>
  );
}
