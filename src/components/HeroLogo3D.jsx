"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { useBurnTransition } from "./BurnTransition";
import { applyComicToonStyle } from "@/lib/comicToon";

// Exact vector paths from public/Logo.svg used ONLY for instant voxel cube coordinates
// matching the Blender-exported /themain-logo.glb 1:1 when smashed by the fireball.
const LOGO_SVG = `
<svg width="800" height="180" viewBox="0 0 800 180" xmlns="http://www.w3.org/2000/svg">
  <path fill="#FFFFFF" d="M783.119 55.4464C773.777 55.4464 766.239 63.0345 766.239 72.3571V119.982C766.239 120.343 765.95 120.632 765.59 120.632C765.373 120.632 765.193 120.524 765.085 120.343L726.635 63.6849C723.172 58.5539 717.329 55.4464 711.125 55.4464C700.773 55.4464 692.369 63.8656 692.369 74.1999V163.053C692.369 172.376 699.944 179.964 709.25 179.964C718.556 179.964 726.13 172.376 726.13 163.053V115.031C726.13 114.778 726.346 114.561 726.599 114.561C726.779 114.561 726.924 114.634 726.996 114.778L766.311 171.978C769.738 177.001 775.437 180 781.532 180C791.74 180 800 171.725 800 161.536V72.4293C800 63.1068 792.425 55.5187 783.119 55.5187V55.4464Z"/>
  <path fill="#FFFFFF" d="M659.438 55.4464C650.103 55.4464 642.57 63.0367 642.57 72.362V163.084C642.57 172.41 650.139 180 659.438 180C668.736 180 676.305 172.41 676.305 163.084V72.362C676.305 63.0367 668.736 55.4464 659.438 55.4464Z"/>
  <path fill="#FFFFFF" d="M596.135 77.3861C591.82 64.3018 579.628 55.4464 565.889 55.4464C552.15 55.4464 539.958 64.2656 535.642 77.3861L509.315 157.446C505.647 168.542 513.883 180 525.572 180C533.124 180 539.778 175.048 541.936 167.783L545.425 156.145H586.317L589.806 167.783C591.999 175.012 598.653 180 606.17 180C617.822 180 626.059 168.578 622.426 157.446L596.099 77.3861H596.135ZM553.049 130.844L565.277 90.2173C565.349 89.9282 565.601 89.7474 565.889 89.7474C566.176 89.7474 566.428 89.9643 566.5 90.2173L578.728 130.844H553.049Z"/>
  <path fill="#FFFFFF" d="M464.92 55.4464C454.738 55.4464 445.564 61.6271 441.715 71.0608L419.517 125.277C419.337 125.675 418.941 125.964 418.51 125.964C418.078 125.964 417.682 125.711 417.502 125.277L395.305 71.0608C391.455 61.6271 382.281 55.4464 372.1 55.4464C358.248 55.4464 346.988 66.7235 346.988 80.6391V163.446C346.988 172.59 354.363 180 363.465 180C372.567 180 379.943 172.59 379.943 163.446V108.073C379.943 107.747 380.194 107.494 380.518 107.494C380.734 107.494 380.986 107.639 381.058 107.856L404.946 169.699C407.105 175.301 412.502 179.024 418.474 179.024C424.446 179.024 429.842 175.337 432.001 169.735L455.89 108.362C455.962 108.145 456.177 108 456.429 108C456.753 108 457.005 108.253 457.005 108.579V163.446C457.005 172.59 464.38 180 473.482 180C482.585 180 489.96 172.59 489.96 163.446V80.6391C489.96 66.7235 478.735 55.4464 464.848 55.4464H464.92Z"/>
  <path fill="#FFFFFF" d="M424.571 37.7678V37.6953H442.899C444.505 37.6953 445.783 36.4255 445.783 34.8292C445.783 33.2328 444.469 31.963 442.899 31.963H431.471C429.427 31.963 427.784 30.3304 427.784 28.335V25.3237C427.784 23.3283 429.427 21.6957 431.471 21.6957H441.475C443.081 21.6957 444.359 20.4258 444.359 18.8295C444.359 17.2332 443.045 15.9634 441.475 15.9634H431.471C429.427 15.9634 427.784 14.3307 427.784 12.3353V9.36033C427.784 7.36492 429.427 5.7323 431.471 5.7323H442.753C444.359 5.7323 445.637 4.46249 445.637 2.86615C445.637 1.26982 444.323 0 442.753 0H424.571C422.526 0 420.883 1.63262 420.883 3.62803V34.0673C420.883 36.099 422.526 37.7316 424.571 37.7316V37.7678Z"/>
  <path fill="#FFFFFF" d="M384.978 37.7678C386.868 37.7678 388.394 36.2078 388.394 34.3212V25.36C388.394 23.3646 390.03 21.7319 392.065 21.7319H402.276C404.311 21.7319 405.947 23.3646 405.947 25.36V34.3212C405.947 36.2078 407.473 37.7678 409.399 37.7678C411.325 37.7678 412.851 36.2441 412.851 34.3212V3.44665C412.851 1.56007 411.325 0 409.399 0C407.473 0 405.947 1.52379 405.947 3.44665V12.3716C405.947 14.367 404.311 15.9996 402.276 15.9996H392.065C390.03 15.9996 388.394 14.367 388.394 12.3716V3.44665C388.394 1.56007 386.868 0.0362881 384.978 0.0362881C383.089 0.0362881 381.526 1.56007 381.526 3.44665V34.3575C381.526 36.2441 383.089 37.7678 384.978 37.7678Z"/>
  <path fill="#FFFFFF" d="M349.702 5.73781H354.643C356.592 5.73781 358.157 7.372 358.157 9.36934V34.3542C358.157 36.2426 359.619 37.7678 361.428 37.7678C363.238 37.7678 364.699 36.2426 364.699 34.3542V9.36934C364.699 7.372 366.265 5.73781 368.214 5.73781H373.155C374.686 5.73781 375.903 4.46678 375.903 2.86891C375.903 1.27104 374.651 0 373.155 0H349.737C348.206 0 346.988 1.27104 346.988 2.86891C346.988 4.46678 348.241 5.73781 349.737 5.73781H349.702Z"/>
  <path fill="#ED4009" d="M299.658 120.18C305.787 131.968 306.003 144.189 300.271 156.194C294.286 168.739 284.264 176.238 270.528 178.869C261.083 180.672 252.034 179.194 243.851 174.543C229.646 166.504 222.905 153.887 222.833 137.664C222.688 135.213 223.482 132.689 222.4 130.382C219.48 124.073 210.972 122.703 206.718 129.12C199.868 139.539 192.694 149.741 186.205 160.376C175.173 178.473 152.569 185.034 134.038 175.913C112.876 165.495 105.269 138.529 118.212 118.738C131.767 98.0093 145.394 77.3167 158.986 56.588C166.809 44.6915 174.668 32.795 182.455 20.8625C185.52 16.176 188.8 11.6698 193.343 8.31714C203.762 0.63851 215.298 -1.92104 227.88 1.46765C241.94 5.25289 251.277 14.3735 255.675 28.1086C259.605 40.3655 257.514 51.9736 250.34 62.6804C245.184 70.3951 240.137 78.1819 235.018 85.8965C234.045 87.4106 233.432 88.9968 233.143 90.8354C232.206 97.2883 241.796 103.958 248.069 101.11C254.414 98.2617 261.119 97.3604 268.077 98.2977C282.389 100.172 293.024 107.454 299.622 120.18H299.658ZM145.647 41.8075C146.08 25.9455 139.374 13.7967 125.891 5.39711C120.483 2.00841 113.057 0.061708 103.251 0.061708C91.7502 0.422207 80.4662 6.15416 72.5709 18.0506C57.7539 40.4376 43.0087 62.8967 28.2638 85.3197C20.6569 96.8918 12.8699 108.392 5.5515 120.18C-0.216705 129.517 -1.33431 139.755 1.47769 150.39C4.61415 162.214 11.8245 170.758 22.748 176.093C38.6827 183.88 59.0517 179.698 70.1195 166.108C76.0319 158.789 80.7186 150.57 85.91 142.711C94.3099 129.95 102.71 117.188 111.11 104.426C119.942 90.9796 128.703 77.4609 137.68 64.0863C142.222 57.2729 145.431 50.0629 145.647 41.8075Z"/>
</svg>
`;

