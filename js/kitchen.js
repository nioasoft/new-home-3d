/**
 * Kitchen (two runs facing each other, 4.00 long, 3.10 wide, the pantry door in the middle
 * of the end wall), the Resh-shaped island, and the dining corner (2.38 × 4.03).
 */
import * as THREE from 'three';
import { M } from './mats.js';
import { bx, cb, cy, put, lathe, solids } from './kit.js';
import { chairBoucle, chairBolster, stool, vase, linearLight, roundLight, glow } from './pieces.js';
import { H } from './layout.js';

/** Handleless drawer fronts on a face that looks toward +x (s=1) or -x (s=-1), between z0 and z1. */
function frontsX(p, x, s, z0, z1, units, rows = [[0.11, 0.475], [0.485, 0.835]]) {
  const u = (z1 - z0) / units;
  for (let i = 0; i < units; i++) {
    for (const [y0, y1] of rows) bx(p, x - s * 0.02, z0 + i * u + 0.002, x, z0 + (i + 1) * u - 0.002, y0, y1, M.lower, { r: 0.004, seg: 1, cast: false });
  }
  bx(p, x - s * 0.04, z0, x - s * 0.02, z1, 0.84, 0.86, M.plinth, { cast: false });
}

function leftRun(p) {
  const z0 = 1.99, z1 = 5.99;
  bx(p, 0.06, z0, 0.52, z1, 0, 0.1, M.plinth, { cast: false });
  bx(p, 0, z0, 0.56, z1, 0.1, 0.86, M.lower);
  frontsX(p, 0.6, 1, z0, z1, 5);
  bx(p, 0, z0, 0.63, z1, 0.86, 0.9, M.stone);
  bx(p, 0, z0, 0.015, z1, 0.9, 1.45, M.stone, { cast: false });
  bx(p, 0, z0, 0.36, z1, 1.45, H, M.fluted);
  bx(p, 0.3, z0 + 0.02, 0.33, z1 - 0.02, 1.443, 1.45, M.led, { cast: false });
  glow(p, z1 - z0, 0.55, 0.02, 1.175, (z0 + z1) / 2, Math.PI / 2, true);
  // cooktop, sink with a gooseneck tap
  bx(p, 0.07, 3.75, 0.57, 4.45, 0.9, 0.906, M.ovenGlass, { cast: false });
  bx(p, 0.12, 2.75, 0.5, 3.4, 0.885, 0.9015, M.fridge, { cast: false });
  cy(p, 0.07, 3.07, 0.9, 1.22, 0.016, M.steel, { seg: 12 });
  put(p, new THREE.TorusGeometry(0.1, 0.013, 10, 24, Math.PI), M.steel, 0.17, 1.22, 3.07);
  cy(p, 0.27, 3.07, 1.16, 1.22, 0.014, M.steel, { seg: 12 });
  // things on the counter, as in the render
  cb(p, 0.05, 1.12, 5.66, 0.025, 0.42, 0.26, M.board, { r: 0.01 });
  cb(p, 0.08, 1.06, 5.84, 0.025, 0.32, 0.22, M.board, { r: 0.01 });
  vase(p, 0.3, 0.9, 5.2, { mat: M.ceramic, h: 0.2, len: 0.42, seed: 7 });
  cy(p, 0.1, 3.52, 0.9, 1.08, 0.027, M.smoke, { seg: 14 });
  cy(p, 0.1, 3.6, 0.9, 1.06, 0.025, M.black, { seg: 14 });
  solids.push([0, z0, 0.63, z1]);
}

function rightRun(p) {
  const x = 3.10;
  bx(p, 2.46, 1.99, x, 2.59, 0, H, M.lower);
  bx(p, 2.455, 2.29, 2.46, 2.30, 0.1, H - 0.05, M.plinth, { cast: false });
  // black four-door fridge with a cabinet above it
  bx(p, 2.44, 2.59, x, 3.49, 0, 2.0, M.fridge);
  bx(p, 2.435, 3.035, 2.44, 3.045, 0.1, 2.0, M.plinth, { cast: false });
  bx(p, 2.435, 2.59, 2.44, 3.49, 0.985, 0.995, M.plinth, { cast: false });
  for (const z of [2.98, 3.1]) cb(p, 2.425, 1.45, z, 0.02, 0.5, 0.018, M.steel, { cast: false });
  bx(p, 2.46, 2.59, x, 3.49, 2.0, H, M.lower);
  // oven column with two ovens
  bx(p, 2.46, 3.49, x, 4.09, 0, H, M.lower);
  for (const [y0, y1] of [[0.8, 1.38], [1.4, 1.98]]) {
    bx(p, 2.445, 3.52, 2.46, 4.06, y0, y1, M.ovenGlass, { cast: false });
    cb(p, 2.43, y1 - 0.06, 3.79, 0.015, 0.015, 0.44, M.steel, { cast: false });
  }
  // counter run
  const z0 = 4.09, z1 = 5.99;
  bx(p, 2.58, z0, 3.04, z1, 0, 0.1, M.plinth, { cast: false });
  bx(p, 2.54, z0, x, z1, 0.1, 0.86, M.lower);
  frontsX(p, 2.5, -1, z0, z1, 2);
  bx(p, 2.47, z0, x, z1, 0.86, 0.9, M.stone);
  bx(p, 3.085, z0, x, z1, 0.9, 1.45, M.stone, { cast: false });
  bx(p, 2.75, z0, x, z1, 1.45, H, M.fluted);
  bx(p, 2.77, z0 + 0.02, 2.8, z1 - 0.02, 1.443, 1.45, M.led, { cast: false });
  glow(p, z1 - z0, 0.55, 3.08, 1.175, (z0 + z1) / 2, -Math.PI / 2, true);
  vase(p, 2.86, 0.9, 5.45, { mat: M.ceramic, h: 0.12, len: 0.22, seed: 9 });
  solids.push([2.44, 1.99, x, 5.99]);
}

