/** Reusable furniture, plants and light fixtures. Each piece faces +z in its own group. */
import * as THREE from 'three';
import { M } from './mats.js';
import { cb, cy, lathe, put, at, rng } from './kit.js';
import { fade } from './tex.js';

/** Bouclé barrel chair, as in Tal's dining render. */
export function chairBoucle(p, x, z, ry) {
  const g = at(p, x, z, ry);
  for (const [lx, lz] of [[-0.18, -0.16], [0.18, -0.16], [-0.17, 0.17], [0.17, 0.17]]) cy(g, lx, lz, 0, 0.42, 0.013, M.black, { r2: 0.011, seg: 10 });
  cb(g, 0, 0.47, 0.01, 0.5, 0.12, 0.47, M.boucle, { r: 0.05 });
  put(g, new THREE.CylinderGeometry(0.245, 0.245, 0.3, 28, 1, true, Math.PI / 2, Math.PI), M.boucle, 0, 0.66, 0);
  put(g, new THREE.TorusGeometry(0.245, 0.07, 12, 32, Math.PI), M.boucle, 0, 0.8, 0, { rx: -Math.PI / 2 });
  for (const s of [-1, 1]) put(g, new THREE.SphereGeometry(0.07, 12, 10), M.boucle, s * 0.245, 0.8, 0);
  return g;
}

/** Black metal chair with a bouclé seat and a leather bolster back. */
export function chairBolster(p, x, z, ry) {
  const g = at(p, x, z, ry);
  for (const [lx, lz] of [[-0.21, -0.19], [0.21, -0.19], [-0.21, 0.19], [0.21, 0.19]]) {
    cb(g, lx, lz < 0 ? 0.4 : 0.22, lz, 0.022, lz < 0 ? 0.8 : 0.44, 0.022, M.black);
  }
  for (const s of [-1, 1]) cb(g, s * 0.21, 0.6, 0.0, 0.02, 0.02, 0.4, M.black);
  cb(g, 0, 0.47, 0.01, 0.46, 0.1, 0.44, M.boucle, { r: 0.04 });
  put(g, new THREE.CylinderGeometry(0.075, 0.075, 0.44, 20), M.sofa, 0, 0.74, -0.17, { rz: Math.PI / 2 });
  return g;
}

/** Gold-framed counter stool with a leather seat. */
export function stool(p, x, z, ry) {
  const g = at(p, x, z, ry);
  for (const [lx, lz] of [[-0.17, -0.16], [0.17, -0.16], [-0.17, 0.16], [0.17, 0.16]]) {
    const leg = put(g, new THREE.CylinderGeometry(0.011, 0.012, 0.66, 8), M.metal, lx, 0.33, lz);
    leg.rotation.set(-lz * 0.18, 0, lx * 0.18);
  }
  put(g, new THREE.TorusGeometry(0.18, 0.009, 8, 32), M.metal, 0, 0.27, 0, { rx: Math.PI / 2 });
  cb(g, 0, 0.68, 0, 0.42, 0.07, 0.4, M.seat, { r: 0.03 });
  put(g, new THREE.TorusGeometry(0.2, 0.035, 10, 24, Math.PI), M.seat, 0, 0.86, 0.02, { rx: -Math.PI / 2 });
  for (const s of [-1, 1]) cy(g, s * 0.2, 0.02, 0.7, 0.86, 0.01, M.metal, { seg: 8 });
  return g;
}

/** Leaves along a few stems: olive or eucalyptus sprigs for vases. */
export function branch(p, x, y, z, { len = 0.5, stems = 6, per = 14, lean = 0.5, seed = 1, size = 1.3, mat = M.leaf } = {}) {
  const r = rng(seed), n = stems * per, leaf = new THREE.SphereGeometry(1, 6, 4);
  const inst = new THREE.InstancedMesh(leaf, mat, n), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  const stemMat = M.leaf2;
  let k = 0;
  for (let s = 0; s < stems; s++) {
    const a = (s / stems) * Math.PI * 2 + r(), tilt = lean * (0.6 + r() * 0.8), L = len * (0.7 + r() * 0.5);
    const dir = new THREE.Vector3(Math.sin(a) * Math.sin(tilt), Math.cos(tilt), Math.cos(a) * Math.sin(tilt));
    const stem = put(p, new THREE.CylinderGeometry(0.0012, 0.0022, L, 5), stemMat, x + dir.x * L / 2, y + dir.y * L / 2, z + dir.z * L / 2, { cast: false });
    stem.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    for (let i = 0; i < per; i++) {
      const t = 0.25 + (i / per) * 0.75, side = i % 2 ? 1 : -1;
      e.set(r() * 1.2 - 0.6, a + side * 1.2, side * (0.7 + r() * 0.5));
      q.setFromEuler(e);
      const s1 = size * (0.6 + r() * 0.5);
      m4.compose(new THREE.Vector3(x + dir.x * L * t, y + dir.y * L * t, z + dir.z * L * t), q, new THREE.Vector3(0.011 * s1, 0.003, 0.032 * s1));
      inst.setMatrixAt(k++, m4);
    }
  }
  inst.castShadow = false;
  p.add(inst);
  return inst;
}

