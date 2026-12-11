/** Small geometry helpers. Every builder places things by plan coordinates (x, z) in metres. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

/** Plan rectangles [x0, z0, x1, z1] that the walk camera cannot enter. */
export const solids = [];

/** Draws nothing on screen but still casts shadows: used for cut-away walls and the ceiling. */
export const SHADOW_ONLY = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });

export function scaleUV(geo, su, sv) {
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv);
  uv.needsUpdate = true;
}

/** BoxGeometry faces come as +x, -x, +y, -y, +z, -z with 4 vertices each. */
function boxUV(geo, w, h, d, s) {
  const f = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  const uv = geo.attributes.uv;
  for (let k = 0; k < 6; k++) {
    for (let i = 0; i < 4; i++) {
      const j = k * 4 + i;
      uv.setXY(j, (uv.getX(j) * f[k][0]) / s, (uv.getY(j) * f[k][1]) / s);
    }
  }
  uv.needsUpdate = true;
}

function finish(m, o) {
  m.castShadow = o.cast !== false;
  m.receiveShadow = o.receive !== false;
  if (o.name) m.name = o.name;
  return m;
}

/** Axis-aligned box from plan extents and heights. o: { r, seg, tile, cast, receive, solid } */
export function bx(p, x0, z0, x1, z1, y0, y1, mat, o = {}) {
  const w = Math.abs(x1 - x0), h = Math.abs(y1 - y0), d = Math.abs(z1 - z0);
  const s = o.tile ?? mat.userData.tile;
  let geo;
  if (o.r) {
    const r = Math.min(o.r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001);
    geo = new RoundedBoxGeometry(w, h, d, o.seg || 3, Math.max(r, 0.001));
    if (s) scaleUV(geo, Math.max(w, d) / s, h / s);
  } else {
    geo = new THREE.BoxGeometry(w, h, d);
    if (s) boxUV(geo, w, h, d, s);
  }
  const m = new THREE.Mesh(geo, mat);
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  if (o.solid) solids.push([Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)]);
  p.add(m);
  return finish(m, o);
}

/** Box by centre and size, in a local group (used for furniture built around its own origin). */
export function cb(p, x, y, z, w, h, d, mat, o = {}) {
  return bx(p, x - w / 2, z - d / 2, x + w / 2, z + d / 2, y - h / 2, y + h / 2, mat, o);
}

/** Vertical cylinder. o: { r2 (top radius), seg, open, start, len } */
export function cy(p, x, z, y0, y1, r, mat, o = {}) {
  const geo = new THREE.CylinderGeometry(o.r2 ?? r, r, y1 - y0, o.seg || 24, 1, !!o.open, o.start || 0, o.len || Math.PI * 2);
  if (o.uvU || o.uvV) scaleUV(geo, o.uvU || 1, o.uvV || 1);
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, (y0 + y1) / 2, z);
  if (o.solid) solids.push([x - r, z - r, x + r, z + r]);
  p.add(m);
  return finish(m, o);
}

/** Lathe from a profile of [radius, height] pairs, standing at (x, y0, z). */
export function lathe(p, pts, x, z, y0, mat, o = {}) {
  const geo = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), o.seg || 32);
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y0, z);
  p.add(m);
  return finish(m, o);
}

/** Any geometry, with optional rotations. */
export function put(p, geo, mat, x, y, z, o = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0);
  p.add(m);
  return finish(m, o);
}

/** A group standing at plan (x, z), turned by ry (0 = facing +z). */
export function at(p, x, z, ry = 0, y = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = ry;
  p.add(g);
  return g;
}

/** Seeded random numbers, so every load builds the same scene. */
export function rng(seed) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}