/** Island shaped like the letter Resh: the 1.50 bar faces the kitchen, the 1.20 leg runs on its right. */
function island(p) {
  bx(p, 0.9, 6.02, 2.35, 6.42, 0.08, 0.86, M.lower);
  bx(p, 1.7, 6.02, 2.35, 7.17, 0.08, 0.86, M.lower);
  bx(p, 0.95, 6.06, 2.3, 6.4, 0, 0.08, M.plinth, { cast: false });
  bx(p, 1.74, 6.4, 2.3, 7.12, 0, 0.08, M.plinth, { cast: false });
  bx(p, 0.9, 6.42, 1.7, 6.44, 0.08, 0.86, M.fluted);
  bx(p, 1.68, 6.44, 1.7, 7.17, 0.08, 0.86, M.fluted);
  bx(p, 2.35, 6.44, 2.37, 7.17, 0.08, 0.86, M.fluted);
  // kitchen-side drawers
  for (const [a, b] of [[0.92, 1.62], [1.64, 2.33]]) {
    for (const [y0, y1] of [[0.1, 0.47], [0.48, 0.84]]) bx(p, a, 6.0, b, 6.02, y0, y1, M.lower, { r: 0.004, seg: 1, cast: false });
  }
  // stone top with waterfall ends
  bx(p, 0.85, 6.02, 2.37, 6.67, 0.86, 0.92, M.stone);
  bx(p, 1.68, 6.67, 2.37, 7.22, 0.86, 0.92, M.stone);
  bx(p, 0.85, 6.02, 0.9, 6.67, 0, 0.86, M.stone);
  bx(p, 1.68, 7.17, 2.37, 7.22, 0, 0.86, M.stone);
  stool(p, 1.05, 6.9, Math.PI);
  stool(p, 1.45, 6.9, Math.PI);
  linearLight(p, 1.6, 6.34, 1.2, 'x', { y: H, drop: 0.8 });
  solids.push([0.85, 6.02, 2.37, 6.67], [1.68, 6.67, 2.37, 7.22]);
}

export function buildKitchen(p) {
  leftRun(p);
  rightRun(p);
  island(p);
  linearLight(p, 0.85, 3.99, 3.6, 'z');
  linearLight(p, 2.2, 3.99, 3.6, 'z');
}

/** Racetrack table top: 2.00 × 1.00 with round ends. */
function tableTop(p, x, z, y) {
  const a = 0.5, s = new THREE.Shape();
  s.moveTo(0.5, -a);
  s.lineTo(0.5, a);
  s.absarc(0, a, 0.5, 0, Math.PI, false);
  s.lineTo(-0.5, -a);
  s.absarc(0, -a, 0.5, Math.PI, Math.PI * 2, false);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2, curveSegments: 40 });
  put(p, geo, M.stone, x, y, z, { rx: -Math.PI / 2 });
}

export function buildDining(p) {
  const cx = 4.53, cz = 2.25;
  tableTop(p, cx, cz, 0.72);
  for (const z of [cz - 0.4, cz + 0.4]) cy(p, cx, z, 0, 0.72, 0.24, M.lowerFl, { seg: 40, uvU: 4, uvV: 1.8 });
  bx(p, cx - 0.24, cz - 0.4, cx + 0.24, cz + 0.4, 0, 0.72, M.lowerFl);
  for (const z of [1.55, 2.25, 2.95]) chairBoucle(p, 3.73, z, Math.PI / 2);
  chairBoucle(p, cx, 3.6, Math.PI);
  for (const z of [1.75, 2.75]) chairBolster(p, 5.33, z, -Math.PI / 2);
  vase(p, cx - 0.05, 0.76, cz - 0.15, { h: 0.26, len: 0.55, seed: 3 });
  lathe(p, [[0, 0], [0.06, 0.004], [0.12, 0.04], [0.14, 0.07], [0.132, 0.07], [0.112, 0.043], [0.05, 0.012], [0, 0.01]], cx + 0.12, cz + 0.28, 0.76, M.metal, { seg: 40 });
  // wainscot with a wave relief and a capping rail on the dining wall
  bx(p, 5.6, 0, 5.63, 4.03, 0, 0.95, M.wains);
  bx(p, 5.585, 0, 5.63, 4.03, 0.95, 1.0, M.wains, { cast: false });
  roundLight(p, cx, cz, 0.45);
  solids.push([3.47, 1.05, 5.58, 3.85]);
}

