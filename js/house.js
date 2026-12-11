/**
 * The shell of the ground floor from the permit plan: walls with their openings, closed doors,
 * the service core (safe room used as pantry, laundry), the private wing, the stair, ceiling,
 * and the garden around the house.
 */
import * as THREE from 'three';
import { M } from './mats.js';
import { bx, cb, cy, put, solids } from './kit.js';
import { W, D, H, T, FLOOR2, STAIR } from './layout.js';

/** Meshes the camera logic switches: exterior walls per side, ceiling, caps over closed rooms. */
export const groups = { north: [], south: [], west: [], east: [], ceiling: [], shaft: [], caps: [] };

/** Axis-aligned wall with openings [from, to, sill, head] along its long side. */
function wall(p, x0, z0, x1, z1, open = [], group = null, mat = M.paint) {
  const alongX = x1 - x0 >= z1 - z0, a1 = alongX ? x1 : z1, out = [];
  const seg = (s0, s1, y0, y1) => {
    if (s1 - s0 < 0.005 || y1 - y0 < 0.005) return;
    const m = alongX ? bx(p, s0, z0, s1, z1, y0, y1, mat) : bx(p, x0, s0, x1, s1, y0, y1, mat);
    m.userData.mat = mat;
    out.push(m);
  };
  let cur = alongX ? x0 : z0;
  for (const [o0, o1, y0, y1] of [...open].sort((a, b) => a[0] - b[0])) {
    seg(cur, o0, 0, H);
    seg(o0, o1, 0, y0);
    seg(o0, o1, y1, H);
    cur = o1;
  }
  seg(cur, a1, 0, H);
  solids.push([x0, z0, x1, z1]);
  if (group) groups[group].push(...out);
  return out;
}

/** Window: frame, mullion, glass and sill in an opening of a wall that runs along x or z. */
function windowIn(p, alongX, c, a0, a1, y0, y1, panes = 2, group = null) {
  const fr = 0.05, t = 0.06;
  const B = (u0, u1, v0, v1, mat, dd = t) => {
    const m = alongX ? bx(p, u0, c - dd / 2, u1, c + dd / 2, v0, v1, mat, { cast: false }) : bx(p, c - dd / 2, u0, c + dd / 2, u1, v0, v1, mat, { cast: false });
    m.userData.mat = mat;
    if (group) groups[group].push(m);
    return m;
  };
  B(a0, a1, y0, y0 + fr, M.frame); B(a0, a1, y1 - fr, y1, M.frame);
  B(a0, a0 + fr, y0, y1, M.frame); B(a1 - fr, a1, y0, y1, M.frame);
  for (let i = 1; i < panes; i++) { const m = a0 + ((a1 - a0) * i) / panes; B(m - fr / 2, m + fr / 2, y0, y1, M.frame); }
  B(a0 + fr, a1 - fr, y0 + fr, y1 - fr, M.glass, 0.01);
}

/** Closed flush door with a slim handle, set into an opening. face: +1/-1 toward which side the handle sits. */
function door(p, alongX, c, a0, a1, mat = M.door, face = 1, hgt = 2.1) {
  const d = 0.04;
  const m = alongX ? bx(p, a0 + 0.01, c - d / 2, a1 - 0.01, c + d / 2, 0, hgt, mat) : bx(p, c - d / 2, a0 + 0.01, c + d / 2, a1 - 0.01, 0, hgt, mat);
  const hx = alongX ? a1 - 0.1 : c + face * 0.04, hz = alongX ? c + face * 0.04 : a1 - 0.1;
  const hd = cb(p, hx, 1.0, hz, alongX ? 0.02 : 0.03, 0.32, alongX ? 0.03 : 0.02, M.black, { cast: false });
  return [m, hd];
}

function cap(p, x0, z0, x1, z1) {
  const m = bx(p, x0, z0, x1, z1, H, H + 0.12, M.cap, { cast: false });
  groups.caps.push(m);
}

