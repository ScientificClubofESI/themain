"use client";

import { useEffect, useRef } from "react";

// Ultra-lightweight fixed ambient ember canvas uniting every section into one
// breathing obsidian-and-fire atmosphere. Automatically pauses when hidden and
// respects prefers-reduced-motion.
export default function AmbientEmbers() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (mq?.matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = window.innerWidth;
    let h = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    };
    resize();

    const count = w < 640 ? 18 : 30;
    const embers = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.9 + Math.random() * 2.1,
      vy: 12 + Math.random() * 26,
      vx: (Math.random() - 0.5) * 10,
      phase: Math.random() * Math.PI * 2,
      wobble: 0.6 + Math.random() * 1.4,
      alpha: 0.14 + Math.random() * 0.36,
      warm: Math.random() > 0.35,
    }));

    let rafId = 0;
    let lastNow = performance.now();

    const tick = (now) => {
      rafId = requestAnimationFrame(tick);
      if (document.hidden) {
        lastNow = now;
        return;
      }
      const dt = Math.min((now - lastNow) / 1000, 0.05);
      lastNow = now;
      const t = now / 1000;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      for (const e of embers) {
        e.y -= e.vy * dt;
        e.x += (e.vx + Math.sin(t * e.wobble + e.phase) * 9) * dt;

        if (e.y < -18) {
          e.y = h + 14;
          e.x = Math.random() * w;
        }
        if (e.x < -20) e.x = w + 16;
        if (e.x > w + 20) e.x = -16;

        const flicker = 0.72 + 0.28 * Math.sin(t * 2.6 + e.phase);
        const a = e.alpha * flicker;
        const grad = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.r * 3.8);
        if (e.warm) {
          grad.addColorStop(0, `rgba(255, 198, 118, ${a})`);
          grad.addColorStop(0.4, `rgba(237, 64, 9, ${a * 0.62})`);
          grad.addColorStop(1, "rgba(237, 64, 9, 0)");
        } else {
          grad.addColorStop(0, `rgba(255, 132, 46, ${a * 0.9})`);
          grad.addColorStop(0.55, `rgba(180, 38, 6, ${a * 0.42})`);
          grad.addColorStop(1, "rgba(0, 0, 0, 0)");
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r * 3.8, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    rafId = requestAnimationFrame(tick);
    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[1] pointer-events-none select-none"
    />
  );
}
