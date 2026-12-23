// Water look and motion: light absorption with depth, distance haze, caustics, light shafts,
// the surface seen from below (Snell's window), the swell heaving the whole water column,
// white water pouring down the cliff on each drop, marine snow, drifting limu and bubbles.
import * as THREE from 'three';

const TAU = Math.PI * 2;

// Light per time of day. Colours are what open water looks like at that hour.
export const TIMES = {
  dawn:  { shallow: '#3d7f9c', deep: '#041a33', sky: '#f2c7a8', sun: 0.55, sunCol: '#ffd2a8', elev: 14, az: 110, rays: 0.7 },
  day:   { shallow: '#2f9cc4', deep: '#02183a', sky: '#d8f0ff', sun: 1.0,  sunCol: '#fff6e6', elev: 62, az: 170, rays: 1.0 },
  dusk:  { shallow: '#2f7894', deep: '#03142d', sky: '#ffbf86', sun: 0.6,  sunCol: '#ffc48a', elev: 12, az: 250, rays: 0.75 },
  night: { shallow: '#06243a', deep: '#010812', sky: '#3a4f78', sun: 0.08, sunCol: '#9db4ff', elev: 40, az: 120, rays: 0.0 }
};

// The swell. At a cliff with no beach the waves don't break: they reflect off the wall and the
// water rises and drops against it (a standing wave). Motion is mostly up and down at the wall,
// with the back-and-forth surge growing further out, and it fades slowly with depth.
// A shorter wind chop rides on top. Same formula in JS (fish, bubbles, camera) and GLSL.
export const SWELL = { A: 0.9, T: 12, A2: 0.28, T2: 6.2, dir2: [0.6, 0.8] };
SWELL.w = TAU / SWELL.T; SWELL.k = SWELL.w * SWELL.w / 9.81; SWELL.w2 = TAU / SWELL.T2; SWELL.k2 = SWELL.w2 * SWELL.w2 / 9.81;
const f5 = v => v.toFixed(5);

const GLSL_COMMON = /* glsl */`
uniform float uwSurfaceY, uwTime, uwCaus, uwSunI, uwDownwell, uwDepthScale, uwHaze, uwCliffZ, uwSwell;
uniform vec3 uwCam, uwAbsorb, uwShallow, uwDeep, uwCurrent;
vec3 uwFog(float d){ return mix(uwShallow, uwDeep, 1.0 - exp(-max(d,0.0)/uwDepthScale)); }
vec3 uwSurge(vec3 p){
  float d = max(uwSurfaceY - p.y, 0.0), zz = max(p.z - uwCliffZ, 0.0);
  float c = cos(uwTime * ${f5(SWELL.w)}), e1 = exp(-${f5(SWELL.k)} * d);
  vec3 s = vec3(0.0, cos(${f5(SWELL.k)} * zz), sin(${f5(SWELL.k)} * zz)) * ${SWELL.A.toFixed(3)} * c * e1;
  float ph = ${f5(SWELL.k2)} * (${SWELL.dir2[0]} * p.x + ${SWELL.dir2[1]} * zz) - uwTime * ${f5(SWELL.w2)}, e2 = exp(-${f5(SWELL.k2)} * d);
  s += vec3(${SWELL.dir2[0]} * cos(ph), sin(ph), ${SWELL.dir2[1]} * cos(ph)) * ${SWELL.A2.toFixed(3)} * e2;
  return s * uwSwell;
}
// tileable water caustic (after joltz0r / Dave Hoskins)
float uwCausticF(vec2 p, float t){
  vec2 q = mod(p * 6.28318, 6.28318) - 250.0; vec2 i = q; float c = 1.0; float inten = 0.005;
  for (int n = 0; n < 4; n++) {
    float tt = t * (1.0 - (3.5 / float(n + 1)));
    i = q + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
    c += 1.0 / length(vec2(q.x / (sin(i.x + tt) / inten), q.y / (cos(i.y + tt) / inten)));
  }
  c /= 4.0; c = 1.17 - pow(c, 1.4); return pow(abs(c), 8.0);
}
vec3 uwBack(vec3 d){
  float camDep = max(uwSurfaceY - uwCam.y, 0.0);
  vec3 horiz = uwFog(camDep);
  vec3 down = uwFog(camDep + 90.0) * 0.3;
  vec3 up = mix(horiz * 1.05, uwShallow * 1.15, exp(-camDep * 0.2));
  vec3 c = d.y < 0.0 ? mix(horiz, down, smoothstep(0.0, 0.85, -d.y)) : mix(horiz, up, smoothstep(0.0, 0.9, d.y));
  return c * uwSunI;
}
vec3 uwApply(vec3 col, vec3 wp){
  float dep = max(uwSurfaceY - wp.y, 0.0);
  col *= exp(-uwAbsorb * dep * uwDownwell);                    // light lost on the way down
  float dist = length(wp - uwCam);
  vec3 T = exp(-(uwAbsorb + vec3(uwHaze)) * dist);              // lost on the way to the eye
  return col * T + uwBack((wp - uwCam) / max(dist, 1e-3)) * (1.0 - T);
}
`;

