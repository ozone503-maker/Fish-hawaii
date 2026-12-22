// Water look: light absorption with depth, distance haze, caustics, light shafts,
// the surface seen from below (Snell's window), marine snow and bubbles.
import * as THREE from 'three';

const TAU = Math.PI * 2;

// Light per time of day. Colours are what open water looks like at that hour.
export const TIMES = {
  dawn:  { shallow: '#3d7f9c', deep: '#041a33', sky: '#f2c7a8', sun: 0.55, sunCol: '#ffd2a8', elev: 14, az: 110, rays: 0.7 },
  day:   { shallow: '#2f9cc4', deep: '#02183a', sky: '#d8f0ff', sun: 1.0,  sunCol: '#fff6e6', elev: 62, az: 170, rays: 1.0 },
  dusk:  { shallow: '#2f7894', deep: '#03142d', sky: '#ffbf86', sun: 0.6,  sunCol: '#ffc48a', elev: 12, az: 250, rays: 0.75 },
  night: { shallow: '#06243a', deep: '#010812', sky: '#3a4f78', sun: 0.08, sunCol: '#9db4ff', elev: 40, az: 120, rays: 0.0 }
};

const GLSL_COMMON = /* glsl */`
uniform float uwSurfaceY, uwTime, uwCaus, uwSunI, uwDownwell, uwDepthScale, uwHaze;
uniform vec3 uwCam, uwAbsorb, uwShallow, uwDeep, uwCurrent;
vec3 uwFog(float d){ return mix(uwShallow, uwDeep, 1.0 - exp(-max(d,0.0)/uwDepthScale)); }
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
  vec3 up = uwFog(max(camDep - 15.0, 0.0)) * 1.35;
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

export function createWaterLook(opts = {}) {
  const U = {
    uwSurfaceY: { value: opts.surfaceY ?? 0 },
    uwTime: { value: 0 },
    uwCaus: { value: 1 },
    uwSunI: { value: 1 },
    uwDownwell: { value: 0.55 },
    uwDepthScale: { value: 28 },
    uwHaze: { value: 0.018 },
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

  // Make any built-in lit material water-aware. Options: caustics (true for rock, sand, fish backs),
  // triplanar {rock, sand, scale} for the seabed, swim (fish tail beat from the aSwim attribute).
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
${o.swim ? 'attribute vec2 aSwim;' : ''}
${o.triplanar ? 'attribute float aSand; varying float vSand;' : ''}`);
      if (o.swim) vs = vs.replace('#include <begin_vertex>', `#include <begin_vertex>
{ float fu = clamp(0.5 - transformed.x, 0.0, 1.2); transformed.z += aSwim.y * fu * fu * sin(aSwim.x - fu * 4.5); }`);
      vs = vs.replace('#include <project_vertex>', `#include <project_vertex>
{
  vec4 uwP = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
  uwP = instanceMatrix * uwP;
  vUwN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * objectNormal);
  #else
  vUwN = normalize(mat3(modelMatrix) * objectNormal);
  #endif
  vUwPos = (modelMatrix * uwP).xyz;
  ${o.triplanar ? 'vSand = aSand;' : ''}
}`);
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
  rk = rk * mix(0.75, 1.25, rk2.r);
  vec3 sd = texture2D(uSand, p.xz * 1.7).rgb;
  float s = smoothstep(0.35, 0.65, vSand) * smoothstep(0.45, 0.8, vUwN.y);
  diffuseColor.rgb *= pow(mix(rk, sd, s), vec3(2.2));
}`);
      fs = fs.replace('#include <opaque_fragment>', `
