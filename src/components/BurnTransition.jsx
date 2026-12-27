"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import * as THREE from "three";

const BurnTransitionContext = createContext(null);

const VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

// Matches the EXACT 5-zone campfire screen-burn physics:
//  - Double domain-warped fBm + ridged multifractal char silhouette
//  - Pinprick ember holes burning ahead of the main front
//  - Upward fire buoyancy convection
//  - Toasted amber scorch halo -> brittle blackened soot with pulsing ember veins
//    -> blistering white-hot / #ED4009 / crimson licking flame wall -> smoke shadow
// uMode = 0.0 -> burns OUT from the exact clicked/impact spot covering into #0A0401
// uMode = 1.0 -> burns OPEN radially from the center revealing /register
const FRAG = /* glsl */ `
precision highp float;

varying vec2 vUv;

uniform float uProgress;
uniform float uMode;
uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uOrigin;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

float fbm2(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 5; i++) {
    v += a * noise2(p);
    p = rot * p * 2.04 + vec2(13.7, 29.1);
    a *= 0.5;
  }
  return v;
}

float ridgedFbm(vec2 p) {
  float v = 0.0;
  float a = 0.55;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    float n = 1.0 - abs(noise2(p) * 2.0 - 1.0);
    v += a * n * n;
    p = rot * p * 2.18 + vec2(9.2, 17.3);
    a *= 0.48;
  }
  return v;
}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 delta = (vUv - uOrigin) * vec2(aspect, 1.0);
  float dist = length(delta);

  vec2 dir = delta / max(dist, 1e-4);
  float upwardBias = smoothstep(-0.3, 0.9, dir.y);
  float widthScale = clamp(min(aspect, 1.45) / 1.35, 0.72, 1.15);

  float maxCorner = length(vec2(aspect * max(uOrigin.x, 1.0 - uOrigin.x), max(uOrigin.y, 1.0 - uOrigin.y)));

  // Double domain-warped organic burn field
  vec2 flow = vec2(0.0, -uTime * 0.55);
  float warpX = fbm2(delta * 2.3 + flow) - 0.5;
  float warpY = fbm2(delta * 2.3 + flow + vec2(5.2, 1.3)) - 0.5;
  vec2 warpedDelta = delta + vec2(warpX, warpY) * (0.28 + 0.12 * upwardBias);

  float nBroad = fbm2(warpedDelta * 2.75 + vec2(0.0, -uTime * 0.42));
  float nMid = fbm2(warpedDelta * 6.8 + vec2(nBroad * 1.4, -uTime * 1.15));
  float nRidge = ridgedFbm(warpedDelta * 5.2 + vec2(-uTime * 0.2, -uTime * 0.8));
  float nMicro = fbm2(delta * 22.0 + vec2(0.0, -uTime * 2.2));
  float nCharTex = fbm2(delta * 34.0 + vec2(3.7, 8.1));

  float angle = atan(delta.y, delta.x);
  float nTongue = fbm2(vec2(angle * 3.183, dist * 4.2 - uTime * 2.1) + vec2(nBroad * 0.8, nMid * 0.9));
  float tongueShape = pow(clamp(nTongue, 0.0, 1.0), 1.55);

  float frontWarp =
    (nBroad - 0.5) * 0.34 +
    (nMid - 0.5) * 0.16 +
    (nRidge - 0.5) * 0.14 +
    (nMicro - 0.5) * 0.045 -
    tongueShape * 0.095 * (0.4 + 0.6 * upwardBias);

  float directionalStretch = 1.0 - upwardBias * 0.08;
  float radius = uProgress * (maxCorner + 0.56) - 0.07;
  float warpFade = smoothstep(0.0, 0.22, uProgress);
  float edge = dist * directionalStretch + frontWarp * warpFade - radius;

  // Detached pinprick ember holes ahead of main front
  float pinprickNoise = ridgedFbm(delta * 10.5 + vec2(12.3, -uTime * 0.25));
  float pinprickZone = smoothstep(0.03, 0.14, edge) * (1.0 - smoothstep(0.14, 0.24, edge));
  float pinprickHole = smoothstep(0.86, 0.96, pinprickNoise) * pinprickZone * warpFade;
  edge -= pinprickHole * 0.14;

  vec3 charBlack = mix(vec3(0.018, 0.009, 0.006), vec3(0.055, 0.028, 0.016), nCharTex);
  vec3 obsidian  = vec3(0.039, 0.015, 0.004);
  vec3 crimson   = vec3(0.68, 0.045, 0.008);
  vec3 blaze     = vec3(1.0, 0.255, 0.028);
  vec3 amber     = vec3(1.0, 0.66, 0.14);
  vec3 whiteHot  = vec3(1.0, 0.96, 0.78);

  float charCrack = smoothstep(0.56, 0.88, 1.0 - abs(nCharTex * 2.0 - 1.0));
  float pulse = 0.65 + 0.35 * sin(uTime * 8.5 + nBroad * 16.0);
  float flameFlicker = 0.72 + 0.52 * nMicro * (0.7 + 0.5 * tongueShape);

  if (uMode < 0.5) {
    // ── COVER MODE: campfire burn eats outward from the exact ball impact spot! ──
    float outerLimit = 0.22 * widthScale;
    if (edge > outerLimit) {
      gl_FragColor = vec4(0.0, 0.0, 0.0, 0.0);
      return;
    }

    float darkFill = smoothstep(0.016 * widthScale, -0.018 * widthScale, edge + (nMicro - 0.5) * 0.012);
    float heatMask = exp(-max(edge, 0.0) * (11.5 / widthScale));
    float charBand = smoothstep(-0.002, -0.028 * widthScale, edge) * (1.0 - smoothstep(-0.055 * widthScale, -0.17 * widthScale, edge));
    float smolderVeins = charBand * charCrack * (0.45 + 0.55 * nMicro) * pulse;

    float coreEdge = exp(-pow(edge / (0.018 * widthScale), 2.0));
    float midFlame = exp(-pow((edge - 0.022 * widthScale) / (0.04 * widthScale), 2.0));
    float lickHeight = (0.026 + 0.058 * tongueShape * (0.45 + 0.75 * upwardBias)) * widthScale;
    float lickFlame = smoothstep(-0.006, 0.01, edge) * (1.0 - smoothstep(0.01, lickHeight + 0.05 * widthScale, edge));

    vec3 col = mix(obsidian, charBlack, charBand * 0.9);
    col += mix(crimson, blaze * 1.4, nMicro) * smolderVeins * 2.2;

    vec3 fireRim = vec3(0.0);
    fireRim += crimson * lickFlame * (0.95 + 0.55 * nTongue);
    fireRim += blaze * (midFlame * 1.55 + lickFlame * 0.85 * tongueShape + heatMask * 0.48);
    fireRim += amber * (coreEdge * 1.8 + midFlame * 0.55 * flameFlicker);
    fireRim += whiteHot * coreEdge * 1.48 * (0.7 + 0.45 * nMicro);
    fireRim *= flameFlicker;

    float endCalm = smoothstep(0.9, 1.0, uProgress);
    vec3 outCol = mix(col + fireRim, obsidian, endCalm * 0.88);
    float fireAlpha = clamp(coreEdge * 0.98 + midFlame * 0.82 + lickFlame * 0.65 + heatMask * 0.35, 0.0, 1.0);
    float finalAlpha = clamp(max(darkFill, fireAlpha), 0.0, 1.0);

    gl_FragColor = vec4(outCol, finalAlpha);
  } else {
    // ── REVEAL MODE: exact campfire burn opens from center revealing /register! ──
    float innerLimit = -0.09 * widthScale;
    if (edge < innerLimit) {
      gl_FragColor = vec4(0.0, 0.0, 0.0, 0.0);
      return;
    }

    float tearEdge = smoothstep(-0.008, 0.014, edge + (nMicro - 0.5) * 0.012);
    float toastBand = smoothstep(0.025 * widthScale, 0.105 * widthScale, edge) *
                      (1.0 - smoothstep(0.105 * widthScale, 0.255 * widthScale, edge));
    float charOuter = smoothstep(0.002, 0.026 * widthScale, edge) *
                      (1.0 - smoothstep(0.055 * widthScale, 0.155 * widthScale, edge));
    float smolderVeins = charOuter * charCrack * (0.45 + 0.55 * nMicro) * pulse;
    float heatMask = exp(-max(edge, 0.0) * (11.5 / widthScale));

    float coreEdge = exp(-pow((edge - 0.008 * widthScale) / (0.016 * widthScale), 2.0));
    float midFlame = exp(-pow((edge - 0.030 * widthScale) / (0.038 * widthScale), 2.0));
    float lickHeight = (0.026 + 0.058 * tongueShape * (0.45 + 0.75 * upwardBias)) * widthScale;
    float lickFlame = smoothstep(-lickHeight, 0.006, edge) * (1.0 - smoothstep(0.006, 0.062 * widthScale, edge));
    float smokeHalo = smoothstep(innerLimit, -0.004, edge) * (0.36 + 0.28 * nBroad);

    float endFade = 1.0 - smoothstep(0.92, 1.0, uProgress);

    vec3 col = obsidian;
    col = mix(col, col * vec3(0.72, 0.42, 0.22) + vec3(0.18, 0.065, 0.012) * 0.55, toastBand * 0.72);
    col = mix(col, charBlack, charOuter * 0.94);
    col += blaze * heatMask * (0.58 + 0.26 * flameFlicker) * endFade;
    col += mix(crimson, blaze * 1.4, nMicro) * smolderVeins * 2.2 * endFade;

    vec3 fireRim = vec3(0.0);
    fireRim += crimson * lickFlame * (0.95 + 0.55 * nTongue);
    fireRim += blaze * (midFlame * 1.55 + lickFlame * 0.85 * tongueShape);
    fireRim += amber * (coreEdge * 1.75 + midFlame * 0.55 * flameFlicker);
    fireRim += whiteHot * coreEdge * 1.45 * (0.7 + 0.45 * nMicro);
    fireRim *= flameFlicker * endFade;

    vec3 smokeCol = vec3(0.03, 0.014, 0.008);
    vec3 outCol = mix(smokeCol, col, tearEdge) + fireRim;

    float fireAlpha = clamp((coreEdge * 0.98 + midFlame * 0.75 + lickFlame * 0.62) * endFade, 0.0, 1.0);
    float holeEdgeAlpha = max(tearEdge, smokeHalo * endFade);
    float finalAlpha = clamp(max(holeEdgeAlpha, fireAlpha), 0.0, 1.0);

    gl_FragColor = vec4(outCol, finalAlpha);
  }

  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

export function BurnTransitionProvider({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [phase, setPhase] = useState("idle"); // "idle" | "reveal"
  const hostRef = useRef(null);
  const originRef = useRef({ x: 0.5, y: 0.5 });
  const targetHrefRef = useRef("/register");
  const phaseRef = useRef("idle");
  const phaseStartRef = useRef(0);
  const heroApiRef = useRef(null);

  const registerHeroApi = useCallback((api) => {
    heroApiRef.current = api;
    return () => {
      if (heroApiRef.current === api) heroApiRef.current = null;
    };
  }, []);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  // Single-phase burn: navigates straight to the target page and burns open
  // radially from the exact impact / click spot to reveal it!
  const triggerBurn = useCallback(
    (href = "/register", clientX = null, clientY = null) => {
      if (phaseRef.current !== "idle") return;

      const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
      if (mq?.matches) {
        router.push(href);
        return;
      }

      const w = Math.max(window.innerWidth, 1);
      const h = Math.max(window.innerHeight, 1);
      originRef.current = {
        x: clientX != null ? Math.min(1, Math.max(0, clientX / w)) : 0.5,
        y: clientY != null ? Math.min(1, Math.max(0, 1 - clientY / h)) : 0.5,
      };
      targetHrefRef.current = href;
      phaseStartRef.current = performance.now();
      setPhase("reveal");
      router.push(href);
    },
    [router]
  );

  const triggerRegisterLaunch = useCallback(
    (href = "/register", clientX = null, clientY = null) => {
      if (phaseRef.current !== "idle") return;

      const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
      if (mq?.matches) {
        router.push(href);
        return;
      }

      const api = heroApiRef.current;
      if (api && pathname === "/" && href === "/register") {
        api.launchAuto(clientX, clientY, href);
        return;
      }

      triggerBurn(href, clientX, clientY);
    },
    [pathname, router, triggerBurn]
  );

  const isActive = phase !== "idle";

  useEffect(() => {
    if (!isActive) return;
    const host = hostRef.current;
    if (!host) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      router.push(targetHrefRef.current);
      const t = setTimeout(() => setPhase("idle"), 0);
      return () => clearTimeout(t);
    }

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.domElement.style.position = "absolute";
    renderer.domElement.style.inset = "0";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    host.appendChild(renderer.domElement);

    const sparkCanvas = document.createElement("canvas");
    sparkCanvas.width = Math.floor(width * dpr);
    sparkCanvas.height = Math.floor(height * dpr);
    sparkCanvas.style.position = "absolute";
    sparkCanvas.style.inset = "0";
    sparkCanvas.style.width = "100%";
    sparkCanvas.style.height = "100%";
    sparkCanvas.style.pointerEvents = "none";
    host.appendChild(sparkCanvas);
    const sCtx = sparkCanvas.getContext("2d");

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const uniforms = {
      uProgress: { value: 0 },
      uMode: { value: 1 },
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(width * dpr, height * dpr) },
      uOrigin: { value: new THREE.Vector2(originRef.current.x, originRef.current.y) },
    };
    const geo = new THREE.PlaneGeometry(2, 2);
    const mat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    scene.add(new THREE.Mesh(geo, mat));

    // Match campfire intro spark streaks + tumbling charred ash flakes!
    const sparks = [];
    const ashFlakes = [];
    const emitRingEmbers = (progress, ox, oy) => {
      const aspect = width / Math.max(height, 1);
      const maxCorner = Math.hypot(aspect * Math.max(ox, 1 - ox), Math.max(oy, 1 - oy));
      const rNorm = progress * (maxCorner + 0.56) - 0.07;
      if (rNorm <= 0.01) return;
      for (let i = 0; i < 6; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = Math.max(0, rNorm + (Math.random() - 0.5) * 0.08);
        const px = (ox + (Math.cos(a) * r) / aspect) * width;
        const py = (1 - (oy + Math.sin(a) * r)) * height;
        if (px < -40 || px > width + 40 || py < -40 || py > height + 40) continue;

        if (sparks.length < 220) {
          const spd = 1.1 + Math.random() * 3.4;
          sparks.push({
            x: px,
            y: py,
            vx: Math.cos(a) * spd + (Math.random() - 0.5),
            vy: -Math.sin(a) * spd - (1.2 + Math.random() * 2.0),
            size: 1.4 + Math.random() * 2.6,
            life: 0.4 + Math.random() * 0.6,
            maxLife: 1.0,
          });
        }
        if (i % 2 === 0 && ashFlakes.length < 75) {
          ashFlakes.push({
            x: px,
            y: py,
            vx: Math.cos(a) * (0.4 + Math.random() * 1.2) + (Math.random() - 0.5),
            vy: -0.7 - Math.random() * 1.7,
            size: 2.2 + Math.random() * 4.2,
            rot: Math.random() * Math.PI * 2,
            rotSpd: (Math.random() - 0.5) * 4.5,
            wobble: Math.random() * Math.PI * 2,
            life: 0.85 + Math.random() * 1.0,
            glowing: Math.random() > 0.68,
          });
        }
      }
    };

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const nd = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(nd);
      renderer.setSize(width, height);
      sparkCanvas.width = Math.floor(width * nd);
      sparkCanvas.height = Math.floor(height * nd);
      uniforms.uResolution.value.set(width * nd, height * nd);
    };
    window.addEventListener("resize", handleResize);

    // Single-phase radial burn reveal matching the campfire intro!
    const REVEAL_MS = 1120;
    let rafId = 0;
    let lastNow = performance.now();
    const startNow = lastNow;

    const burnCurve = (t) =>
      t < 0.25 ? Math.pow(t / 0.25, 1.8) * 0.16 : 0.16 + Math.pow((t - 0.25) / 0.75, 1.15) * 0.84;

    const tick = (now) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min((now - lastNow) / 1000, 0.05);
      lastNow = now;
      const elapsed = (now - startNow) / 1000;

      const rawT = Math.min(1, (now - phaseStartRef.current) / REVEAL_MS);
      const progress = burnCurve(rawT);

      uniforms.uMode.value = 1;
      uniforms.uProgress.value = progress;
      uniforms.uTime.value = elapsed;
      uniforms.uOrigin.value.set(originRef.current.x, originRef.current.y);

      renderer.clear();
      renderer.render(scene, camera);

      if (progress > 0.015 && progress < 0.94) {
        emitRingEmbers(progress, originRef.current.x, originRef.current.y);
      }

      if (sCtx) {
        sCtx.save();
        sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        sCtx.clearRect(0, 0, width, height);

        // Drifting charred ash flakes
        for (let i = ashFlakes.length - 1; i >= 0; i--) {
          const ash = ashFlakes[i];
          ash.life -= dt;
          if (ash.life <= 0) {
            ashFlakes.splice(i, 1);
            continue;
          }
          ash.wobble += dt * 4.2;
          ash.rot += ash.rotSpd * dt;
          ash.x += ash.vx + Math.sin(ash.wobble) * 0.6;
          ash.y += ash.vy;
          const a = Math.min(1, ash.life / 0.55);
          const scaleX = Math.max(0.25, Math.abs(Math.cos(ash.rot * 0.8)));
          sCtx.save();
          sCtx.translate(ash.x, ash.y);
          sCtx.rotate(ash.rot);
          sCtx.scale(scaleX, 1);
          sCtx.fillStyle = ash.glowing
            ? `rgba(235, 92, 22, ${a * 0.8})`
            : `rgba(22, 12, 8, ${a * 0.82})`;
          sCtx.fillRect(-ash.size * 0.5, -ash.size * 0.35, ash.size, ash.size * 0.7);
          sCtx.restore();
        }

        // Velocity-stretched glowing spark streaks
        sCtx.globalCompositeOperation = "lighter";
        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i];
          sp.life -= dt;
          if (sp.life <= 0) {
            sparks.splice(i, 1);
            continue;
          }
          const px = sp.x;
          const py = sp.y;
          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.vy += 0.065;
          sp.vx *= 0.985;
          const a = sp.life / sp.maxLife;
          sCtx.strokeStyle = a > 0.45 ? `rgba(255,214,126,${a})` : `rgba(237,82,18,${a})`;
          sCtx.lineWidth = Math.max(0.9, sp.size * a);
          sCtx.lineCap = "round";
          sCtx.beginPath();
          sCtx.moveTo(px - (sp.x - px) * 0.85, py - (sp.y - py) * 0.85);
          sCtx.lineTo(sp.x, sp.y);
          sCtx.stroke();
        }
        sCtx.restore();
      }

      if (rawT >= 1) {
        setPhase("idle");
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
      if (sparkCanvas.parentNode === host) host.removeChild(sparkCanvas);
    };
  }, [isActive, router]);

  return (
    <BurnTransitionContext.Provider
      value={{
        triggerBurn,
        triggerRegisterLaunch,
        registerHeroApi,
        heroApiRef,
        isHeroAvailable: pathname === "/",
      }}
    >
      {children}
      {phase !== "idle" && (
        <div
          ref={hostRef}
          aria-hidden="true"
          className="fixed inset-0 z-[100] h-dvh w-screen pointer-events-auto overflow-hidden"
        />
      )}
    </BurnTransitionContext.Provider>
  );
}

export function useBurnTransition() {
  return useContext(BurnTransitionContext);
}
