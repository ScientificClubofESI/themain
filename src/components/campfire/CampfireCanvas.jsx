"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { buildCampfire } from "./buildCampfire";
import { SCREEN_BURN_VERT, SCREEN_BURN_FRAG } from "./shaders";

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutQuad(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

// Smooth accelerating burn front: brief pinpoint catch at center, roaring sweep to borders
function burnCurve(t) {
  return t < 0.25
    ? Math.pow(t / 0.25, 1.8) * 0.16
    : 0.16 + Math.pow((t - 0.25) / 0.75, 1.15) * 0.84;
}

// Compute horizontal-FOV-aware camera rig so the full campfire ring stays framed
// cleanly on narrow phones, tablets, laptops, and ultrawide monitors alike.
function computeCameraRig(w, h) {
  const aspect = w / Math.max(h, 1);
  const isPortrait = aspect < 0.9;
  const isNarrow = aspect < 0.65;

  const fov = isNarrow ? 50 : isPortrait ? 46 : aspect > 2.0 ? 38 : 42;
  const vFovRad = (fov * Math.PI) / 180;
  const hFovRad = 2 * Math.atan(Math.tan(vFovRad / 2) * aspect);

  // Target bounding radius of the stone ring + teepee logs (~1.5 units)
  const fitHorizontal = 1.58 / Math.max(Math.tan(hFovRad / 2), 0.24);
  const fitVertical = 1.48 / Math.max(Math.tan(vFovRad / 2), 0.24);
  const baseCamZ = THREE.MathUtils.clamp(Math.max(fitHorizontal, fitVertical), 4.15, 8.8);

  const baseCamY = isPortrait ? 2.12 + (baseCamZ - 4.5) * 0.14 : 1.7 + (baseCamZ - 4.5) * 0.08;
  // Nudge look target slightly downward on tall portrait screens so campfire sits
  // above the bottom swipe-to-ignite cue without crowding the top logo.
  const lookY = isPortrait ? 0.62 : 0.76;

  return { fov, baseCamZ, baseCamY, lookY, aspect, isPortrait };
}

export default function CampfireCanvas({ phase, onIgnite, onStartBurn, onComplete, reducedMotion }) {
  const containerRef = useRef(null);
  const phaseRef = useRef(phase);
  const callbacksRef = useRef({ onIgnite, onStartBurn, onComplete });
  const igniteTimeRef = useRef(0);
  const burnStartTimeRef = useRef(0);
  const sparkBurstRef = useRef(null);

  useEffect(() => {
    const prev = phaseRef.current;
    phaseRef.current = phase;
    if (phase === "igniting" && prev !== "igniting") {
      igniteTimeRef.current = performance.now();
      if (sparkBurstRef.current) sparkBurstRef.current();
    }
    if (phase === "burning" && prev !== "burning") {
      burnStartTimeRef.current = performance.now();
    }
  }, [phase]);

  useEffect(() => {
    callbacksRef.current = { onIgnite, onStartBurn, onComplete };
  }, [onIgnite, onStartBurn, onComplete]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    // ─── WebGL Renderer (transparent clear so burn hole reveals live website) ───
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        stencil: true,
        powerPreference: "high-performance",
      });
    } catch {
      // Fallback if WebGL unavailable
      const t = setTimeout(() => callbacksRef.current.onComplete?.(), 400);
      return () => clearTimeout(t);
    }

    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.setClearColor(0x0a0401, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.domElement.style.position = "absolute";
    renderer.domElement.style.inset = "0";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    container.appendChild(renderer.domElement);

    // ─── 2D Overlay Canvas for swipe flint-spark trail & flying burn-edge embers ───
    const sparkCanvas = document.createElement("canvas");
    sparkCanvas.width = Math.floor(width * dpr);
    sparkCanvas.height = Math.floor(height * dpr);
    sparkCanvas.style.position = "absolute";
    sparkCanvas.style.inset = "0";
    sparkCanvas.style.width = "100%";
    sparkCanvas.style.height = "100%";
    sparkCanvas.style.pointerEvents = "none";
    container.appendChild(sparkCanvas);
    const sCtx = sparkCanvas.getContext("2d");

    // ─── 3D Campfire Scene ───
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0a0401");
    scene.fog = new THREE.FogExp2("#0a0401", 0.085);

    let rig = computeCameraRig(width, height);
    const camera = new THREE.PerspectiveCamera(rig.fov, width / Math.max(height, 1), 0.1, 45);
    camera.position.set(0, rig.baseCamY, rig.baseCamZ);
    const lookTarget = new THREE.Vector3(0, rig.lookY, 0);
    camera.lookAt(lookTarget);

    // Cool moonlight / dusk lighting so the UNLIT campfire reads clearly and cinematically
    const hemiLight = new THREE.HemisphereLight("#7088a8", "#1c120d", 0.95);
    scene.add(hemiLight);

    const moonKey = new THREE.DirectionalLight("#9eb4d4", 1.15);
    moonKey.position.set(-3.2, 4.8, -2.5);
    scene.add(moonKey);

    const frontRim = new THREE.DirectionalLight("#d69a72", 0.42);
    frontRim.position.set(2.8, 1.8, 3.6);
    scene.add(frontRim);

    const campfire = buildCampfire(dpr);
    scene.add(campfire.root);

    // Subtle floating ambient dust motes around the night clearing
    const dustCount = 48;
    const dustGeo = new THREE.BufferGeometry();
    const dustPositions = new Float32Array(dustCount * 3);
    const dustPhases = new Float32Array(dustCount);
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 6.5;
      dustPositions[i * 3 + 1] = 0.25 + Math.random() * 3.2;
      dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 5.0;
      dustPhases[i] = Math.random() * Math.PI * 2;
    }
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
    const dustMat = new THREE.PointsMaterial({
      color: "#c8b9ad",
      size: 0.032,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // ─── RenderTarget + Fullscreen Radial Screen Burn Pass ───
    // Always use UnsignedByteType so the burn pass is color-renderable on every
    // WebGL1/WebGL2 GPU (HalfFloatType can produce an incomplete/transparent FBO
    // on drivers without EXT_color_buffer_half_float, exposing the Hero logo).
    let renderTarget = new THREE.WebGLRenderTarget(
      Math.max(1, Math.floor(width * dpr)),
      Math.max(1, Math.floor(height * dpr)),
      {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
        type: THREE.UnsignedByteType,
        stencilBuffer: true,
      }
    );

    const burnScene = new THREE.Scene();
    const burnCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const burnUniforms = {
      tScene: { value: renderTarget.texture },
      uProgress: { value: 0 },
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(width * dpr, height * dpr) },
      uOrigin: { value: new THREE.Vector2(0.5, 0.48) },
    };
    const burnGeo = new THREE.PlaneGeometry(2, 2);
    const burnMat = new THREE.ShaderMaterial({
      vertexShader: SCREEN_BURN_VERT,
      fragmentShader: SCREEN_BURN_FRAG,
      uniforms: burnUniforms,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    const burnQuad = new THREE.Mesh(burnGeo, burnMat);
    burnScene.add(burnQuad);

    // ─── 2D Spark Streaks + Drifting Charred Ash Flakes ───
    const particles = [];
    const ashFlakes = [];

    const spawnSpark = (x, y, vx, vy, size, life, hot = true) => {
      if (particles.length > 290) return;
      particles.push({ x, y, vx, vy, size, life, maxLife: life, hot });
    };

    const spawnAsh = (x, y, vx, vy) => {
      if (ashFlakes.length > 85) return;
      ashFlakes.push({
        x,
        y,
        vx,
        vy,
        size: 2.2 + Math.random() * 4.5,
        rot: Math.random() * Math.PI * 2,
        rotSpd: (Math.random() - 0.5) * 4.5,
        wobble: Math.random() * Math.PI * 2,
        life: 0.9 + Math.random() * 1.15,
        maxLife: 2.05,
        glowing: Math.random() > 0.68,
      });
    };

    const emitSwipeSparks = (x, y, dx, dy) => {
      const count = 4 + Math.floor(Math.random() * 4);
      for (let i = 0; i < count; i++) {
        const angle = Math.atan2(-dy, -dx) + (Math.random() - 0.5) * 1.4;
        const speed = 1.4 + Math.random() * 4.5;
        spawnSpark(
          x + (Math.random() - 0.5) * 6,
          y + (Math.random() - 0.5) * 6,
          Math.cos(angle) * speed,
          Math.sin(angle) * speed - 0.8,
          1.4 + Math.random() * 2.6,
          0.32 + Math.random() * 0.42,
          Math.random() > 0.25
        );
      }
    };

    sparkBurstRef.current = () => {
      const cx = width * 0.5;
      const cy = height * 0.54;
      for (let i = 0; i < 48; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 2.0 + Math.random() * 7.5;
        spawnSpark(
          cx + (Math.random() - 0.5) * 28,
          cy + (Math.random() - 0.5) * 18,
          Math.cos(a) * spd,
          Math.sin(a) * spd - 2.6,
          1.8 + Math.random() * 3.4,
          0.45 + Math.random() * 0.65,
          true
        );
      }
    };

    const emitBurnRingEmbers = (progress, originX, originY) => {
      const aspect = width / Math.max(height, 1);
      const maxCorner = Math.hypot(
        aspect * Math.max(originX, 1 - originX),
        Math.max(originY, 1 - originY)
      );
      const radiusNorm = progress * (maxCorner + 0.56) - 0.07;
      if (radiusNorm <= 0.01) return;

      const sparkCount = width < 640 ? 4 : 6;
      for (let i = 0; i < sparkCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const jitter = (Math.random() - 0.5) * 0.09;
        const r = Math.max(0, radiusNorm + jitter);
        const px = (originX + (Math.cos(angle) * r) / aspect) * width;
        const py = (1 - (originY + Math.sin(angle) * r)) * height;
        if (px < -40 || px > width + 40 || py < -40 || py > height + 40) continue;

        const outSpd = 0.8 + Math.random() * 3.1;
        spawnSpark(
          px,
          py,
          Math.cos(angle) * outSpd + (Math.random() - 0.5) * 1.1,
          -Math.sin(angle) * outSpd - (1.4 + Math.random() * 2.2),
          1.3 + Math.random() * 2.6,
          0.42 + Math.random() * 0.68,
          Math.random() > 0.3
        );

        if (i % 2 === 0) {
          spawnAsh(
            px,
            py,
            Math.cos(angle) * (0.4 + Math.random() * 1.3) + (Math.random() - 0.5) * 0.9,
            -0.8 - Math.random() * 1.8
          );
        }
      }
    };

    // ─── Pointer / Swipe Interaction State (multi-stroke cartoon fire line) ───
    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastY = 0;
    let totalDist = 0;
    let strokeId = 0;
    const pointerNorm = { x: 0, y: 0 };
    const smoothPointer = { x: 0, y: 0 };
    const swipeTrail = [];

    const addFireNode = (x, y, speedFactor = 1) => {
      swipeTrail.push({
        x,
        y,
        strokeId,
        life: 1.45 + Math.random() * 0.45,
        maxLife: 1.9,
        seed: Math.random() * Math.PI * 2,
        wScale: Math.min(1.45, 0.78 + speedFactor * 0.35),
      });
      if (swipeTrail.length > 160) swipeTrail.shift();
    };

    const handlePointerDown = (e) => {
      isDragging = true;
      strokeId += 1;
      startX = lastX = e.clientX;
      startY = lastY = e.clientY;
      totalDist = 0;
      addFireNode(e.clientX, e.clientY, 1.1);
      emitSwipeSparks(e.clientX, e.clientY, 1, -0.5);
    };

    const handlePointerMove = (e) => {
      pointerNorm.x = (e.clientX / Math.max(width, 1)) * 2 - 1;
      pointerNorm.y = (e.clientY / Math.max(height, 1)) * 2 - 1;

      if (!isDragging) return;

      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      const step = Math.hypot(dx, dy);
      if (step < 2) return;

      // Interpolate intermediate points so fast swipes form a continuous roaring fire line
      const spacing = 10;
      const count = Math.min(12, Math.max(1, Math.floor(step / spacing)));
      const speedFactor = Math.min(2, step / 22);
      for (let i = 1; i <= count; i++) {
        const t = i / count;
        const nx = lastX + dx * t;
        const ny = lastY + dy * t;
        addFireNode(nx, ny, speedFactor);
      }

      totalDist += step;
      lastX = e.clientX;
      lastY = e.clientY;

      emitSwipeSparks(e.clientX, e.clientY, dx, dy);

      if (phaseRef.current === "unlit") {
        const directDist = Math.hypot(e.clientX - startX, e.clientY - startY);
        const swipeThreshold = Math.min(Math.max(Math.min(width, height) * 0.09, 48), 78);
        if (directDist >= swipeThreshold || totalDist >= swipeThreshold * 1.4) {
          // Keep isDragging = true so the user's fire line continues painting seamlessly!
          callbacksRef.current.onIgnite?.();
        }
      }
    };

    const handlePointerUp = () => {
      isDragging = false;
    };

    container.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);

    // ─── Resize / Orientation Handler (responsive camera + buffers) ───
    const handleResize = () => {
      const nextW = container.clientWidth || window.innerWidth;
      const nextH = container.clientHeight || window.innerHeight;
      if (nextW < 1 || nextH < 1) return;
      width = nextW;
      height = nextH;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      rig = computeCameraRig(width, height);
      camera.fov = rig.fov;
      camera.aspect = width / Math.max(height, 1);
      camera.updateProjectionMatrix();
      lookTarget.set(0, rig.lookY, 0);

      renderer.setPixelRatio(dpr);
      renderer.setSize(width, height);

      sparkCanvas.width = Math.floor(width * dpr);
      sparkCanvas.height = Math.floor(height * dpr);

      renderTarget.setSize(
        Math.max(1, Math.floor(width * dpr)),
        Math.max(1, Math.floor(height * dpr))
      );
      burnUniforms.uResolution.value.set(width * dpr, height * dpr);
      campfire.sparkUniforms.uPixelRatio.value = dpr;
      campfire.smokeUniforms.uPixelRatio.value = dpr;
    };
    window.addEventListener("resize", handleResize);
    window.addEventListener("orientationchange", handleResize);
    window.visualViewport?.addEventListener("resize", handleResize);

    // ─── WebGL context loss safety ───
    const handleContextLost = (e) => {
      e.preventDefault();
      callbacksRef.current.onComplete?.();
    };
    renderer.domElement.addEventListener("webglcontextlost", handleContextLost, false);

    // ─── Animation Loop ───
    let rafId = 0;
    let lastNow = performance.now();
    const startNow = lastNow;
    const burnOriginWorld = new THREE.Vector3(0, 0.56, 0);
    const projected = new THREE.Vector3();

    const ignitionDuration = reducedMotion ? 320 : 1100;
    const burnDuration = reducedMotion ? 520 : 1550;
    let burnTriggered = false;
    let completed = false;

    const tick = (now) => {
      if (completed) return;
      rafId = requestAnimationFrame(tick);

      const dt = Math.min((now - lastNow) / 1000, 0.05);
      lastNow = now;
      const elapsed = (now - startNow) / 1000;
      const curPhase = phaseRef.current;

      // Smooth pointer parallax
      smoothPointer.x += (pointerNorm.x - smoothPointer.x) * Math.min(1, dt * 4.0);
      smoothPointer.y += (pointerNorm.y - smoothPointer.y) * Math.min(1, dt * 4.0);

      let intensity = 0;
      let burst = 0;
      let camZoom = 0;
      let burnProgress = 0;

      if (curPhase === "unlit") {
        intensity = 0;
        burst = 0;
        hemiLight.intensity = 0.95;
        moonKey.intensity = 1.15;
      } else if (curPhase === "igniting") {
        if (!igniteTimeRef.current) igniteTimeRef.current = now;
        const t = Math.min(1, Math.max(0, (now - igniteTimeRef.current) / ignitionDuration));
        const surge = easeOutCubic(Math.min(1, t / 0.35));
        const peak = Math.sin(Math.min(1, t / 0.65) * Math.PI);
        intensity = Math.max(0.45, surge * 1.15 + peak * 0.42);
        burst = peak;
        camZoom = easeOutCubic(t) * 0.55;

        // Moonlight gives way to roaring warm firelight
        hemiLight.intensity = THREE.MathUtils.lerp(0.95, 0.35, surge);
        moonKey.intensity = THREE.MathUtils.lerp(1.15, 0.3, surge);

        if (t >= 1 && !burnTriggered) {
          burnTriggered = true;
          burnStartTimeRef.current = now;
          callbacksRef.current.onStartBurn?.();
        }
      } else if (curPhase === "burning") {
        if (!burnStartTimeRef.current) burnStartTimeRef.current = now;
        const t = Math.min(1, Math.max(0, (now - burnStartTimeRef.current) / burnDuration));
        burnProgress = burnCurve(t);
        intensity = 1.25 + Math.sin(t * Math.PI) * 0.45;
        burst = 0.55 + Math.sin(t * Math.PI) * 0.4;
        camZoom = 0.55 + easeInOutQuad(t) * 0.95;

        hemiLight.intensity = 0.35;
        moonKey.intensity = 0.28;

        if (t >= 1 && !completed) {
          completed = true;
          callbacksRef.current.onComplete?.();
          return;
        }
      }

      // Gentle cinematic orbital camera drift + swipe/mouse parallax
      const swayScale = rig.isPortrait ? 0.14 : 0.24;
      const swayX = Math.sin(elapsed * 0.36) * swayScale + smoothPointer.x * (rig.isPortrait ? 0.18 : 0.32);
      const swayY = Math.cos(elapsed * 0.28) * 0.08 - smoothPointer.y * 0.14;
      const zoomScale = rig.baseCamZ * 0.12;
      camera.position.set(
        swayX,
        Math.max(0.95, rig.baseCamY + swayY - camZoom * 0.24),
        Math.max(2.9, rig.baseCamZ - camZoom * zoomScale)
      );
      camera.lookAt(lookTarget);

      // Float ambient night dust motes
      const dAttr = dustGeo.attributes.position;
      for (let i = 0; i < dustCount; i++) {
        const phaseVal = dustPhases[i];
        dAttr.setY(i, ((dAttr.getY(i) + dt * 0.05) % 3.2) + 0.2);
        dAttr.setX(i, dAttr.getX(i) + Math.sin(elapsed * 0.6 + phaseVal) * dt * 0.05);
      }
      dAttr.needsUpdate = true;
      dustMat.opacity = curPhase === "unlit" ? 0.26 : 0.12;

      campfire.update(elapsed, intensity, burst);

      // Compute campfire screen origin UV so burn expands straight out of the flames
      projected.copy(burnOriginWorld).project(camera);
      const originX = projected.x * 0.5 + 0.5;
      const originY = projected.y * 0.5 + 0.5;

      // Render pass
      if (curPhase === "burning") {
        renderer.setRenderTarget(renderTarget);
        renderer.setClearColor(0x0a0401, 1);
        renderer.clear();
        renderer.render(scene, camera);

        renderer.setRenderTarget(null);
        renderer.setClearColor(0x0a0401, 0);
        renderer.clear();

        burnUniforms.uProgress.value = burnProgress;
        burnUniforms.uTime.value = elapsed;
        burnUniforms.uOrigin.value.set(originX, originY);
        renderer.render(burnScene, burnCamera);

        if (burnProgress > 0.01 && burnProgress < 0.94) {
          emitBurnRingEmbers(burnProgress, originX, originY);
        }
      } else {
        renderer.setRenderTarget(null);
        renderer.setClearColor(0x0a0401, 1);
        renderer.render(scene, camera);
      }

      // Draw 2D flint spark trail + flying burn-edge embers
      if (sCtx) {
        sCtx.save();
        sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        sCtx.clearRect(0, 0, width, height);

        // Bold comic-inked cartoon fire line drawn right over the 3D campfire
        if (swipeTrail.length > 0) {
          sCtx.save();

          // Pass 1: Thick #0A0401-outlined cartoon flame tongues licking upward
          for (let i = 0; i < swipeTrail.length; i++) {
            const n = swipeTrail[i];
            const t = Math.max(0, Math.min(1, n.life / n.maxLife));
            const flicker = 0.8 + 0.24 * Math.sin(elapsed * 16 + n.seed * 3.1);
            const sway = Math.sin(elapsed * 11 + n.seed * 2.4) * (4 + (1 - t) * 5);
            const fH = (20 + t * 40) * n.wScale * flicker;
            const fW = (8 + t * 10) * n.wScale;

            sCtx.globalAlpha = Math.min(1, t * 1.4);
            sCtx.fillStyle = "#ED4009";
            sCtx.strokeStyle = "#0A0401";
            sCtx.lineWidth = 3;
            sCtx.lineJoin = "round";
            sCtx.beginPath();
            sCtx.moveTo(n.x - fW, n.y + 3);
            sCtx.quadraticCurveTo(n.x - fW * 0.8 + sway * 0.35, n.y - fH * 0.5, n.x + sway, n.y - fH);
            sCtx.quadraticCurveTo(n.x + fW * 0.8 + sway * 0.35, n.y - fH * 0.5, n.x + fW, n.y + 3);
            sCtx.closePath();
            sCtx.fill();
            sCtx.stroke();

            if (t > 0.3) {
              const iH = fH * 0.56;
              const iW = fW * 0.55;
              sCtx.fillStyle = "#FFAE38";
              sCtx.beginPath();
              sCtx.moveTo(n.x - iW, n.y + 2);
              sCtx.quadraticCurveTo(n.x - iW * 0.6 + sway * 0.25, n.y - iH * 0.5, n.x + sway * 0.6, n.y - iH);
              sCtx.quadraticCurveTo(n.x + iW * 0.6 + sway * 0.25, n.y - iH * 0.5, n.x + iW, n.y + 2);
              sCtx.closePath();
              sCtx.fill();
            }

            if (Math.random() < 0.045 * t) {
              spawnSpark(
                n.x + (Math.random() - 0.5) * 10,
                n.y - Math.random() * fH * 0.45,
                (Math.random() - 0.5) * 1.2,
                -1.8 - Math.random() * 2.8,
                1.4 + Math.random() * 2.2,
                0.35 + Math.random() * 0.45,
                Math.random() > 0.3
              );
            }
          }

          // Pass 2: Bold comic-outlined orange & cream ribbon spine per stroke
          if (swipeTrail.length > 1) {
            sCtx.globalAlpha = 1;
            sCtx.lineCap = "round";
            for (let i = 1; i < swipeTrail.length; i++) {
              const p0 = swipeTrail[i - 1];
              const p1 = swipeTrail[i];
              if (p0.strokeId !== p1.strokeId) continue;
              const t = Math.max(0, Math.min(1, p1.life / p1.maxLife));
              const wBase = (6 + t * 14) * p1.wScale;

              sCtx.strokeStyle = "#0A0401";
              sCtx.lineWidth = wBase + 6;
              sCtx.beginPath();
              sCtx.moveTo(p0.x, p0.y);
              sCtx.lineTo(p1.x, p1.y);
              sCtx.stroke();

              sCtx.strokeStyle = "#ED4009";
              sCtx.lineWidth = wBase;
              sCtx.stroke();

              if (t > 0.25) {
                sCtx.strokeStyle = "#FFAE38";
                sCtx.lineWidth = Math.max(2, wBase * 0.55);
                sCtx.stroke();
              }
              if (t > 0.55) {
                sCtx.strokeStyle = "#FFF5E8";
                sCtx.lineWidth = Math.max(1.5, wBase * 0.25);
                sCtx.stroke();
              }
            }
          }

          sCtx.restore();

          for (let i = swipeTrail.length - 1; i >= 0; i--) {
            swipeTrail[i].life -= dt * 1.15;
            if (swipeTrail[i].life <= 0) swipeTrail.splice(i, 1);
          }
        }

        // Drifting charred ash flakes curling off the burn rim
        for (let i = ashFlakes.length - 1; i >= 0; i--) {
          const ash = ashFlakes[i];
          ash.life -= dt;
          if (ash.life <= 0) {
            ashFlakes.splice(i, 1);
            continue;
          }
          ash.wobble += dt * 4.2;
          ash.rot += ash.rotSpd * dt;
          ash.x += ash.vx + Math.sin(ash.wobble) * 0.65;
          ash.y += ash.vy;
          ash.vy -= 0.012;
          ash.vx *= 0.985;

          const a = Math.min(1, ash.life / 0.6);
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

        // Individual velocity-stretched incandescent sparks
        sCtx.globalCompositeOperation = "lighter";
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.life -= dt;
          if (p.life <= 0) {
            particles.splice(i, 1);
            continue;
          }
          const prevX = p.x;
          const prevY = p.y;
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.065;
          p.vx *= 0.984;

          const a = p.life / p.maxLife;
          const r = p.size * (0.55 + a * 0.65);

          // Glowing spark streak aligned to motion vector
          const spd = Math.hypot(p.x - prevX, p.y - prevY);
          if (spd > 1.2) {
            sCtx.strokeStyle = p.hot
              ? `rgba(255, 198, 108, ${a * 0.85})`
              : `rgba(237, 86, 22, ${a * 0.72})`;
            sCtx.lineWidth = Math.max(0.8, r * 0.95);
            sCtx.lineCap = "round";
            sCtx.beginPath();
            sCtx.moveTo(prevX - (p.x - prevX) * 0.9, prevY - (p.y - prevY) * 0.9);
            sCtx.lineTo(p.x, p.y);
            sCtx.stroke();
          }

          const grad = sCtx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 2.2);
          if (p.hot) {
            grad.addColorStop(0, `rgba(255, 248, 200, ${a})`);
            grad.addColorStop(0.4, `rgba(255, 110, 20, ${a * 0.85})`);
            grad.addColorStop(1, "rgba(237, 64, 9, 0)");
          } else {
            grad.addColorStop(0, `rgba(255, 150, 40, ${a})`);
            grad.addColorStop(0.5, `rgba(200, 40, 8, ${a * 0.6})`);
            grad.addColorStop(1, "rgba(0, 0, 0, 0)");
          }
          sCtx.fillStyle = grad;
          sCtx.beginPath();
          sCtx.arc(p.x, p.y, r * 2.2, 0, Math.PI * 2);
          sCtx.fill();
        }
        sCtx.restore();
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      container.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("orientationchange", handleResize);
      window.visualViewport?.removeEventListener("resize", handleResize);
      renderer.domElement.removeEventListener("webglcontextlost", handleContextLost);

      campfire.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      burnGeo.dispose();
      burnMat.dispose();
      renderTarget.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      if (sparkCanvas.parentNode === container) {
        container.removeChild(sparkCanvas);
      }
    };
  }, [reducedMotion]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full select-none"
      style={{
        touchAction: "none",
        cursor: phase === "unlit" ? "crosshair" : "default",
      }}
    />
  );
}
