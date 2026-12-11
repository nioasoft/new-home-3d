/**
 * Plan geometry of the ground floor, in metres.
 * Source: the ground-floor plan of the permit set (1:100) plus Tal's measured dimensions.
 * x runs left to right, z runs down the page (north wall at z=0, garden at z=D).
 * World coordinates are the same numbers: X = x, Z = z, Y up, floor at 0.
 */
export const W = 8.44;      // interior width between the two party walls
export const D = 10.04;     // interior depth, north wall to garden wall
export const H = 2.40;      // clear height, "H=2.40" on the plan
export const T = 0.20;      // exterior wall thickness
export const FLOOR2 = 2.75; // first floor level, "+2.75" on the first-floor plan
export const EYE = 1.6;

export const ZONES = {
  kitchen: { x0: 0, z0: 1.99, x1: 3.10, z1: 5.99 },
  dining: { x0: 3.25, z0: 0, x1: 5.63, z1: 4.03 },
  living: { x0: 0, z0: 6.74, x1: 3.11, z1: 10.04 },
};

/** Island in the shape of the letter Resh: a 1.50 bar facing the kitchen, a 1.20 leg on its right. */
export const ISLAND = { bar: { x0: 0.85, z0: 6.02, x1: 2.35, z1: 6.67 }, leg: { x0: 1.70, z0: 6.02, x1: 2.35, z1: 7.22 } };

/** Stair: 3 steps from the circulation to a landing at +0.66, then 14 risers up to +2.75. */
export const STAIR = { x0: 4.76, x1: 5.75, landZ0: 9.06, topZ: 5.42, bottomX0: 3.90 };

/** Walk-mode viewpoints that match Tal's three renders. look = [x, y, z] target. */
export const SPOTS = {
  start: { x: 3.8, z: 0.75, look: [2.4, 1.3, 6.5] },
  living: { x: 2.72, z: 6.95, look: [1.15, 1.05, 10.0] },
  kitchen: { x: 1.55, z: 5.72, look: [1.45, 1.2, 1.99] },
  dining: { x: 3.82, z: 0.72, look: [4.95, 1.0, 4.6] },
};
