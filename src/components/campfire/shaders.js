// Custom GLSL shaders for the 3D campfire and radial screen-burn reveal.
// Compatible with both WebGL1 and WebGL2 (avoids GLSL ES 3.00-only builtins like inverse()).

const NOISE_3D_GLSL = /* glsl */ `
float hash31(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

float noise3(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);

  return mix(
    mix(
      mix(hash31(i + vec3(0.0, 0.0, 0.0)), hash31(i + vec3(1.0, 0.0, 0.0)), f.x),
      mix(hash31(i + vec3(0.0, 1.0, 0.0)), hash31(i + vec3(1.0, 1.0, 0.0)), f.x),
      f.y
    ),
    mix(
      mix(hash31(i + vec3(0.0, 0.0, 1.0)), hash31(i + vec3(1.0, 0.0, 1.0)), f.x),
      mix(hash31(i + vec3(0.0, 1.0, 1.0)), hash31(i + vec3(1.0, 1.0, 1.0)), f.x),
      f.y
    ),
    f.z
  );
}

float fbm3(vec3 p) {
  float v = 0.0;
  float a = 0.52;
  vec3 shift = vec3(19.1, 47.3, 11.7);
  for (int i = 0; i < 4; i++) {
    v += a * noise3(p);
    p = p * 2.07 + shift;
    a *= 0.48;
  }
  return v;
}
`;

const NOISE_2D_GLSL = /* glsl */ `
float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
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
`;

// ---------------------------------------------------------------------------
// 1. Volumetric Ray-Marched 3D Campfire Shader
// ---------------------------------------------------------------------------
export const VOLUMETRIC_FIRE_VERT = /* glsl */ `
varying vec3 vWorldPos;

void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

export const VOLUMETRIC_FIRE_FRAG = /* glsl */ `
precision highp float;

varying vec3 vWorldPos;

uniform float uTime;
uniform float uIntensity;    // 0 = unlit, 1 = normal fire, 1.6 = roar burst
uniform float uBurst;        // extra ignition vertical flare
uniform mat4 uInvModel;
uniform vec3 uBoxMin;
uniform vec3 uBoxMax;

${NOISE_3D_GLSL}

// Tuned blackbody ramp aligned with #ED4009 brand fire
vec3 fireRamp(float t) {
  t = clamp(t, 0.0, 1.0);
  vec3 c0 = vec3(0.08, 0.01, 0.0);    // deep ember
  vec3 c1 = vec3(0.62, 0.06, 0.01);   // crimson tip
  vec3 c2 = vec3(0.95, 0.25, 0.03);   // #ED4009 blazing orange
  vec3 c3 = vec3(1.0, 0.66, 0.14);    // bright amber
  vec3 c4 = vec3(1.0, 0.96, 0.80);    // white-hot core

  vec3 col = mix(c0, c1, smoothstep(0.0, 0.25, t));
  col = mix(col, c2, smoothstep(0.22, 0.50, t));
  col = mix(col, c3, smoothstep(0.46, 0.78, t));
  col = mix(col, c4, smoothstep(0.76, 1.0, t));
  return col;
}

bool intersectBox(vec3 ro, vec3 rd, vec3 bMin, vec3 bMax, out float t0, out float t1) {
  vec3 invR = 1.0 / (rd + vec3(1e-6));
  vec3 tbot = invR * (bMin - ro);
  vec3 ttop = invR * (bMax - ro);
  vec3 tmin = min(ttop, tbot);
  vec3 tmax = max(ttop, tbot);
  t0 = max(max(tmin.x, tmin.y), tmin.z);
  t1 = min(min(tmax.x, tmax.y), tmax.z);
  return t1 >= max(t0, 0.0);
}

