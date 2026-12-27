import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { createToonGradientMap, applyComicToonStyle } from "@/lib/comicToon";
import { SPARK_VERT, SPARK_FRAG, SMOKE_VERT, SMOKE_FRAG } from "./shaders";

function createRng(seed = 42) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Builds a smooth cartoon wood-end cap with bold inked growth rings
function makeCartoonWoodEndTexture() {
  const size = 128;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d");
  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = "#E5B382";
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = "#5C321C";
  ctx.lineWidth = 4;
  [size * 0.36, size * 0.22, size * 0.09].forEach((r) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  ctx.strokeStyle = "#0A0401";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.48, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Builds a soft warm radial glow texture behind the burning THE MAIN logo
function makeFireAuraTexture() {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255, 210, 120, 0.72)");
  g.addColorStop(0.32, "rgba(237, 64, 9, 0.45)");
  g.addColorStop(0.68, "rgba(180, 32, 4, 0.14)");
  g.addColorStop(1, "rgba(237, 64, 9, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Helper: attaches a crisp uniform inverted-hull #0A0401 comic outline mesh
function addInkOutline(mesh, thicknessMat, scale = 1.07) {
  const hull = new THREE.Mesh(mesh.geometry, thicknessMat);
  hull.scale.setScalar(scale);
  mesh.add(hull);
  return hull;
}

export function buildCampfire(pixelRatio = 1) {
  const root = new THREE.Group();
  const rng = createRng(2026);

  const disposables = { geometries: [], materials: [], textures: [] };
  const track = (type, item) => {
    disposables[type].push(item);
    return item;
  };

  const gradMap = track("textures", createToonGradientMap());
  const woodEndTex = track("textures", makeCartoonWoodEndTexture());

  const outlineMat = track(
    "materials",
    new THREE.MeshBasicMaterial({ color: "#0A0401", side: THREE.BackSide })
  );

  // 1. Flat comic night-clearing ground circle with bold inked border
  const pitGeo = track("geometries", new THREE.CircleGeometry(1.38, 36));
  const pitMat = track(
    "materials",
    new THREE.MeshBasicMaterial({ color: "#21130D" })
  );
  const pit = new THREE.Mesh(pitGeo, pitMat);
  pit.rotation.x = -Math.PI / 2;
  pit.position.y = 0.0;
  root.add(pit);

  const pitRimGeo = track("geometries", new THREE.RingGeometry(1.32, 1.44, 36));
  const pitRimMat = track(
    "materials",
    new THREE.MeshBasicMaterial({ color: "#0A0401", side: THREE.DoubleSide })
  );
  const pitRim = new THREE.Mesh(pitRimGeo, pitRimMat);
  pitRim.rotation.x = -Math.PI / 2;
  pitRim.position.y = 0.005;
  root.add(pitRim);

  // Warm comic glow disc under the fire when lit
  const glowDiscGeo = track("geometries", new THREE.CircleGeometry(2.15, 36));
  const glowDiscMat = track(
    "materials",
    new THREE.MeshBasicMaterial({
      color: "#ED4009",
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })
  );
  const glowDisc = new THREE.Mesh(glowDiscGeo, glowDiscMat);
  glowDisc.rotation.x = -Math.PI / 2;
  glowDisc.position.y = 0.008;
  root.add(glowDisc);

  // 2. Chunky cartoon field stones around the pit (with crisp #0A0401 outlines!)
  const stoneColors = ["#63554F", "#786861", "#524642"];
  const stoneMats = stoneColors.map((hex) =>
    track(
      "materials",
      new THREE.MeshToonMaterial({ color: hex, gradientMap: gradMap })
    )
  );
  const stoneBaseGeo = track("geometries", new THREE.IcosahedronGeometry(0.24, 1));
  const stoneCount = 11;
  for (let i = 0; i < stoneCount; i++) {
    const angle = (i / stoneCount) * Math.PI * 2 + (rng() - 0.5) * 0.16;
    const radius = 1.04 + (rng() - 0.5) * 0.14;
    const stone = new THREE.Mesh(stoneBaseGeo, stoneMats[i % stoneMats.length]);
    stone.position.set(Math.cos(angle) * radius, 0.12, Math.sin(angle) * radius);
    stone.rotation.set(rng() * 0.4, rng() * Math.PI * 2, rng() * 0.4);
    stone.scale.set(1.15 + rng() * 0.3, 0.65 + rng() * 0.18, 0.95 + rng() * 0.25);
    addInkOutline(stone, outlineMat, 1.12);
    root.add(stone);
  }

  // 3. Cartoon cel-shaded teepee firewood logs with inked outlines & ringed ends
  const logSideMats = [
    track("materials", new THREE.MeshToonMaterial({ color: "#8C4D2A", gradientMap: gradMap })),
    track("materials", new THREE.MeshToonMaterial({ color: "#6E3B20", gradientMap: gradMap })),
  ];
  const logEndMat = track(
    "materials",
    new THREE.MeshToonMaterial({ map: woodEndTex, gradientMap: gradMap })
  );

  const mainLogCount = 6;
  for (let i = 0; i < mainLogCount; i++) {
    const angle = (i / mainLogCount) * Math.PI * 2 + (rng() - 0.5) * 0.2;
    const len = 1.24 + rng() * 0.2;
    const geo = track("geometries", new THREE.CylinderGeometry(0.082, 0.105, len, 12));
    const mat = logSideMats[i % logSideMats.length];
    const log = new THREE.Mesh(geo, [mat, logEndMat, logEndMat]);

    // Clean outline hull scaled slightly wider radially so ends don't poke awkwardly
    const hull = new THREE.Mesh(geo, outlineMat);
    hull.scale.set(1.16, 1.04, 1.16);
    log.add(hull);

    const pivot = new THREE.Group();
    pivot.rotation.y = angle;
    log.position.set(0, 0.36 + (i % 2) * 0.04, 0.26);
    log.rotation.x = -0.68;
    pivot.add(log);
    root.add(pivot);
  }

  // Crossed base cartoon logs
  for (let i = 0; i < 4; i++) {
    const angle = i * (Math.PI / 2) + 0.38;
    const geo = track("geometries", new THREE.CylinderGeometry(0.055, 0.068, 0.92, 10));
    const twig = new THREE.Mesh(geo, [logSideMats[i % 2], logEndMat, logEndMat]);
    const hull = new THREE.Mesh(geo, outlineMat);
    hull.scale.set(1.18, 1.05, 1.18);
    twig.add(hull);
    twig.position.set(Math.cos(angle) * 0.16, 0.13 + i * 0.025, Math.sin(angle) * 0.16);
    twig.rotation.set(Math.PI / 2, angle, 0.1);
    root.add(twig);
  }

  // 4. Chunky cartoon coal nuggets inside ring (glow #ED4009 when lit!)
  const coalMat = track(
    "materials",
    new THREE.MeshToonMaterial({
      color: "#2F2421",
      emissive: new THREE.Color("#ED4009"),
      emissiveIntensity: 0,
      gradientMap: gradMap,
    })
  );
  const coalGeo = track("geometries", new THREE.DodecahedronGeometry(0.09, 0));
  for (let i = 0; i < 10; i++) {
    const a = rng() * Math.PI * 2;
    const d = 0.08 + rng() * 0.42;
    const coal = new THREE.Mesh(coalGeo, coalMat);
    coal.position.set(Math.cos(a) * d, 0.08, Math.sin(a) * d);
    coal.scale.set(1.25, 0.65, 1.1);
    addInkOutline(coal, outlineMat, 1.16);
    root.add(coal);
  }

  // 5. Burning 3D Cartoon THE MAIN Logo floating cleanly on top of the campfire logs
  const flameGroup = new THREE.Group();
  flameGroup.position.set(0, 1.38, 0.12);
  flameGroup.visible = false;
  root.add(flameGroup);

  // Soft warm fire aura sprite behind the logo
  const auraTex = track("textures", makeFireAuraTexture());
  const auraMat = track(
    "materials",
    new THREE.SpriteMaterial({
      map: auraTex,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const auraSprite = new THREE.Sprite(auraMat);
  auraSprite.scale.set(3.2, 1.85, 1);
  auraSprite.position.set(0, 0.02, -0.55);
  flameGroup.add(auraSprite);

  // Real 3D THE MAIN logo styled with crisp stencil-masked cartoon outlines
  const logoHolder = new THREE.Group();
  logoHolder.scale.setScalar(0.35);
  flameGroup.add(logoHolder);

  let disposed = false;
  const loadedGeos = [];
  const loadedMats = [];
  const comicDisposables = [];

  new GLTFLoader().load(
    "/themain-logo.glb",
    (gltf) => {
      if (disposed) {
        gltf.scene.traverse((c) => {
          c.geometry?.dispose?.();
          c.material?.dispose?.();
        });
        return;
      }
      const model = gltf.scene;
      model.rotation.x = Math.PI / 2;
      applyComicToonStyle(model, loadedGeos, loadedMats, comicDisposables);
      logoHolder.add(model);
    },
    undefined,
    (err) => {
      console.error("Failed to load /themain-logo.glb for campfire:", err);
    }
  );

  // 6. GPU rising sparks (kept for interface compatibility)
  const sparkCount = 85;
  const sparkGeo = track("geometries", new THREE.BufferGeometry());
  const sPos = new Float32Array(sparkCount * 3);
  const sSeed = new Float32Array(sparkCount);
  const sSpeed = new Float32Array(sparkCount);
  const sSize = new Float32Array(sparkCount);
  const sRadius = new Float32Array(sparkCount);
  for (let i = 0; i < sparkCount; i++) {
    sSeed[i] = rng();
    sSpeed[i] = 0.28 + rng() * 0.45;
    sSize[i] = 0.1 + rng() * 0.18;
    sRadius[i] = 0.24 + rng() * 0.62;
  }
  sparkGeo.setAttribute("position", new THREE.BufferAttribute(sPos, 3));
  sparkGeo.setAttribute("aSeed", new THREE.BufferAttribute(sSeed, 1));
  sparkGeo.setAttribute("aSpeed", new THREE.BufferAttribute(sSpeed, 1));
  sparkGeo.setAttribute("aSize", new THREE.BufferAttribute(sSize, 1));
  sparkGeo.setAttribute("aRadius", new THREE.BufferAttribute(sRadius, 1));

  const sparkUniforms = {
    uTime: { value: 0 },
    uIntensity: { value: 0 },
    uBurst: { value: 0 },
    uPixelRatio: { value: pixelRatio },
  };
  const sparkMat = track(
    "materials",
    new THREE.ShaderMaterial({
      vertexShader: SPARK_VERT,
      fragmentShader: SPARK_FRAG,
      uniforms: sparkUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const sparks = new THREE.Points(sparkGeo, sparkMat);
  sparks.frustumCulled = false;
  root.add(sparks);

  // 7. Cartoon smoke puffs
  const smokeCount = 16;
  const smokeGeo = track("geometries", new THREE.BufferGeometry());
  const smPos = new Float32Array(smokeCount * 3);
  const smSeed = new Float32Array(smokeCount);
  const smSpeed = new Float32Array(smokeCount);
  const smSize = new Float32Array(smokeCount);
  for (let i = 0; i < smokeCount; i++) {
    smSeed[i] = rng();
    smSpeed[i] = 0.14 + rng() * 0.12;
    smSize[i] = 0.52 + rng() * 0.55;
  }
  smokeGeo.setAttribute("position", new THREE.BufferAttribute(smPos, 3));
  smokeGeo.setAttribute("aSeed", new THREE.BufferAttribute(smSeed, 1));
  smokeGeo.setAttribute("aSpeed", new THREE.BufferAttribute(smSpeed, 1));
  smokeGeo.setAttribute("aSize", new THREE.BufferAttribute(smSize, 1));

  const smokeUniforms = {
    uTime: { value: 0 },
    uIntensity: { value: 0 },
    uPixelRatio: { value: pixelRatio },
  };
  const smokeMat = track(
    "materials",
    new THREE.ShaderMaterial({
      vertexShader: SMOKE_VERT,
      fragmentShader: SMOKE_FRAG,
      uniforms: smokeUniforms,
      transparent: true,
      depthWrite: false,
    })
  );
  const smoke = new THREE.Points(smokeGeo, smokeMat);
  smoke.frustumCulled = false;
  root.add(smoke);

  // 8. Warm comic bounce light kept down in the fire pit so the logo stays vivid
  const fireLight = new THREE.PointLight("#ff7b1e", 0, 5.5, 2.0);
  fireLight.position.set(0, 0.42, 0.25);
  root.add(fireLight);

  function update(elapsed, intensity, burst = 0) {
    sparkUniforms.uTime.value = elapsed;
    sparkUniforms.uIntensity.value = intensity;
    sparkUniforms.uBurst.value = burst;

    smokeUniforms.uTime.value = elapsed;
    smokeUniforms.uIntensity.value = intensity;

    const lit = intensity > 0.02;
    flameGroup.visible = lit;

    if (lit) {
      const pop = Math.min(1.12, Math.max(0.28, intensity * 0.92 + burst * 0.2));
      const hover = Math.sin(elapsed * 4.2) * 0.05;
      flameGroup.position.y = 1.38 + hover;
      flameGroup.scale.setScalar(pop);
      logoHolder.rotation.y = Math.sin(elapsed * 2.1) * 0.12;
      logoHolder.rotation.z = Math.sin(elapsed * 3.4) * 0.022;
      const auraPulse = 1 + Math.sin(elapsed * 9.5) * 0.07 + burst * 0.22;
      auraSprite.scale.set(3.2 * auraPulse, 1.85 * auraPulse, 1);
      auraMat.opacity = Math.min(0.85, intensity * 0.62 + burst * 0.22);
    }

    coalMat.emissiveIntensity = Math.min(1.4, intensity * 1.1 + burst * 0.35);
    glowDiscMat.opacity = Math.min(0.28, intensity * 0.18 + burst * 0.1);
    fireLight.intensity = intensity * (6.5 + burst * 4.5);
  }

  function dispose() {
    disposed = true;
    loadedGeos.forEach((g) => g.dispose());
    loadedMats.forEach((m) => m.dispose());
    comicDisposables.forEach((d) => d.dispose?.());
    disposables.geometries.forEach((g) => g.dispose());
    disposables.materials.forEach((m) => m.dispose());
    disposables.textures.forEach((t) => t.dispose());
  }

  return { root, update, dispose, sparkUniforms, smokeUniforms };
}
