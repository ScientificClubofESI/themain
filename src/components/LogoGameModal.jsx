"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X, RotateCcw, Star, ArrowUpRight, ListOrdered } from "lucide-react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { useBurnTransition } from "./BurnTransition";
import { applyComicToonStyle } from "@/lib/comicToon";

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

const GRAVITY = 1080;
const BEST_KEY = "themain_logo_game_best";
const BOARD_KEY = "themain_logo_game_leaderboard";
const PLAYER_NAME_KEY = "themain_logo_game_player";
const CLEAR_TARGET = 88;

const DEFAULT_LEADERBOARD = [
  { id: "seed-1", name: "Amine", score: 11850, shots: 2, pct: 96 },
  { id: "seed-2", name: "Lina", score: 10920, shots: 3, pct: 93 },
  { id: "seed-3", name: "Yacine", score: 9640, shots: 4, pct: 91 },
  { id: "seed-4", name: "Sara", score: 8780, shots: 5, pct: 89 },
  { id: "seed-5", name: "Mehdi", score: 7450, shots: 6, pct: 88 },
];

function loadLeaderboard() {
  try {
    const raw = localStorage.getItem(BOARD_KEY);
    if (!raw) return DEFAULT_LEADERBOARD;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_LEADERBOARD;
    return parsed
      .filter((entry) => entry && typeof entry.name === "string" && Number.isFinite(entry.score))
      .sort((a, b) => b.score - a.score || a.shots - b.shots)
      .slice(0, 8);
  } catch {
    return DEFAULT_LEADERBOARD;
  }
}

function createStageShadowTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(256, 64, 12, 256, 64, 240);
  g.addColorStop(0, "rgba(0, 0, 0, 0.55)");
  g.addColorStop(0.42, "rgba(237, 64, 9, 0.14)");
  g.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