// Small canvas sprites of three Hawaiian limu, for reef tufts and drifting pieces:
// limu kohu (Asparagopsis, pink-red), limu pālahalaha (Ulva, green sheets), limu kala (Sargassum, brown).
export function limuCanvas() {
  const W = 384, H = 128, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const r = Math.random;
  x.save(); x.translate(64, 126);
  for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (r() - 0.5) * 1.3, L = 60 + r() * 55; x.strokeStyle = `hsl(${340 + r() * 20},${45 + r() * 20}%,${40 + r() * 15}%)`; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 0); const ex = Math.cos(a) * L, ey = Math.sin(a) * L; x.quadraticCurveTo(ex * 0.3 + (r() - 0.5) * 20, ey * 0.6, ex, ey); x.stroke();
    for (let k = 0; k < 14; k++) { const t = k / 14, px = ex * t + (r() - 0.5) * 6, py = ey * t; x.lineWidth = 1.4; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 16, py - 6 - r() * 8); x.stroke(); } }
  x.restore();
  x.save(); x.translate(192, 126);
  for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (r() - 0.5) * 1.1, L = 55 + r() * 50, w = 14 + r() * 14; x.fillStyle = `hsla(${95 + r() * 25},${55 + r() * 20}%,${38 + r() * 14}%,.92)`; x.beginPath(); x.moveTo(0, 0);
    const ex = Math.cos(a) * L, ey = Math.sin(a) * L, nx = -Math.sin(a), ny = Math.cos(a);
    for (let k = 0; k <= 10; k++) { const t = k / 10, wv = Math.sin(t * Math.PI) * w * (1 + 0.2 * Math.sin(k * 2.3)); x.lineTo(ex * t + nx * wv, ey * t + ny * wv); }
    for (let k = 10; k >= 0; k--) { const t = k / 10, wv = Math.sin(t * Math.PI) * w * 0.7 * (1 + 0.2 * Math.cos(k * 1.9)); x.lineTo(ex * t - nx * wv, ey * t - ny * wv); }
    x.closePath(); x.fill(); }
  x.restore();
  x.save(); x.translate(320, 126);
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (r() - 0.5) * 0.8, L = 80 + r() * 40; const ex = Math.cos(a) * L, ey = Math.sin(a) * L; x.strokeStyle = '#5a4520'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(0, 0); x.lineTo(ex, ey); x.stroke();
    for (let k = 0; k < 10; k++) { const t = 0.15 + k / 11, px = ex * t, py = ey * t, s = k % 2 ? 1 : -1; x.fillStyle = `hsl(${35 + r() * 12},${50 + r() * 15}%,${26 + r() * 12}%)`; x.beginPath(); x.ellipse(px + s * 7, py, 7, 2.6, s * 0.6 + a + Math.PI / 2, 0, TAU); x.fill(); if (r() < 0.4) { x.fillStyle = '#7a5a28'; x.beginPath(); x.arc(px - s * 4, py + 2, 2.2, 0, TAU); x.fill(); } } }
  x.restore();
  return c;
}