const GRAVITY = 1080; // Weightier, realistic parabolic arc

export default function HeroLogo3D({ className = "" }) {
  const containerRef = useRef(null);
  const overlayRef = useRef(null);
  const burn = useBurnTransition();
  const triggerBurnRef = useRef(burn?.triggerBurn);
  const registerHeroApi = burn?.registerHeroApi;

  useEffect(() => {
    triggerBurnRef.current = burn?.triggerBurn;
  }, [burn?.triggerBurn]);

  useEffect(() => {
    const container = containerRef.current;
    const overlayCanvas = overlayRef.current;
    if (!container || !overlayCanvas) return;

    const oCtx = overlayCanvas.getContext("2d");
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        stencil: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.domElement.style.position = "absolute";
    renderer.domElement.style.inset = "0";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(0, 0, 10);

    // Real softbox studio environment map for silky Blender clearcoat lacquer reflections!
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    if ("environmentIntensity" in scene) {
      scene.environmentIntensity = 0.65;
    }
    roomEnv.dispose();
    pmrem.dispose();

    // Neutral crisp studio lighting — bright white front faces with cool soft grey depth walls
    scene.add(new THREE.AmbientLight("#e8ecf5", 0.22));

    const keyLight = new THREE.DirectionalLight("#ffffff", 2.0);
    keyLight.position.set(-2.5, 4.5, 9.0);
    scene.add(keyLight);

    const sideFill = new THREE.DirectionalLight("#d8e0ef", 0.85);
    sideFill.position.set(6.5, 5.5, 3.0);
    scene.add(sideFill);

    const backRim = new THREE.DirectionalLight("#ffffff", 0.9);
    backRim.position.set(3.5, 8.0, -4.0);
    scene.add(backRim);

    // Main logo container — fixed pose matching the Blender reference render
    const logoGroup = new THREE.Group();
    logoGroup.rotation.order = "YXZ";
    scene.add(logoGroup);

    const solidGroup = new THREE.Group();
    logoGroup.add(solidGroup);

    // Load genuine Blender 5.3 exported GLB!
    const gltfLoader = new GLTFLoader();
    let disposed = false;
    const loadedGeos = [];
    const loadedMats = [];
    const comicDisposables = [];

    gltfLoader.load(
      "/themain-logo.glb",
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;
        // Blender's SVG importer lays curves flat on XY facing +Z;
        // glTF export_yup maps +Z -> +Y, so tilt +90° on X to stand upright facing the camera!
        model.rotation.x = Math.PI / 2;
        applyComicToonStyle(model, loadedGeos, loadedMats, comicDisposables);
        solidGroup.add(model);
      },
      undefined,
      (err) => {
        console.error("Failed to load /themain-logo.glb:", err);
      }
    );

    // Pre-build matching 7.0-unit wide cel-shaded comic voxel cube grid
    const orangeCubeMat = new THREE.MeshToonMaterial({
      color: "#ed4009",
    });
    const whiteCubeMat = new THREE.MeshToonMaterial({
      color: "#f5ece2",
    });

    const svgLoader = new SVGLoader();
    const svgData = svgLoader.parse(LOGO_SVG);
    const pointInPoly = (px, py, pts) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i].x, yi = pts[i].y;
        const xj = pts[j].x, yj = pts[j].y;
        const intersect =
          yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi;
        if (intersect) inside = !inside;
      }
      return inside;
    };

    const svgScale = 7.0 / 800; // Matches Blender normalized 7.0m width exactly!
    const halfSvgW = 3.5;
    const halfSvgH = (180 * svgScale) / 2;
    const gridStep = 16.0;
    const voxelSamples = [];

    svgData.paths.forEach((path, pathIdx) => {
      const fill = path.userData.style?.fill || path.color?.getStyle?.() || "#FFFFFF";
      const isOrange = fill.toLowerCase().includes("ed4009");
      const isSmallThe = pathIdx === 4 || pathIdx === 5 || pathIdx === 6;

      // Properly pair inner holes (letter "A")
      const infos = path.subPaths.map((sp) => {
        const pts = sp.getPoints(28);
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        for (const p of pts) {
          if (p.x < minX) minX = p.x;
          if (p.x > maxX) maxX = p.x;
          if (p.y < minY) minY = p.y;
          if (p.y > maxY) maxY = p.y;
        }
        return { pts, area: (maxX - minX) * (maxY - minY), minX, maxX, minY, maxY };
      });
      infos.sort((a, b) => b.area - a.area);
      const used = new Set();
      const shapePairs = [];
      for (let i = 0; i < infos.length; i++) {
        if (used.has(i)) continue;
        const outer = infos[i];
        const holes = [];
        for (let j = i + 1; j < infos.length; j++) {
          if (used.has(j)) continue;
          const inner = infos[j];
          if (pointInPoly((inner.minX + inner.maxX) * 0.5, (inner.minY + inner.maxY) * 0.5, outer.pts)) {
            holes.push(inner.pts);
            used.add(j);
          }
        }
        shapePairs.push({ outer: outer.pts, holes, minX: outer.minX, maxX: outer.maxX, minY: outer.minY, maxY: outer.maxY });
      }

      const zLayers = isOrange ? [-0.28, 0.0, 0.28] : isSmallThe ? [0.16] : [-0.14, 0.14];
      for (const sp of shapePairs) {
        for (let sx = sp.minX + gridStep * 0.5; sx < sp.maxX; sx += gridStep) {
          for (let sy = sp.minY + gridStep * 0.5; sy < sp.maxY; sy += gridStep) {
            if (!pointInPoly(sx, sy, sp.outer)) continue;
            if (sp.holes.some((h) => pointInPoly(sx, sy, h))) continue;
            for (const sz of zLayers) {
              voxelSamples.push({
                x: sx * svgScale - halfSvgW,
                y: halfSvgH - sy * svgScale,
                z: sz,
                isOrange,
              });
            }
          }
        }
      }
    });

    const cubeSize = gridStep * svgScale * 0.94;
    const cubeGeo = new THREE.BoxGeometry(cubeSize, cubeSize, cubeSize * 1.12);
    const orangeSamples = voxelSamples.filter((v) => v.isOrange);
    const whiteSamples = voxelSamples.filter((v) => !v.isOrange);

    const orangeCubesMesh = new THREE.InstancedMesh(cubeGeo, orangeCubeMat, Math.max(1, orangeSamples.length));
    const whiteCubesMesh = new THREE.InstancedMesh(cubeGeo, whiteCubeMat, Math.max(1, whiteSamples.length));
    orangeCubesMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    whiteCubesMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    const cubeGroup = new THREE.Group();
    cubeGroup.visible = false;
    cubeGroup.add(orangeCubesMesh);
    cubeGroup.add(whiteCubesMesh);
    logoGroup.add(cubeGroup);

    const dummy = new THREE.Object3D();
    const initCubes = (samples, instMesh) =>
      samples.map((s, idx) => {
        const restPos = new THREE.Vector3(s.x, s.y, s.z);
        dummy.position.copy(restPos);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        instMesh.setMatrixAt(idx, dummy.matrix);
        return {
          idx,
          restPos,
          pos: restPos.clone(),
          rot: new THREE.Euler(0, 0, 0),
          vel: new THREE.Vector3(),
          angVel: new THREE.Vector3(),
          delay: 0,
          released: false,
          hit: false,
          rim: false,
          scale: 0.92 + Math.random() * 0.14,
        };
      });

    const orangeCubes = initCubes(orangeSamples, orangeCubesMesh);
    const whiteCubes = initCubes(whiteSamples, whiteCubesMesh);
    orangeCubesMesh.instanceMatrix.needsUpdate = true;
    whiteCubesMesh.instanceMatrix.needsUpdate = true;

    // ─── Responsive sizing & exact fixed Blender reference pose ───
    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let baseCamZ = 10.5;
    let isMobile = vw < 768;

    const applyFixedLogoPose = () => {
      logoGroup.rotation.order = "YXZ";
      if (isMobile) {
        const vFov = (camera.fov * Math.PI) / 180;
        const halfVisibleH = baseCamZ * Math.tan(vFov / 2);
        // Place logo cleanly centered between the Navbar (112px) and the paragraph (48vh)
        logoGroup.rotation.set(0.2, -0.26, -0.07);
        logoGroup.position.set(0, halfVisibleH * 0.36, 0);
      } else {
        logoGroup.rotation.set(0.28, -0.38, -0.1);
        logoGroup.position.set(1.12, 0.92, 0);
      }
    };

    const updateSize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      isMobile = vw < 768;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      overlayCanvas.width = Math.floor(vw * dpr);
      overlayCanvas.height = Math.floor(vh * dpr);
      overlayCanvas.style.width = `${vw}px`;
      overlayCanvas.style.height = `${vh}px`;

      const aspect = vw / Math.max(vh, 1);
      camera.aspect = aspect;
      const vFov = (camera.fov * Math.PI) / 180;
      const tanV = Math.tan(vFov / 2);
      const tanH = tanV * aspect;

      // Never clamp tanH upward on narrow portrait screens so the full 7.0-unit logo fits cleanly!
      const fitW = (isMobile ? 4.15 : 3.95) / Math.max(tanH, 0.08);
      const fitH = (isMobile ? 2.85 : 2.15) / Math.max(tanV, 0.08);
      baseCamZ = THREE.MathUtils.clamp(Math.max(fitW, fitH), 8.2, 34.0);
      camera.position.set(0, 0, baseCamZ);
      camera.updateProjectionMatrix();

      renderer.setPixelRatio(dpr);
      renderer.setSize(vw, vh);

      applyFixedLogoPose();
    };
    updateSize();

    const ro = new ResizeObserver(updateSize);
    ro.observe(container);
    window.addEventListener("resize", updateSize);

    const projected = new THREE.Vector3();
    const getLogoCenterScreen = () => {
      logoGroup.updateMatrixWorld(true);
      projected.copy(logoGroup.position);
      projected.project(camera);
      const rect = container.getBoundingClientRect();
      return {
        x: rect.left + (projected.x * 0.5 + 0.5) * rect.width,
        y: rect.top + (-projected.y * 0.5 + 0.5) * rect.height,
      };
    };

    const getLogoScreenBounds = () => {
      const box = new THREE.Box3().setFromObject(logoGroup);
      const corners = [
        new THREE.Vector3(box.min.x, box.min.y, box.min.z),
        new THREE.Vector3(box.max.x, box.min.y, box.min.z),
        new THREE.Vector3(box.min.x, box.max.y, box.min.z),
        new THREE.Vector3(box.max.x, box.max.y, box.min.z),
        new THREE.Vector3(box.min.x, box.min.y, box.max.z),
        new THREE.Vector3(box.max.x, box.min.y, box.max.z),
        new THREE.Vector3(box.min.x, box.max.y, box.max.z),
        new THREE.Vector3(box.max.x, box.max.y, box.max.z),
      ];
      const rect = container.getBoundingClientRect();
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const c of corners) {
        c.project(camera);
        const sx = rect.left + (c.x * 0.5 + 0.5) * rect.width;
        const sy = rect.top + (-c.y * 0.5 + 0.5) * rect.height;
        minX = Math.min(minX, sx);
        maxX = Math.max(maxX, sx);
        minY = Math.min(minY, sy);
        maxY = Math.max(maxY, sy);
      }
      return { minX, maxX, minY, maxY };
    };

    // ─── Interaction & Destruction State Machine ───
    let mode = "idle"; // "idle" | "windup" | "aiming" | "flying" | "exploding"
    let targetHref = "/register";
    let windupStart = 0;

    const sling = {
      anchorX: 0,
      anchorY: 0,
      pullX: 0,
      pullY: 0,
      pullTargetX: 0,
      pullTargetY: 0,
      velX: 0,
      velY: 0,
      powerRatio: 0,
    };
    const ball = { x: 0, y: 0, vx: 0, vy: 0, hitX: 0, hitY: 0, bounces: 0 };
    const fireParticles = [];
    const shockwaves = [];
    let impactTime = 0;
    let hitStop = 0;
    let shakeAmt = 0;
    let flashAlpha = 0;
    let burnTriggered = false;

    const spawnFire = (x, y, vx, vy, size, life, hot = true) => {
      if (fireParticles.length > 260) return;
      fireParticles.push({ x, y, vx, vy, size, life, maxLife: life, hot });
    };

    let elevated = false;
    const elevateCanvasForExplosion = () => {
      if (elevated) return;
      elevated = true;
      // Preserve exact screen rect so <main className="pt-12"> never shifts the logo upward!
      const rect = container.getBoundingClientRect();
      container.style.position = "fixed";
      container.style.left = `${rect.left}px`;
      container.style.top = `${rect.top}px`;
      container.style.width = `${rect.width}px`;
      container.style.height = `${rect.height}px`;
      container.style.zIndex = "88";
    };

    const explodeLogo = (hitX, hitY) => {
      mode = "exploding";
      impactTime = performance.now();
      hitStop = 0.06;
      shakeAmt = 22;
      flashAlpha = 0.5;
      ball.hitX = hitX;
      ball.hitY = hitY;

      elevateCanvasForExplosion();

      // Swap Blender solid logo -> localized falling voxel cubes!
      solidGroup.visible = false;
      cubeGroup.visible = true;

      const bounds = getLogoScreenBounds();
      const nx = ((hitX - bounds.minX) / Math.max(bounds.maxX - bounds.minX, 1)) * 2 - 1;
      const ny = -((hitY - bounds.minY) / Math.max(bounds.maxY - bounds.minY, 1)) * 2 + 1;
      const impactLocal = new THREE.Vector3(nx * 3.1, ny * 0.72, 0.2);

      const dirX = THREE.MathUtils.clamp(ball.vx / 700, -1.5, 1.5);
      const blastRadius = 1.95; // Bigger heroic blast punching cleanly through the logo!

      const armCubes = (cubes) => {
        for (const c of cubes) {
          c.pos.copy(c.restPos);
          c.rot.set(0, 0, 0);
          const diff = c.restPos.clone().sub(impactLocal);
          const dist = Math.max(0.15, diff.length());
          diff.normalize();

          if (dist <= blastRadius) {
            c.hit = true;
            c.rim = false;
            c.delay = Math.min(0.12, dist * 0.045);
            c.released = c.delay < 0.025;
            const force = 6.2 * (1 - (dist / blastRadius) * 0.5);
            c.vel.set(
              diff.x * force * 0.65 + dirX * 2.1 + (Math.random() - 0.5) * 1.6,
              diff.y * force * 0.25 + 0.5 + Math.random() * 1.3,
              (Math.random() - 0.18) * 3.6 + 0.7
            );
            c.angVel.set(
              (Math.random() - 0.5) * 11,
              (Math.random() - 0.5) * 11,
              (Math.random() - 0.5) * 11
            );
          } else {
            c.hit = false;
            c.rim = dist <= blastRadius + 0.48;
            c.delay = 0;
            c.released = false;
            c.vel.set(0, 0, 0);
            c.angVel.set(0, 0, 0);
          }
        }
      };
      armCubes(orangeCubes);
      armCubes(whiteCubes);

      shockwaves.push({
        x: hitX,
        y: hitY,
        r: 14,
        maxR: Math.max(vw, vh) * 0.28,
        life: 0.44,
        maxLife: 0.44,
      });

      for (let i = 0; i < 80; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 70 + Math.random() * 480;
        spawnFire(
          hitX + (Math.random() - 0.5) * 18,
          hitY + (Math.random() - 0.5) * 18,
          Math.cos(a) * spd,
          Math.sin(a) * spd - 50,
          9 + Math.random() * 20,
          0.35 + Math.random() * 0.48,
          Math.random() > 0.3
        );
      }
    };

    const launchWithVelocity = (startX, startY, vx, vy, href = "/register") => {
      targetHref = href;
      burnTriggered = false;
      mode = "flying";
      ball.x = startX;
      ball.y = startY;
      ball.vx = vx;
      ball.vy = vy;
      ball.bounces = 0;
      elevateCanvasForExplosion();
    };

    const findSlingshotAnchor = () => {
      const nodes = document.querySelectorAll("[data-slingshot-ball]");
      for (const node of nodes) {
        const rect = node.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          return {
            x: rect.left + rect.width * 0.5,
            y: rect.top + rect.height * 0.36,
          };
        }
      }
      return null;
    };

    const launchAuto = (fromX, fromY, href = "/register") => {
      if (mode !== "idle" && mode !== "aiming") return;

      const startWindup = () => {
        const slingAnchor = findSlingshotAnchor();
        const sx = slingAnchor ? slingAnchor.x : (fromX ?? vw * 0.3);
        const sy = slingAnchor ? slingAnchor.y : (fromY ?? vh * 0.76);
        const target = getLogoCenterScreen();
        targetHref = href;
        sling.anchorX = sx;
        sling.anchorY = sy;

        const dx = target.x - sx;
        const dy = target.y - sy;
        const len = Math.max(1, Math.hypot(dx, dy));
        const pullDist = Math.min(92, Math.max(66, Math.min(vw, vh) * 0.12));
        sling.pullTargetX = sx - (dx / len) * pullDist;
        sling.pullTargetY = sy - (dy / len) * pullDist + 22;
        sling.pullX = sx;
        sling.pullY = sy;
        sling.powerRatio = 0;
        windupStart = performance.now();
        mode = "windup";
      };

      if (window.scrollY > 40) {
        const startedAt = performance.now();
        window.scrollTo({ top: 0, behavior: "smooth" });
        const waitForTop = () => {
          if (disposed) return;
          if (window.scrollY <= 40 || performance.now() - startedAt > 780) {
            requestAnimationFrame(startWindup);
          } else {
            requestAnimationFrame(waitForTop);
          }
        };
        requestAnimationFrame(waitForTop);
      } else {
        startWindup();
      }
    };

    const startSlingshotDrag = (anchorX, anchorY, curX, curY) => {
      if (mode !== "idle") return;
      mode = "aiming";
      sling.anchorX = anchorX;
      sling.anchorY = anchorY;
      updateSlingshotDrag(curX, curY);
    };

    const updateSlingshotDrag = (curX, curY) => {
      if (mode !== "aiming") return;
      const dx = curX - sling.anchorX;
      const dy = curY - sling.anchorY;
      const dist = Math.hypot(dx, dy);
      const maxPull = Math.min(185, Math.min(vw, vh) * 0.28);
      const clamped = Math.min(dist, maxPull);
      const angle = Math.atan2(dy, dx);
      sling.pullX = sling.anchorX + Math.cos(angle) * clamped;
      sling.pullY = sling.anchorY + Math.sin(angle) * clamped;
      sling.powerRatio = clamped / maxPull;

      const power = 8.9;
      sling.velX = (sling.anchorX - sling.pullX) * power;
      sling.velY = (sling.anchorY - sling.pullY) * power;
    };

    const releaseSlingshotDrag = (href = "/register", minPullPx = 32) => {
      if (mode !== "aiming") return false;
      const pullDist = Math.hypot(sling.anchorX - sling.pullX, sling.anchorY - sling.pullY);
      if (pullDist < minPullPx) {
        cancelSlingshotDrag();
        return false;
      }
      launchWithVelocity(sling.pullX, sling.pullY, sling.velX, sling.velY, href);
      return true;
    };

    const cancelSlingshotDrag = () => {
      if (mode === "aiming") mode = "idle";
    };

    const unregister = registerHeroApi?.({
      launchAuto,
      startSlingshotDrag,
      updateSlingshotDrag,
      releaseSlingshotDrag,
      cancelSlingshotDrag,
    });

    const drawFireball = (ctx, x, y, r, pulse) => {
      ctx.save();
      ctx.translate(x, y);

      // Cartoon jagged orange flame spikes with thick comic ink outline
      const spikes = 8;
      ctx.fillStyle = "#ED4009";
      ctx.strokeStyle = "#0A0401";
      ctx.lineWidth = 3.5;
      ctx.lineJoin = "round";
      ctx.beginPath();
      for (let i = 0; i < spikes * 2; i++) {
        const ang = (i / (spikes * 2)) * Math.PI * 2 + pulse * 0.35;
        const rad = i % 2 === 0 ? r * 1.38 : r * 0.96;
        const px = Math.cos(ang) * rad;
        const py = Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Flat cel-shaded amber fireball body
      ctx.fillStyle = "#FFAE38";
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cream comic shine dot
      ctx.fillStyle = "#FFF5E8";
      ctx.beginPath();
      ctx.arc(-r * 0.32, -r * 0.36, r * 0.2, 0, Math.PI * 2);
      ctx.fill();

      // Determined Angry-Birds-style cartoon eyes & brows
      ctx.fillStyle = "#FFF5E8";
      ctx.strokeStyle = "#0A0401";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(-r * 0.22, r * 0.04, r * 0.22, 0, Math.PI * 2);
      ctx.arc(r * 0.24, r * 0.04, r * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#0A0401";
      ctx.beginPath();
      ctx.arc(-r * 0.16, r * 0.05, r * 0.09, 0, Math.PI * 2);
      ctx.arc(r * 0.3, r * 0.05, r * 0.09, 0, Math.PI * 2);
      ctx.fill();

      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-r * 0.44, -r * 0.18);
      ctx.lineTo(0, -r * 0.02);
      ctx.lineTo(r * 0.46, -r * 0.18);
      ctx.stroke();

      ctx.restore();
    };

    const drawSlingshotRig = (ctx, anchorX, anchorY, pullX, pullY, vx, vy, powerRatio, showHint) => {
      const forkW = 24;
      const forkTopY = anchorY - 4;

      // Solid comic ground oval shadow
      ctx.fillStyle = "rgba(0,0,0,0.55)";
      ctx.strokeStyle = "#ED4009";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(anchorX, anchorY + 42, 22, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Bold comic-inked trajectory dots
      ctx.save();
      for (let i = 1; i <= 16; i++) {
        const pt = i * 0.052;
        const px = pullX + vx * pt;
        const py = pullY + vy * pt + 0.5 * GRAVITY * pt * pt;
        if (py > vh + 24 || px < -24 || px > vw + 24) break;
        const r = Math.max(3, 6.6 - i * 0.22);
        ctx.fillStyle = i % 2 === 0 ? "#FFF5E8" : "#FFAE38";
        ctx.strokeStyle = "#0A0401";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();

      const drawBand = (x1, y1, x2, y2, fill) => {
        ctx.lineCap = "round";
        ctx.strokeStyle = "#0A0401";
        ctx.lineWidth = 9.5;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.strokeStyle = fill;
        ctx.lineWidth = 5;
        ctx.stroke();
      };

      // Rear elastic band
      drawBand(anchorX + forkW, forkTopY, pullX, pullY, "#ED4009");

      // Bold cel-shaded cartoon walnut Y-fork
      ctx.save();
      ctx.fillStyle = "#8C4D2A";
      ctx.strokeStyle = "#0A0401";
      ctx.lineWidth = 4;
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(anchorX - 8, anchorY + 41);
      ctx.lineTo(anchorX - 7, anchorY + 18);
      ctx.quadraticCurveTo(anchorX - 18, anchorY + 10, anchorX - forkW - 5, forkTopY - 4);
      ctx.quadraticCurveTo(anchorX - forkW - 1, forkTopY - 12, anchorX - forkW + 6, forkTopY - 6);
      ctx.quadraticCurveTo(anchorX - 10, anchorY + 4, anchorX, anchorY + 8);
      ctx.quadraticCurveTo(anchorX + 10, anchorY + 4, anchorX + forkW - 6, forkTopY - 6);
      ctx.quadraticCurveTo(anchorX + forkW + 1, forkTopY - 12, anchorX + forkW + 5, forkTopY - 4);
      ctx.quadraticCurveTo(anchorX + 18, anchorY + 10, anchorX + 7, anchorY + 18);
      ctx.lineTo(anchorX + 8, anchorY + 41);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Flat cel-shaded highlight facet on left arm
      ctx.strokeStyle = "#BA7042";
      ctx.lineWidth = 2.6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(anchorX - forkW + 1.5, forkTopY - 1);
      ctx.quadraticCurveTo(anchorX - 11, anchorY + 9, anchorX - 4.5, anchorY + 18);
      ctx.stroke();

      // Chunky comic leather wrap bands
      for (let w = 0; w < 3; w++) {
        const wy = anchorY + 21 + w * 6.5;
        ctx.fillStyle = w % 2 === 0 ? "#4D2614" : "#61321B";
        ctx.strokeStyle = "#0A0401";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(anchorX - 8, wy, 16, 5.2, 2.5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#FFAE38";
        ctx.beginPath();
        ctx.arc(anchorX - 4, wy + 2.6, 1.2, 0, Math.PI * 2);
        ctx.arc(anchorX + 4, wy + 2.6, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Chunky amber fork-tip collars
      ctx.fillStyle = "#FFAE38";
      ctx.strokeStyle = "#0A0401";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(anchorX - forkW - 4, forkTopY - 2, 8.5, 4.5, 2);
      ctx.roundRect(anchorX + forkW - 4.5, forkTopY - 2, 8.5, 4.5, 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Cartoon fireball + inked pouch
      const ballR = 17 + powerRatio * 4;
      drawFireball(ctx, pullX, pullY, ballR, Math.sin(performance.now() * 0.012));
      ctx.save();
      ctx.strokeStyle = "#0A0401";
      ctx.lineWidth = 5.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(pullX, pullY + 1, ballR * 0.96, 0.35, Math.PI - 0.35);
      ctx.stroke();
      ctx.strokeStyle = "#5C321C";
      ctx.lineWidth = 2.8;
      ctx.stroke();
      ctx.restore();

      // Front elastic band
      drawBand(anchorX - forkW, forkTopY, pullX, pullY, "#FFAE38");

      if (showHint) {
        ctx.save();
        ctx.font = "900 12px Inter, sans-serif";
        ctx.textAlign = "center";
        ctx.lineWidth = 5;
        ctx.strokeStyle = "#0A0401";
        ctx.strokeText("RELEASE!", anchorX, anchorY - 38);
        ctx.fillStyle = "#FFAE38";
        ctx.fillText("RELEASE!", anchorX, anchorY - 38);
        ctx.restore();
      }
    };

    let rafId = 0;
    let lastNow = performance.now();

    const tick = (now) => {
      rafId = requestAnimationFrame(tick);
      const rawDt = Math.min((now - lastNow) / 1000, 0.05);
      lastNow = now;
      const dt = hitStop > 0 ? 0 : rawDt;
      if (hitStop > 0) hitStop -= rawDt;

      if (mode === "windup") {
        const wT = Math.min(1, (now - windupStart) / 260);
        const eased = 1 - Math.pow(1 - wT, 3);
        sling.pullX = sling.anchorX + (sling.pullTargetX - sling.anchorX) * eased;
        sling.pullY = sling.anchorY + (sling.pullTargetY - sling.anchorY) * eased;
        const target = getLogoCenterScreen();
        const flightTime = 0.6;
        const vx = (target.x - sling.pullX) / flightTime;
        const vy = (target.y - sling.pullY - 0.5 * GRAVITY * flightTime * flightTime) / flightTime;
        sling.velX = vx;
        sling.velY = vy;
        sling.powerRatio = eased * 0.9;
        if (wT >= 1) launchWithVelocity(sling.pullX, sling.pullY, vx, vy, targetHref);
      }

      let shakeX = 0;
      let shakeY = 0;
      if (shakeAmt > 0.2) {
        shakeX = (Math.random() - 0.5) * shakeAmt;
        shakeY = (Math.random() - 0.5) * shakeAmt;
        shakeAmt *= Math.pow(0.035, rawDt);
      } else {
        shakeAmt = 0;
      }

      if (mode === "flying" && dt > 0) {
        ball.vy += GRAVITY * dt;
        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;

        for (let i = 0; i < 6; i++) {
          spawnFire(
            ball.x + (Math.random() - 0.5) * 14,
            ball.y + (Math.random() - 0.5) * 14,
            -ball.vx * 0.08 + (Math.random() - 0.5) * 65,
            -ball.vy * 0.08 - Math.random() * 55,
            9 + Math.random() * 17,
            0.26 + Math.random() * 0.3,
            i < 2
          );
        }

        const bounds = getLogoScreenBounds();
        const hitPad = 14;
        const hitLogo =
          ball.x >= bounds.minX - hitPad &&
          ball.x <= bounds.maxX + hitPad &&
          ball.y >= bounds.minY - hitPad &&
          ball.y <= bounds.maxY + hitPad;

        if (hitLogo) {
          explodeLogo(ball.x, ball.y);
        } else {
          const edgePad = 22;
          const hitLeft = ball.x <= edgePad && ball.vx < 0;
          const hitRight = ball.x >= vw - edgePad && ball.vx > 0;
          const hitTop = ball.y <= edgePad && ball.vy < 0;
          const hitBottom = ball.y >= vh - edgePad && ball.vy > 0;

          if (ball.bounces < 1 && (hitLeft || hitRight || hitTop || hitBottom)) {
            ball.bounces += 1;
            ball.x = THREE.MathUtils.clamp(ball.x, edgePad, vw - edgePad);
            ball.y = THREE.MathUtils.clamp(ball.y, edgePad, vh - edgePad);

            const target = getLogoCenterScreen();
            const dist = Math.hypot(target.x - ball.x, target.y - ball.y);
            const flightTime = THREE.MathUtils.clamp(dist / 980, 0.42, 0.72);
            ball.vx = (target.x - ball.x) / flightTime;
            ball.vy = (target.y - ball.y - 0.5 * GRAVITY * flightTime * flightTime) / flightTime;

            shakeAmt = Math.max(shakeAmt, 9);
            shockwaves.push({
              x: ball.x,
              y: ball.y,
              r: 8,
              maxR: 78,
              life: 0.28,
              maxLife: 0.28,
            });
            for (let i = 0; i < 16; i++) {
              const a = Math.random() * Math.PI * 2;
              const spd = 80 + Math.random() * 220;
              spawnFire(
                ball.x,
                ball.y,
                Math.cos(a) * spd,
                Math.sin(a) * spd,
                6 + Math.random() * 10,
                0.22 + Math.random() * 0.24,
                i % 2 === 0
              );
            }
          } else if (ball.y > vh + 140 || ball.x < -180 || ball.x > vw + 180) {
            const fallback = getLogoCenterScreen();
            explodeLogo(fallback.x, fallback.y);
          }
        }
      }

      if (mode === "exploding") {
        if (dt > 0) {
          const sinceImpact = (now - impactTime) / 1000;
          const stepCubes = (cubes, instMesh) => {
            for (const c of cubes) {
              if (!c.hit) {
                if (c.rim && sinceImpact < 0.22) {
                  const j = (1 - sinceImpact / 0.22) * 0.032;
                  dummy.position.set(
                    c.restPos.x + (Math.random() - 0.5) * j,
                    c.restPos.y + (Math.random() - 0.5) * j,
                    c.restPos.z
                  );
                } else {
                  dummy.position.copy(c.restPos);
                }
                dummy.rotation.set(0, 0, 0);
                dummy.scale.setScalar(c.scale);
                dummy.updateMatrix();
                instMesh.setMatrixAt(c.idx, dummy.matrix);
                continue;
              }

              if (!c.released) {
                if (sinceImpact >= c.delay) {
                  c.released = true;
                } else {
                  dummy.position.set(
                    c.restPos.x + (Math.random() - 0.5) * 0.03,
                    c.restPos.y + (Math.random() - 0.5) * 0.03,
                    c.restPos.z
                  );
                  dummy.rotation.set(0, 0, 0);
                  dummy.scale.setScalar(c.scale);
                  dummy.updateMatrix();
                  instMesh.setMatrixAt(c.idx, dummy.matrix);
                  continue;
                }
              }

              c.vel.multiplyScalar(Math.pow(0.84, dt));
              c.vel.y -= 13.8 * dt;
              c.pos.addScaledVector(c.vel, dt);
              c.rot.x += c.angVel.x * dt;
              c.rot.y += c.angVel.y * dt;
              c.rot.z += c.angVel.z * dt;

              if (c.pos.y < -3.35 && c.vel.y < 0) {
                c.pos.y = -3.35;
                c.vel.y *= -0.38;
                c.vel.x *= 0.72;
                c.vel.z *= 0.72;
                c.angVel.multiplyScalar(0.65);
              }

              dummy.position.copy(c.pos);
              dummy.rotation.copy(c.rot);
              dummy.scale.setScalar(c.scale);
              dummy.updateMatrix();
              instMesh.setMatrixAt(c.idx, dummy.matrix);
            }
            instMesh.instanceMatrix.needsUpdate = true;
          };

          stepCubes(orangeCubes, orangeCubesMesh);
          stepCubes(whiteCubes, whiteCubesMesh);

          if (Math.random() < 0.85) {
            spawnFire(
              ball.hitX + (Math.random() - 0.5) * 26,
              ball.hitY + (Math.random() - 0.5) * 20,
              (Math.random() - 0.5) * 70,
              -45 - Math.random() * 110,
              10 + Math.random() * 16,
              0.28 + Math.random() * 0.28,
              Math.random() > 0.4
            );
          }
        }

        if (!burnTriggered && now - impactTime > 1150) {
          burnTriggered = true;
          triggerBurnRef.current?.(targetHref, ball.hitX, ball.hitY);
        }
      }

      camera.position.set(shakeX * 0.022, -shakeY * 0.022, baseCamZ);
      renderer.render(scene, camera);

      if (oCtx) {
        oCtx.save();
        oCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        oCtx.clearRect(0, 0, vw, vh);

        if (shakeAmt > 0.2) oCtx.translate(shakeX, shakeY);

        if (mode === "aiming" || mode === "windup") {
          drawSlingshotRig(
            oCtx,
            sling.anchorX,
            sling.anchorY,
            sling.pullX,
            sling.pullY,
            sling.velX,
            sling.velY,
            sling.powerRatio,
            mode === "aiming"
          );
        }

        // Bold cartoon shockwaves
        for (let i = shockwaves.length - 1; i >= 0; i--) {
          const sw = shockwaves[i];
          sw.life -= rawDt;
          if (sw.life <= 0) {
            shockwaves.splice(i, 1);
            continue;
          }
          const t = 1 - sw.life / sw.maxLife;
          const rad = sw.r + (sw.maxR - sw.r) * (1 - Math.pow(1 - t, 3));
          oCtx.save();
          oCtx.globalAlpha = 1 - t;
          oCtx.strokeStyle = "#0A0401";
          oCtx.lineWidth = 10 * (1 - t) + 3;
          oCtx.beginPath();
          oCtx.arc(sw.x, sw.y, rad, 0, Math.PI * 2);
          oCtx.stroke();
          oCtx.strokeStyle = "#FFAE38";
          oCtx.lineWidth = 5 * (1 - t) + 1.5;
          oCtx.stroke();
          oCtx.restore();
        }

        if (mode === "flying") drawFireball(oCtx, ball.x, ball.y, 19, Math.sin(now * 0.025));
        if (mode === "exploding") drawFireball(oCtx, ball.hitX, ball.hitY, 16, Math.sin(now * 0.02));

        // Inked comic puff & spark circles
        for (let i = fireParticles.length - 1; i >= 0; i--) {
          const fp = fireParticles[i];
          fp.life -= rawDt;
          if (fp.life <= 0) {
            fireParticles.splice(i, 1);
            continue;
          }
          fp.x += fp.vx * rawDt;
          fp.y += fp.vy * rawDt;
          fp.vy -= 28 * rawDt;
          fp.vx *= 0.96;

          const a = fp.life / fp.maxLife;
          const r = Math.max(2, fp.size * a * 0.85);
          oCtx.fillStyle = fp.hot ? "#FFAE38" : "#ED4009";
          oCtx.strokeStyle = "#0A0401";
          oCtx.lineWidth = 2.4;
          oCtx.beginPath();
          oCtx.arc(fp.x, fp.y, r, 0, Math.PI * 2);
          oCtx.fill();
          oCtx.stroke();
        }

        // Bold comic BOOM! word at impact spot
        if (mode === "exploding") {
          const age = (now - impactTime) / 1000;
          if (age < 0.75) {
            const pop = age < 0.14 ? 0.55 + (age / 0.14) * 0.6 : 1.08;
            oCtx.save();
            oCtx.translate(ball.hitX, ball.hitY - 26 - age * 28);
            oCtx.rotate(-0.14);
            oCtx.scale(pop, pop);
            oCtx.globalAlpha = Math.min(1, (0.75 - age) / 0.25);
            oCtx.font = "900 32px Inter, sans-serif";
            oCtx.textAlign = "center";
            oCtx.lineWidth = 9;
            oCtx.strokeStyle = "#0A0401";
            oCtx.lineJoin = "round";
            oCtx.strokeText("BOOM!", 0, 0);
            oCtx.fillStyle = "#FFAE38";
            oCtx.fillText("BOOM!", 0, 0);
            oCtx.restore();
          }
        }

        if (flashAlpha > 0.01) {
          oCtx.globalCompositeOperation = "screen";
          oCtx.fillStyle = `rgba(255, 196, 108, ${flashAlpha * 0.34})`;
          oCtx.fillRect(0, 0, vw, vh);
          flashAlpha *= Math.pow(0.012, rawDt);
        }

        oCtx.restore();
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("resize", updateSize);
      unregister?.();

      loadedGeos.forEach((g) => g.dispose());
      loadedMats.forEach((m) => m.dispose());
      comicDisposables.forEach((d) => d.dispose?.());
      envTarget.dispose();
      cubeGeo.dispose();
      orangeCubeMat.dispose();
      whiteCubeMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [registerHeroApi]);

  return (
    <>
      <div
        ref={containerRef}
        className={`relative w-full h-full select-none pointer-events-none ${className}`}
        aria-label="THE MAIN 3D logo"
      />
      <canvas
        ref={overlayRef}
        aria-hidden="true"
        className="fixed inset-0 z-[95] pointer-events-none"
      />
    </>
  );
}
