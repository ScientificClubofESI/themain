"use client";

import { useEffect, useRef } from "react";

const VERTEX = `#version 300 es
void main() {
  vec2 p = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
  gl_Position = vec4(p, 0.0, 1.0);
}`;

/**
 * Peak WebGL2 Ignition & Shockwave Fire-Tear Shader:
 * - Idle: Deep obsidian void with volumetric domain-warped ember smoke
 * - Charge (0 -> 1): Gravity lensing ring pulls inward while supernova plasma core swells
 * - Blast  (0 -> 1): Expanding chromatic shockwave + ragged FBM molten iris rips open
 *   to full transparency, unveiling the live Hero underneath.
 */
const FRAGMENT = `#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform float uTime;
uniform float uCharge;     // 0.0 -> 1.0 buildup
uniform float uImplode;    // 0.0 -> 1.0 brief inhale right before detonation
uniform float uBlast;      // 0.0 -> 1.0 screen-tear detonation
uniform vec2 uOrigin;      // normalized UV blast origin
uniform vec2 uPointer;     // normalized UV pointer
uniform float uPointerOn;  // 0.0 -> 1.0

out vec4 outColor;

float hash(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.56;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 3; i++) {
    value += amp * noise(p);
    p = rot * p * 2.03 + vec2(2.3, 6.7);
    amp *= 0.5;
  }
  return value;
}

vec3 moltenRamp(float t) {
  vec3 c0 = vec3(0.08, 0.012, 0.004);
  vec3 c1 = vec3(0.58, 0.06, 0.008);
  vec3 c2 = vec3(0.93, 0.25, 0.035); // #ED4009
  vec3 c3 = vec3(1.00, 0.58, 0.12);
  vec3 c4 = vec3(1.00, 0.94, 0.72);
  vec3 c = mix(c0, c1, smoothstep(0.0, 0.28, t));
  c = mix(c, c2, smoothstep(0.22, 0.52, t));
  c = mix(c, c3, smoothstep(0.48, 0.78, t));
  c = mix(c, c4, smoothstep(0.74, 1.00, t));
  return c;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution.xy;
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 p = vec2((uv.x - uOrigin.x) * aspect, uv.y - uOrigin.y);
  float dist = length(p);
  float maxRadius = length(vec2(aspect * 0.58, 0.58)) + 0.36;
  float angle = atan(p.y, p.x);

  // Subtle volumetric swirling ember smoke in the obsidian void
  float spin = uTime * (0.14 + uCharge * 0.65);
  vec2 smokeCoord = p * 2.4 + vec2(cos(spin), sin(spin)) * 0.45;
  float s1 = fbm(smokeCoord - vec2(0.0, uTime * 0.22));
  float s2 = fbm(smokeCoord * 1.9 + vec2(s1 * 1.8, -uTime * 0.35));
  float smoke = smoothstep(0.26, 0.9, s2) * exp(-dist * 1.45);

  vec3 curtain = vec3(0.028, 0.008, 0.003);
  curtain += vec3(0.46, 0.08, 0.015) * smoke * (0.18 + uCharge * 0.55);

  // Subtle magnetic cursor warmth inside the void
  vec2 ptr = vec2((uPointer.x - uOrigin.x) * aspect, uPointer.y - uOrigin.y);
  if (uPointerOn > 0.005 && uBlast < 0.999) {
    float ptrGlow = exp(-dot(p - ptr, p - ptr) * 9.5) * uPointerOn * (1.0 - uBlast);
    curtain += vec3(0.95, 0.30, 0.05) * ptrGlow * 0.26;
  }

  // Charging supernova core + contracting gravity ring
  float energy = uCharge * (1.0 - uImplode * 0.45);
  float coreSize = mix(10.5, 3.8, energy) + uImplode * 10.0;
  float core = exp(-dist * dist * coreSize) * (0.16 + energy * 1.15);
  curtain += moltenRamp(clamp(energy * 0.72 + core * 0.5, 0.0, 1.0)) * core;

  // Contracting shock-compression ring while holding/charging (seamless periodic polar noise)
  if (uCharge > 0.01 && uBlast <= 0.001) {
    float pullR = mix(0.62, 0.14, pow(uCharge, 0.85)) - uImplode * 0.08;
    vec2 ringUv = vec2(cos(angle), sin(angle)) * 2.4 + vec2(uTime * 1.6, -uTime * 1.2);
    float ringNoise = (noise(ringUv) - 0.5) * 0.032 * uCharge;
    float ring = exp(-pow((dist - pullR + ringNoise) / (0.014 + 0.018 * (1.0 - uCharge)), 2.0));
    curtain += moltenRamp(0.55 + uCharge * 0.45) * ring * (0.28 + uCharge * 0.85);

    // Faint radial turbine rays emerging at high charge (even harmonic so zero seam at +-PI)
    float rays = pow(abs(sin(angle * 10.0 + s1 * 1.4 - uTime * 1.4)), 6.0);
    curtain += vec3(1.0, 0.42, 0.08) * rays * exp(-dist * 2.1) * pow(uCharge, 1.8) * 0.52;
  }

  // Pre-blast output: fully opaque curtain
  if (uBlast <= 0.0005) {
    outColor = vec4(max(vec3(0.0), curtain), 1.0);
    return;
  }

  // --- DETONATION: Molten Fire Iris + Chromatic Shockwave Ring ---
  float eased = 1.0 - pow(1.0 - uBlast, 2.35);
  float openR = eased * (maxRadius + 0.34);

  // Dual-octave organic jagged flame tear along the circumference
  vec2 angularUv = vec2(cos(angle) * 2.6, sin(angle) * 2.6);
  float nA = fbm(angularUv + p * 3.6 - vec2(uTime * 0.8, uTime * 1.25));
  float nB = fbm(angularUv * 2.1 + p * 9.0 + vec2(nA * 1.7 - uTime * 2.1));
  float tear = (nA * 0.64 + nB * 0.36 - 0.48) * 0.46 * (1.0 - smoothstep(0.62, 1.0, uBlast));

  float d = dist - openR + tear;

  // Transparent inside (d < 0) revealing the real Hero right behind
  float curtainMask = smoothstep(-0.018, 0.052, d);

  // Chromatic ember dispersion bands around the shockwave edge
  float leadR = openR * 1.12 + 0.04;
  float shockFade = (1.0 - smoothstep(0.18, 0.92, uBlast));
  float shockR = exp(-pow((dist - leadR - 0.018) / 0.022, 2.0)) * shockFade;
  float shockG = exp(-pow((dist - leadR) / 0.018, 2.0)) * shockFade;
  float shockB = exp(-pow((dist - leadR + 0.014) / 0.014, 2.0)) * shockFade;
  vec3 chromaticShock = vec3(
    shockR * 1.15 + shockG * 0.3,
    shockG * 0.62 + shockR * 0.14,
    shockB * 0.38
  );

  // Blazing multi-band molten rim hugging the burn-through tear
  float charBand = exp(-pow(max(d, 0.0) / 0.17, 2.0));
  float midBand  = exp(-pow(d / 0.072, 2.0));
  float hotBand  = exp(-pow((d - 0.008) / 0.024, 2.0));

  float rimFade = 1.0 - smoothstep(0.84, 1.0, uBlast);
  vec3 fireRim = vec3(0.32, 0.035, 0.006) * charBand * 0.95
               + vec3(0.95, 0.25, 0.035) * midBand * 1.55
               + vec3(1.0, 0.62, 0.14) * hotBand * 1.45
               + vec3(1.0, 0.95, 0.72) * pow(hotBand, 2.3) * 1.35;

  // Initial blinding white-gold detonation flash
  float flash = exp(-uBlast * 8.2) * exp(-dist * dist * 2.8);
  vec3 flashCol = vec3(1.0, 0.88, 0.62) * flash * 1.35;

  vec3 rgb = curtain * curtainMask + (fireRim + chromaticShock * 0.92) * rimFade + flashCol;
  float fireAlpha = clamp(midBand * 0.94 + hotBand * 0.98 + charBand * 0.42 + max(shockR, shockG) * 0.68, 0.0, 1.0) * rimFade;
  float alpha = clamp(max(max(curtainMask, fireAlpha), flash * 0.9), 0.0, 1.0);

  outColor = vec4(rgb, alpha);
}`;