/** Small olive tree in a ceramic pot. */
export function tree(p, x, z, { h = 1.7, seed = 4 } = {}) {
  lathe(p, [[0, 0], [0.19, 0], [0.24, 0.42], [0.25, 0.46], [0.22, 0.46], [0.2, 0.44], [0, 0.44]], x, z, 0, M.pot);
  cy(p, x, z, 0.4, h * 0.62, 0.03, M.board, { r2: 0.02, seg: 8 });
  const r = rng(seed), n = 520, inst = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 4), M.leaf, n);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2, rad = Math.sqrt(r()) * 0.42, yy = h * 0.6 + (r() - 0.3) * h * 0.45 * (1 - rad);
    e.set(r() * 3, r() * 3, r() * 3);
    q.setFromEuler(e);
    const s = 0.7 + r() * 0.6;
    m4.compose(new THREE.Vector3(x + Math.cos(a) * rad, yy, z + Math.sin(a) * rad * 0.9), q, new THREE.Vector3(0.013 * s, 0.003, 0.04 * s));
    inst.setMatrixAt(i, m4);
  }
  inst.castShadow = true;
  p.add(inst);
}

/** Vase with a sprig of olive. */
export function vase(p, x, y, z, { h = 0.24, mat = M.smoke, seed = 2, len = 0.45 } = {}) {
  lathe(p, [[0, 0], [0.05, 0], [0.085, h * 0.35], [0.075, h * 0.7], [0.03, h * 0.92], [0.034, h], [0.03, h]], x, z, y, mat, { cast: false });
  branch(p, x, y + h * 0.8, z, { len, seed });
}

/** Linear ceiling light: a body with a glowing underside. dir 'x' or 'z'. */
export function linearLight(p, x, z, len, dir, { y = 2.4, body = M.black, drop = 0, w = 0.055 } = {}) {
  const sx = dir === 'x' ? len : w, sz = dir === 'x' ? w : len, yb = y - drop;
  cb(p, x, yb - 0.035, z, sx, 0.07, sz, body, { cast: false });
  cb(p, x, yb - 0.072, z, sx - 0.01, 0.006, sz - 0.01 > 0.02 ? sz - 0.01 : sz, M.lamp, { cast: false });
  if (drop > 0) {
    const off = (len / 2) - 0.08;
    for (const s of [-1, 1]) {
      const cx = dir === 'x' ? x + s * off : x, cz = dir === 'x' ? z : z + s * off;
      cy(p, cx, cz, yb, y, 0.002, M.black, { seg: 4, cast: false });
    }
  }
}

/** Round flush ceiling light with a gold rim. */
export function roundLight(p, x, z, r, y = 2.4) {
  cy(p, x, z, y - 0.07, y, r, M.metal, { seg: 48, cast: false });
  cy(p, x, z, y - 0.075, y - 0.069, r - 0.02, M.lamp, { seg: 48, cast: false });
}

/** Recessed downlight. */
export function downlight(p, x, z, y = 2.4) {
  cy(p, x, z, y - 0.006, y, 0.05, M.black, { seg: 20, cast: false });
  cy(p, x, z, y - 0.008, y - 0.004, 0.036, M.lamp, { seg: 20, cast: false });
}

/** Brass picture light over a frame on a wall facing +x. */
export function pictureLight(p, x, y, z, len = 0.3) {
  put(p, new THREE.CylinderGeometry(0.018, 0.018, len, 14), M.metal, x + 0.13, y, z, { rx: Math.PI / 2, cast: false });
  put(p, new THREE.CylinderGeometry(0.01, 0.01, 0.12, 8), M.metal, x + 0.065, y + 0.02, z, { rz: Math.PI / 2 - 0.3, cast: false });
  cb(p, x + 0.13, y - 0.019, z, 0.016, 0.004, len - 0.03, M.lamp, { cast: false });
}

/** Sheer curtain hanging from the ceiling, gently pleated. alongX: runs along x at depth c. */
export function curtain(p, a0, a1, c, y0, y1, alongX = true) {
  const len = a1 - a0, h = y1 - y0, geo = new THREE.PlaneGeometry(len, h, Math.round(len / 0.02), 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin((pos.getX(i) / 0.15) * Math.PI * 2) * 0.03);
  geo.computeVertexNormals();
  const m = alongX
    ? put(p, geo, M.curtain, (a0 + a1) / 2, (y0 + y1) / 2, c, { cast: false })
    : put(p, geo, M.curtain, c, (y0 + y1) / 2, (a0 + a1) / 2, { ry: Math.PI / 2, cast: false });
  m.renderOrder = 2;
  return m;
}

/** Glow card: an additive plane for LED washes (under cabinets, the TV-wall cove). */
export function glow(p, w, h, x, y, z, ry, toTop, color = '#ffc98a') {
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, alphaMap: fade(toTop), blending: THREE.AdditiveBlending, depthWrite: false });
  const m = put(p, new THREE.PlaneGeometry(w, h), mat, x, y, z, { ry, cast: false, receive: false });
  m.userData.glow = true;
  return m;
}
