/**
 * Shared materials and the three design styles. A style only changes colours, maps and
 * finishes on these shared materials, so switching never rebuilds geometry.
 */
import * as THREE from 'three';
import { marble, fluted, normal, grass, planks } from './tex.js';

export const M = {};

export const STYLES = {
  tal: {
    name: 'העיצוב של טל',
    desc: 'לפי ההדמיות של טל: פורצלן בז׳ מבריק, קיר טלוויזיה בלוחות שיש, ספת עור קוניאק, ארונות עליונים מעץ מחורץ, חיפוי ירוק־אפור עם גלים בפינת האוכל ונגיעות זהב.',
    floor: ['#e4d6c3', '#d3bfa5', 0.1], tv: ['#d6c2a8', '#efe3d2'], stone: ['#e9e0d3', '#b9a184'],
    paint: '#efe7dc', lower: '#e7ddcf', wood: ['#cdb08c', '#a3835e'], wains: '#5d665e',
    sofa: { color: '#7b4425', fabric: false }, boucle: '#e8dfd2', metal: ['#c99a56', 1, 0.28],
    art: '#efe5d6', curtain: '#f7f1e8', frame: '#2a2521', door: '#ece4d8', front: '#5b3f2b', seat: '#b8843a',
  },
  light: {
    name: 'בהיר ונקי',
    desc: 'אותם מידות ורהיטים בגוון בהיר: אבן אפורה מט, אלון לבן, ספת פשתן, חיפוי עץ בפינת האוכל ופרזול שחור.',
    floor: ['#d8d4cd', '#c3bdb3', 0.42], tv: ['#eeeae4', '#d6cec2'], stone: ['#f3f1ed', '#cdc6bb'],
    paint: '#f4f1ec', lower: '#f1eee8', wood: ['#d9c29f', '#b49a76'], wains: '#cdb898',
    sofa: { color: '#d8d0c2', fabric: true }, boucle: '#f2ede5', metal: ['#1d1d1c', 0.6, 0.45],
    art: '#f3efe8', curtain: '#fbf8f3', frame: '#1b1b1b', door: '#f2efe9', front: '#2a2826', seat: '#2f2b28',
  },
  dark: {
    name: 'כהה וחם',
    desc: 'גרסה ערבית: אבן כהה מבריקה, קיר טלוויזיה בשיש שחור עם עורקי זהב, אגוז מחורץ, ספת קטיפה בירוק זית ופליז.',
    floor: ['#4b4641', '#6e655b', 0.16], tv: ['#262321', '#b48f5c'], stone: ['#36322e', '#9b8870'],
    paint: '#d8cebf', lower: '#3a332d', wood: ['#6e4c33', '#47301f'], wains: '#2e3a33',
    sofa: { color: '#45503f', fabric: true }, boucle: '#d9ccb9', metal: ['#b98a4b', 1, 0.3],
    art: '#d8cebf', curtain: '#ebe3d6', frame: '#1a1715', door: '#3e3630', front: '#2d241e', seat: '#4b2d1d',
  },
};

const std = (o) => new THREE.MeshStandardMaterial(o);
const tile = (m, s) => { m.userData.tile = s; return m; };

