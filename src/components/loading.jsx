"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import ClickSpark from "@/components/ClickSpark";
import ShinyText from "@/components/ShinyText";
import DecryptedText from "@/components/DecryptedText";
import IgnitionIntroCanvas from "@/components/IgnitionIntroCanvas";
import { EASE_OUT_EXPO } from "@/components/MotionPrimitives";

// Exact geometric path of THE MAIN's signature orange M mark from public/Logo.svg
const MAIN_MARK_PATH =
  "M299.658 120.18C305.787 131.968 306.003 144.189 300.271 156.194C294.286 168.739 284.264 176.238 270.528 178.869C261.083 180.672 252.034 179.194 243.851 174.543C229.646 166.504 222.905 153.887 222.833 137.664C222.688 135.213 223.482 132.689 222.4 130.382C219.48 124.073 210.972 122.703 206.718 129.12C199.868 139.539 192.694 149.741 186.205 160.376C175.173 178.473 152.569 185.034 134.038 175.913C112.876 165.495 105.269 138.529 118.212 118.738C131.767 98.0093 145.394 77.3167 158.986 56.588C166.809 44.6915 174.668 32.795 182.455 20.8625C185.52 16.176 188.8 11.6698 193.343 8.31714C203.762 0.63851 215.298 -1.92104 227.88 1.46765C241.94 5.25289 251.277 14.3735 255.675 28.1086C259.605 40.3655 257.514 51.9736 250.34 62.6804C245.184 70.3951 240.137 78.1819 235.018 85.8965C234.045 87.4106 233.432 88.9968 233.143 90.8354C232.206 97.2883 241.796 103.958 248.069 101.11C254.414 98.2617 261.119 97.3604 268.077 98.2977C282.389 100.172 293.024 107.454 299.622 120.18H299.658ZM145.647 41.8075C146.08 25.9455 139.374 13.7967 125.891 5.39711C120.483 2.00841 113.057 0.061708 103.251 0.061708C91.7502 0.422207 80.4662 6.15416 72.5709 18.0506C57.7539 40.4376 43.0087 62.8967 28.2638 85.3197C20.6569 96.8918 12.8699 108.392 5.5515 120.18C-0.216705 129.517 -1.33431 139.755 1.47769 150.39C4.61415 162.214 11.8245 170.758 22.748 176.093C38.6827 183.88 59.0517 179.698 70.1195 166.108C76.0319 158.789 80.7186 150.57 85.91 142.711C94.3099 129.95 102.71 117.188 111.11 104.426C119.942 90.9796 128.703 77.4609 137.68 64.0863C142.222 57.2729 145.431 50.0629 145.647 41.8075Z";