export function buildHouse(p) {
  // exterior walls, openings as on the plan and the elevations: on the north only the entrance door
  // and the bedroom window (the 1.30 beside the door is new wall, so the dining corner has no window);
  // on the south the 2.20 sliding door, the stair window and the bedroom window, sills at 1.10
  wall(p, -T, -T, W + T, 0, [[3.35, 4.35, 0, 2.1], [6.46, 7.64, 1.1, 2.1]], 'north');
  wall(p, -T, D, W + T, D + T, [[0.36, 2.56, 0, 2.1], [3.2, 4.35, 1.1, 2.1], [6.55, 7.75, 1.1, 2.1]], 'south');
  wall(p, -T, 0, 0, D, [], 'west');
  wall(p, W, 0, W + T, D, [], 'east');
  windowIn(p, true, -0.1, 6.46, 7.64, 1.1, 2.1, 2, 'north');
  windowIn(p, true, D + 0.1, 0.36, 2.56, 0, 2.1, 2, 'south');
  windowIn(p, true, D + 0.1, 3.2, 4.35, 1.1, 2.1, 2, 'south');
  windowIn(p, true, D + 0.1, 6.55, 7.75, 1.1, 2.1, 2, 'south');
  const fd = door(p, true, -0.07, 3.35, 4.35, M.front, 1, 2.1);
  for (const m of fd) { m.userData.mat = m.material; groups.north.push(m); }

  // service core: the safe room (used as the pantry) and the laundry, closed
  const core = bx(p, 0, 0, 3.25, 1.99, 0, H, M.paint);
  core.userData.mat = M.paint;
  solids.push([0, 0, 3.25, 1.99]);
  cap(p, 0, 0, 3.25, 1.99);
  door(p, true, 2.01, 1.15, 1.95, M.door, 1, 2.1);

  // partitions of the open space
  wall(p, 3.10, 1.99, 3.25, 5.99);            // kitchen wall, dining side 2.38 from the dining wall
  wall(p, 5.63, 0, 5.83, 4.03);               // dining wall, 4.03
  wall(p, 3.11, 6.74, 3.41, D);               // TV wall, 3.30

  // private wing: bedroom 1, corridor, toilet and bath, bedroom 2 (closed, not designed here)
  wall(p, 5.83, 3.93, W, 4.03, [[5.95, 6.75, 0, 2.1]]);
  door(p, true, 3.98, 5.95, 6.75, M.door, 1);
  wall(p, 6.8, 4.03, 6.9, 6.84, [[4.12, 4.72, 0, 2.1], [5.45, 6.15, 0, 2.1]]);
  door(p, false, 6.85, 4.12, 4.72, M.door, -1);
  door(p, false, 6.85, 5.45, 6.15, M.door, -1);
  wall(p, 5.83, 6.84, W, 6.94, [[5.95, 6.75, 0, 2.1]]);
  door(p, true, 6.89, 5.95, 6.75, M.door, -1);
  wall(p, 5.75, 5.27, 5.83, D);
  cap(p, 5.83, 0, W, 3.93);
  cap(p, 6.9, 4.03, W, 6.84);
  cap(p, 5.83, 6.94, W, D);
  solids.push([5.83, 0, W, 3.93], [6.9, 4.03, W, 6.84], [5.83, 6.94, W, D]);

  buildStair(p);
  buildCeiling(p);
  buildFloor(p);
  buildGarden(p);
}

function buildStair(p) {
  const { x0, x1, landZ0, topZ, bottomX0 } = STAIR, rise1 = 0.165, n = 14, rise2 = (FLOOR2 - 0.66) / n, run = (landZ0 - topZ) / n;
  const tread = (a0, b0, a1, b1, top) => {
    bx(p, a0, b0, a1, b1, 0, top - 0.03, M.paint);
    bx(p, a0 - 0.015, b0 - 0.015, a1, b1, top - 0.03, top, M.tread);
  };
  const w3 = (x0 - bottomX0) / 3;
  for (let i = 0; i < 3; i++) tread(bottomX0 + i * w3, landZ0, bottomX0 + (i + 1) * w3, D, rise1 * (i + 1));
  tread(x0, landZ0, x1, D, 0.66);
  for (let i = 1; i <= n; i++) tread(x0, landZ0 - i * run, x1, landZ0 - (i - 1) * run, 0.66 + i * rise2);
  solids.push([x0, topZ, x1, D], [bottomX0, landZ0, x0, D]);
  // glass balustrade on the open side, following the pitch, with a slim rail
  const len = Math.hypot(landZ0 - topZ, FLOOR2 - 0.66), ang = Math.atan2(FLOOR2 - 0.66, landZ0 - topZ);
  const midZ = (landZ0 + topZ) / 2, midY = (0.66 + FLOOR2) / 2 + 0.5;
  put(p, new THREE.BoxGeometry(0.012, 0.9, len), M.glass, x0 + 0.03, midY, midZ, { rx: ang, cast: false });
  put(p, new THREE.CylinderGeometry(0.02, 0.02, len, 12), M.metal, x0 + 0.03, midY + 0.46, midZ, { rx: Math.PI / 2 + ang, cast: false });
}