void main() {
  if (uIntensity <= 0.002) discard;

  vec3 ro = (uInvModel * vec4(cameraPosition, 1.0)).xyz;
  vec3 rt = (uInvModel * vec4(vWorldPos, 1.0)).xyz;
  vec3 rd = normalize(rt - ro);

  float tNear, tFar;
  if (!intersectBox(ro, rd, uBoxMin, uBoxMax, tNear, tFar)) discard;
  tNear = max(tNear, 0.0);

  const int STEPS = 36;
  float totalLen = tFar - tNear;
  float dt = totalLen / float(STEPS);

  // Jitter start slightly to eliminate banding
  float jitter = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  vec3 pos = ro + rd * (tNear + dt * jitter);

  vec3 accCol = vec3(0.0);
  float accAlpha = 0.0;

  float speed = 1.9 + uBurst * 1.4;
  float flameHeightScale = mix(0.32, 1.0 + uBurst * 0.25, clamp(uIntensity, 0.0, 1.4));

  for (int i = 0; i < STEPS; i++) {
    float h = (pos.y - uBoxMin.y) / (uBoxMax.y - uBoxMin.y);
    float hn = h / flameHeightScale;

    if (hn >= 0.0 && hn <= 1.05) {
      // Teardrop / tapering cone envelope
      float swayX = sin(uTime * 2.1 + h * 4.5) * 0.055 * h;
      float swayZ = cos(uTime * 1.7 + h * 3.8) * 0.045 * h;
      float r = length(pos.xz - vec2(swayX, swayZ));

      float maxR = mix(0.62, 0.04, pow(clamp(hn, 0.0, 1.0), 0.72));
      float cone = smoothstep(maxR, maxR * 0.12, r);
      float baseFade = smoothstep(0.0, 0.09, h);
      float topFade = smoothstep(1.02, 0.35, hn);

      // Domain-warped 3D fBm rising upward
      vec3 q = pos * vec3(2.4, 1.35, 2.4) - vec3(0.0, uTime * speed, 0.0);
      float warp = fbm3(q + vec3(0.0, -uTime * 0.7, 0.0));
      vec3 warped = q + vec3(warp - 0.5, warp * 0.7, (warp - 0.5) * 0.9) * (0.85 + h * 1.15);
      float n = fbm3(warped * 1.25);

      float raw = n * 1.35 - hn * 0.88 - (r / max(maxR, 0.05)) * 0.52;
      float density = clamp(raw, 0.0, 1.0) * cone * baseFade * topFade * uIntensity;

      if (density > 0.01) {
        float temp = clamp(density * 1.35 + (1.0 - hn) * 0.45 - r * 0.45, 0.0, 1.0);
        vec3 col = fireRamp(temp);
        float alpha = clamp(density * dt * 3.6, 0.0, 0.95);
        float brightness = mix(1.4, 2.8, temp) * (0.9 + uBurst * 0.45);
        accCol += (1.0 - accAlpha) * col * brightness * alpha;
        accAlpha += (1.0 - accAlpha) * alpha * 0.85;
        if (accAlpha > 0.97) break;
      }
    }

    pos += rd * dt;
  }

  gl_FragColor = vec4(accCol, clamp(accAlpha, 0.0, 1.0));
}
`;

// ---------------------------------------------------------------------------
// 2. Sculpted Additive Flame Tongue Sheets (crisp licking outer flames)
// ---------------------------------------------------------------------------
export const FLAME_TONGUE_VERT = /* glsl */ `
varying vec2 vUv;
uniform float uTime;
uniform float uSeed;
uniform float uIntensity;

