"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";

/**
 * Always-on animated campfire sitting right on /register.
 * Starts as a mysterious cozy campfire while filling the form,
 * reacts eagerly when the crumpled paper gets close, and erupts
 * into a roaring inferno when the paper is dropped onto the logs!
 *
 * mode: "idle" | "ready" | "near" | "inferno"
 */
export default function CampfirePit({
  mode = "idle",
  containerRef,
  onClickFire,
  className = "",
}) {
  const flameCanvasRef = useRef(null);
  const modeRef = useRef(mode);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    const canvas = flameCanvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const W = 400;
    const H = 400;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = W / 2;
    const baseY = H - 66; // nestled right inside the crossed logs & glowing coal bed

    // Individual curved campfire tongues (teardrop/organic flame silhouettes)
    const tongues = Array.from({ length: 11 }, (_, i) => ({
      offsetX: (i - 5) * 8.2 + (Math.random() - 0.5) * 4,
      baseW: 22 + Math.random() * 14 - Math.abs(i - 5) * 1.4,
      baseH: 94 + (5 - Math.abs(i - 5)) * 20 + Math.random() * 18,
      speed: 3.8 + Math.random() * 3.4,
      phase: Math.random() * Math.PI * 2,
      sway: 11 + Math.random() * 15,
      layer: i % 3, // 0 = outer crimson, 1 = mid orange, 2 = bright amber/gold
    }));

    const sparks = [];
    const smoke = [];
    const ashes = [];

    const spawnSpark = (heat) => {
      sparks.push({
        x: cx + (Math.random() - 0.5) * (46 + heat * 24),
        y: baseY - 26 - Math.random() * 44,
        vx: (Math.random() - 0.5) * (32 + heat * 55),
        vy: -(52 + Math.random() * (85 + heat * 90)),
        r: 1.0 + Math.random() * 2.1,
        age: 0,
        life: 0.75 + Math.random() * 1.05,
        phase: Math.random() * Math.PI * 2,
        hot: Math.random(),
      });
    };

    const spawnSmoke = () => {
      smoke.push({
        x: cx + (Math.random() - 0.5) * 28,
        y: baseY - 95,
        vx: (Math.random() - 0.5) * 14,
        vy: -(24 + Math.random() * 22),
        r: 14 + Math.random() * 16,
        age: 0,
        life: 1.8 + Math.random() * 1.2,
      });
    };

    const spawnAsh = () => {
      ashes.push({
        x: cx + (Math.random() - 0.5) * 90,
        y: baseY - 28 - Math.random() * 36,
        vx: (Math.random() - 0.5) * 120,
        vy: -(85 + Math.random() * 155),
        w: 3 + Math.random() * 7,
        h: 2 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 11,
        age: 0,
        life: 0.9 + Math.random() * 0.9,
        ember: Math.random() > 0.38,
      });
    };

    const drawTongue = (t, time, heat, colorTop, colorMid, colorBase, alpha) => {
      const hScale =
        (0.84 + 0.16 * Math.sin(time * t.speed + t.phase)) *
        (0.76 + heat * 0.52);
      const height = t.baseH * hScale;
      const halfW = t.baseW * 0.5 * (0.85 + heat * 0.25);
      const bx = cx + t.offsetX * (0.9 + heat * 0.18);
      const tipX =
        bx +
        Math.sin(time * (t.speed * 0.72) + t.phase) *
          t.sway *
          (0.75 + heat * 0.4) +
        Math.cos(time * 2.1 + t.phase) * 5;
      const tipY = baseY - height;

      const grad = ctx.createLinearGradient(bx, baseY + halfW * 0.5, tipX, tipY);
      grad.addColorStop(0, "rgba(255, 80, 10, 0)");
      grad.addColorStop(0.16, colorBase);
      grad.addColorStop(0.58, colorMid);
      grad.addColorStop(1, colorTop);

      // Rounded teardrop base hugging the coal bed (no flat horizontal edge!)
      const drop = halfW * 0.55;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(bx, baseY + drop);
      ctx.bezierCurveTo(
        bx - halfW * 1.08,
        baseY + drop * 0.65,
        bx - halfW * 1.18,
        baseY - height * 0.34,
        tipX,
        tipY,
      );
      ctx.bezierCurveTo(
        bx + halfW * 1.18,
        baseY - height * 0.34,
        bx + halfW * 1.08,
        baseY + drop * 0.65,
        bx,
        baseY + drop,
      );
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    let raf = 0;
    let last = performance.now();
    let elapsed = 0;
    let smoothHeat = 0.5;
    let sparkAcc = 0;
    let smokeAcc = 0;
    let ashAcc = 0;

    const frame = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      elapsed += dt;

      const cur = modeRef.current;
      const targetHeat =
        cur === "inferno"
          ? 2.1
          : cur === "near"
            ? 1.4
            : cur === "ready"
              ? 0.9
              : 0.62;
      smoothHeat += (targetHeat - smoothHeat) * (1 - Math.exp(-dt * 7));

      ctx.clearRect(0, 0, W, H);

      // Subtle rising dark smoke wisps behind the flames
      smokeAcc += dt * (cur === "inferno" ? 9 : 2.6);
      while (smokeAcc >= 1) {
        smokeAcc -= 1;
        spawnSmoke();
      }
      ctx.globalCompositeOperation = "source-over";
      for (let i = smoke.length - 1; i >= 0; i--) {
        const s = smoke[i];
        s.age += dt;
        if (s.age >= s.life) {
          smoke.splice(i, 1);
          continue;
        }
        const p = s.age / s.life;
        s.x += (s.vx + Math.sin(elapsed * 2 + i) * 12) * dt;
        s.y += s.vy * dt;
        const rad = s.r * (1 + p * 1.4);
        const alpha = Math.sin(p * Math.PI) * (cur === "inferno" ? 0.16 : 0.08);
        const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, rad);
        g.addColorStop(0, `rgba(90, 58, 46, ${alpha})`);
        g.addColorStop(1, "rgba(20, 10, 8, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(s.x, s.y, rad, 0, Math.PI * 2);
        ctx.fill();
      }

      // Soft warm radial halo — safely bounded inside canvas so no rectangular edge ever clips!
      const haloR = Math.min(W * 0.46, 92 + smoothHeat * 40 + Math.sin(elapsed * 6.5) * 6);
      const halo = ctx.createRadialGradient(
        cx,
        baseY - 42,
        6,
        cx,
        baseY - 42,
        haloR,
      );
      halo.addColorStop(0, `rgba(255, 118, 28, ${Math.min(0.46, 0.2 + smoothHeat * 0.12)})`);
      halo.addColorStop(0.48, `rgba(237, 64, 9, ${Math.min(0.24, 0.1 + smoothHeat * 0.06)})`);
      halo.addColorStop(1, "rgba(237, 64, 9, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, baseY - 42, haloR, 0, Math.PI * 2);
      ctx.fill();

      // Layer 1: Outer deep crimson-red campfire tongues
      ctx.globalCompositeOperation = "lighter";
      for (const t of tongues) {
        if (t.layer !== 0) continue;
        drawTongue(
          t,
          elapsed,
          smoothHeat,
          "rgba(180, 22, 0, 0)",
          "rgba(237, 64, 9, 0.85)",
          "rgba(155, 18, 2, 0.92)",
          0.92,
        );
      }

      // Layer 2: Mid blazing orange tongues (#ED4009 -> #FF7B24)
      for (const t of tongues) {
        if (t.layer !== 1) continue;
        drawTongue(
          t,
          elapsed * 1.12,
          smoothHeat * 0.95,
          "rgba(255, 92, 18, 0)",
          "rgba(255, 128, 28, 0.92)",
          "rgba(237, 64, 9, 0.96)",
          0.95,
        );
      }

      // Layer 3: Inner bright molten gold/amber core tongues
      for (const t of tongues) {
        if (t.layer !== 2) continue;
        drawTongue(
          { ...t, baseW: t.baseW * 0.72, baseH: t.baseH * 0.68 },
          elapsed * 1.25,
          smoothHeat * 0.9,
          "rgba(255, 220, 120, 0)",
          "rgba(255, 200, 76, 0.95)",
          "rgba(255, 245, 200, 0.98)",
          0.95,
        );
      }

      // Extra hot inner white-gold campfire heart
      drawTongue(
        {
          offsetX: 0,
          baseW: 36,
          baseH: 48,
          speed: 5.8,
          phase: 1.2,
          sway: 6,
        },
        elapsed,
        smoothHeat * 0.85,
        "rgba(255, 238, 170, 0)",
        "rgba(255, 230, 130, 0.9)",
        "rgba(255, 250, 230, 1)",
        0.95,
      );

      // Crackling rising sparks
      sparkAcc +=
        dt * (cur === "inferno" ? 42 : cur === "near" ? 16 : cur === "ready" ? 9 : 5.5);
      while (sparkAcc >= 1) {
        sparkAcc -= 1;
        spawnSpark(smoothHeat);
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.age += dt;
        if (sp.age >= sp.life) {
          sparks.splice(i, 1);
          continue;
        }
        const t = 1 - sp.age / sp.life;
        sp.x += (sp.vx + Math.sin(elapsed * 8 + sp.phase) * 20) * dt;
        sp.y += sp.vy * dt;
        ctx.fillStyle =
          sp.hot > 0.5
            ? `rgba(255, 238, 168, ${t})`
            : `rgba(255, 118, 32, ${t})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r * (0.45 + 0.55 * t), 0, Math.PI * 2);
        ctx.fill();
      }

      // Charred ash flakes & glowing scraps during inferno burn
      if (cur === "inferno") {
        ashAcc += dt * 32;
        while (ashAcc >= 1) {
          ashAcc -= 1;
          spawnAsh();
        }
      }
      ctx.globalCompositeOperation = "source-over";
      for (let i = ashes.length - 1; i >= 0; i--) {
        const a = ashes[i];
        a.age += dt;
        if (a.age >= a.life) {
          ashes.splice(i, 1);
          continue;
        }
        const t = 1 - a.age / a.life;
        a.x += (a.vx + Math.sin(a.age * 7 + i) * 32) * dt;
        a.y += a.vy * dt;
        a.rot += a.vr * dt;
        ctx.save();
        ctx.translate(a.x, a.y);
        ctx.rotate(a.rot);
        ctx.fillStyle = a.ember
          ? `rgba(255, ${130 + Math.round(t * 95)}, 40, ${t})`
          : `rgba(34, 20, 16, ${t * 0.9})`;
        ctx.fillRect(-a.w / 2, -a.h / 2, a.w, a.h);
        ctx.restore();
      }

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  const isNear = mode === "near";
  const isInferno = mode === "inferno";
  const isReady = mode === "ready";

  return (
    <div
      ref={containerRef}
      onClick={onClickFire}
      role={isReady || isNear ? "button" : undefined}
      tabIndex={isReady || isNear ? 0 : undefined}
      aria-label={isReady || isNear ? "Campfire drop zone. Click to burn your crumpled form and submit." : undefined}
      onKeyDown={(e) => {
        if ((isReady || isNear) && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onClickFire?.();
        }
      }}
      className={`relative select-none ${
        isReady || isNear ? "cursor-pointer" : "pointer-events-none"
      } ${className}`}
      style={{ width: 220, height: 250 }}
    >
      {/* Warm flickering campfire ground glow */}
      <motion.div
        aria-hidden="true"
        animate={{
          opacity: isInferno ? 0.95 : isNear ? 0.78 : isReady ? 0.56 : 0.42,
          scale: isInferno ? 1.45 : isNear ? 1.2 : 1,
        }}
        transition={{ duration: 0.35 }}
        className="pointer-events-none absolute left-1/2 bottom-1 -translate-x-1/2 w-[240px] h-[95px] rounded-[50%] bg-gradient-to-t from-[#ED4009] via-[#FF6B1A]/60 to-transparent blur-2xl"
      />

      {/* Subtle target ring that lights up ONLY when dragging / near */}
      <motion.div
        aria-hidden="true"
        animate={{
          opacity: isNear ? 1 : isReady ? 0.45 : 0,
          scale: isNear ? 1.08 : 1,
        }}
        transition={{ duration: 0.25 }}
        className="pointer-events-none absolute left-1/2 bottom-3 -translate-x-1/2 w-[188px] h-[64px] rounded-[50%] border border-dashed border-[#FFD166] shadow-[0_0_28px_rgba(255,140,40,0.45)]"
      />

      {/* Real animated campfire flames canvas (extra bleed space so glow never clips) */}
      <canvas
        ref={flameCanvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 bottom-0 -translate-x-1/2 z-20"
        style={{ width: 320, height: 320 }}
      />

      {/* Crossed charred wooden logs + stone fire ring (SVG) */}
      <svg
        viewBox="0 0 220 96"
        className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-[96px] z-10 overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="coal-bed" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFE28A" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#FF5A14" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#3B0D02" stopOpacity="0.1" />
          </radialGradient>
          <linearGradient id="log-a" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#633822" />
            <stop offset="52%" stopColor="#3A1E11" />
            <stop offset="100%" stopColor="#1E0E07" />
          </linearGradient>
          <linearGradient id="log-b" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#6E3F27" />
            <stop offset="52%" stopColor="#3E2013" />
            <stop offset="100%" stopColor="#1B0C06" />
          </linearGradient>
        </defs>

        {/* Dark back river stones */}
        <ellipse cx="40" cy="57" rx="18" ry="11" fill="#1F1A18" stroke="#362C28" strokeWidth="1" />
        <ellipse cx="74" cy="48" rx="15" ry="9" fill="#241D1A" stroke="#3A2F2A" strokeWidth="1" />
        <ellipse cx="146" cy="48" rx="16" ry="9.5" fill="#231C19" stroke="#3B302B" strokeWidth="1" />
        <ellipse cx="180" cy="57" rx="18" ry="11" fill="#1E1816" stroke="#342A26" strokeWidth="1" />

        {/* Glowing coal bed */}
        <ellipse cx="110" cy="60" rx="64" ry="19" fill="url(#coal-bed)" />

        {/* Crossed charred logs extending past the flames so silhouette clearly reads as a campfire */}
        <g>
          <rect
            x="22"
            y="43"
            width="176"
            height="19"
            rx="9.5"
            transform="rotate(-17 110 52)"
            fill="url(#log-a)"
            stroke="#7A4224"
            strokeWidth="1.2"
          />
          <rect
            x="22"
            y="43"
            width="176"
            height="19"
            rx="9.5"
            transform="rotate(17 110 52)"
            fill="url(#log-b)"
            stroke="#824728"
            strokeWidth="1.2"
          />
          {/* Cut log end rings */}
          <ellipse cx="29" cy="76" rx="5" ry="7.5" transform="rotate(-17 29 76)" fill="#4D2B19" stroke="#8C5332" strokeWidth="1" />
          <ellipse cx="191" cy="76" rx="5" ry="7.5" transform="rotate(17 191 76)" fill="#4D2B19" stroke="#8C5332" strokeWidth="1" />
          {/* Glowing ember cracks on the crossed center */}
          <path
            d="M86 50 L106 56 L128 47"
            stroke="#FF9B3D"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity="0.9"
          />
          <path
            d="M96 59 L116 54 L132 61"
            stroke="#FFE082"
            strokeWidth="1.3"
            strokeLinecap="round"
            opacity="0.78"
          />
        </g>

        {/* Foreground river stones catching warm fire rim light */}
        <ellipse cx="48" cy="72" rx="19" ry="11" fill="#261D19" stroke="#5A3320" strokeWidth="1" />
        <ellipse cx="83" cy="79" rx="18" ry="11" fill="#2D211B" stroke="#7A3C1E" strokeWidth="1" />
        <ellipse cx="119" cy="80" rx="19" ry="11" fill="#2A1E19" stroke="#853E1D" strokeWidth="1" />
        <ellipse cx="155" cy="75" rx="18" ry="11" fill="#251B17" stroke="#68351E" strokeWidth="1" />
        <ellipse cx="182" cy="66" rx="14" ry="9" fill="#1F1815" stroke="#452A1D" strokeWidth="1" />
      </svg>

      {/* Small foreground crossed log ends sitting IN FRONT of the bottom flame edge */}
      <svg
        viewBox="0 0 220 96"
        className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-[96px] z-30 overflow-visible"
        aria-hidden="true"
      >
        <path
          d="M28 69 L88 53"
          stroke="#422212"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M28 69 L82 55"
          stroke="#7A4426"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.55"
        />
        <path
          d="M192 69 L132 53"
          stroke="#3E1F11"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M192 69 L138 55"
          stroke="#7E482A"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.55"
        />
        <ellipse cx="26" cy="70" rx="4.5" ry="6.5" transform="rotate(-15 26 70)" fill="#5B331E" stroke="#9B5B36" strokeWidth="1" />
        <ellipse cx="194" cy="70" rx="4.5" ry="6.5" transform="rotate(15 194 70)" fill="#5B331E" stroke="#9B5B36" strokeWidth="1" />
      </svg>
    </div>
  );
}