function buildCeiling(p) {
  const { x0, x1, landZ0, topZ } = STAIR;
  for (const [a, b, c, d] of [[0, 0, W, topZ], [0, landZ0, W, D], [0, topZ, x0, landZ0], [x1, topZ, W, landZ0]]) {
    const m = bx(p, a, b, c, d, H, H + 0.04, M.ceil, { tile: 0 });
    m.userData.mat = M.ceil;
    groups.ceiling.push(m);
  }
  // short shaft over the stairwell so the walk view looks up into a white void, not the sky
  for (const [a, b, c, d] of [[x0 - 0.05, topZ, x0, landZ0], [x1, topZ, x1 + 0.05, landZ0], [x0, topZ - 0.05, x1, topZ], [x0, landZ0, x1, landZ0 + 0.05]]) {
    groups.shaft.push(bx(p, a, b, c, d, H, FLOOR2 + 1.2, M.ceil, { cast: false }));
  }
  groups.shaft.push(bx(p, x0, topZ, x1, landZ0, FLOOR2 + 1.2, FLOOR2 + 1.25, M.ceil, { cast: false }));
}

/** The porcelain floor. Its UVs start at the plan origin so the 1.20 tiles line up with the walls. */
export let floorMesh = null;
function buildFloor(p) {
  const geo = new THREE.PlaneGeometry(W + 0.02, D + 0.02);
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * W) / 2.4, (uv.getY(i) * D) / 2.4);
  floorMesh = put(p, geo, M.floor, W / 2, 0.002, D / 2, { rx: -Math.PI / 2, cast: false });
}

function buildGarden(p) {
  const g = new THREE.PlaneGeometry(60, 60), uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 20, uv.getY(i) * 20);
  put(p, g, M.grass, W / 2, -0.03, D / 2, { rx: -Math.PI / 2, cast: false });
  // back yard 4.00 to the plot line: a paved terrace on the living-room side, the shed in the other corner
  const back = D + T + 4.0, front = -T - 2.1;
  bx(p, -T, D + T, 5.9, back, -0.03, 0.0, M.deck, { cast: false });
  // aluminium pergola, 1.20 deep and +2.45 to +2.60 as on the plan and section A-A;
  // it belongs to the south side, so it is cut away with the south wall in the overview
  const pg = (m) => { m.userData.mat = m.material; groups.south.push(m); };
  const pz = D + T + 1.2;
  for (const x of [-0.1, 2.78, 5.62]) pg(bx(p, x - 0.05, pz - 0.1, x + 0.05, pz, 0, 2.45, M.alu));
  pg(bx(p, -0.15, pz - 0.1, 5.67, pz, 2.45, 2.6, M.alu));
  for (let i = 0; i < 15; i++) { const x = -0.12 + i * 0.4; pg(bx(p, x, D + T, x + 0.05, pz, 2.5, 2.6, M.alu)); }
  bx(p, 6.03, D + 2.62, 8.44, D + 4.68, 0, 2.3, M.ext);
  bx(p, 6.0, D + 2.59, 8.47, D + 4.71, 2.3, 2.38, M.roof, { cast: false });
  // front yard 2.10 deep, paved, with the gate in front of the entrance door
  bx(p, -T, front, W + T, -T, -0.03, 0.0, M.paving, { cast: false });
  bx(p, -T - 0.18, front - 0.12, 2.94, front, 0, 1.0, M.ext);
  bx(p, 4.3, front - 0.12, W + T + 0.18, front, 0, 1.0, M.ext);
  bx(p, -T - 0.18, back, W + T + 0.18, back + 0.12, 0, 1.5, M.ext);
  // plot boundary walls; the neighbours' houses are left out so they never hide the model
  for (const x of [-T - 0.1, W + T + 0.1]) {
    bx(p, x - 0.08, D + T, x + 0.08, back, 0, 1.5, M.ext);
    bx(p, x - 0.08, front, x + 0.08, -T, 0, 1.0, M.ext);
  }
}