export function initMats() {
  const nPlaster = normal('plaster');
  M.floor = tile(std({ roughness: 0.12 }), 2.4);
  M.tread = tile(std({ roughness: 0.12 }), 2.4);
  M.tv = std({ roughness: 0.22 });
  M.stone = tile(std({ roughness: 0.2 }), 1.2);
  M.paint = tile(std({ roughness: 0.92, normalMap: nPlaster, normalScale: new THREE.Vector2(0.3, 0.3) }), 2);
  M.ceil = std({ color: '#f7f3ed', roughness: 0.95 });
  M.lower = tile(std({ roughness: 0.5 }), 1);
  M.lowerFl = tile(std({ roughness: 0.7, normalMap: normal('flute'), normalScale: new THREE.Vector2(1.1, 1.1) }), 0.4);
  M.fluted = tile(std({ roughness: 0.62, normalMap: normal('flute'), normalScale: new THREE.Vector2(0.9, 0.9) }), 0.4);
  M.wains = tile(std({ roughness: 0.82, normalMap: normal('waves'), normalScale: new THREE.Vector2(1.6, 1.6) }), 1.1);
  M.sofa = tile(new THREE.MeshPhysicalMaterial({ roughness: 0.5, normalMap: normal('leather'), normalScale: new THREE.Vector2(0.4, 0.4), clearcoat: 0.15, clearcoatRoughness: 0.55 }), 0.45);
  M.boucle = tile(new THREE.MeshPhysicalMaterial({ roughness: 1, normalMap: normal('boucle'), normalScale: new THREE.Vector2(0.35, 0.35), sheen: 0.7, sheenRoughness: 0.7, sheenColor: new THREE.Color('#ffffff'), side: THREE.DoubleSide }), 0.05);
  M.seat = tile(new THREE.MeshPhysicalMaterial({ roughness: 0.45, normalMap: normal('leather'), normalScale: new THREE.Vector2(0.4, 0.4), clearcoat: 0.2 }), 0.35);
  M.metal = std({ metalness: 1, roughness: 0.28 });
  M.black = std({ color: '#161514', roughness: 0.5, metalness: 0.25 });
  M.steel = std({ color: '#bdbcb8', metalness: 1, roughness: 0.22 });
  M.art = std({ roughness: 0.95, normalMap: normal('ripples'), normalScale: new THREE.Vector2(2.2, 2.2) });
  M.curtain = std({ transparent: true, opacity: 0.62, side: THREE.DoubleSide, roughness: 1, depthWrite: false, normalMap: normal('weave'), normalScale: new THREE.Vector2(0.4, 0.4) });
  M.frame = std({ roughness: 0.4, metalness: 0.5 });
  M.door = std({ roughness: 0.45 });
  M.front = tile(std({ roughness: 0.55, normalMap: normal('flute'), normalScale: new THREE.Vector2(0.5, 0.5) }), 0.5);
  M.glass = new THREE.MeshPhysicalMaterial({ color: '#e4eef2', roughness: 0.03, transparent: true, opacity: 0.12, depthWrite: false, envMapIntensity: 1.6 });
  M.smoke = new THREE.MeshPhysicalMaterial({ color: '#3a3833', roughness: 0.06, transparent: true, opacity: 0.6, envMapIntensity: 1.4 });
  M.amber = new THREE.MeshPhysicalMaterial({ color: '#c58a3c', roughness: 0.08, metalness: 0.35, transparent: true, opacity: 0.82 });
  M.leaf = std({ color: '#6c7a50', roughness: 0.75, side: THREE.DoubleSide });
  M.leaf2 = std({ color: '#5a6a44', roughness: 0.7, side: THREE.DoubleSide });
  M.ceramic = std({ color: '#ece4d6', roughness: 0.55 });
  M.pot = std({ color: '#b9ab98', roughness: 0.85 });
  M.board = std({ color: '#b98a58', roughness: 0.7 });
  M.screen = std({ color: '#08090b', roughness: 0.1, metalness: 0.3 });
  M.fridge = std({ color: '#2b2c2e', roughness: 0.32, metalness: 0.7 });
  M.ovenGlass = std({ color: '#0e0f10', roughness: 0.08, metalness: 0.4 });
  M.plinth = std({ color: '#1f1d1b', roughness: 0.6 });
  M.cap = std({ color: '#2f2a26', roughness: 0.9 });
  M.ext = std({ color: '#efede7', roughness: 0.9 });
  M.neighbour = std({ color: '#e6e3dc', roughness: 0.95 });
  M.roof = std({ color: '#7a6f66', roughness: 0.9 });
  M.alu = std({ color: '#3b3b3b', roughness: 0.5, metalness: 0.6 });
  M.grass = tile(std({ map: grass(), roughness: 1 }), 3);
  M.deck = tile(std({ map: planks('deck', { base: '#a98462', dark: '#6e5038' }), roughness: 0.85 }), 1.6);
  M.paving = tile(std({ map: marble('paving', { base: '#c9c4ba', vein: '#b4aea3', w: 256, h: 256, tiles: 2, width: 0.02 }), roughness: 0.9 }), 1.2);
  M.wax = std({ color: '#f1e6d2', roughness: 0.6 });
  // light-emitting parts: their brightness is set by the time of day
  M.lamp = std({ color: '#000000', emissive: '#ffd6a0', emissiveIntensity: 0.2 });
  M.led = std({ color: '#000000', emissive: '#ffcf8f', emissiveIntensity: 0.2 });
  M.flame = std({ color: '#000000', emissive: '#ff9a3c', emissiveIntensity: 6 });
}

const setMarble = (m, key, [base, vein], opts) => {
  m.map = marble(key, { base, vein, ...opts });
  m.needsUpdate = true;
};

/** Applies one style to the shared materials. */
export function applyStyle(id) {
  const s = STYLES[id] || STYLES.tal;
  setMarble(M.floor, 'floor', s.floor, { tiles: 2, f: [1, 2], warp: 1.1, width: 0.045, v2: 0.16, w2: 1.5, seed: 3 });
  M.floor.roughness = s.floor[2];
  M.tread.map = M.floor.map;
  M.tread.roughness = s.floor[2];
  M.tread.needsUpdate = true;
  setMarble(M.tv, 'tv', s.tv, { w: 512, h: 1024, f: [1, 1], warp: 2, width: 0.06, seed: 7 });
  setMarble(M.stone, 'stone', s.stone, { f: [2, 1], width: 0.06, seed: 13 });
  M.paint.color.set(s.paint);
  M.lower.color.set(s.lower);
  M.lowerFl.color.set(s.lower);
  M.fluted.map = fluted('wood', { base: s.wood[0], dark: s.wood[1] });
  M.fluted.needsUpdate = true;
  M.wains.color.set(s.wains);
  M.sofa.color.set(s.sofa.color);
  if (s.sofa.fabric) {
    Object.assign(M.sofa, { roughness: 0.95, clearcoat: 0, sheen: 0.9, sheenRoughness: 0.5 });
    M.sofa.sheenColor.set('#ffffff');
    M.sofa.normalMap = normal('weave');
  } else {
    Object.assign(M.sofa, { roughness: 0.5, clearcoat: 0.15, sheen: 0 });
    M.sofa.normalMap = normal('leather');
  }
  M.sofa.needsUpdate = true;
  M.boucle.color.set(s.boucle);
  M.metal.color.set(s.metal[0]);
  M.metal.metalness = s.metal[1];
  M.metal.roughness = s.metal[2];
  M.art.color.set(s.art);
  M.curtain.color.set(s.curtain);
  M.frame.color.set(s.frame);
  M.door.color.set(s.door);
  M.front.color.set(s.front);
  M.seat.color.set(s.seat);
  return s;
}
