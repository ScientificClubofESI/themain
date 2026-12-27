"use client";

import { useEffect, useRef } from "react";

// Whisper-thin GPU-composited scroll progress ember line nestled right along
// the bottom edge of the fixed navbar. Updates via transform scaleX (no layout thrash).
export default function ScrollEmberRail() {
  const barRef = useRef(null);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const el = barRef.current;
      if (!el) return;
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / max));
      el.style.transform = `scaleX(${ratio})`;
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed top-28 left-0 right-0 z-[49] h-[2px] pointer-events-none bg-transparent"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-gradient-to-r from-[#8F1E02] via-[#ED4009] to-[#FFB44A] shadow-[0_0_12px_rgba(237,64,9,0.75)] will-change-transform"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
}
