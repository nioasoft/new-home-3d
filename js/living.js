/**
 * Living room (3.10 × 3.30): the porcelain TV wall with a 70" screen and a 1.50 linear fireplace,
 * the 3.06 leather corner sofa, the 45 × 40 ottoman, the Ø34 side table, three relief panels
 * with picture lights, sheer curtains. Also the hall: olive tree, console and downlights.
 */
import * as THREE from 'three';
import { M } from './mats.js';
import { bx, cb, cy, put, lathe, solids, scaleUV } from './kit.js';
import { vase, branch, tree, linearLight, downlight, pictureLight, glow, curtain } from './pieces.js';
import { H, D } from './layout.js';
import { groups } from './house.js';

/** Animated flames for the linear fireplace: additive, so they glow into the bloom pass. */
export const fire = {
  mat: new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uOn: { value: 1 } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform float uTime; uniform float uOn; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
        return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      void main(){
        vec2 uv = vUv;
        float t = uTime;
        float tongues = 0.55 + 0.45 * sin(uv.x * 70. + n(vec2(uv.x * 9., t * 0.8)) * 5.);
        float flick = n(vec2(uv.x * 16., uv.y * 3. - t * 2.4)) * 0.65 + n(vec2(uv.x * 38., uv.y * 7. - t * 3.6)) * 0.35;
        float edge = smoothstep(0.0, 0.08, uv.x) * smoothstep(1.0, 0.92, uv.x);
        float f = clamp((1.0 - uv.y) * 1.35 - (1.0 - flick) * 0.75 - (1.0 - tongues) * 0.3, 0., 1.) * edge;
        vec3 col = mix(vec3(1.0, 0.28, 0.04), vec3(1.0, 0.82, 0.45), f * f);
        gl_FragColor = vec4(col * f * 4.0 * uOn, 1.0);
      }`,
  }),
  light: null,
};

function tvWall(p) {
  const x = 3.11;
  // three porcelain slabs 1.10 × 2.40, the middle one mirrored for a book-matched vein
  for (let i = 0; i < 3; i++) {
    const z0 = 6.74 + i * 1.1, m = bx(p, x - 0.02, z0, x, z0 + 1.1, 0, H, M.tv, { tile: 0, cast: false });
    if (i === 1) { const uv = m.geometry.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setX(k, 1 - uv.getX(k)); }
  }
  const zc = 8.39;
  // fireplace 1.50 wide: black box, flames, ember strip, glass front
  bx(p, x - 0.08, zc - 0.77, x - 0.02, zc + 0.77, 0.33, 0.69, M.black, { cast: false });
  put(p, new THREE.PlaneGeometry(1.4, 0.27), fire.mat, x - 0.083, 0.5, zc, { ry: -Math.PI / 2, cast: false, receive: false });
  bx(p, x - 0.086, zc - 0.68, x - 0.08, zc + 0.68, 0.365, 0.38, M.flame, { cast: false });
  put(p, new THREE.PlaneGeometry(1.5, 0.34), M.glass, x - 0.09, 0.51, zc, { ry: -Math.PI / 2, cast: false });
  // 70-inch screen (1.55 × 0.87)
  bx(p, x - 0.06, zc - 0.78, x - 0.02, zc + 0.78, 0.95, 1.825, M.black);
  bx(p, x - 0.062, zc - 0.765, x - 0.06, zc + 0.765, 0.963, 1.812, M.screen, { cast: false });
  // LED cove washing up the slabs from the floor
  bx(p, x - 0.05, 6.76, x - 0.02, D - 0.02, 0, 0.012, M.led, { cast: false });
  glow(p, 3.3, 0.7, x - 0.025, 0.35, 8.39, -Math.PI / 2, false);
}

function sofa(p) {
  const C = (x0, z0, x1, z1, y0, y1, r = 0.06) => bx(p, x0, z0, x1, z1, y0, y1, M.sofa, { r, seg: 4 });
  bx(p, 0.08, 6.96, 0.92, 9.86, 0, 0.1, M.plinth, { cast: false });
  bx(p, 0.92, 9.06, 1.66, 9.86, 0, 0.1, M.plinth, { cast: false });
  C(0, 6.88, 1.0, 9.94, 0.1, 0.3, 0.03);
  C(1.0, 8.98, 1.74, 9.94, 0.1, 0.3, 0.03);
  for (let i = 0; i < 3; i++) C(0.22, 7.105 + i * 0.627, 1.0, 7.1 + (i + 1) * 0.627 - 0.005, 0.3, 0.46);
  C(0.22, 8.985, 1.0, 9.7, 0.3, 0.46);
  C(1.005, 8.985, 1.74, 9.7, 0.3, 0.46);
  for (let i = 0; i < 4; i++) C(0, 7.1 + i * 0.66 + 0.005, 0.24, 7.1 + (i + 1) * 0.66 - 0.005, 0.3, 0.82, 0.07);
  C(0.24, 9.7, 0.99, 9.94, 0.3, 0.82, 0.07);
  C(0.995, 9.7, 1.74, 9.94, 0.3, 0.82, 0.07);
  C(0, 6.88, 1.0, 7.1, 0.1, 0.62);
  C(0.02, 8.95, 0.24, 9.62, 0.82, 0.97, 0.05);
  solids.push([0, 6.88, 1.0, 9.94], [1.0, 8.98, 1.74, 9.94]);
}

function smallPieces(p) {
  // ottoman Ø45 × 40 in bouclé
  const pouf = lathe(p, [[0, 0], [0.17, 0], [0.19, 0.03], [0.17, 0.12], [0.165, 0.2], [0.205, 0.25], [0.225, 0.31], [0.215, 0.37], [0.17, 0.396], [0, 0.4]], 1.85, 8.35, 0, M.boucle, { seg: 40 });
  scaleUV(pouf.geometry, 10, 4);
  solids.push([1.63, 8.13, 2.07, 8.57]);
  // side table Ø34, 55 high: marble cone and an amber glass top, candle and a gold vase
  const sx = 0.24, sz = 6.64;
  lathe(p, [[0, 0], [0.13, 0], [0.125, 0.04], [0.075, 0.3], [0.05, 0.535], [0, 0.535]], sx, sz, 0, M.stone, { seg: 32 });
  cy(p, sx, sz, 0.535, 0.55, 0.17, M.amber, { seg: 40 });
  cy(p, sx - 0.06, sz - 0.04, 0.55, 0.63, 0.034, M.wax, { seg: 16 });
  cy(p, sx - 0.06, sz - 0.04, 0.632, 0.66, 0.006, M.flame, { r2: 0.0, seg: 8, cast: false });
  lathe(p, [[0, 0], [0.03, 0], [0.05, 0.05], [0.04, 0.11], [0.018, 0.14], [0.02, 0.15], [0, 0.15]], sx + 0.06, sz + 0.05, 0.55, M.metal, { seg: 24 });
  branch(p, sx + 0.06, 0.68, sz + 0.05, { len: 0.38, seed: 12 });
  solids.push([sx - 0.17, sz - 0.17, sx + 0.17, sz + 0.17]);
}

function artWall(p) {
  for (const zc of [7.55, 8.32, 9.09]) {
    const y0 = 1.12, y1 = 2.02, w = 0.6, h = y1 - y0;
    bx(p, 0, zc - w / 2, 0.03, zc + w / 2, y0, y1, M.art, { tile: 0, cast: false });
    for (const [a, b, c, d] of [[zc - w / 2 - 0.02, zc - w / 2, y0 - 0.02, y1 + 0.02], [zc + w / 2, zc + w / 2 + 0.02, y0 - 0.02, y1 + 0.02], [zc - w / 2, zc + w / 2, y0 - 0.02, y0], [zc - w / 2, zc + w / 2, y1, y1 + 0.02]]) {
      bx(p, 0, a, 0.045, b, c, d, M.metal, { cast: false });
    }
    pictureLight(p, 0, y1 + 0.1, zc, 0.34);
    void h;
  }
}

export function buildLiving(p) {
  tvWall(p);
  sofa(p);
  smallPieces(p);
  artWall(p);
  linearLight(p, 1.55, 8.4, 2.3, 'z', { body: M.metal });
  const c = curtain(p, 0.05, 3.06, D - 0.1, 0.02, H - 0.02, true);
  c.userData.mat = M.curtain;
  groups.south.push(c);
}

export function buildHall(p) {
  tree(p, 3.62, 4.5, { h: 1.8, seed: 5 });
  solids.push([3.38, 4.26, 3.86, 4.74]);
  // wall-hung fluted console with a round mirror on the back of the TV wall
  bx(p, 3.41, 7.05, 3.71, 8.45, 0.42, 0.8, M.fluted);
  vase(p, 3.56, 0.8, 7.35, { mat: M.ceramic, h: 0.3, len: 0.42, seed: 21 });
  lathe(p, [[0, 0], [0.05, 0], [0.09, 0.08], [0.08, 0.16], [0, 0.16]], 3.56, 8.15, 0.8, M.black, { seg: 24 });
  const mirror = put(p, new THREE.CylinderGeometry(0.42, 0.42, 0.015, 56), new THREE.MeshStandardMaterial({ color: '#d9d9d6', metalness: 1, roughness: 0.03 }), 3.42, 1.55, 7.75, { rz: Math.PI / 2, cast: false });
  put(p, new THREE.TorusGeometry(0.42, 0.014, 10, 64), M.metal, 3.43, 1.55, 7.75, { ry: Math.PI / 2, cast: false });
  void mirror;
  solids.push([3.41, 7.05, 3.71, 8.45]);
  for (const [x, z] of [[4.3, 4.7], [4.1, 6.6], [4.1, 8.5], [1.55, 0.95 + 1.99], [4.5, 0.6]]) downlight(p, x, z);
}