const RING_RADIUS = 136;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export default function CurtainReveal({ children }) {
  const pathname = usePathname();
  const isHome = pathname === "/";

  // Phases: "idle" -> "charging" -> "implode" -> "blasting" -> "done"
  const [phase, setPhase] = useState(isHome ? "idle" : "done");
  const [chargePct, setChargePct] = useState(0);

  const stageRef = useRef(null);
  const sparkRef = useRef(null);
  const chargeRef = useRef(0);
  const phaseRef = useRef(isHome ? "idle" : "done");
  const holdingRef = useRef(false);
  const autoChargeRef = useRef(false);
  const holdStartRef = useRef(0);
  const pointerTiltRef = useRef({ x: 0, y: 0 });
  const pctTimerRef = useRef(0);
  const implodeTimerRef = useRef(null);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  // Respect non-home routes & prefers-reduced-motion.
  useEffect(() => {
    if (!isHome) {
      const t = setTimeout(() => setPhase("done"), 0);
      return () => clearTimeout(t);
    }
    const reduced = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced) {
      const t = setTimeout(() => setPhase("done"), 0);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [isHome]);

  // Lock page scroll & signal hidden background shaders (e.g. GooeyNav) until curtain opens.
  useEffect(() => {
    const active = phase !== "done" && phase !== "blasting";
    if (active) {
      document.documentElement.dataset.introActive = "true";
    } else {
      delete document.documentElement.dataset.introActive;
    }
    window.dispatchEvent(new Event("main:intro-state"));

    if (phase === "done") return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [phase]);

  useEffect(
    () => () => {
      delete document.documentElement.dataset.introActive;
      window.dispatchEvent(new Event("main:intro-state"));
    },
    [],
  );

  const skip = useCallback(() => {
    clearTimeout(implodeTimerRef.current);
    holdingRef.current = false;
    autoChargeRef.current = false;
    phaseRef.current = "done";
    setPhase("done");
  }, []);

  const handleBlastComplete = useCallback(() => {
    clearTimeout(implodeTimerRef.current);
    phaseRef.current = "done";
    setPhase("done");
  }, []);

  // Main physics loop driving charge %, micro camera shake, magnetic tilt, and implosion inhale.
  const isActive = phase !== "done";
  useEffect(() => {
    if (!isActive) return undefined;

    let raf = 0;
    let last = performance.now();
    let tiltX = 0;
    let tiltY = 0;

    const triggerDetonation = () => {
      if (
        phaseRef.current === "implode" ||
        phaseRef.current === "blasting" ||
        phaseRef.current === "done"
      ) {
        return;
      }
      holdingRef.current = false;
      autoChargeRef.current = false;
      chargeRef.current = 1;
      phaseRef.current = "implode";
      setPhase("implode");
      setChargePct(100);

      // 85ms implosion "inhale" freeze right before the explosion rips the screen open
      implodeTimerRef.current = setTimeout(() => {
        phaseRef.current = "blasting";
        setPhase("blasting");
        sparkRef.current?.spark();
      }, 85);
    };

    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const cur = phaseRef.current;

      if (cur === "idle" || cur === "charging") {
        if (holdingRef.current || autoChargeRef.current) {
          const speed = autoChargeRef.current ? 1.38 : 0.92;
          chargeRef.current = Math.min(1, chargeRef.current + dt * speed);
          if (chargeRef.current >= 1) triggerDetonation();
        } else {
          chargeRef.current = Math.max(0, chargeRef.current - dt * 1.15);
          if (chargeRef.current === 0 && cur === "charging") {
            phaseRef.current = "idle";
            setPhase("idle");
          }
        }
      }

      // Smoothly update HUD percentage ~20fps so React stays featherlight
      if (now - pctTimerRef.current > 45) {
        pctTimerRef.current = now;
        const pct = Math.round(chargeRef.current * 100);
        setChargePct((prev) => (prev === pct ? prev : pct));
      }

      // Direct GPU transform on centerpiece stage: magnetic parallax + turbine micro-shake
      const el = stageRef.current;
      if (el) {
        const c = chargeRef.current;
        tiltX += (pointerTiltRef.current.x - tiltX) * (1 - Math.exp(-dt * 8));
        tiltY += (pointerTiltRef.current.y - tiltY) * (1 - Math.exp(-dt * 8));

        const shakeAmp = cur === "blasting" ? 0 : Math.pow(c, 2.2) * 9.5;
        const sx = shakeAmp > 0.1 ? (Math.random() - 0.5) * 2 * shakeAmp : 0;
        const sy = shakeAmp > 0.1 ? (Math.random() - 0.5) * 2 * shakeAmp : 0;

        let scale = 1 + c * 0.18;
        let opacity = 1;
        if (cur === "implode") {
          scale = 0.78;
        } else if (cur === "blasting") {
          scale = 2.8;
          opacity = 0;
        }

        el.style.transform = `translate3d(${(tiltX * 14 + sx).toFixed(2)}px, ${(tiltY * 12 + sy).toFixed(2)}px, 0) scale(${scale.toFixed(3)})`;
        el.style.opacity = String(opacity);
      }

      if (cur !== "done") raf = requestAnimationFrame(tick);
    };

    const onMove = (e) => {
      pointerTiltRef.current = {
        x: e.clientX / Math.max(window.innerWidth, 1) - 0.5,
        y: e.clientY / Math.max(window.innerHeight, 1) - 0.5,
      };
    };

    const onKey = (e) => {
      if (e.key === "Escape") {
        skip();
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (phaseRef.current === "idle" || phaseRef.current === "charging") {
          autoChargeRef.current = true;
          phaseRef.current = "charging";
          setPhase("charging");
        }
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("keydown", onKey);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(implodeTimerRef.current);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("keydown", onKey);
    };
  }, [isActive, skip]);

  const startHold = (e) => {
    if (
      e.button !== undefined &&
      e.button !== 0
    ) {
      return;
    }
    if (e.target.closest?.("[data-intro-skip]")) return;
    if (phaseRef.current !== "idle" && phaseRef.current !== "charging") return;
    holdingRef.current = true;
    holdStartRef.current = performance.now();
    if (phaseRef.current === "idle") {
      phaseRef.current = "charging";
      setPhase("charging");
    }
  };

  const endHold = () => {
    if (!holdingRef.current) return;
    holdingRef.current = false;
    const heldMs = performance.now() - holdStartRef.current;
    // Quick click/tap automatically finishes charging and detonates seamlessly!
    if (
      heldMs < 260 &&
      (phaseRef.current === "idle" || phaseRef.current === "charging")
    ) {
      autoChargeRef.current = true;
    }
  };

  if (phase === "done") return <>{children}</>;

  const dashOffset = RING_CIRCUMFERENCE * (1 - chargePct / 100);
  const heat = chargePct / 100;

  return (
    <>
      {/* Live website sits right beneath the burning curtain */}
      {children}

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Interactive ignition intro. Hold, tap anywhere, or press Space to ignite and enter THE MAIN."
        onPointerDown={startHold}
        onPointerUp={endHold}
        onPointerCancel={endHold}
        className="fixed inset-0 z-[100] h-dvh w-screen overflow-hidden select-none touch-none cursor-pointer"
        style={{
          pointerEvents: phase === "blasting" ? "none" : "auto",
        }}
      >
        <ClickSpark
          ref={sparkRef}
          sparkColor={["#FFF3C4", "#FFB84D", "#FF6B1A", "#ED4009"]}
          shape="streak"
          sparkCount={14}
          sparkSize={16}
          sparkRadius={64}
          sparkWidth={2.4}
          duration={540}
          glow={0.85}
          gravity={0.35}
          randomness={0.55}
          ring
          className="h-full w-full"
        >
        {/* WebGL2 Volumetric Void + Molten Core + Chromatic Fire-Tear + 2D Sparks */}
        <IgnitionIntroCanvas
          chargeRef={chargeRef}
          phaseRef={phaseRef}
          onBlastComplete={handleBlastComplete}
        />

        {/* Minimal Skip control top-right */}
        {phase !== "blasting" && (
          <button
            type="button"
            data-intro-skip=""
            onClick={skip}
            className="absolute right-6 md:right-10 top-6 md:top-8 z-30 rounded-full bg-white/[0.04] hover:bg-white/[0.1] border border-white/15 px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.22em] text-white/60 hover:text-white backdrop-blur-md transition-colors cursor-pointer"
          >
            Skip
          </button>
        )}

        {/* Monumental Sculpted Logo Core + Precision Charge Gauge */}
        <div className="pointer-events-none relative z-10 h-full w-full flex flex-col items-center justify-center px-6">
          <div
            ref={stageRef}
            className="relative flex items-center justify-center will-change-transform transition-[opacity] duration-300"
            style={{ width: "clamp(250px, 38vw, 340px)", height: "clamp(250px, 38vw, 340px)" }}
          >
            {/* Outer slowly rotating dashed calibration ring */}
            <motion.svg
              viewBox="0 0 320 320"
              className="absolute inset-0 w-full h-full"
              animate={{ rotate: 360 }}
              transition={{ duration: 34, repeat: Infinity, ease: "linear" }}
            >
              <circle
                cx="160"
                cy="160"
                r="148"
                fill="none"
                stroke="rgba(255, 138, 77, 0.2)"
                strokeWidth="1"
                strokeDasharray="4 10"
              />
            </motion.svg>

            {/* Inner razor-thin charge arc filling 0 -> 100% */}
            <svg
              viewBox="0 0 320 320"
              className="absolute inset-0 w-full h-full -rotate-90"
            >
              <circle
                cx="160"
                cy="160"
                r={RING_RADIUS}
                fill="none"
                stroke="rgba(255, 255, 255, 0.08)"
                strokeWidth="1.5"
              />
              <circle
                cx="160"
                cy="160"
                r={RING_RADIUS}
                fill="none"
                stroke="url(#main-charge-grad)"
                strokeWidth={2 + heat * 2.5}
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={dashOffset}
                style={{
                  filter: `drop-shadow(0 0 ${8 + heat * 16}px rgba(237, 64, 9, ${0.45 + heat * 0.55}))`,
                }}
              />
              <defs>
                <linearGradient
                  id="main-charge-grad"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#ED4009" />
                  <stop offset="60%" stopColor="#FF7B24" />
                  <stop offset="100%" stopColor="#FFE28A" />
                </linearGradient>
              </defs>
            </svg>

            {/* Exact THE MAIN M Mark heating from molten ember -> white-hot plasma */}
            <motion.div
              initial={{ opacity: 0, scale: 0.78 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.85, ease: EASE_OUT_EXPO }}
              className="relative w-[56%] flex items-center justify-center"
            >
              <svg
                viewBox="0 0 306 180"
                fill="none"
                className="w-full h-auto overflow-visible"
                style={{
                  filter: `drop-shadow(0 0 ${18 + heat * 56}px rgba(237, 64, 9, ${0.35 + heat * 0.65})) drop-shadow(0 0 ${heat * 28}px rgba(255, 214, 120, ${heat * 0.85}))`,
                }}
              >
                <defs>
                  <linearGradient
                    id="main-m-fill"
                    x1="0%"
                    y1="100%"
                    x2="100%"
                    y2="0%"
                  >
                    <stop
                      offset="0%"
                      stopColor={heat > 0.75 ? "#FF571F" : "#C82F00"}
                    />
                    <stop
                      offset="55%"
                      stopColor={heat > 0.6 ? "#FF9A2E" : "#ED4009"}
                    />
                    <stop
                      offset="100%"
                      stopColor={heat > 0.45 ? "#FFF1B8" : "#FF6B1A"}
                    />
                  </linearGradient>
                </defs>

                {/* Base molten silhouette */}
                <motion.path
                  d={MAIN_MARK_PATH}
                  fill="url(#main-m-fill)"
                  fillOpacity={0.22 + heat * 0.78}
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 1.1, ease: EASE_OUT_EXPO }}
                  stroke={heat > 0.65 ? "#FFF3C4" : "#FF7B2E"}
                  strokeWidth={2.5 + heat * 1.5}
                />
              </svg>
            </motion.div>
          </div>

          {/* Ultra-minimal cue & precision charge readout powered by React Bits */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{
              opacity: phase === "blasting" || phase === "implode" ? 0 : 1,
              y: 0,
            }}
            transition={{ duration: 0.55, delay: 0.25, ease: EASE_OUT_EXPO }}
            className="mt-10 flex flex-col items-center gap-2.5 text-center drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]"
          >
            <ShinyText
              text="THE MAIN"
              color="#E5D3C8"
              shineColor="#FFF2C6"
              speed={2.4}
              delay={0.7}
              angle={115}
              shineWidth={46}
              bands={2}
              glow={0.55}
              className="font-display text-sm sm:text-base font-medium tracking-[0.32em] uppercase"
            />
            <span className="font-mono text-[11px] tracking-[0.24em] uppercase tabular-nums text-[#FFAC73]">
              {chargePct >= 99 ? (
                "CRITICAL · 100%"
              ) : chargePct > 0 ? (
                `IGNITING · ${String(chargePct).padStart(3, "0")}%`
              ) : (
                <DecryptedText
                  text="HOLD OR TAP ANYWHERE"
                  animateOn="view"
                  sequential
                  revealDirection="center"
                  speed={34}
                  maxIterations={10}
                  characters="01/\\*+=#<>"
                  scrambleColor="#FF6B1A"
                />
              )}
            </span>
          </motion.div>
        </div>
        </ClickSpark>
      </div>
    </>
  );
}