function buildShader(gl) {
  const program = gl.createProgram();
  if (!program) return null;
  for (const [type, src] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ]) {
    const shader = gl.createShader(type);
    if (!shader) {
      gl.deleteProgram(program);
      return null;
    }
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error("IgnitionIntro shader error:", gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      gl.deleteProgram(program);
      return null;
    }
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return {
    program,
    u: {
      res: gl.getUniformLocation(program, "uResolution"),
      time: gl.getUniformLocation(program, "uTime"),
      charge: gl.getUniformLocation(program, "uCharge"),
      implode: gl.getUniformLocation(program, "uImplode"),
      blast: gl.getUniformLocation(program, "uBlast"),
      origin: gl.getUniformLocation(program, "uOrigin"),
      pointer: gl.getUniformLocation(program, "uPointer"),
      pointerOn: gl.getUniformLocation(program, "uPointerOn"),
    },
  };
}

export default function IgnitionIntroCanvas({
  chargeRef,
  phaseRef,
  onBlastComplete,
}) {
  const glCanvasRef = useRef(null);
  const fxCanvasRef = useRef(null);
  const onCompleteRef = useRef(onBlastComplete);

  useEffect(() => {
    onCompleteRef.current = onBlastComplete;
  });

  useEffect(() => {
    const glCanvas = glCanvasRef.current;
    const fxCanvas = fxCanvasRef.current;
    if (!glCanvas || !fxCanvas) return undefined;

    const gl = glCanvas.getContext("webgl2", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
    });
    const prog = gl ? buildShader(gl) : null;
    const ctx = fxCanvas.getContext("2d");

    // Detect software WebGL (e.g. headless Chromium / low-end fallback) to scale cleanly
    let isSoftwareGL = false;
    if (gl) {
      const dbg = gl.getExtension("WEBGL_debug_renderer_info");
      const rendererName = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || "") : "";
      isSoftwareGL = /swiftshader|llvmpipe|software/i.test(rendererName);
    }

    const view = { w: 1, h: 1, dpr: 1 };
    const pointer = { x: 0.5, y: 0.5, px: 0, py: 0, on: 0, targetOn: 0 };
    const trail = []; // silky molten cursor ribbon points
    const ambient = [];
    const vortex = []; // sparks spiraling INTO core while charging
    const burst = []; // high-velocity radial explosion streaks on detonation

    let implode = 0;
    let blast = 0;
    let blastStarted = false;
    let finished = false;

    const resize = () => {
      view.w = Math.max(1, window.innerWidth);
      view.h = Math.max(1, window.innerHeight);
      view.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      // Soft volumetric smoke/glow upscales smoothly with bilinear filtering at huge GPU savings
      const glScale = isSoftwareGL ? 0.32 : 0.55;

      glCanvas.width = Math.max(1, Math.round(view.w * glScale));
      glCanvas.height = Math.max(1, Math.round(view.h * glScale));
      if (gl) gl.viewport(0, 0, glCanvas.width, glCanvas.height);

      fxCanvas.width = Math.max(1, Math.round(view.w * view.dpr));
      fxCanvas.height = Math.max(1, Math.round(view.h * view.dpr));

      if (!ambient.length) {
        for (let i = 0; i < 48; i++) {
          ambient.push({
            x: Math.random() * view.w,
            y: Math.random() * view.h,
            vy: -(12 + Math.random() * 28),
            vx: (Math.random() - 0.5) * 14,
            r: 0.8 + Math.random() * 1.7,
            a: 0.16 + Math.random() * 0.42,
            t: Math.random() * Math.PI * 2,
          });
        }
      }
    };

    const spawnVortexSpark = (cx, cy, charge) => {
      const angle = Math.random() * Math.PI * 2;
      const dist = 160 + Math.random() * (Math.max(view.w, view.h) * 0.36);
      vortex.push({
        angle,
        dist,
        vr: -(210 + charge * 520 + Math.random() * 140),
        va: (1.6 + charge * 3.8) * (Math.random() > 0.2 ? 1 : -1),
        r: 1.0 + Math.random() * 2.1,
        hot: Math.random(),
        prevX: cx + Math.cos(angle) * dist,
        prevY: cy + Math.sin(angle) * dist,
      });
    };

    const spawnDetonation = (cx, cy) => {
      const count = view.w < 640 ? 110 : 185;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.22;
        const speed = 220 + Math.random() * Math.max(view.w, view.h) * 0.92;
        burst.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: 1.3 + Math.random() * 3.2,
          age: 0,
          life: 0.55 + Math.random() * 0.72,
          hot: Math.random(),
        });
      }
    };

    const onMove = (e) => {
      pointer.x = e.clientX / Math.max(view.w, 1);
      pointer.y = 1 - e.clientY / Math.max(view.h, 1);
      pointer.px = e.clientX;
      pointer.py = e.clientY;
      pointer.targetOn = 1;
      if (phaseRef.current !== "blasting") {
        trail.push({ x: e.clientX, y: e.clientY, life: 1.0 });
        if (trail.length > 26) trail.shift();
      }
    };

    const onLeave = () => {
      pointer.targetOn = 0;
    };

    let raf = 0;
    let last = performance.now();
    let lastDraw = 0;
    let elapsed = 0;
    let spawnAcc = 0;

    const frame = (now) => {
      const phase = phaseRef.current;
      const charge = chargeRef.current;
      const isIdle = phase === "idle" && charge <= 0.005 && trail.length === 0;
      const minInterval = isSoftwareGL && isIdle ? 80 : isIdle ? 34 : 0;

      if (document.hidden || (minInterval > 0 && now - lastDraw < minInterval)) {
        if (!finished) raf = requestAnimationFrame(frame);
        return;
      }

      const dt = Math.min((now - last) / 1000, 0.08);
      last = now;
      lastDraw = now;
      elapsed += dt;

      const cx = view.w * 0.5;
      const cy = view.h * 0.5;

      pointer.on += (pointer.targetOn - pointer.on) * (1 - Math.exp(-dt * 7));

      if (phase === "implode") {
        implode = Math.min(1, implode + dt * 9.5);
      } else if (phase === "blasting") {
        implode = 0;
        if (!blastStarted) {
          blastStarted = true;
          spawnDetonation(cx, cy);
        }
        blast = Math.min(1, blast + dt * 1.12);
        if (blast >= 1 && !finished) {
          finished = true;
          onCompleteRef.current?.();
        }
      } else {
        implode = Math.max(0, implode - dt * 5);
      }

      // Gravity vortex sparks spiral into center while charging
      if (charge > 0.03 && phase !== "blasting") {
        spawnAcc += dt * (28 + charge * 135);
        while (spawnAcc >= 1) {
          spawnAcc -= 1;
          spawnVortexSpark(cx, cy, charge);
        }
      }

      // 1) Render WebGL2 volumetric void + molten charge + fire-tear detonation
      if (gl && prog) {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(prog.program);
        gl.uniform2f(prog.u.res, glCanvas.width, glCanvas.height);
        gl.uniform1f(prog.u.time, elapsed);
        gl.uniform1f(prog.u.charge, charge);
        gl.uniform1f(prog.u.implode, implode);
        gl.uniform1f(prog.u.blast, blast);
        gl.uniform2f(prog.u.origin, 0.5, 0.5);
        gl.uniform2f(prog.u.pointer, pointer.x, pointer.y);
        gl.uniform1f(prog.u.pointerOn, pointer.on);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }

      // 2) Render silky molten cursor ribbon + vortex sparks + explosion debris
      if (ctx) {
        ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
        ctx.clearRect(0, 0, view.w, view.h);
        ctx.globalCompositeOperation = "lighter";

        const fadeBg = phase === "blasting" ? Math.max(0, 1 - blast * 2.0) : 1;

        // Ambient floating embers
        if (fadeBg > 0.02) {
          for (const a of ambient) {
            a.t += dt * 1.9;
            a.x += (a.vx + Math.sin(a.t) * 11) * dt;
            a.y += a.vy * (1 + charge * 1.6) * dt;
            if (a.y < -14) {
              a.y = view.h + 14;
              a.x = Math.random() * view.w;
            }
            ctx.fillStyle = `rgba(255, 118, 36, ${a.a * fadeBg})`;
            ctx.beginPath();
            ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Silky molten cursor ribbon
        for (let i = trail.length - 1; i >= 0; i--) {
          trail[i].life -= dt * 3.4;
          if (trail[i].life <= 0) trail.splice(i, 1);
        }
        if (trail.length > 1 && fadeBg > 0.05) {
          for (let i = 1; i < trail.length; i++) {
            const p0 = trail[i - 1];
            const p1 = trail[i];
            const t = p1.life * fadeBg;
            ctx.strokeStyle =
              i > trail.length - 5
                ? `rgba(255, 224, 140, ${t * 0.65})`
                : `rgba(237, 64, 9, ${t * 0.45})`;
            ctx.lineWidth = Math.max(0.8, t * 4.5);
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();
          }
        }

        // Gravity vortex filaments spiraling IN
        for (let i = vortex.length - 1; i >= 0; i--) {
          const s = vortex[i];
          s.angle += s.va * dt;
          s.dist += s.vr * dt;
          if (s.dist < 14 || phase === "blasting") {
            vortex.splice(i, 1);
            continue;
          }
          const nx = cx + Math.cos(s.angle) * s.dist;
          const ny = cy + Math.sin(s.angle) * s.dist;
          const alpha = Math.min(1, s.dist / 120) * (0.4 + charge * 0.6);
          ctx.strokeStyle =
            s.hot > 0.55
              ? `rgba(255, 234, 168, ${alpha})`
              : `rgba(255, 102, 26, ${alpha})`;
          ctx.lineWidth = s.r * (0.7 + charge * 0.55);
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(s.prevX, s.prevY);
          ctx.lineTo(nx, ny);
          ctx.stroke();
          s.prevX = nx;
          s.prevY = ny;
        }

        // Radial high-velocity explosion sparks blasting OUT
        for (let i = burst.length - 1; i >= 0; i--) {
          const b = burst[i];
          b.age += dt;
          if (b.age >= b.life) {
            burst.splice(i, 1);
            continue;
          }
          b.vx *= Math.pow(0.18, dt);
          b.vy = b.vy * Math.pow(0.18, dt) + 85 * dt;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          const t = 1 - b.age / b.life;
          ctx.strokeStyle =
            b.hot > 0.45
              ? `rgba(255, 240, 185, ${t})`
              : `rgba(255, 92, 20, ${t})`;
          ctx.lineWidth = Math.max(0.8, b.r * t);
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(b.x, b.y);
          ctx.lineTo(b.x - b.vx * 0.042, b.y - b.vy * 0.042);
          ctx.stroke();
        }
      }

      if (!finished) raf = requestAnimationFrame(frame);
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave, {
      passive: true,
    });
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      if (gl && prog) gl.deleteProgram(prog.program);
    };
  }, [chargeRef, phaseRef]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <canvas ref={glCanvasRef} className="block h-full w-full" />
      <canvas
        ref={fxCanvasRef}
        className="pointer-events-none absolute inset-0 block h-full w-full"
      />
    </div>
  );
}
