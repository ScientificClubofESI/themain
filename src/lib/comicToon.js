import * as THREE from "three";

// Builds a crisp 3-step nearest-filtered ramp texture for classic comic cel-shading bands.
export function createToonGradientMap() {
  const data = new Uint8Array([
    115, 115, 115, 255, // Deep comic shadow band
    190, 190, 190, 255, // Crisp midtone band
    255, 255, 255, 255, // Bright lit highlight band
  ]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

// Averages coincident vertex normals onto a lightweight outline geometry clone
// so flat-split beveled Blender meshes extrude watertight with zero corner slits.
function buildSmoothOutlineGeometry(srcGeo) {
  const posAttr = srcGeo.attributes.position;
  const normAttr = srcGeo.attributes.normal;
  if (!posAttr || !normAttr) return srcGeo;

  const map = new Map();
  const keyOf = (i) =>
    `${Math.round(posAttr.getX(i) * 1000)},${Math.round(posAttr.getY(i) * 1000)},${Math.round(posAttr.getZ(i) * 1000)}`;

  for (let i = 0; i < posAttr.count; i++) {
    const k = keyOf(i);
    let acc = map.get(k);
    if (!acc) {
      acc = [0, 0, 0];
      map.set(k, acc);
    }
    acc[0] += normAttr.getX(i);
    acc[1] += normAttr.getY(i);
    acc[2] += normAttr.getZ(i);
  }

  const smoothNormals = new Float32Array(posAttr.count * 3);
  for (let i = 0; i < posAttr.count; i++) {
    const acc = map.get(keyOf(i));
    const len = Math.hypot(acc[0], acc[1], acc[2]) || 1;
    smoothNormals[i * 3] = acc[0] / len;
    smoothNormals[i * 3 + 1] = acc[1] / len;
    smoothNormals[i * 3 + 2] = acc[2] / len;
  }

  const geo = srcGeo.clone();
  geo.setAttribute("aSmoothNormal", new THREE.BufferAttribute(smoothNormals, 3));
  return geo;
}

// Stencil-masked GPU ink outline material:
// draws #0A0401 strictly outside where the front toon logo wrote stencil = 1,
// making it mathematically impossible for black ink to bleed onto letter faces.
export function createComicOutlineMaterial(thickness = 0.044, color = "#0A0401") {
  return new THREE.ShaderMaterial({
    uniforms: {
      uThickness: { value: thickness },
      uColor: { value: new THREE.Color(color) },
    },
    vertexShader: /* glsl */ `
      attribute vec3 aSmoothNormal;
      uniform float uThickness;
      void main() {
        vec3 n = length(aSmoothNormal) > 0.0001 ? normalize(aSmoothNormal) : normalize(normal);
        vec3 extruded = position + n * uThickness;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(extruded, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      void main() {
        gl_FragColor = vec4(uColor, 1.0);
      }
    `,
    side: THREE.FrontSide,
    depthWrite: false,
    depthTest: true,
    stencilWrite: true,
    stencilRef: 1,
    stencilFunc: THREE.NotEqualStencilFunc,
    stencilFail: THREE.KeepStencilOp,
    stencilZFail: THREE.KeepStencilOp,
    stencilZPass: THREE.KeepStencilOp,
  });
}

// Converts every mesh in a loaded GLB logo into crisp flat cel-shaded toon materials
// with watertight stencil-masked #0A0401 comic ink silhouettes.
export function applyComicToonStyle(model, loadedGeos, loadedMats, disposables) {
  const gradMap = createToonGradientMap();
  const outlineMat = createComicOutlineMaterial(0.044, "#0A0401");
  disposables.push(gradMap, outlineMat);

  const meshes = [];
  model.traverse((child) => {
    if (child.isMesh) meshes.push(child);
  });

  for (const mesh of meshes) {
    loadedGeos.push(mesh.geometry);
    const origColor = mesh.material?.color?.clone?.() || new THREE.Color("#f5ece2");
    const isOrange = origColor.r > 0.65 && origColor.g < 0.45;

    const toonMat = new THREE.MeshToonMaterial({
      color: isOrange ? "#ED4009" : "#F5ECE2",
      gradientMap: gradMap,
      stencilWrite: true,
      stencilRef: 1,
      stencilFunc: THREE.AlwaysStencilFunc,
      stencilFail: THREE.KeepStencilOp,
      stencilZFail: THREE.KeepStencilOp,
      stencilZPass: THREE.ReplaceStencilOp,
    });

    if (mesh.material?.dispose) mesh.material.dispose();
    mesh.material = toonMat;
    mesh.renderOrder = 1;
    loadedMats.push(toonMat);

    const outlineGeo = buildSmoothOutlineGeometry(mesh.geometry);
    if (outlineGeo !== mesh.geometry) loadedGeos.push(outlineGeo);

    const outlineMesh = new THREE.Mesh(outlineGeo, outlineMat);
    outlineMesh.castShadow = false;
    outlineMesh.receiveShadow = false;
    outlineMesh.renderOrder = 2;
    mesh.add(outlineMesh);
  }
}