void main() {
  vUv = uv;
  vec3 pos = position;
  float h = uv.y;
  float sway = sin(uTime * 4.2 + h * 5.0 + uSeed * 6.2831) * 0.14 * h * h;
  float flutter = cos(uTime * 7.5 + h * 8.0 + uSeed * 11.3) * 0.05 * h;
  pos.x += (sway + flutter) * clamp(uIntensity, 0.0, 1.5);
  pos.z += sin(uTime * 3.1 + h * 4.2 + uSeed * 9.1) * 0.06 * h * h;
  pos.y *= mix(0.25, 1.15, clamp(uIntensity, 0.0, 1.5));
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
`;

export const FLAME_TONGUE_FRAG = /* glsl */ `
precision highp float;

varying vec2 vUv;
uniform float uTime;
uniform float uSeed;
uniform float uIntensity;

${NOISE_2D_GLSL}

void main() {
  if (uIntensity <= 0.002) discard;

  vec2 uv = vUv;
  float centeredX = (uv.x - 0.5) * 2.0;

  // Taper width as we rise to form sharp flame tongues
  float taper = mix(1.0, 0.18, pow(uv.y, 0.78));
  float xShape = 1.0 - smoothstep(0.15, taper, abs(centeredX));

  vec2 nUv = vec2(uv.x * 3.1 + uSeed * 7.1, uv.y * 2.4 - uTime * (2.6 + uSeed * 0.8));
  float warp = fbm2(nUv);
  float n = fbm2(vec2(uv.x * 4.5 + warp * 0.85, uv.y * 3.8 - uTime * 3.8 + uSeed * 13.7));

  float vertical = smoothstep(0.0, 0.12, uv.y) * smoothstep(1.0, 0.18, uv.y + (n - 0.5) * 0.55);
  float shape = clamp((xShape * 1.15 + (n - 0.48) * 0.85) * vertical, 0.0, 1.0);
  shape = pow(shape, 1.15) * clamp(uIntensity, 0.0, 1.5);

  if (shape < 0.02) discard;

  vec3 red = vec3(0.75, 0.08, 0.01);
  vec3 orange = vec3(0.98, 0.28, 0.04);
  vec3 yellow = vec3(1.0, 0.82, 0.28);
  vec3 core = vec3(1.0, 0.98, 0.86);

  vec3 col = mix(red, orange, smoothstep(0.05, 0.45, shape));
  col = mix(col, yellow, smoothstep(0.42, 0.78, shape) * (1.0 - uv.y * 0.45));
  col = mix(col, core, smoothstep(0.75, 1.0, shape) * (1.0 - uv.y * 0.65));

  gl_FragColor = vec4(col * shape * 1.45, shape);
}
`;

// ---------------------------------------------------------------------------
// 3. Glowing Coal & Ash Bed Shader
// ---------------------------------------------------------------------------
export const COAL_BED_VERT = /* glsl */ `
varying vec2 vUv;
varying vec3 vPos;

void main() {
  vUv = uv;
  vPos = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const COAL_BED_FRAG = /* glsl */ `
precision highp float;

varying vec2 vUv;
varying vec3 vPos;

uniform float uTime;
uniform float uHeat; // 0 = cold grey ash, 1 = blazing embers

${NOISE_2D_GLSL}

void main() {
  vec2 centered = (vUv - 0.5) * 2.0;
  float r = length(centered);
  if (r > 1.0) discard;

  float n1 = fbm2(vUv * 9.0 + vec2(3.1, 7.4));
  float n2 = fbm2(vUv * 19.0 - vec2(1.7, 4.9));
  float cracks = smoothstep(0.32, 0.68, abs(n1 - 0.5) * 2.0 + n2 * 0.35);
  float embers = (1.0 - cracks) * smoothstep(1.0, 0.22, r);

  float pulse = 0.75 + 0.25 * sin(uTime * 3.2 + n1 * 12.0) * sin(uTime * 1.9 + n2 * 8.0);

  vec3 coldAsh = mix(vec3(0.055, 0.05, 0.05), vec3(0.14, 0.125, 0.12), n2);
  vec3 hotCoal = mix(vec3(0.55, 0.08, 0.01), vec3(1.0, 0.45, 0.05), clamp(embers * 1.3, 0.0, 1.0));
  hotCoal = mix(hotCoal, vec3(1.0, 0.88, 0.45), smoothstep(0.65, 1.0, embers * pulse));

  float glowAmt = clamp(embers * uHeat * (1.2 + 0.35 * pulse), 0.0, 1.0);
  vec3 col = mix(coldAsh, hotCoal * 1.5, glowAmt);

  // Warm ambient bounce on ash from flames
  float centerBounce = smoothstep(0.95, 0.0, r) * uHeat * 0.42;
  col += vec3(0.93, 0.25, 0.03) * centerBounce;

  float edgeAlpha = smoothstep(1.0, 0.68, r);
  gl_FragColor = vec4(col, edgeAlpha);
}
`;

// ---------------------------------------------------------------------------
// 4. Rising Sparks & Embers Particle Shader
// ---------------------------------------------------------------------------
export const SPARK_VERT = /* glsl */ `
attribute float aSeed;
attribute float aSpeed;
attribute float aSize;
attribute float aRadius;

uniform float uTime;
uniform float uIntensity;
uniform float uBurst;
uniform float uPixelRatio;

varying float vLife;
varying float vSeed;

void main() {
  vSeed = aSeed;

  float speed = aSpeed * (0.8 + uBurst * 1.2);
  float life = fract(aSeed + uTime * speed);
  vLife = life;

  float angle = aSeed * 6.283185 + life * (3.5 + sin(aSeed * 19.0) * 2.5) + uTime * 0.45;
  float spread = aRadius * (0.3 + life * (1.65 + uBurst * 1.1));

  vec3 pos;
  pos.x = cos(angle) * spread + sin(uTime * 2.4 + aSeed * 25.0) * 0.14 * life;
  pos.z = sin(angle) * spread + cos(uTime * 1.9 + aSeed * 17.0) * 0.14 * life;
  pos.y = 0.22 + life * (2.6 + uBurst * 1.8) + sin(life * 3.14159) * 0.15;

  vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mvPos;

  float sizeFade = sin(life * 3.14159) * (1.0 - life * 0.45);
  float activity = smoothstep(0.05, 0.4, uIntensity);
  gl_PointSize = aSize * sizeFade * activity * (1.0 + uBurst * 0.65) * uPixelRatio * (190.0 / max(-mvPos.z, 0.5));
}
`;

export const SPARK_FRAG = /* glsl */ `
precision highp float;

varying float vLife;
varying float vSeed;
uniform float uIntensity;

void main() {
  if (uIntensity <= 0.04) discard;

  vec2 uv = gl_PointCoord - 0.5;
  float d = length(uv);
  if (d > 0.5) discard;

  float core = smoothstep(0.5, 0.04, d);
  float flicker = 0.72 + 0.28 * sin(vLife * 38.0 + vSeed * 40.0);

  vec3 hot = vec3(1.0, 0.94, 0.62);
  vec3 mid = vec3(1.0, 0.36, 0.05);
  vec3 cool = vec3(0.55, 0.06, 0.01);

  vec3 col = mix(hot, mid, smoothstep(0.05, 0.5, vLife));
  col = mix(col, cool, smoothstep(0.45, 0.95, vLife));

  float alpha = core * (1.0 - vLife * vLife) * flicker * clamp(uIntensity, 0.0, 1.5);
  gl_FragColor = vec4(col * 1.85, alpha);
}
`;

// ---------------------------------------------------------------------------
// 5. Soft Curling Smoke Shader
// ---------------------------------------------------------------------------
export const SMOKE_VERT = /* glsl */ `
attribute float aSeed;
attribute float aSpeed;
attribute float aSize;

uniform float uTime;
uniform float uIntensity;
uniform float uPixelRatio;

varying float vLife;
varying float vSeed;

void main() {
  vSeed = aSeed;
  float life = fract(aSeed + uTime * aSpeed);
  vLife = life;

  float drift = uTime * 0.28 + aSeed * 12.0;
  vec3 pos;
  pos.x = sin(drift + life * 3.0) * (0.14 + life * 0.65);
  pos.z = cos(drift * 0.8 + life * 2.4) * (0.14 + life * 0.55);
  pos.y = 0.55 + life * 2.95;

  vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mvPos;

  float grow = 0.65 + life * 2.1;
  float activity = mix(0.28, 1.0, smoothstep(0.0, 0.4, uIntensity));
  gl_PointSize = aSize * grow * activity * uPixelRatio * (240.0 / max(-mvPos.z, 0.5));
}
`;

export const SMOKE_FRAG = /* glsl */ `
precision highp float;

varying float vLife;
varying float vSeed;
uniform float uIntensity;

void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float d = length(uv);
  if (d > 0.5) discard;

  float soft = pow(smoothstep(0.5, 0.0, d), 1.8);
  float env = smoothstep(0.0, 0.2, vLife) * smoothstep(1.0, 0.3, vLife);

  // Under-lit by warm campfire light near bottom
  vec3 darkSmoke = vec3(0.09, 0.075, 0.07);
  vec3 litSmoke = vec3(0.45, 0.16, 0.06);
  float warmMask = (1.0 - smoothstep(0.0, 0.55, vLife)) * clamp(uIntensity, 0.0, 1.0);
  vec3 col = mix(darkSmoke, litSmoke, warmMask * 0.55);

  float opacity = mix(0.055, 0.14, clamp(uIntensity, 0.0, 1.0));
  gl_FragColor = vec4(col, soft * env * opacity);
}
`;

// ---------------------------------------------------------------------------
// 6. Fullscreen Realistic Radial Screen Burn Reveal Shader (burns center -> borders)
//    Features: domain-warped ragged char edge, pinprick pre-burn holes,
//    heat-wave UV refraction, toasted amber scorch -> smoldering black soot
//    with glowing ember veins -> layered licking flames -> smoke shadow over site.
// ---------------------------------------------------------------------------
export const SCREEN_BURN_VERT = /* glsl */ `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const SCREEN_BURN_FRAG = /* glsl */ `
precision highp float;

varying vec2 vUv;

uniform sampler2D tScene;
uniform float uProgress;    // 0.0 (intact screen) -> 1.0 (completely burned away)
uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uOrigin;       // screen UV center of campfire

${NOISE_2D_GLSL}

// Ridged multifractal noise for jagged torn-paper / charred-crust silhouettes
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
  if (uProgress <= 0.001) {
    gl_FragColor = vec4(texture2D(tScene, vUv).rgb, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    return;
  }

  float aspect = uResolution.x / max(uResolution.y, 1.0);
  // Keep burn geometry consistent on both portrait phones and ultrawide monitors
  vec2 delta = (vUv - uOrigin) * vec2(aspect, 1.0);
  float dist = length(delta);

  // Subtle upward buoyancy elongation so the fire climbs faster upward like real flame
  vec2 dir = delta / max(dist, 1e-4);
  float upwardBias = smoothstep(-0.3, 0.9, dir.y);
  float radiusScale = min(aspect, 1.45);
  float normDist = dist;

  // Distance from campfire origin to farthest corner
  float maxCorner = length(vec2(aspect * max(uOrigin.x, 1.0 - uOrigin.x), max(uOrigin.y, 1.0 - uOrigin.y)));

  // Domain-warped organic burn field (multi-scale, ragged, alive)
  vec2 flow = vec2(0.0, -uTime * 0.55);
  float warpX = fbm2(delta * 2.3 + flow) - 0.5;
  float warpY = fbm2(delta * 2.3 + flow + vec2(5.2, 1.3)) - 0.5;
  vec2 warpedDelta = delta + vec2(warpX, warpY) * (0.28 + 0.12 * upwardBias);

  float nBroad = fbm2(warpedDelta * 2.75 + vec2(0.0, -uTime * 0.42));
  float nMid = fbm2(warpedDelta * 6.8 + vec2(nBroad * 1.4, -uTime * 1.15));
  float nRidge = ridgedFbm(warpedDelta * 5.2 + vec2(-uTime * 0.2, -uTime * 0.8));
  float nMicro = fbm2(delta * 22.0 + vec2(0.0, -uTime * 2.2));
  float nCharTex = fbm2(delta * 34.0 + vec2(3.7, 8.1));

  // Polar flame licking tongues radiating outward from the campfire center
  float angle = atan(delta.y, delta.x);
  vec2 polarUv = vec2(angle * 3.183, dist * 4.2 - uTime * 2.1);
  float nTongue = fbm2(polarUv + vec2(nBroad * 0.8, nMid * 0.9));
  float tongueShape = pow(clamp(nTongue, 0.0, 1.0), 1.55);

  // Combine into an organic, irregular ragged burn front
  float frontWarp =
    (nBroad - 0.5) * 0.34 +
    (nMid - 0.5) * 0.16 +
    (nRidge - 0.5) * 0.14 +
    (nMicro - 0.5) * 0.045 -
    tongueShape * 0.095 * (0.4 + 0.6 * upwardBias);

  // Slightly faster climb upward for realistic gravity/convection
  float directionalStretch = 1.0 - upwardBias * 0.08;

  // Sweep radius cleanly beyond the farthest corner so zero residue remains
  float radius = uProgress * (maxCorner + 0.56) - 0.07;
  // Scale warp softly at very start so the burn genuinely begins right at the campfire center
  float warpFade = smoothstep(0.0, 0.22, uProgress);
  float edge = normDist * directionalStretch + frontWarp * warpFade - radius;

  // Occasional small detached pinprick ember holes burning ahead of main front
  float pinprickNoise = ridgedFbm(delta * 10.5 + vec2(12.3, -uTime * 0.25));
  float pinprickZone = smoothstep(0.03, 0.14, edge) * (1.0 - smoothstep(0.14, 0.24, edge));
  float pinprickHole = smoothstep(0.86, 0.96, pinprickNoise) * pinprickZone * warpFade;
  edge -= pinprickHole * 0.14;

  // Dynamic flame width (slightly tighter on narrow phones so it reads cleanly)
  float widthScale = clamp(radiusScale / 1.35, 0.72, 1.15);
  float innerLimit = -0.09 * widthScale;

  // Fully burned transparent center revealing the real website
  if (edge < innerLimit) {
    gl_FragColor = vec4(0.0, 0.0, 0.0, 0.0);
    return;
  }

  // ── Zone 1: Heat-wave UV refraction on unburned scene right ahead of flame ──
  float heatMask = exp(-max(edge, 0.0) * (11.5 / widthScale));
  vec2 refractOffset = vec2(
    sin(delta.y * 42.0 - uTime * 15.0 + nMid * 6.0),
    cos(delta.x * 36.0 - uTime * 12.0 + nBroad * 5.0)
  ) * 0.0085 * heatMask * warpFade;
  vec4 sceneCol = texture2D(tScene, clamp(vUv + refractOffset, 0.0, 1.0));

  // Hard ragged torn-paper opacity boundary at edge ~ 0
  float tearEdge = smoothstep(-0.008, 0.014, edge + (nMicro - 0.5) * 0.012);

  // ── Zone 2: Toasted amber/brown scorch halo before full blackening ──
  float toastBand = smoothstep(0.025 * widthScale, 0.105 * widthScale, edge) *
                    (1.0 - smoothstep(0.105 * widthScale, 0.255 * widthScale, edge));
  vec3 toastColor = vec3(0.18, 0.065, 0.012);

  // ── Zone 3: Blackened brittle soot crust + smoldering orange micro-cracks ──
  float charOuter = smoothstep(0.002, 0.026 * widthScale, edge) *
                    (1.0 - smoothstep(0.055 * widthScale, 0.155 * widthScale, edge));
  float charCrack = smoothstep(0.56, 0.88, 1.0 - abs(nCharTex * 2.0 - 1.0));
  float pulse = 0.65 + 0.35 * sin(uTime * 8.5 + nBroad * 16.0);
  float smolderVeins = charOuter * charCrack * (0.45 + 0.55 * nMicro) * pulse;

  // ── Zone 4: Layered living fire licking along the torn rim ──
  float flameFlicker = 0.72 + 0.52 * nMicro * (0.7 + 0.5 * tongueShape);
  float coreEdge = exp(-pow((edge - 0.008 * widthScale) / (0.016 * widthScale), 2.0));
  float midFlame = exp(-pow((edge - 0.030 * widthScale) / (0.038 * widthScale), 2.0));
  // Outer flame wisps lick BOTH slightly onto the unburned screen and inward over the hole
  float lickHeight = (0.026 + 0.058 * tongueShape * (0.45 + 0.75 * upwardBias)) * widthScale;
  float lickFlame = smoothstep(-lickHeight, 0.006, edge) * (1.0 - smoothstep(0.006, 0.062 * widthScale, edge));

  // ── Zone 5: Soot smoke shadow clinging inside the freshly burned hole edge ──
  float smokeHalo = smoothstep(innerLimit, -0.004, edge) * (0.36 + 0.28 * nBroad);

  vec3 charBlack = mix(vec3(0.018, 0.009, 0.006), vec3(0.055, 0.028, 0.016), nCharTex);
  vec3 crimson   = vec3(0.68, 0.045, 0.008);
  vec3 blaze     = vec3(1.0, 0.255, 0.028);   // #ED4009-aligned fiery orange
  vec3 amber     = vec3(1.0, 0.66, 0.14);
  vec3 whiteHot  = vec3(1.0, 0.96, 0.78);

  // Fade outer glow cleanly at very end so the final frame dissolves seamlessly
  float endFade = 1.0 - smoothstep(0.92, 1.0, uProgress);

  // Base unburned pixel with scorch & blackened brittle crust
  vec3 col = sceneCol.rgb;
  col = mix(col, col * vec3(0.72, 0.42, 0.22) + toastColor * 0.55, toastBand * 0.72);
  col = mix(col, charBlack, charOuter * 0.94);

  // Warm blistering firelight radiating ahead onto the intact screen
  col += blaze * heatMask * (0.58 + 0.26 * flameFlicker) * endFade;
  // Smoldering ember veins inside the black soot crust
  col += mix(crimson, blaze * 1.4, nMicro) * smolderVeins * 2.2 * endFade;

  // Build fiery rim light across the torn perimeter
  vec3 fireRim = vec3(0.0);
  fireRim += crimson * lickFlame * (0.95 + 0.55 * nTongue);
  fireRim += blaze * (midFlame * 1.55 + lickFlame * 0.85 * tongueShape);
  fireRim += amber * (coreEdge * 1.75 + midFlame * 0.55 * flameFlicker);
  fireRim += whiteHot * coreEdge * 1.45 * (0.7 + 0.45 * nMicro);
  fireRim *= flameFlicker * endFade;

  // Smoke color darkens right inside the hole edge beneath translucent licking flames
  vec3 smokeCol = vec3(0.03, 0.014, 0.008);
  vec3 outCol = mix(smokeCol, col, tearEdge) + fireRim;

  float fireAlpha = clamp((coreEdge * 0.98 + midFlame * 0.75 + lickFlame * 0.62) * endFade, 0.0, 1.0);
  float holeEdgeAlpha = max(tearEdge, smokeHalo * endFade);
  float finalAlpha = clamp(max(holeEdgeAlpha, fireAlpha), 0.0, 1.0);

  gl_FragColor = vec4(outCol, finalAlpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;
