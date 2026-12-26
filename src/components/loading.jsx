"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";

const SESSION_KEY = "themain_intro_seen";

export default function CurtainReveal({ children }) {
  const [phase, setPhase] = useState("idle"); // idle -> cover -> split -> done

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const alreadySeen =
      typeof window !== "undefined" && sessionStorage.getItem(SESSION_KEY);

    if (prefersReduced || alreadySeen) {
      const doneTimer = setTimeout(() => setPhase("done"), 0);
      return () => clearTimeout(doneTimer);
    }

    sessionStorage.setItem(SESSION_KEY, "1");
    const t0 = setTimeout(() => setPhase("cover"), 0);
    const t1 = setTimeout(() => setPhase("split"), 650);
    const t2 = setTimeout(() => setPhase("done"), 1700);
    return () => {
      clearTimeout(t0);
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  const showOverlay = phase === "cover" || phase === "split";

  return (
    <>
      {children}

      <AnimatePresence>
        {showOverlay && (
          <motion.div
            key="curtain"
            aria-hidden="true"
            className="fixed inset-0 z-[100] pointer-events-none overflow-hidden"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          >
            {/* Dark backdrop that fades out during split */}
            <motion.div
              className="absolute inset-0 bg-[#0A0401]"
              animate={{ opacity: phase === "split" ? 0 : 1 }}
              transition={{ duration: 0.65, delay: 0.15, ease: "easeOut" }}
            />

            {/* Top-right diagonal orange shutter */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-br from-[#FF5B24] via-[#ED4009] to-[#C82F00]"
              style={{
                clipPath: "polygon(36% 0%, 100% 0%, 100% 100%, 64% 100%)",
              }}
              initial={{ y: "0%" }}
              animate={{ y: phase === "split" ? "-105%" : "0%" }}
              transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
            />

            {/* Bottom-left diagonal orange shutter */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-tr from-[#C82F00] via-[#ED4009] to-[#FF5B24]"
              style={{
                clipPath: "polygon(0% 0%, 36% 0%, 64% 100%, 0% 100%)",
              }}
              initial={{ y: "0%" }}
              animate={{ y: phase === "split" ? "105%" : "0%" }}
              transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
            />

            {/* Glowing diagonal seam flash before split */}
            <motion.div
              className="absolute inset-0 flex items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{
                opacity: phase === "cover" ? [0, 1, 0.8] : 0,
              }}
              transition={{ duration: 0.55 }}
            >
              <div className="h-[140vh] w-[2px] -rotate-[16deg] bg-white/80 shadow-[0_0_24px_rgba(255,255,255,0.9)]" />
            </motion.div>

            {/* Center logo mark scaling cleanly out */}
            <motion.div
              className="absolute inset-0 flex flex-col items-center justify-center gap-6"
              initial={{ opacity: 0, scale: 0.86 }}
              animate={
                phase === "split"
                  ? { opacity: 0, scale: 1.45 }
                  : { opacity: 1, scale: 1 }
              }
              transition={{
                duration: phase === "split" ? 0.55 : 0.45,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <Image
                src="/Logo.svg"
                alt="THE MAIN logo"
                width={230}
                height={52}
                priority
                className="drop-shadow-[0_12px_40px_rgba(0,0,0,0.45)]"
                style={{ height: "auto" }}
              />
              {/* Thin loading bar */}
              <div className="w-40 h-[2px] rounded-full bg-black/25 overflow-hidden">
                <motion.div
                  className="h-full bg-white rounded-full"
                  initial={{ x: "-100%" }}
                  animate={{ x: "0%" }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