export function createWaterLook(opts = {}) {
  const low = opts.quality === 'low';
  const U = {
    uwSurfaceY: { value: opts.surfaceY ?? 0 },
    uwTime: { value: 0 },
    uwCaus: { value: 1 },
    uwSunI: { value: 1 },
    uwDownwell: { value: 0.55 },
    uwDepthScale: { value: 28 },
    uwHaze: { value: 0.018 },
    uwCliffZ: { value: opts.cliffZ ?? -1e5 },
    uwSwell: { value: opts.swell ?? 1 },
    uwCam: { value: new THREE.Vector3() },
    uwAbsorb: { value: new THREE.Vector3(0.24, 0.045, 0.022) },
    uwShallow: { value: new THREE.Color() },
    uwDeep: { value: new THREE.Color() },
    uwCurrent: { value: new THREE.Vector3(-0.6, 0, 0.15) },
    uwSky: { value: new THREE.Color() },
    uwSunCol: { value: new THREE.Color() },
    uwSunDir: { value: new THREE.Vector3(0, 1, 0) },
    uwRays: { value: 1 }
  };
  const objs = new THREE.Group(); objs.name = 'underwater-look';

  // JS twin of uwSurge: how far the swell has carried the water at p right now.
  function surge(p, out = new THREE.Vector3(), t = U.uwTime.value) {
    const d = Math.max(U.uwSurfaceY.value - p.y, 0), zz = Math.max(p.z - U.uwCliffZ.value, 0);
    const c = Math.cos(t * SWELL.w), e1 = Math.exp(-SWELL.k * d);
    out.set(0, Math.cos(SWELL.k * zz), Math.sin(SWELL.k * zz)).multiplyScalar(SWELL.A * c * e1);
    const ph = SWELL.k2 * (SWELL.dir2[0] * p.x + SWELL.dir2[1] * zz) - t * SWELL.w2, e2 = Math.exp(-SWELL.k2 * d);
    out.x += SWELL.dir2[0] * Math.cos(ph) * SWELL.A2 * e2; out.y += Math.sin(ph) * SWELL.A2 * e2; out.z += SWELL.dir2[1] * Math.cos(ph) * SWELL.A2 * e2;
    return out.multiplyScalar(U.uwSwell.value);
  }
  const _s0 = new THREE.Vector3(), _s1 = new THREE.Vector3();
  function surgeVel(p, out = new THREE.Vector3()) { surge(p, _s0, U.uwTime.value + 0.05); surge(p, _s1, U.uwTime.value - 0.05); return out.subVectors(_s0, _s1).multiplyScalar(10); }

  // Make any built-in lit material water-aware. Options: caustics (rock, sand, fish backs),
  // triplanar for the seabed, swim (tail beat and body bend from aSwim), sway (instanced limu that
  // moves with the swell, weighted by uv.y; the number scales it), causticStrength.
  function patch(mat, o = {}) {
    mat.fog = false;
    const prev = mat.onBeforeCompile;
    mat.onBeforeCompile = (sh, r) => {
      if (prev) prev(sh, r);
      Object.assign(sh.uniforms, U);
      if (o.uniforms) Object.assign(sh.uniforms, o.uniforms);
      let vs = sh.vertexShader, fs = sh.fragmentShader;
      vs = vs.replace('#include <common>', `#include <common>
varying vec3 vUwPos; varying vec3 vUwN;
${o.swim ? 'attribute vec3 aSwim;' : ''}
${o.triplanar ? 'attribute float aSand; varying float vSand;' : ''}
${o.sway ? GLSL_COMMON : ''}`);
      // swimming: a wave travels down the body (the tail beats hardest, the head swings a little the
      // other way) and the whole body curves into a turn
      if (o.swim) vs = vs.replace('#include <begin_vertex>', `#include <begin_vertex>
{ float fu = clamp(0.5 - transformed.x, 0.0, 1.2);
  transformed.z += aSwim.y * (fu * fu * sin(aSwim.x - fu * 4.5) - 0.12 * (1.0 - fu) * (1.0 - fu) * sin(aSwim.x + 0.6));
  transformed.z -= aSwim.z * (transformed.x * transformed.x - 0.08); }`);
      vs = vs.replace('#include <project_vertex>', `
vec4 mvPosition = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
mvPosition = instanceMatrix * mvPosition;
#endif
{
  vec4 uwW = modelMatrix * mvPosition;
  #ifdef USE_INSTANCING
  vUwN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * objectNormal);
  #else
  vUwN = normalize(mat3(modelMatrix) * objectNormal);
  #endif
  ${o.sway ? `{ float h = uv.y * uv.y; vec3 base = (modelMatrix * vec4(instanceMatrix[3].xyz, 1.0)).xyz;
    uwW.xyz += (uwSurge(base) * 0.9 + uwCurrent * 0.35 + vec3(sin(uwTime * 1.7 + base.x * 3.0), 0.0, cos(uwTime * 1.3 + base.z * 2.0)) * 0.06) * h * ${(+o.sway || 1).toFixed(2)}; }` : ''}
  vUwPos = uwW.xyz;
  mvPosition = viewMatrix * uwW;
}
gl_Position = projectionMatrix * mvPosition;
${o.triplanar ? 'vSand = aSand;' : ''}`);
      fs = fs.replace('#include <common>', `#include <common>
varying vec3 vUwPos; varying vec3 vUwN;
${o.triplanar ? 'varying float vSand; uniform sampler2D uRock, uSand; uniform float uTexS;' : ''}
${GLSL_COMMON}`);
      if (o.triplanar) fs = fs.replace('#include <map_fragment>', `
{
  vec3 bw = pow(abs(vUwN), vec3(4.0)); bw /= (bw.x + bw.y + bw.z);
  vec3 p = vUwPos * uTexS;
  vec3 rk = texture2D(uRock, p.zy).rgb * bw.x + texture2D(uRock, p.xz).rgb * bw.y + texture2D(uRock, p.xy * vec2(1.0, 1.3)).rgb * bw.z;
  vec3 rk2 = texture2D(uRock, p.xz * 0.23 + 0.37).rgb;
  rk = rk * mix(0.7, 1.3, rk2.r);
  // lava flow layers show as bands on the walls and ledge faces
  rk *= mix(1.0, 0.62 + 0.6 * smoothstep(-0.35, 0.35, sin(vUwPos.y * 2.3 + rk2.g * 7.0)), (1.0 - bw.y) * 0.85);
  vec3 sd = texture2D(uSand, p.xz * 1.7).rgb;
  float s = smoothstep(0.35, 0.65, vSand) * smoothstep(0.45, 0.8, vUwN.y);
  diffuseColor.rgb *= pow(mix(rk, sd, s), vec3(2.2));
}`);
      fs = fs.replace('#include <opaque_fragment>', `
${o.caustics ? `{
  float dep = max(uwSurfaceY - vUwPos.y, 0.0);
  vec2 cp = vUwPos.xz * 0.11 + uwCurrent.xz * uwTime * 0.01;
  float cz = ${low ? 'uwCausticF(cp, uwTime * 0.55) * 1.1' : 'uwCausticF(cp, uwTime * 0.55) * 0.7 + uwCausticF(cp * 1.7 + 0.31, uwTime * 0.43) * 0.45'};
  float up = smoothstep(0.1, 0.9, vUwN.y);
  outgoingLight += diffuseColor.rgb * cz * uwCaus * up * uwSunI * exp(-dep * 0.05) * ${(o.causticStrength ?? 1.6).toFixed(2)};
}` : ''}
#include <opaque_fragment>
gl_FragColor.rgb = uwApply(gl_FragColor.rgb, vUwPos);`);
      sh.vertexShader = vs; sh.fragmentShader = fs;
    };
    mat.customProgramCacheKey = () => 'uw' + (o.caustics ? 'c' : '') + (o.triplanar ? 't' : '') + (o.swim ? 's' : '') + (o.sway ? 'w' + o.sway : '') + (o.causticStrength ?? '') + (low ? 'L' : '');
    mat.needsUpdate = true;
    return mat;
  }

  // Backdrop: the open water in every direction, brighter overhead, black below.
  const dome = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: U,
    vertexShader: `varying vec3 vD; void main(){ vD = normalize((modelMatrix * vec4(position,0.)).xyz); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); gl_Position.z = gl_Position.w*0.99999; }`,
    fragmentShader: `${GLSL_COMMON} uniform vec3 uwSunDir, uwSunCol; varying vec3 vD;
      void main(){ float camDep = max(uwSurfaceY - uwCam.y, 0.0);
        vec3 c = uwBack(vD);
        float s = max(dot(vD, normalize(uwSunDir + vec3(0., 0.6, 0.))), 0.0);
        c += uwSunCol * pow(s, 40.0) * 0.1 * uwSunI * exp(-camDep * 0.08);
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }));
  dome.renderOrder = -10; dome.frustumCulled = false; objs.add(dome);

  // Surface from below: it heaves with the swell. Snell's window overhead, the mirror of the
  // deep outside it, and white water along the cliff that thickens as the water drops away.
  const SG = low ? 80 : 120;
  const surfGeo = new THREE.PlaneGeometry(240, 240, SG, SG); surfGeo.rotateX(Math.PI / 2);
  const surfU = { uFoamZ: { value: opts.cliffZ ?? -1e9 }, uPour: { value: 0 } };
  const surface = new THREE.Mesh(surfGeo, new THREE.ShaderMaterial({
    side: THREE.DoubleSide, transparent: false, depthWrite: true, fog: false, uniforms: { ...U, ...surfU },
    vertexShader: `${GLSL_COMMON} varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.); w.y += uwSurge(vec3(w.x, uwSurfaceY, w.z)).y; vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `${GLSL_COMMON} uniform vec3 uwSky, uwSunDir, uwSunCol; uniform float uFoamZ, uPour; varying vec3 vW;
      vec2 wv(vec2 p, float t){
        vec2 g = vec2(0.);
        g += vec2(cos(dot(p, vec2(0.21, 0.13)) + t * 1.1)) * vec2(0.21, 0.13) * 0.9;
        g += vec2(cos(dot(p, vec2(-0.37, 0.29)) + t * 1.7)) * vec2(-0.37, 0.29) * 0.45;
        g += vec2(cos(dot(p, vec2(0.71, -0.53)) + t * 2.3)) * vec2(0.71, -0.53) * 0.22;
        g += vec2(cos(dot(p, vec2(1.9, 1.3)) + t * 3.7)) * vec2(1.9, 1.3) * 0.05;
        return g; }
      void main(){
        vec3 v = normalize(vW - uwCam);
        float t = uwTime;
        vec2 g = wv(vW.xz, t);
        vec3 n = normalize(vec3(g.x * 0.55, -1.0, g.y * 0.55));
        vec3 r = refract(v, n, 1.333);
        float camDep = max(uwSurfaceY - uwCam.y, 0.0);
        vec3 inside;
        vec3 mirror = uwBack(vec3(v.x, -v.y, v.z)) * 0.9;     // total internal reflection: the water below
        if (dot(r, r) < 0.001) {
          inside = mirror;
        } else {
          float sk = clamp(r.y, 0.0, 1.0);
          vec3 sky = mix(uwSky * 0.8, uwSky * 1.15, sk);
          float sun = pow(max(dot(normalize(r), normalize(uwSunDir)), 0.0), 900.0);
          float dim = exp(-camDep * 0.09);
          inside = (sky * 0.45 * (0.45 + 1.1 * uwCausticF(vW.xz * 0.045 + g * 0.25, t * 0.5)) + uwSunCol * sun * 4.0) * uwSunI * (0.3 + 0.7 * dim);
          inside = mix(mirror, inside, smoothstep(0.0, 0.3, r.y));
        }
        // white water against the wall: always some, a lot while the water drops away
        float wall = smoothstep(uFoamZ + 7.0 + uPour * 6.0, uFoamZ, vW.z);
        float streaks = 0.55 + 0.45 * sin(vW.x * 0.9 + t * 2.0 + g.x * 9.0) * sin(vW.x * 0.31 - t * 0.7);
        float foam = wall * streaks * (0.35 + 0.65 * uPour);
        inside = mix(inside, vec3(0.92, 0.97, 1.0) * uwSunI, clamp(foam, 0.0, 1.0) * 0.75);
        float dist = length(vW - uwCam);
        vec3 T = exp(-(uwAbsorb + vec3(uwHaze)) * dist);
        vec3 c = inside * T + uwBack(v) * (1.0 - T);
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }));
  surface.frustumCulled = false; surface.renderOrder = -5; objs.add(surface);

  // Light shafts: soft additive sheets hanging from the surface, slanted away from the sun and
  // turned to face the camera. One draw call for all of them.
  const RAYS = opts.rays ?? 14;
  const rTop = new Float32Array(RAYS * 4 * 3), rP = new Float32Array(RAYS * 4 * 3), rD = new Float32Array(RAYS * 4 * 2), rIdx = [];
  const rayData = [];
  for (let i = 0; i < RAYS; i++) {
    const seed = Math.random(), w = 2 + Math.random() * 5, len = 30 + Math.random() * 40;
    rayData.push({ a: Math.random() * TAU, r: 4 + Math.random() * 26, drift: (Math.random() - 0.5) * 0.06 });
    [[-0.5, 0], [0.5, 0], [-0.5, 1], [0.5, 1]].forEach(([sx, al], k) => { const j = i * 4 + k; rP.set([sx, al, seed], j * 3); rD.set([w, len], j * 2); });
    const o = i * 4; rIdx.push(o, o + 2, o + 1, o + 1, o + 2, o + 3);
  }
  const rayGeo = new THREE.BufferGeometry();
  rayGeo.setAttribute('position', new THREE.BufferAttribute(rTop, 3)); rayGeo.setAttribute('aP', new THREE.BufferAttribute(rP, 3)); rayGeo.setAttribute('aDim', new THREE.BufferAttribute(rD, 2)); rayGeo.setIndex(rIdx);
  const raysMesh = new THREE.Mesh(rayGeo, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: U,
    vertexShader: `${GLSL_COMMON} uniform vec3 uwSunDir; attribute vec3 aP; attribute vec2 aDim; varying vec2 vU; varying float vS; varying vec3 vW;
      void main(){
        vec3 dir = normalize(vec3(-uwSunDir.x * 0.5, -1.0, -uwSunDir.z * 0.5));
        vec3 toCam = normalize(uwCam - position); vec3 side = normalize(cross(dir, toCam));
        vec3 w = position + dir * aDim.y * aP.y + side * aDim.x * aP.x;
        w.y += uwSurge(vec3(position.x, uwSurfaceY, position.z)).y * (1.0 - aP.y);
        vU = vec2(aP.x + 0.5, 1.0 - aP.y); vS = aP.z; vW = w;
        gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`,
    fragmentShader: `${GLSL_COMMON} uniform vec3 uwSunCol; uniform float uwRays; varying vec2 vU; varying float vS; varying vec3 vW;
      void main(){
        float band = sin(vU.x * 3.14159);
        float flick = 0.55 + 0.45 * sin(uwTime * (0.35 + vS * 0.4) + vS * 17.0 + vU.x * 6.0);
        float fall = pow(vU.y, 1.8);
        float dist = length(vW - uwCam);
        float near = smoothstep(1.5, 6.0, dist) * exp(-dist * 0.035);
        float dep = max(uwSurfaceY - vW.y, 0.0);
        float a = band * band * flick * fall * near * exp(-dep * 0.03) * uwRays * uwSunI;
        gl_FragColor = vec4(uwSunCol * a * 0.07, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }));
  raysMesh.frustumCulled = false; raysMesh.renderOrder = 5; objs.add(raysMesh);

  // Marine snow: specks that wrap around the camera, carried by the current and rocked by the swell.
  const SNOW = opts.snow ?? 900, BOX = 26;
  const snowGeo = new THREE.BufferGeometry();
  const sp = new Float32Array(SNOW * 3), ss = new Float32Array(SNOW);
  for (let i = 0; i < SNOW; i++) { sp[i * 3] = Math.random() * BOX; sp[i * 3 + 1] = Math.random() * BOX; sp[i * 3 + 2] = Math.random() * BOX; ss[i] = Math.random(); }
  snowGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3)); snowGeo.setAttribute('aS', new THREE.BufferAttribute(ss, 1));
  const snow = new THREE.Points(snowGeo, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...U, uBox: { value: BOX }, uPx: { value: 1 } },
    vertexShader: `${GLSL_COMMON} uniform float uBox, uPx; attribute float aS; varying float vA; varying vec3 vC;
      void main(){
        vec3 drift = uwCurrent * uwTime * 0.8 + vec3(sin(uwTime * 0.3 + aS * 30.0) * 0.3, -uwTime * 0.03 * (0.5 + aS), cos(uwTime * 0.25 + aS * 20.0) * 0.3);
        vec3 p = mod(position + drift - uwCam + uBox * 0.5, uBox) - uBox * 0.5 + uwCam;
        p += uwSurge(p);
        vec4 mv = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
        float d = -mv.z; gl_PointSize = uPx * (1.2 + aS * 2.6) * 22.0 / max(d, 0.5);
        vA = smoothstep(uBox * 0.5, uBox * 0.25, length(p - uwCam)) * smoothstep(0.25, 1.2, d) * (0.35 + 0.65 * aS);
        float dep = max(uwSurfaceY - p.y, 0.0);
        vC = mix(vec3(0.85, 0.95, 1.0), uwFog(dep) * 2.2, 0.35) * (0.35 + 0.65 * uwSunI);
        if (p.y > uwSurfaceY) vA = 0.0; }`,
    fragmentShader: `varying float vA; varying vec3 vC; void main(){ vec2 q = gl_PointCoord - 0.5; float a = smoothstep(0.5, 0.15, length(q)) * vA; gl_FragColor = vec4(vC, a * 0.55);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }));
  snow.frustumCulled = false; snow.renderOrder = 6; objs.add(snow);

  // Loose limu torn off the reef, tumbling past in the drift.
  const limuTex = new THREE.CanvasTexture(limuCanvas()); limuTex.colorSpace = THREE.SRGBColorSpace;
  const LIMU = opts.driftLimu ?? (low ? 36 : 70), LBOX = 30;
  const lp = new Float32Array(LIMU * 3), la = new Float32Array(LIMU * 2);
  for (let i = 0; i < LIMU; i++) { lp[i * 3] = Math.random() * LBOX; lp[i * 3 + 1] = Math.random() * LBOX; lp[i * 3 + 2] = Math.random() * LBOX; la[i * 2] = Math.floor(Math.random() * 3); la[i * 2 + 1] = Math.random(); }
  const limuGeo = new THREE.BufferGeometry(); limuGeo.setAttribute('position', new THREE.BufferAttribute(lp, 3)); limuGeo.setAttribute('aL', new THREE.BufferAttribute(la, 2));
  const driftLimu = new THREE.Points(limuGeo, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...U, uBox: { value: LBOX }, uPx: { value: 1 }, uTex: { value: limuTex } },
    vertexShader: `${GLSL_COMMON} uniform float uBox, uPx; attribute vec2 aL; varying float vA, vType, vRot; varying vec3 vT;
      void main(){
        vec3 drift = uwCurrent * uwTime * (1.1 + aL.y * 0.4) + vec3(0.0, sin(uwTime * 0.4 + aL.y * 9.0) * 0.4 - uwTime * 0.02, 0.0);
        vec3 p = mod(position + drift - uwCam + uBox * 0.5, uBox) - uBox * 0.5 + uwCam;
        p += uwSurge(p) * 1.1;
        vec4 mv = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
        gl_PointSize = uPx * (0.12 + aL.y * 0.18) * 900.0 / max(-mv.z, 0.4);
        vA = smoothstep(uBox * 0.5, uBox * 0.3, length(p - uwCam)) * smoothstep(0.4, 1.5, -mv.z) * step(p.y, uwSurfaceY - 0.2);
        vType = aL.x; vRot = uwTime * (0.3 + aL.y) + aL.y * 20.0;
        float dist = -mv.z; vT = exp(-(uwAbsorb + vec3(uwHaze)) * dist) * exp(-uwAbsorb * max(uwSurfaceY - p.y, 0.0) * uwDownwell); }`,
    fragmentShader: `${GLSL_COMMON} uniform sampler2D uTex; varying float vA, vType, vRot; varying vec3 vT;
      void main(){ vec2 q = gl_PointCoord - 0.5; float c = cos(vRot), s = sin(vRot); q = mat2(c, -s, s, c) * q + 0.5;
        if (q.x < 0.0 || q.x > 1.0 || q.y < 0.0 || q.y > 1.0) discard;
        vec4 t = texture2D(uTex, vec2((vType + q.x) / 3.0, 1.0 - q.y)); if (t.a < 0.4) discard;
        vec3 col = t.rgb * (0.25 + 0.75 * uwSunI);
        col = col * vT + uwBack(vec3(0.0, 0.0, 1.0)) * (1.0 - vT);
        gl_FragColor = vec4(col, t.a * vA);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }));
  driftLimu.frustumCulled = false; driftLimu.renderOrder = 6; objs.add(driftLimu);

  // Bubbles: a pool that emitters, the white water and the game can draw on. They rise, wobble,
  // ride the swell and burst at the surface.
  const BUB = opts.bubbles ?? 260;
  const bp = new Float32Array(BUB * 3), bs = new Float32Array(BUB), bl = new Float32Array(BUB);
  const bubGeo = new THREE.BufferGeometry();
  bubGeo.setAttribute('position', new THREE.BufferAttribute(bp, 3)); bubGeo.setAttribute('aSize', new THREE.BufferAttribute(bs, 1)); bubGeo.setAttribute('aLife', new THREE.BufferAttribute(bl, 1));
  const bub = { v: new Float32Array(BUB * 3), head: 0, n: BUB };
  for (let i = 0; i < BUB; i++) bp[i * 3 + 1] = -9999;
  const bubbles = new THREE.Points(bubGeo, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...U, uPx: { value: 1 } },
    vertexShader: `${GLSL_COMMON} uniform float uPx; attribute float aSize, aLife; varying float vA; varying vec3 vC;
      void main(){ vec4 mv = viewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
        gl_PointSize = uPx * aSize * 300.0 / max(-mv.z, 0.3);
        float d = length(position - uwCam);
        vA = clamp(aLife, 0.0, 1.0) * exp(-d * 0.06) * step(position.y, uwSurfaceY + 1.5);
        vC = mix(vec3(0.9, 0.97, 1.0), uwShallow * 2.0, 0.3) * (0.4 + 0.6 * uwSunI); }`,
    fragmentShader: `varying float vA; varying vec3 vC; void main(){ vec2 q = gl_PointCoord - 0.5; float r = length(q);
        float ring = smoothstep(0.5, 0.42, r) * (0.35 + smoothstep(0.25, 0.45, r)); float hl = smoothstep(0.14, 0.0, length(q - vec2(-0.15, -0.15)));
        gl_FragColor = vec4(vC + hl, (ring * 0.6 + hl) * vA);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }));
  bubbles.frustumCulled = false; bubbles.renderOrder = 7; objs.add(bubbles);

  function emitBubbles(pos, count = 6, spread = 0.15, size = 0.02, vel = null) {
    for (let k = 0; k < count; k++) {
      const i = bub.head; bub.head = (bub.head + 1) % bub.n;
      bp[i * 3] = pos.x + (Math.random() - 0.5) * spread; bp[i * 3 + 1] = pos.y + (Math.random() - 0.5) * spread; bp[i * 3 + 2] = pos.z + (Math.random() - 0.5) * spread;
      bs[i] = size * (0.4 + Math.random() * 1.2); bl[i] = 1;
      bub.v[i * 3] = (vel ? vel.x : 0) + (Math.random() - 0.5) * 0.2; bub.v[i * 3 + 1] = vel ? vel.y * (0.6 + Math.random() * 0.8) : 0.3 + Math.random() * 0.4; bub.v[i * 3 + 2] = (vel ? vel.z : 0) + (Math.random() - 0.5) * 0.2;
    }
  }

  // White water: aerated clouds that pour down the cliff face each time the swell drops away,
  // spread, then drift back up and thin out.
  const FC = opts.foam ?? (low ? 140 : 240);
  const fp = new Float32Array(FC * 3), fs2 = new Float32Array(FC), fl = new Float32Array(FC), fv = new Float32Array(FC * 3);
  for (let i = 0; i < FC; i++) fp[i * 3 + 1] = -9999;
  const foamGeo = new THREE.BufferGeometry(); foamGeo.setAttribute('position', new THREE.BufferAttribute(fp, 3)); foamGeo.setAttribute('aSize', new THREE.BufferAttribute(fs2, 1)); foamGeo.setAttribute('aLife', new THREE.BufferAttribute(fl, 1));
  const foam = new THREE.Points(foamGeo, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...U, uPx: { value: 1 } },
    vertexShader: `${GLSL_COMMON} uniform float uPx; attribute float aSize, aLife; varying float vA; varying vec3 vC;
      void main(){ vec4 mv = viewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
        gl_PointSize = min(uPx * aSize * 600.0 / max(-mv.z, 0.5), 600.0);
        float d = length(position - uwCam);
        vA = sin(clamp(aLife, 0.0, 1.0) * 3.14159) * exp(-d * 0.045) * smoothstep(0.3, 1.5, d);
        vC = mix(vec3(1.0), uwShallow * 1.6, 0.15) * (0.3 + 0.8 * uwSunI); }`,
    fragmentShader: `varying float vA; varying vec3 vC; void main(){ vec2 q = gl_PointCoord - 0.5; float r = length(q);
        float a = smoothstep(0.5, 0.0, r); a *= sqrt(a); gl_FragColor = vec4(vC, a * vA * 0.5);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }));
  foam.frustumCulled = false; foam.renderOrder = 8; objs.add(foam);
  let foamHead = 0;
  function emitFoam(pos, size = 1, vel) {
    const i = foamHead; foamHead = (foamHead + 1) % FC;
    fp.set([pos.x, pos.y, pos.z], i * 3); fs2[i] = size; fl[i] = 0.001;
    fv.set([vel?.x ?? 0, vel?.y ?? -1, vel?.z ?? 0.2], i * 3);
  }

  const sunDir = new THREE.Vector3();
  function setTime(key) {
    const t = TIMES[key] || TIMES.day;
    U.uwShallow.value.set(t.shallow); U.uwDeep.value.set(t.deep); U.uwSky.value.set(t.sky); U.uwSunCol.value.set(t.sunCol);
    U.uwSunI.value = t.sun; U.uwRays.value = t.rays; U.uwCaus.value = key === 'night' ? 0 : 1; U.uwDownwell.value = key === 'night' ? 0.12 : 0.55;
    const e = THREE.MathUtils.degToRad(t.elev), a = THREE.MathUtils.degToRad(t.az);
    sunDir.set(Math.cos(e) * Math.sin(a), Math.sin(e), -Math.cos(e) * Math.cos(a)).normalize(); U.uwSunDir.value.copy(sunDir);
    return t;
  }
  setTime(opts.time || 'day');

  // how hard the water is pouring down the wall right now (0 to 1): it follows the drop of the swell
  let pour = 0;
  const tmp = new THREE.Vector3(), sv = new THREE.Vector3(), wallP = new THREE.Vector3(), cv = new THREE.Vector3();
  function update(dt, camera, cliffAt) {
    U.uwTime.value += dt;
    U.uwCam.value.copy(camera.getWorldPosition(tmp));
    const cam = U.uwCam.value, sy = U.uwSurfaceY.value, tt = U.uwTime.value;
    dome.position.copy(cam);
    surface.position.set(Math.round(cam.x / 2) * 2, sy, Math.round(cam.z / 2) * 2);
    for (let i = 0; i < RAYS; i++) {
      const d = rayData[i]; d.a += d.drift * dt;
      const x = cam.x + Math.cos(d.a) * d.r, z = cam.z + Math.sin(d.a) * d.r;
      for (let k = 0; k < 4; k++) rTop.set([x, sy, z], (i * 4 + k) * 3);
    }
    rayGeo.attributes.position.needsUpdate = true;

    // the swell at the wall: while it drops away, white water pours down the face
    const fall = Math.sin(tt * SWELL.w) * SWELL.A * SWELL.w * U.uwSwell.value; // = -d(level)/dt at the wall
    pour += ((fall > 0 ? Math.min(1, fall / (SWELL.A * SWELL.w * 0.6)) : 0) - pour) * (1 - Math.exp(-dt * 3));
    surface.material.uniforms.uPour.value = pour;
    for (let n = 0; cliffAt && pour > 0.05 && n < 3; n++) if (Math.random() < pour * dt * 25) {
      const x = cam.x + (Math.random() - 0.5) * 28, cz = cliffAt(x);
      if (Math.abs(cz - cam.z) < 30) {
        const lvl = sy + surge(tmp.set(x, sy, cz + 0.5), sv).y;
        wallP.set(x, lvl - 0.3 - Math.random() * 1.5, cz + 0.3 + Math.random() * 0.9);
        cv.set((Math.random() - 0.5) * 0.3, -0.9 - Math.random() * 1.2 * pour, 0.25 + Math.random() * 0.3);
        emitFoam(wallP, 0.7 + Math.random() * 1.0, cv);
        emitBubbles(wallP, 10, 1.0, 0.02, cv);
      }
    }
    for (let i = 0; i < FC; i++) {
      if (fl[i] <= 0) continue;
      fl[i] += dt / 4.5; if (fl[i] >= 1) { fl[i] = 0; fp[i * 3 + 1] = -9999; continue; }
      fv[i * 3 + 1] += dt * 0.55; // the air in it pulls it back up
      fv[i * 3] *= Math.exp(-dt * 0.6); fv[i * 3 + 1] *= Math.exp(-dt * 0.9); fv[i * 3 + 2] *= Math.exp(-dt * 0.6);
      fp[i * 3] += (fv[i * 3] + U.uwCurrent.value.x * 0.5) * dt; fp[i * 3 + 1] += fv[i * 3 + 1] * dt; fp[i * 3 + 2] += (fv[i * 3 + 2] + U.uwCurrent.value.z * 0.5) * dt;
      fs2[i] += dt * 0.5;
    }
    foamGeo.attributes.position.needsUpdate = true; foamGeo.attributes.aLife.needsUpdate = true; foamGeo.attributes.aSize.needsUpdate = true;

    // bubbles rise, wobble, ride the swell, burst at the surface
    const cur = U.uwCurrent.value;
    for (let i = 0; i < bub.n; i++) {
      if (bl[i] <= 0) continue;
      const v = bub.v; tmp.set(bp[i * 3], bp[i * 3 + 1], bp[i * 3 + 2]); surgeVel(tmp, sv);
      bp[i * 3] += (v[i * 3] + Math.sin(tt * 6 + i) * 0.08 + cur.x * 0.5 + sv.x) * dt;
      bp[i * 3 + 1] += (v[i * 3 + 1] * (1 + bs[i] * 20) + sv.y) * dt; v[i * 3 + 1] = Math.min(v[i * 3 + 1] + dt * 1.2, 1.4);
      bp[i * 3 + 2] += (v[i * 3 + 2] + Math.cos(tt * 5 + i) * 0.08 + cur.z * 0.5 + sv.z) * dt;
      v[i * 3] *= Math.exp(-dt); v[i * 3 + 2] *= Math.exp(-dt);
      const top = sy + surge(tmp.set(bp[i * 3], sy, bp[i * 3 + 2]), sv).y;
      if (bp[i * 3 + 1] > top - 0.05) bl[i] = 0;
    }
    bubGeo.attributes.position.needsUpdate = true; bubGeo.attributes.aLife.needsUpdate = true; bubGeo.attributes.aSize.needsUpdate = true;
  }

  function setPixelRatio(pr) { for (const m of [snow, bubbles, driftLimu, foam]) m.material.uniforms.uPx.value = pr; }

  return { uniforms: U, group: objs, patch, update, setTime, emitBubbles, emitFoam, setPixelRatio, surge, surgeVel, get pour() { return pour; }, surface, dome, rays: raysMesh, snow, bubbles, foam, driftLimu, limuTex };
}