${o.caustics ? `{
  float dep = max(uwSurfaceY - vUwPos.y, 0.0);
  vec2 cp = vUwPos.xz * 0.11 + uwCurrent.xz * uwTime * 0.01;
  float cz = uwCausticF(cp, uwTime * 0.55) * 0.7 + uwCausticF(cp * 1.7 + 0.31, uwTime * 0.43) * 0.45;
  float up = smoothstep(0.1, 0.9, vUwN.y);
  outgoingLight += diffuseColor.rgb * cz * uwCaus * up * uwSunI * exp(-dep * 0.05) * ${(o.causticStrength ?? 1.6).toFixed(2)};
}` : ''}
#include <opaque_fragment>
gl_FragColor.rgb = uwApply(gl_FragColor.rgb, vUwPos);`);
      sh.vertexShader = vs; sh.fragmentShader = fs;
    };
    mat.customProgramCacheKey = () => 'uw' + (o.caustics ? 'c' : '') + (o.triplanar ? 't' : '') + (o.swim ? 's' : '') + (o.causticStrength ?? '');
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
        c += uwSunCol * pow(s, 12.0) * 0.15 * uwSunI * exp(-camDep * 0.04);
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }));
  dome.renderOrder = -10; dome.frustumCulled = false; objs.add(dome);

  // Surface from below: Snell's window, total internal reflection outside it, ripples and foam.
  const surfGeo = new THREE.PlaneGeometry(520, 520, 1, 1); surfGeo.rotateX(Math.PI / 2);
  const surfU = { uFoamZ: { value: opts.foamLine ?? -1e9 } };
  const surface = new THREE.Mesh(surfGeo, new THREE.ShaderMaterial({
    side: THREE.DoubleSide, transparent: false, depthWrite: true, fog: false, uniforms: { ...U, ...surfU },
    vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `${GLSL_COMMON} uniform vec3 uwSky, uwSunDir, uwSunCol; uniform float uFoamZ; varying vec3 vW;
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
        vec3 n = normalize(vec3(g.x * 0.55, -1.0, g.y * 0.55));        // normal facing down into the water
        vec3 r = refract(v, n, 1.333);
        float camDep = max(uwSurfaceY - uwCam.y, 0.0);
        vec3 inside;
        if (dot(r, r) < 0.001) {                         // total internal reflection: mirror of the deep
          inside = uwBack(vec3(v.x, -v.y, v.z)) * 0.9;   // mirror of the water below
        } else {
          float sk = clamp(r.y, 0.0, 1.0);
          vec3 sky = mix(uwSky * 0.85, uwSky * 1.25, sk);
          float sun = pow(max(dot(normalize(r), normalize(uwSunDir)), 0.0), 220.0);
          inside = sky * uwSunI * 0.7 * (0.7 + 0.7 * uwCausticF(vW.xz * 0.045 + g * 0.25, uwTime * 0.5)) + uwSunCol * sun * 3.0 * uwSunI;
          float edge = smoothstep(0.0, 0.3, r.y);
          inside = mix(uwBack(vec3(v.x, -v.y, v.z)) * 0.9, inside, edge);
        }
        float foam = smoothstep(uFoamZ + 8.0, uFoamZ, vW.z) * (0.55 + 0.45 * sin(vW.x * 0.7 + t * 2.0 + g.x * 9.0));
        inside = mix(inside, vec3(0.92, 0.97, 1.0) * uwSunI, clamp(foam, 0.0, 1.0) * 0.6);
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

  // Marine snow: specks that wrap around the camera so there are always some in view.
  const SNOW = opts.snow ?? 900, BOX = 26;
  const snowGeo = new THREE.BufferGeometry();
  const sp = new Float32Array(SNOW * 3), ss = new Float32Array(SNOW);
  for (let i = 0; i < SNOW; i++) { sp[i * 3] = Math.random() * BOX; sp[i * 3 + 1] = Math.random() * BOX; sp[i * 3 + 2] = Math.random() * BOX; ss[i] = Math.random(); }
  snowGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3)); snowGeo.setAttribute('aS', new THREE.BufferAttribute(ss, 1));
  const snow = new THREE.Points(snowGeo, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...U, uBox: { value: BOX }, uPx: { value: 1 } },
    vertexShader: `${GLSL_COMMON} uniform float uBox, uPx; attribute float aS; varying float vA; varying vec3 vC;
      void main(){
        vec3 drift = uwCurrent * uwTime * 0.35 + vec3(sin(uwTime * 0.3 + aS * 30.0) * 0.3, -uwTime * 0.03 * (0.5 + aS), cos(uwTime * 0.25 + aS * 20.0) * 0.3);
        vec3 p = mod(position + drift - uwCam + uBox * 0.5, uBox) - uBox * 0.5 + uwCam;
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

  // Bubbles: a pool that emitters and the game can draw on.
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
        vA = clamp(aLife, 0.0, 1.0) * exp(-d * 0.06) * step(position.y, uwSurfaceY - 0.05);
        vC = mix(vec3(0.9, 0.97, 1.0), uwShallow * 2.0, 0.3) * (0.4 + 0.6 * uwSunI); }`,
    fragmentShader: `varying float vA; varying vec3 vC; void main(){ vec2 q = gl_PointCoord - 0.5; float r = length(q);
        float ring = smoothstep(0.5, 0.42, r) * (0.35 + smoothstep(0.25, 0.45, r)); float hl = smoothstep(0.14, 0.0, length(q - vec2(-0.15, -0.15)));
        gl_FragColor = vec4(vC + hl, (ring * 0.6 + hl) * vA);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }));
  bubbles.frustumCulled = false; bubbles.renderOrder = 7; objs.add(bubbles);

  function emitBubbles(pos, count = 6, spread = 0.15, size = 0.02) {
    for (let k = 0; k < count; k++) {
      const i = bub.head; bub.head = (bub.head + 1) % bub.n;
      bp[i * 3] = pos.x + (Math.random() - 0.5) * spread; bp[i * 3 + 1] = pos.y + (Math.random() - 0.5) * spread; bp[i * 3 + 2] = pos.z + (Math.random() - 0.5) * spread;
      bs[i] = size * (0.4 + Math.random() * 1.2); bl[i] = 1;
      bub.v[i * 3] = (Math.random() - 0.5) * 0.2; bub.v[i * 3 + 1] = 0.3 + Math.random() * 0.4; bub.v[i * 3 + 2] = (Math.random() - 0.5) * 0.2;
    }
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

  const tmp = new THREE.Vector3();
  function update(dt, camera) {
    U.uwTime.value += dt;
    U.uwCam.value.copy(camera.getWorldPosition(tmp));
    const cam = U.uwCam.value, sy = U.uwSurfaceY.value;
    dome.position.copy(cam);
    surface.position.set(cam.x, sy, cam.z);
    // rays: keep a ring of shafts drifting around the camera, hung from the surface
    for (let i = 0; i < RAYS; i++) {
      const d = rayData[i]; d.a += d.drift * dt;
      const x = cam.x + Math.cos(d.a) * d.r, z = cam.z + Math.sin(d.a) * d.r;
      for (let k = 0; k < 4; k++) rTop.set([x, sy, z], (i * 4 + k) * 3);
    }
    rayGeo.attributes.position.needsUpdate = true;
    // bubbles rise, wobble, burst at the surface
    for (let i = 0; i < bub.n; i++) {
      if (bl[i] <= 0) continue;
      const v = bub.v;
      bp[i * 3] += (v[i * 3] + Math.sin(U.uwTime.value * 6 + i) * 0.08 + U.uwCurrent.value.x * 0.4) * dt;
      bp[i * 3 + 1] += v[i * 3 + 1] * dt * (1 + bs[i] * 20); v[i * 3 + 1] = Math.min(v[i * 3 + 1] + dt * 0.6, 1.4);
      bp[i * 3 + 2] += (v[i * 3 + 2] + Math.cos(U.uwTime.value * 5 + i) * 0.08 + U.uwCurrent.value.z * 0.4) * dt;
      if (bp[i * 3 + 1] > sy - 0.05) bl[i] = 0; else bl[i] = Math.min(1, bl[i]);
    }
    bubGeo.attributes.position.needsUpdate = true; bubGeo.attributes.aLife.needsUpdate = true; bubGeo.attributes.aSize.needsUpdate = true;
  }

  function setPixelRatio(pr) { snow.material.uniforms.uPx.value = pr; bubbles.material.uniforms.uPx.value = pr; }

  return { uniforms: U, group: objs, patch, update, setTime, emitBubbles, setPixelRatio, surface, dome, rays: raysMesh, snow, bubbles };
}