export default function LogoGameModal({ onClose }) {
  const arenaRef = useRef(null);
  const hostRef = useRef(null);
  const overlayRef = useRef(null);
  const burn = useBurnTransition();
  const resetFnRef = useRef(null);

  const [shots, setShots] = useState(0);
  const [destroyedPct, setDestroyedPct] = useState(0);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => {
    try {
      return Number(localStorage.getItem(BEST_KEY) || 0);
    } catch {
      return 0;
    }
  });
  const [leaderboard, setLeaderboard] = useState(() => loadLeaderboard());
  const [playerName, setPlayerName] = useState(() => {
    try {
      return localStorage.getItem(PLAYER_NAME_KEY) || "";
    } catch {
      return "";
    }
  });
  const [savedRunId, setSavedRunId] = useState(null);
  const [showBoardMobile, setShowBoardMobile] = useState(false);
  const [ammo, setAmmo] = useState("fireball");
  const [cleared, setCleared] = useState(false);

  const ammoRef = useRef(ammo);
  useEffect(() => {
    ammoRef.current = ammo;
  }, [ammo]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const handleRestart = useCallback(() => {
    setShots(0);
    setDestroyedPct(0);
    setScore(0);
    setCleared(false);
    setSavedRunId(null);
    resetFnRef.current?.();
  }, []);

  const handleSaveScore = useCallback(
    (e) => {
      e?.preventDefault?.();
      if (savedRunId || score <= 0) return;
      const cleanName = (playerName.trim() || "Player").slice(0, 16);
      const runId = `user-${Date.now()}`;
      const newEntry = {
        id: runId,
        name: cleanName,
        score,
        shots,
        pct: destroyedPct,
        isUser: true,
      };
      setLeaderboard((prev) => {
        const next = [...prev, newEntry]
          .sort((a, b) => b.score - a.score || a.shots - b.shots)
          .slice(0, 8);
        try {
          localStorage.setItem(BOARD_KEY, JSON.stringify(next));
          localStorage.setItem(PLAYER_NAME_KEY, cleanName);
        } catch {
          // ignore storage errors
        }
        return next;
      });
      setSavedRunId(runId);
    },
    [playerName, score, shots, destroyedPct, savedRunId]
  );

  const handleRegister = useCallback(() => {
    onClose?.();
    burn?.triggerBurn?.("/register", window.innerWidth / 2, window.innerHeight / 2);
  }, [onClose, burn]);

  useEffect(() => {
    const arena = arenaRef.current;
    const host = hostRef.current;
    const overlayCanvas = overlayRef.current;
    if (!arena || !host || !overlayCanvas) return;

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
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    if ("environmentIntensity" in scene) scene.environmentIntensity = 0.65;
    roomEnv.dispose();
    pmrem.dispose();

    scene.add(new THREE.AmbientLight("#e8ecf5", 0.25));
    const keyLight = new THREE.DirectionalLight("#ffffff", 2.1);
    keyLight.position.set(-2.5, 5.5, 9.0);
    scene.add(keyLight);
    const sideFill = new THREE.DirectionalLight("#d8e0ef", 0.9);
    sideFill.position.set(6.5, 5.5, 3.0);
    scene.add(sideFill);

    const shadowTex = createStageShadowTexture();
    const floorGeo = new THREE.PlaneGeometry(11.5, 3.4);
    const floorMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.9,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.set(1.1, -2.35, 0);
    scene.add(floorMesh);

    const logoGroup = new THREE.Group();
    logoGroup.rotation.order = "YXZ";
    scene.add(logoGroup);

    const solidGroup = new THREE.Group();
    logoGroup.add(solidGroup);

    let disposed = false;
    const loadedGeos = [];
    const loadedMats = [];
    const comicDisposables = [];
    new GLTFLoader().load("/themain-logo.glb", (gltf) => {
      if (disposed) return;
      const model = gltf.scene;
      model.rotation.x = Math.PI / 2;
      applyComicToonStyle(model, loadedGeos, loadedMats, comicDisposables);
      solidGroup.add(model);
    });

    const orangeCubeMat = new THREE.MeshToonMaterial({
      color: "#ed4009",
    });
    const whiteCubeMat = new THREE.MeshToonMaterial({
      color: "#f5ece2",
    });

    const svgData = new SVGLoader().parse(LOGO_SVG);
    const pointInPoly = (px, py, pts) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i].x, yi = pts[i].y;
        const xj = pts[j].x, yj = pts[j].y;
        if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi) {
          inside = !inside;
        }
      }
      return inside;
    };

    const svgScale = 7.0 / 800;
    const halfSvgW = 3.5;
    const halfSvgH = (180 * svgScale) / 2;
    const gridStep = 16.0;
    const voxelSamples = [];

    svgData.paths.forEach((path, pathIdx) => {
      const fill = path.userData.style?.fill || path.color?.getStyle?.() || "#FFFFFF";
      const isOrange = fill.toLowerCase().includes("ed4009");
      const isSmallThe = pathIdx === 4 || pathIdx === 5 || pathIdx === 6;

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
      const pairs = [];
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
        pairs.push({ outer: outer.pts, holes, minX: outer.minX, maxX: outer.maxX, minY: outer.minY, maxY: outer.maxY });
      }

      const zLayers = isOrange ? [-0.26, 0.0, 0.26] : isSmallThe ? [0.16] : [-0.13, 0.13];
      for (const sp of pairs) {
        for (let sx = sp.minX + gridStep * 0.5; sx < sp.maxX; sx += gridStep) {
          for (let sy = sp.minY + gridStep * 0.5; sy < sp.maxY; sy += gridStep) {
            if (!pointInPoly(sx, sy, sp.outer)) continue;
            if (sp.holes.some((h) => pointInPoly(sx, sy, h))) continue;
            for (const sz of zLayers) {
              voxelSamples.push({ x: sx * svgScale - halfSvgW, y: halfSvgH - sy * svgScale, z: sz, isOrange });
            }
          }
        }
      }
    });

    const cubeSize = gridStep * svgScale * 0.94;
    const cubeGeo = new THREE.BoxGeometry(cubeSize, cubeSize, cubeSize * 1.12);
    const orangeSamples = voxelSamples.filter((v) => v.isOrange);
    const whiteSamples = voxelSamples.filter((v) => !v.isOrange);
    const totalCubes = orangeSamples.length + whiteSamples.length;

    const orangeMesh = new THREE.InstancedMesh(cubeGeo, orangeCubeMat, Math.max(1, orangeSamples.length));
    const whiteMesh = new THREE.InstancedMesh(cubeGeo, whiteCubeMat, Math.max(1, whiteSamples.length));
    orangeMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    whiteMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    const cubeGroup = new THREE.Group();
    cubeGroup.visible = false;
    cubeGroup.add(orangeMesh, whiteMesh);
    logoGroup.add(cubeGroup);

    const dummy = new THREE.Object3D();
    const makeCubeList = (samples, mesh) =>
      samples.map((s, idx) => {
        const restPos = new THREE.Vector3(s.x, s.y, s.z);
        dummy.position.copy(restPos);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        mesh.setMatrixAt(idx, dummy.matrix);
        return {
          idx,
          restPos,
          pos: restPos.clone(),
          rot: new THREE.Euler(0, 0, 0),
          vel: new THREE.Vector3(),
          angVel: new THREE.Vector3(),
          fallen: false,
          shudder: 0,
          scale: 0.92 + Math.random() * 0.14,
        };
      });

    const orangeCubes = makeCubeList(orangeSamples, orangeMesh);
    const whiteCubes = makeCubeList(whiteSamples, whiteMesh);
    const allCubes = [...orangeCubes, ...whiteCubes];
    orangeMesh.instanceMatrix.needsUpdate = true;
    whiteMesh.instanceMatrix.needsUpdate = true;

    let aw = Math.max(arena.clientWidth, 320);
    let ah = Math.max(arena.clientHeight, 320);
    let isCompact = aw < 620;
    let baseCamZ = 12;

    const getAnchor = () => ({
      x: isCompact ? aw * 0.5 : Math.max(92, aw * 0.17),
      y: isCompact ? ah * 0.78 : ah * 0.7,
    });

    const updateSize = () => {
      const rect = arena.getBoundingClientRect();
      aw = Math.max(rect.width, 300);
      ah = Math.max(rect.height, 260);
      isCompact = aw < 620;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      overlayCanvas.width = Math.floor(aw * dpr);
      overlayCanvas.height = Math.floor(ah * dpr);
      overlayCanvas.style.width = `${aw}px`;
      overlayCanvas.style.height = `${ah}px`;

      const aspect = aw / Math.max(ah, 1);
      camera.aspect = aspect;
      const vFov = (camera.fov * Math.PI) / 180;
      const tanV = Math.tan(vFov / 2);
      const tanH = tanV * aspect;

      const fitW = (isCompact ? 4.4 : 5.4) / Math.max(tanH, 0.12);
      const fitH = (isCompact ? 3.8 : 2.9) / Math.max(tanV, 0.12);
      baseCamZ = THREE.MathUtils.clamp(Math.max(fitW, fitH), 9.6, 26.0);
      camera.position.set(0, 0, baseCamZ);
      camera.updateProjectionMatrix();

      logoGroup.rotation.set(isCompact ? 0.18 : 0.24, isCompact ? -0.26 : -0.34, -0.08);
      logoGroup.position.set(isCompact ? 0 : 1.15, isCompact ? 1.05 : 0.22, 0);
      floorMesh.position.set(isCompact ? 0 : 1.15, -2.35, 0);

      renderer.setPixelRatio(dpr);
      renderer.setSize(aw, ah);
    };
    updateSize();

    const ro = new ResizeObserver(updateSize);
    ro.observe(arena);

    let shotCount = 0;
    let totalScore = 0;
    let destroyedCount = 0;
    let isCleared = false;
    let dragging = false;
    let ballState = "ready";
    let shakeAmt = 0;
    let hitStop = 0;
    let flashAlpha = 0;

    const ball = { x: 0, y: 0, vx: 0, vy: 0, isMeteor: false, bounces: 0 };
    const fireParticles = [];
    const shockwaves = [];
    const comicWords = [];
    const projVec = new THREE.Vector3();

    const resetGame = () => {
      shotCount = 0;
      totalScore = 0;
      destroyedCount = 0;
      isCleared = false;
      ballState = "ready";
      dragging = false;
      solidGroup.visible = true;
      cubeGroup.visible = false;
      for (const c of allCubes) {
        c.pos.copy(c.restPos);
        c.rot.set(0, 0, 0);
        c.vel.set(0, 0, 0);
        c.angVel.set(0, 0, 0);
        c.fallen = false;
        c.shudder = 0;
      }
      const sync = (list, mesh) => {
        for (const c of list) {
          dummy.position.copy(c.restPos);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.setScalar(c.scale);
          dummy.updateMatrix();
          mesh.setMatrixAt(c.idx, dummy.matrix);
        }
        mesh.instanceMatrix.needsUpdate = true;
      };
      sync(orangeCubes, orangeMesh);
      sync(whiteCubes, whiteMesh);
      fireParticles.length = 0;
      shockwaves.length = 0;
      comicWords.length = 0;
    };
    resetFnRef.current = resetGame;

    const spawnFire = (x, y, vx, vy, size, life, hot = true) => {
      if (fireParticles.length > 260) return;
      fireParticles.push({ x, y, vx, vy, size, life, maxLife: life, hot });
    };

    const projectLocalToArena = (v) => {
      logoGroup.updateMatrixWorld(true);
      projVec.copy(v).applyMatrix4(logoGroup.matrixWorld).project(camera);
      return {
        x: (projVec.x * 0.5 + 0.5) * aw,
        y: (-projVec.y * 0.5 + 0.5) * ah,
      };
    };

    const triggerBlast = (hx, hy) => {
      const isMeteor = ball.isMeteor;
      const hitRadiusPx = isMeteor ? 172 : 115;
      const blastWorld = isMeteor ? 2.15 : 1.38;

      if (solidGroup.visible) {
        solidGroup.visible = false;
        cubeGroup.visible = true;
      }

      const impactDirX = THREE.MathUtils.clamp(ball.vx / 680, -1.6, 1.8);
      const impactDirY = THREE.MathUtils.clamp(-ball.vy / 720, -1.1, 1.4);

      let newlyKnocked = 0;
      let hitAny = false;
      const hitXs = [];
      const hitYs = [];

      for (const c of allCubes) {
        if (c.fallen) continue;
        const sc = projectLocalToArena(c.restPos);
        const dp = Math.hypot(sc.x - hx, sc.y - hy);
        if (dp <= hitRadiusPx) {
          hitAny = true;
          c.fallen = true;
          newlyKnocked++;
          hitXs.push(sc.x);
          hitYs.push(sc.y);

          const nx = (sc.x - hx) / Math.max(dp, 14);
          const ny = (hy - sc.y) / Math.max(dp, 14);
          const falloff = Math.pow(1 - dp / hitRadiusPx, 0.7);
          const force = (isMeteor ? 9.4 : 6.8) * (0.42 + 0.58 * falloff);
          c.vel.set(
            nx * force * 0.68 + impactDirX * (isMeteor ? 3.2 : 2.3) + (Math.random() - 0.5) * 1.8,
            ny * force * 0.42 + impactDirY * 1.1 + 1.2 + Math.random() * 1.8,
            (Math.random() - 0.18) * (isMeteor ? 6.0 : 4.2) + 1.0
          );
          c.angVel.set(
            (Math.random() - 0.5) * (isMeteor ? 14 : 11),
            (Math.random() - 0.5) * (isMeteor ? 14 : 11),
            (Math.random() - 0.5) * (isMeteor ? 14 : 11)
          );
        } else if (dp <= hitRadiusPx * 1.4) {
          c.shudder = 0.28;
        }
      }

      if (hitXs.length > 0) {
        const minHitX = Math.min(...hitXs) - 18;
        const maxHitX = Math.max(...hitXs) + 18;
        const avgHitY = hitYs.reduce((a, b) => a + b, 0) / hitYs.length;
        for (const c of allCubes) {
          if (c.fallen) continue;
          const sc = projectLocalToArena(c.restPos);
          if (
            sc.x >= minHitX &&
            sc.x <= maxHitX &&
            sc.y < avgHitY - 10 &&
            sc.y > avgHitY - (isMeteor ? 165 : 95)
          ) {
            if (Math.random() < (isMeteor ? 0.8 : 0.55)) {
              c.fallen = true;
              newlyKnocked++;
              c.vel.set(
                impactDirX * 0.8 + (Math.random() - 0.5) * 1.5,
                0.2 + Math.random() * 0.9,
                (Math.random() - 0.3) * 2.2
              );
              c.angVel.set(
                (Math.random() - 0.5) * 8,
                (Math.random() - 0.5) * 8,
                (Math.random() - 0.5) * 8
              );
            }
          }
        }
      }

      if (hitAny || newlyKnocked > 0) {
        hitStop = isMeteor ? 0.075 : 0.048;
        shakeAmt = isMeteor ? 26 : 16;
        flashAlpha = isMeteor ? 0.44 : 0.28;
        destroyedCount += newlyKnocked;
        totalScore += newlyKnocked * (isMeteor ? 18 : 25);
        const pct = Math.min(100, Math.round((destroyedCount / Math.max(1, totalCubes)) * 100));

        if (pct >= CLEAR_TARGET && !isCleared) {
          isCleared = true;
          const bonus = shotCount <= 3 ? 600 : shotCount <= 6 ? 300 : 120;
          totalScore += bonus;
          setCleared(true);
          for (let i = 0; i < 110; i++) {
            const a = Math.random() * Math.PI * 2;
            const s = 120 + Math.random() * 520;
            spawnFire(aw * 0.56, ah * 0.44, Math.cos(a) * s, Math.sin(a) * s - 110, 8 + Math.random() * 14, 0.7 + Math.random() * 0.65, Math.random() > 0.35);
          }
        }

        setDestroyedPct(pct);
        setScore(totalScore);

        if (totalScore > 0) {
          setBest((prev) => {
            if (totalScore > prev) {
              try {
                localStorage.setItem(BEST_KEY, String(totalScore));
              } catch {
                // ignore storage errors
              }
              return totalScore;
            }
            return prev;
          });
        }
      }

      shockwaves.push({ x: hx, y: hy, r: 14, maxR: isMeteor ? 210 : 140, life: 0.36, maxLife: 0.36, isMeteor });

      if (hitAny || newlyKnocked > 0) {
        const pool = isMeteor ? ["KABOOM!", "CRASH!", "MEGA!"] : ["BOOM!", "SMASH!", "POW!", "CRACK!"];
        comicWords.push({
          x: hx,
          y: hy - 14,
          text: pool[Math.floor(Math.random() * pool.length)],
          color: isMeteor ? "#FFAE38" : "#FFF5E8",
          rot: (Math.random() - 0.5) * 0.36,
          life: 0.78,
          maxLife: 0.78,
        });
      }

      const burstCount = isMeteor ? 42 : 28;
      for (let i = 0; i < burstCount; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 70 + Math.random() * (isMeteor ? 440 : 320);
        spawnFire(hx, hy, Math.cos(a) * spd, Math.sin(a) * spd - 50, blastWorld * 4.5 + Math.random() * 8, 0.38 + Math.random() * 0.32, Math.random() > 0.38);
      }

      ballState = "ready";
    };

    const getLocalPos = (e) => {
      const rect = overlayCanvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    const handlePointerDown = (e) => {
      if (ballState !== "ready" || isCleared || e.button !== 0) return;
      const p = getLocalPos(e);
      const anchor = getAnchor();
      if (Math.hypot(p.x - anchor.x, p.y - anchor.y) > 135) return;
      dragging = true;
      ball.isMeteor = ammoRef.current === "meteor";
      ball.x = p.x;
      ball.y = p.y;
      overlayCanvas.setPointerCapture?.(e.pointerId);
    };

    const handlePointerMove = (e) => {
      if (!dragging) return;
      const p = getLocalPos(e);
      const anchor = getAnchor();
      const dx = p.x - anchor.x;
      const dy = p.y - anchor.y;
      const maxPull = Math.min(185, Math.min(aw, ah) * 0.3);
      const dist = Math.hypot(dx, dy);
      const clamped = Math.min(dist, maxPull);
      const a = Math.atan2(dy, dx);
      ball.x = anchor.x + Math.cos(a) * clamped;
      ball.y = anchor.y + Math.sin(a) * clamped;
      const power = isCompact ? 8.1 : 8.8;
      ball.vx = (anchor.x - ball.x) * power;
      ball.vy = (anchor.y - ball.y) * power;
    };

    const handlePointerUp = (e) => {
      if (!dragging) return;
      dragging = false;
      overlayCanvas.releasePointerCapture?.(e.pointerId);
      const anchor = getAnchor();
      if (Math.hypot(anchor.x - ball.x, anchor.y - ball.y) < 28) return;
      ball.bounces = 0;
      ballState = "flying";
      shotCount += 1;
      setShots(shotCount);
    };

    overlayCanvas.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);

    const drawFireball = (ctx, x, y, r, pulse, isMeteor) => {
      ctx.save();
      ctx.translate(x, y);

      if (isMeteor) {
        // Inked jagged comic flame crown behind meteor
        const spikes = 9;
        ctx.fillStyle = "#ED4009";
        ctx.strokeStyle = "#0A0401";
        ctx.lineWidth = 3.5;
        ctx.lineJoin = "round";
        ctx.beginPath();
        for (let i = 0; i < spikes * 2; i++) {
          const ang = (i / (spikes * 2)) * Math.PI * 2 + pulse * 0.4;
          const rad = i % 2 === 0 ? r * 1.48 : r * 0.96;
          const px = Math.cos(ang) * rad;
          const py = Math.sin(ang) * rad;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Bold cel-shaded asteroid body
        ctx.fillStyle = "#3E302C";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Flat highlight crescent
        ctx.fillStyle = "#62504A";
        ctx.beginPath();
        ctx.arc(-r * 0.16, -r * 0.18, r * 0.62, Math.PI * 0.95, Math.PI * 1.9);
        ctx.fill();

        // Chunky cartoon lava fissures
        ctx.strokeStyle = "#FFAE38";
        ctx.lineWidth = 3.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-r * 0.55, -r * 0.15);
        ctx.lineTo(-r * 0.08, r * 0.18);
        ctx.lineTo(r * 0.52, -r * 0.25);
        ctx.moveTo(-r * 0.08, r * 0.18);
        ctx.lineTo(r * 0.2, r * 0.64);
        ctx.stroke();
      } else {
        // Cartoon jagged orange flame spikes with thick ink outline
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

        // Bold cel-shaded amber fireball body
        ctx.fillStyle = "#FFAE38";
        ctx.lineWidth = 3.6;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Cream cartoon shine dot
        ctx.fillStyle = "#FFF5E8";
        ctx.beginPath();
        ctx.arc(-r * 0.32, -r * 0.36, r * 0.2, 0, Math.PI * 2);
        ctx.fill();

        // Cheeky determined Angry-Birds-style cartoon eyes & brows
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
        ctx.lineTo(r * 0.0, -r * 0.02);
        ctx.lineTo(r * 0.46, -r * 0.18);
        ctx.stroke();
      }

      ctx.restore();
    };

    const drawSlingshot = (ctx, anchor, pullX, pullY, isAiming, isMeteor) => {
      const forkW = 28;
      const forkTopY = anchor.y - 6;

      // Solid comic ground oval shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
      ctx.strokeStyle = "#ED4009";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(anchor.x, anchor.y + 56, 30, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Bold comic-inked dotted trajectory arc
      if (isAiming) {
        for (let i = 1; i <= 18; i++) {
          const t = i * 0.052;
          const px = pullX + ball.vx * t;
          const py = pullY + ball.vy * t + 0.5 * GRAVITY * t * t;
          if (py > ah + 24 || px < -24 || px > aw + 24) break;
          const dotR = Math.max(3, 6.8 - i * 0.22);
          ctx.fillStyle = i % 2 === 0 ? "#FFF5E8" : "#FFAE38";
          ctx.strokeStyle = "#0A0401";
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(px, py, dotR, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }

      // Helper for thick inked elastic bands
      const drawBand = (x1, y1, x2, y2, fill) => {
        ctx.lineCap = "round";
        ctx.strokeStyle = "#0A0401";
        ctx.lineWidth = 10.5;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.strokeStyle = fill;
        ctx.lineWidth = 5.5;
        ctx.stroke();
      };

      // Rear band
      if (isAiming) {
        drawBand(anchor.x + forkW, forkTopY, pullX, pullY, "#ED4009");
      } else {
        drawBand(anchor.x + forkW, forkTopY, anchor.x + 10, anchor.y + 4, "#C73A10");
      }

      // Bold cel-shaded cartoon walnut Y-fork
      ctx.save();
      ctx.fillStyle = "#8C4D2A";
      ctx.strokeStyle = "#0A0401";
      ctx.lineWidth = 4.2;
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(anchor.x - 10, anchor.y + 56);
      ctx.lineTo(anchor.x - 9, anchor.y + 20);
      ctx.quadraticCurveTo(anchor.x - 22, anchor.y + 11, anchor.x - forkW - 6, forkTopY - 6);
      ctx.quadraticCurveTo(anchor.x - forkW - 2, forkTopY - 15, anchor.x - forkW + 8, forkTopY - 7);
      ctx.quadraticCurveTo(anchor.x - 10, anchor.y + 4, anchor.x, anchor.y + 9);
      ctx.quadraticCurveTo(anchor.x + 10, anchor.y + 4, anchor.x + forkW - 8, forkTopY - 7);
      ctx.quadraticCurveTo(anchor.x + forkW + 2, forkTopY - 15, anchor.x + forkW + 6, forkTopY - 6);
      ctx.quadraticCurveTo(anchor.x + 22, anchor.y + 11, anchor.x + 9, anchor.y + 20);
      ctx.lineTo(anchor.x + 10, anchor.y + 56);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Flat cel-shaded highlight facet on left arm
      ctx.strokeStyle = "#BA7042";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(anchor.x - forkW + 2, forkTopY - 2);
      ctx.quadraticCurveTo(anchor.x - 14, anchor.y + 10, anchor.x - 5, anchor.y + 20);
      ctx.stroke();

      // Chunky comic leather wrap bands with amber rivets
      for (let w = 0; w < 3; w++) {
        const wy = anchor.y + 24 + w * 9;
        ctx.fillStyle = w % 2 === 0 ? "#4D2614" : "#61321B";
        ctx.strokeStyle = "#0A0401";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.roundRect(anchor.x - 10, wy, 20, 7, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#FFAE38";
        ctx.beginPath();
        ctx.arc(anchor.x - 5, wy + 3.5, 1.5, 0, Math.PI * 2);
        ctx.arc(anchor.x + 5, wy + 3.5, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Chunky amber fork-tip collars
      ctx.fillStyle = "#FFAE38";
      ctx.strokeStyle = "#0A0401";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(anchor.x - forkW - 5, forkTopY - 3, 10, 6, 2);
      ctx.roundRect(anchor.x + forkW - 5, forkTopY - 3, 10, 6, 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Cartoon fireball / meteor sitting in inked pouch
      if (ballState === "ready") {
        const bx = isAiming ? pullX : anchor.x;
        const by = isAiming ? pullY : anchor.y;
        const r = isMeteor ? 21 : 17;
        drawFireball(ctx, bx, by, r, Math.sin(performance.now() * 0.012), isMeteor);

        ctx.strokeStyle = "#0A0401";
        ctx.lineWidth = 6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(bx, by + 1, r * 0.96, 0.35, Math.PI - 0.35);
        ctx.stroke();
        ctx.strokeStyle = "#5C321C";
        ctx.lineWidth = 3;
        ctx.stroke();
      }

      // Front band
      if (isAiming) {
        drawBand(anchor.x - forkW, forkTopY, pullX, pullY, "#FFAE38");
      } else {
        drawBand(anchor.x - forkW, forkTopY, anchor.x - 10, anchor.y + 4, "#ED4009");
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

      if (ballState === "flying" && dt > 0) {
        ball.vy += GRAVITY * dt;
        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;

        for (let i = 0; i < 5; i++) {
          spawnFire(
            ball.x + (Math.random() - 0.5) * 14,
            ball.y + (Math.random() - 0.5) * 14,
            -ball.vx * 0.07,
            -ball.vy * 0.07 - 40,
            ball.isMeteor ? 18 : 12,
            0.25 + Math.random() * 0.22,
            i < 2
          );
        }

        const hitDist = ball.isMeteor ? 34 : 26;
        let collided = false;
        for (const c of allCubes) {
          if (c.fallen) continue;
          const sc = projectLocalToArena(c.restPos);
          if (Math.hypot(sc.x - ball.x, sc.y - ball.y) < hitDist) {
            collided = true;
            break;
          }
        }

        if (collided) {
          triggerBlast(ball.x, ball.y);
        } else {
          const edgePad = 22;
          const hitLeft = ball.x <= edgePad && ball.vx < 0;
          const hitRight = ball.x >= aw - edgePad && ball.vx > 0;
          const hitTop = ball.y <= edgePad && ball.vy < 0;
          const hitBottom = ball.y >= ah - edgePad && ball.vy > 0;

          if (ball.bounces < 1 && (hitLeft || hitRight || hitTop || hitBottom)) {
            ball.bounces += 1;
            ball.x = THREE.MathUtils.clamp(ball.x, edgePad, aw - edgePad);
            ball.y = THREE.MathUtils.clamp(ball.y, edgePad, ah - edgePad);

            const remaining = allCubes.filter((c) => !c.fallen);
            const target =
              remaining.length > 0
                ? projectLocalToArena(remaining[Math.floor(Math.random() * remaining.length)].restPos)
                : { x: aw * 0.56, y: ah * 0.44 };
            const dist = Math.hypot(target.x - ball.x, target.y - ball.y);
            const flightTime = THREE.MathUtils.clamp(dist / 920, 0.42, 0.72);
            ball.vx = (target.x - ball.x) / flightTime;
            ball.vy = (target.y - ball.y - 0.5 * GRAVITY * flightTime * flightTime) / flightTime;

            shakeAmt = Math.max(shakeAmt, 8);
            shockwaves.push({
              x: ball.x,
              y: ball.y,
              r: 8,
              maxR: 68,
              life: 0.28,
              maxLife: 0.28,
              isMeteor: ball.isMeteor,
            });
            comicWords.push({
              x: THREE.MathUtils.clamp(ball.x, 56, aw - 56),
              y: THREE.MathUtils.clamp(ball.y, 44, ah - 30),
              text: "BOING!",
              color: "#FFAE38",
              rot: (Math.random() - 0.5) * 0.3,
              life: 0.55,
              maxLife: 0.55,
            });
            for (let i = 0; i < 14; i++) {
              const a = Math.random() * Math.PI * 2;
              const spd = 80 + Math.random() * 200;
              spawnFire(
                ball.x,
                ball.y,
                Math.cos(a) * spd,
                Math.sin(a) * spd,
                6 + Math.random() * 8,
                0.22 + Math.random() * 0.22,
                i % 2 === 0
              );
            }
          } else if (ball.y > ah + 80 || ball.x > aw + 120 || ball.x < -120) {
            ballState = "ready";
          }
        }
      }

      if (cubeGroup.visible && dt > 0) {
        const updateList = (list, mesh) => {
          for (const c of list) {
            if (!c.fallen) {
              if (c.shudder > 0) {
                c.shudder -= dt;
                const j = Math.max(0, c.shudder) * 0.14;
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
              mesh.setMatrixAt(c.idx, dummy.matrix);
              continue;
            }
            c.vel.multiplyScalar(Math.pow(0.84, dt));
            c.vel.y -= 13.8 * dt;
            c.pos.addScaledVector(c.vel, dt);
            c.rot.x += c.angVel.x * dt;
            c.rot.y += c.angVel.y * dt;
            c.rot.z += c.angVel.z * dt;
            if (c.pos.y < -2.35 && c.vel.y < 0) {
              c.pos.y = -2.35;
              c.vel.y *= -0.38;
              c.vel.x *= 0.72;
              c.vel.z *= 0.72;
              c.angVel.multiplyScalar(0.65);
            }
            dummy.position.copy(c.pos);
            dummy.rotation.copy(c.rot);
            dummy.scale.setScalar(c.scale);
            dummy.updateMatrix();
            mesh.setMatrixAt(c.idx, dummy.matrix);
          }
          mesh.instanceMatrix.needsUpdate = true;
        };
        updateList(orangeCubes, orangeMesh);
        updateList(whiteCubes, whiteMesh);
      }

      let sx = 0, sy = 0;
      if (shakeAmt > 0.2) {
        sx = (Math.random() - 0.5) * shakeAmt;
        sy = (Math.random() - 0.5) * shakeAmt;
        shakeAmt *= Math.pow(0.03, rawDt);
      } else shakeAmt = 0;

      camera.position.set(sx * 0.022, -sy * 0.022, baseCamZ);
      renderer.render(scene, camera);

      if (oCtx) {
        oCtx.save();
        oCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        oCtx.clearRect(0, 0, aw, ah);
        if (shakeAmt > 0.2) oCtx.translate(sx, sy);

        const anchor = getAnchor();
        drawSlingshot(oCtx, anchor, ball.x, ball.y, dragging, ammoRef.current === "meteor");

        if (ballState === "flying") {
          drawFireball(oCtx, ball.x, ball.y, ball.isMeteor ? 22 : 16, Math.sin(now * 0.025), ball.isMeteor);
        }

        // Bold cartoon starburst shockwaves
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
          oCtx.strokeStyle = sw.isMeteor ? "#ED4009" : "#FFAE38";
          oCtx.lineWidth = 5 * (1 - t) + 1.5;
          oCtx.stroke();
          oCtx.restore();
        }

        // Solid ink-outlined cartoon flame & puff circles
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
          const a = fp.life / fp.maxLife;
          const r = Math.max(2, fp.size * a * 0.9);
          oCtx.fillStyle = fp.hot ? "#FFAE38" : "#ED4009";
          oCtx.strokeStyle = "#0A0401";
          oCtx.lineWidth = 2.4;
          oCtx.beginPath();
          oCtx.arc(fp.x, fp.y, r, 0, Math.PI * 2);
          oCtx.fill();
          oCtx.stroke();
        }

        // Comic action words on impact!
        for (let i = comicWords.length - 1; i >= 0; i--) {
          const cw = comicWords[i];
          cw.life -= rawDt;
          if (cw.life <= 0) {
            comicWords.splice(i, 1);
            continue;
          }
          cw.y -= 36 * rawDt;
          const t = 1 - cw.life / cw.maxLife;
          const pop = t < 0.16 ? 0.55 + (t / 0.16) * 0.6 : 1.05;
          oCtx.save();
          oCtx.translate(cw.x, cw.y);
          oCtx.rotate(cw.rot);
          oCtx.scale(pop, pop);
          oCtx.globalAlpha = Math.min(1, cw.life / 0.3);
          oCtx.font = "900 28px Inter, sans-serif";
          oCtx.textAlign = "center";
          oCtx.lineWidth = 8;
          oCtx.strokeStyle = "#0A0401";
          oCtx.lineJoin = "round";
          oCtx.strokeText(cw.text, 0, 0);
          oCtx.fillStyle = cw.color;
          oCtx.fillText(cw.text, 0, 0);
          oCtx.restore();
        }

        if (flashAlpha > 0.01) {
          oCtx.globalCompositeOperation = "screen";
          oCtx.fillStyle = `rgba(255,196,108,${flashAlpha * 0.3})`;
          oCtx.fillRect(0, 0, aw, ah);
          flashAlpha *= Math.pow(0.015, rawDt);
        }

        oCtx.restore();
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      overlayCanvas.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      loadedGeos.forEach((g) => g.dispose());
      loadedMats.forEach((m) => m.dispose());
      comicDisposables.forEach((d) => d.dispose?.());
      envTarget.dispose();
      shadowTex.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      cubeGeo.dispose();
      orangeCubeMat.dispose();
      whiteCubeMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
  }, []);

  if (typeof document === "undefined") return null;

  const stars = shots <= 3 ? 3 : shots <= 6 ? 2 : 1;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="THE MAIN game"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-6 select-none"
    >
      {/* Bold comic-ink cabinet shell */}
      <div
        className="relative flex flex-col w-full max-w-[1200px] h-[min(86dvh,720px)] rounded-[24px] border-[4px] border-[#0A0401] bg-[#0A0401] overflow-hidden"
        style={{ boxShadow: "10px 10px 0px #ED4009" }}
      >
        {/* Warm cream comic top bar */}
        <header className="relative z-20 flex items-center justify-between gap-2 sm:gap-3 h-16 px-4 sm:px-6 border-b-[4px] border-[#0A0401] bg-[#F5ECE2] shrink-0">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <h2 className="text-base sm:text-lg font-black tracking-tight text-[#0A0401] whitespace-nowrap">
              Smash THE MAIN
            </h2>

            <div className="hidden md:flex items-center gap-3.5 text-xs font-extrabold tabular-nums text-[#3D251A]">
              <span>
                <span className="text-[#0A0401] font-black">{destroyedPct}%</span> cleared
              </span>
              <span className="h-3.5 w-[2px] bg-[#0A0401]/25" />
              <span>
                <span className="text-[#0A0401] font-black">{shots}</span>{" "}
                {shots === 1 ? "shot" : "shots"}
              </span>
              <span className="h-3.5 w-[2px] bg-[#0A0401]/25" />
              <span>
                <span className="text-[#ED4009] font-black">{score.toLocaleString()}</span> pts
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Chunky inked ammo toggle */}
            <div className="flex items-center rounded-full border-[3px] border-[#0A0401] bg-[#FFF5E8] p-0.5">
              <button
                type="button"
                onClick={() => setAmmo("fireball")}
                className={`rounded-full px-2.5 sm:px-3 py-1 text-[11px] sm:text-xs font-black transition-colors cursor-pointer ${
                  ammo === "fireball"
                    ? "bg-[#ED4009] text-[#FFF8EC]"
                    : "text-[#0A0401] hover:bg-[#FFAE38]/40"
                }`}
              >
                Fireball
              </button>
              <button
                type="button"
                onClick={() => setAmmo("meteor")}
                className={`rounded-full px-2.5 sm:px-3 py-1 text-[11px] sm:text-xs font-black transition-colors cursor-pointer ${
                  ammo === "meteor"
                    ? "bg-[#ED4009] text-[#FFF8EC]"
                    : "text-[#0A0401] hover:bg-[#FFAE38]/40"
                }`}
              >
                Meteor
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowBoardMobile((v) => !v)}
              aria-label="Toggle leaderboard"
              title="Leaderboard"
              className={`lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-full border-[2.5px] border-[#0A0401] transition-colors cursor-pointer ${
                showBoardMobile
                  ? "bg-[#FFAE38] text-[#0A0401]"
                  : "bg-[#FFF5E8] text-[#0A0401] hover:bg-[#FFAE38]"
              }`}
            >
              <ListOrdered className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleRestart}
              aria-label="Reset"
              title="Reset"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border-[2.5px] border-[#0A0401] bg-[#FFF5E8] hover:bg-[#FFAE38] text-[#0A0401] transition-colors cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              title="Close (Esc)"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border-[2.5px] border-[#0A0401] bg-[#ED4009] hover:bg-[#FFAE38] text-[#FFF8EC] hover:text-[#0A0401] transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" strokeWidth={2.8} />
            </button>
          </div>
        </header>

        {/* Body */}
        <div className="relative flex flex-1 min-h-0 overflow-hidden">
          <div ref={arenaRef} className="relative flex-1 min-w-0 bg-[#0A0401] overflow-hidden">
              {/* Compact mobile stats strip */}
              <div className="sm:hidden pointer-events-none absolute top-3 left-4 right-4 z-10 flex items-center justify-between rounded-full border-[2.5px] border-[#0A0401] bg-[#F5ECE2] px-3.5 py-1 text-[11px] font-black tabular-nums text-[#0A0401]">
                <span>{destroyedPct}% cleared</span>
                <span>{shots} shots</span>
                <span className="text-[#ED4009]">{score.toLocaleString()}</span>
              </div>

              <div ref={hostRef} className="absolute inset-0 pointer-events-none" />

              <canvas
                ref={overlayRef}
                className="absolute inset-0 cursor-grab active:cursor-grabbing"
                style={{ touchAction: "none" }}
              />

              {/* Chunky inked bottom progress bar & hint badge */}
              <div className="pointer-events-none absolute inset-x-0 bottom-5 z-10 flex flex-col items-center gap-2.5 px-6">
                <div className="relative h-4 w-52 sm:w-72 rounded-full border-[3px] border-[#0A0401] bg-[#F5ECE2] overflow-hidden">
                  <div
                    className="h-full bg-[#ED4009] border-r-[2.5px] border-[#0A0401] transition-[width] duration-200"
                    style={{ width: `${destroyedPct}%` }}
                  />
                  <div
                    className="absolute top-0 bottom-0 w-[3px] bg-[#0A0401]"
                    style={{ left: `${CLEAR_TARGET}%` }}
                  />
                </div>
                {!cleared && (
                  <p
                    className="rounded-full border-[2.5px] border-[#0A0401] bg-[#F5ECE2] px-4 py-1 text-[11px] sm:text-xs font-black text-[#0A0401]"
                    style={{ boxShadow: "3px 3px 0px #ED4009" }}
                  >
                    Drag the slingshot back and release to fire
                  </p>
                )}
              </div>

              {/* Bold comic victory panel */}
              {cleared && (
                <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/72 backdrop-blur-xs p-5">
                  <div
                    className="w-full max-w-[356px] rounded-[22px] border-[4px] border-[#0A0401] bg-[#F5ECE2] p-6 -rotate-1"
                    style={{ boxShadow: "8px 8px 0px #ED4009" }}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-2xl font-black tracking-tight text-[#0A0401]">
                        Cleared!
                      </h3>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3].map((s) => (
                          <Star
                            key={s}
                            className={`h-5 w-5 ${
                              s <= stars
                                ? "fill-[#FFAE38] text-[#0A0401]"
                                : "fill-[#DDD1C6] text-[#0A0401]"
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 border-y-[3px] border-[#0A0401] py-3.5 mb-5 text-left tabular-nums">
                      <div>
                        <p className="text-[11px] font-bold text-[#5C4134]">Score</p>
                        <p className="text-base font-black text-[#ED4009] mt-0.5">
                          {score.toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-[#5C4134]">Shots</p>
                        <p className="text-base font-black text-[#0A0401] mt-0.5">{shots}</p>
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-[#5C4134]">Cleared</p>
                        <p className="text-base font-black text-[#0A0401] mt-0.5">
                          {destroyedPct}%
                        </p>
                      </div>
                    </div>

                    {!savedRunId ? (
                      <form onSubmit={handleSaveScore} className="flex items-center gap-2 mb-4">
                        <input
                          type="text"
                          value={playerName}
                          onChange={(e) => setPlayerName(e.target.value)}
                          placeholder="Your name"
                          maxLength={16}
                          className="flex-1 min-w-0 rounded-full border-[3px] border-[#0A0401] bg-[#FFF5E8] px-4 py-2 text-sm font-bold text-[#0A0401] placeholder:text-[#9A8478] outline-none focus:bg-white"
                        />
                        <button
                          type="submit"
                          style={{ boxShadow: "3px 3px 0px #0A0401" }}
                          className="shrink-0 rounded-full border-[3px] border-[#0A0401] bg-[#FFAE38] hover:bg-[#FFC158] px-4 py-2 text-xs font-black text-[#0A0401] cursor-pointer"
                        >
                          Save
                        </button>
                      </form>
                    ) : (
                      <p className="text-xs font-black text-[#ED4009] mb-4">
                        Saved to leaderboard!
                      </p>
                    )}

                    <div className="flex gap-2.5">
                      <button
                        type="button"
                        onClick={handleRestart}
                        style={{ boxShadow: "3px 3px 0px #0A0401" }}
                        className="flex-1 rounded-full border-[3px] border-[#0A0401] bg-[#FFF5E8] hover:bg-[#FFAE38] py-2.5 text-xs font-black text-[#0A0401] transition-colors cursor-pointer"
                      >
                        Play again
                      </button>
                      <button
                        type="button"
                        onClick={handleRegister}
                        style={{ boxShadow: "3px 3px 0px #FFAE38" }}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border-[3px] border-[#0A0401] bg-[#ED4009] hover:bg-[#F06032] py-2.5 text-xs font-black text-white transition-colors cursor-pointer"
                      >
                        Register
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

          {/* Warm cream comic-ink leaderboard sidebar */}
          <aside
            className={`${
              showBoardMobile
                ? "flex absolute inset-y-0 right-0 z-30 w-[274px] shadow-2xl"
                : "hidden lg:flex lg:relative lg:w-[276px]"
            } flex-col shrink-0 border-l-[4px] border-[#0A0401] bg-[#F5ECE2]`}
          >
            <div className="flex items-center justify-between px-4 h-14 border-b-[3.5px] border-[#0A0401] bg-[#FFAE38] shrink-0">
              <h3 className="text-sm font-black text-[#0A0401]">Leaderboard</h3>
              <span className="rounded-full border-[2px] border-[#0A0401] bg-[#FFF5E8] px-2.5 py-0.5 text-[11px] font-black text-[#0A0401] tabular-nums">
                Best {best.toLocaleString()}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto px-4">
              <table className="w-full text-left border-collapse">
                <tbody>
                  {leaderboard.map((entry, idx) => {
                    const isNew = entry.id === savedRunId;
                    return (
                      <tr
                        key={entry.id}
                        className={`border-b-[2px] border-[#0A0401]/15 last:border-b-0 ${
                          isNew ? "bg-[#FFAE38]/35" : ""
                        }`}
                      >
                        <td className="py-3 pr-2 w-8">
                          <span
                            className={`inline-flex h-6 w-6 items-center justify-center rounded-full border-[2px] border-[#0A0401] text-[11px] font-black tabular-nums ${
                              idx === 0
                                ? "bg-[#FFAE38] text-[#0A0401]"
                                : idx === 1
                                ? "bg-[#FFF5E8] text-[#0A0401]"
                                : idx === 2
                                ? "bg-[#ED4009] text-[#FFF8EC]"
                                : "bg-[#E6DAD0] text-[#0A0401]"
                            }`}
                          >
                            {idx + 1}
                          </span>
                        </td>
                        <td className="py-3 pr-2 max-w-0 w-full">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-black text-[#0A0401] truncate">
                              {entry.name}
                            </span>
                            {entry.isUser && (
                              <span
                                aria-label="Your score"
                                className="h-2 w-2 shrink-0 rounded-full border border-[#0A0401] bg-[#ED4009]"
                              />
                            )}
                          </div>
                          <span className="block text-[10px] font-bold text-[#5C4134] tabular-nums">
                            {entry.shots} {entry.shots === 1 ? "shot" : "shots"}, {entry.pct}%
                          </span>
                        </td>
                        <td className="py-3 pl-2 text-right text-xs font-black tabular-nums text-[#ED4009] whitespace-nowrap">
                          {entry.score.toLocaleString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="px-4 py-3 border-t-[3px] border-[#0A0401] bg-[#FFF5E8] shrink-0">
              <p className="text-[11px] font-bold text-[#5C4134]">Saved in this browser</p>
            </div>
          </aside>
        </div>
      </div>
    </div>,
    document.body
  );
}
