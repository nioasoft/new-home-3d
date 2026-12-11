/**
 * Daylight, golden hour and evening. The sun is the only shadow-casting light; interior
 * fixtures are point and spot lights that switch on with the time of day.
 * North on the plan points up and to the right, so the garden façade faces roughly south-south-west.
 */
import * as THREE from 'three';
import { M } from './mats.js';
import { fire } from './living.js';
import { W, D } from './layout.js';

const L = { interior: [] };
let scene, renderer, quality = 'high';

const sky = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  depthWrite: false,
  uniforms: { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, bot: { value: new THREE.Color() } },
  vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform vec3 top; uniform vec3 mid; uniform vec3 bot; varying vec3 vP;
    void main(){ float y = vP.y; vec3 c = y > 0. ? mix(mid, top, pow(smoothstep(0., .6, y), .7)) : mix(mid, bot, smoothstep(0., .25, -y)); gl_FragColor = vec4(c, 1.); }`,
});

export const TIMES = {
  day: {
    sun: { dir: [-0.42, 0.85], elev: 38, color: '#fff2de', i: 3.1 }, hemi: ['#dce8f6', '#cbbba6', 0.85], env: 0.5, exp: 1.0,
    sky: ['#79aee6', '#e4edf5', '#c9d2c6'], lamps: 1.4, inside: 0.25, fire: 0, glow: 0.3,
  },
  golden: {
    sun: { dir: [-0.8, 0.6], elev: 9, color: '#ffa458', i: 3.8 }, hemi: ['#f1c39a', '#6a5444', 0.45], env: 0.22, exp: 1.08,
    sky: ['#56679f', '#ffb37a', '#6f5a4c'], lamps: 2.2, inside: 0.45, fire: 1, glow: 0.45,
  },
  evening: {
    sun: null, hemi: ['#2b3a5c', '#18130f', 0.15], env: 0.05, exp: 0.95,
    sky: ['#070c1c', '#22304f', '#121318'], lamps: 3.2, inside: 0.5, fire: 1, glow: 0.8,
  },
};

function P(x, y, z, color, i, dist = 6, low = true) {
  const l = new THREE.PointLight(color, i, dist, 2);
  l.position.set(x, y, z);
  scene.add(l);
  L.interior.push({ l, i, low });
  return l;
}

function spot(x, y, z, tx, ty, tz, i) {
  const s = new THREE.SpotLight('#ffd7a3', i, 3.2, 0.6, 0.75, 2);
  s.position.set(x, y, z);
  s.target.position.set(tx, ty, tz);
  scene.add(s, s.target);
  L.interior.push({ l: s, i, low: false });
}

export function buildLights(sc, rd) {
  scene = sc;
  renderer = rd;
  L.hemi = new THREE.HemisphereLight('#ffffff', '#888888', 1);
  scene.add(L.hemi);
  const sun = (L.sun = new THREE.DirectionalLight('#ffffff', 3));
  sun.castShadow = true;
  sun.shadow.camera.left = -9; sun.shadow.camera.right = 9;
  sun.shadow.camera.top = 9; sun.shadow.camera.bottom = -9;
  sun.shadow.camera.near = 1; sun.shadow.camera.far = 60;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  sun.shadow.radius = 4;
  sun.target.position.set(W / 2, 0, D / 2);
  scene.add(sun, sun.target);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(80, 32, 16), sky);
  dome.position.set(W / 2, 0, D / 2);
  dome.userData.noAO = true;
  scene.add(dome);
  // interior fixtures: dining pendant, living linear, kitchen, island, hall, fireplace, picture lights
  P(4.53, 2.1, 2.25, '#ffd2a0', 5);
  P(1.55, 2.15, 7.8, '#ffd2a0', 3.2);
  P(1.55, 2.15, 9.1, '#ffd2a0', 3.2, 6, false);
  P(1.5, 2.2, 3.0, '#ffe0b8', 3.4);
  P(1.5, 2.2, 5.0, '#ffe0b8', 3.4, 6, false);
  P(1.6, 1.45, 6.34, '#ffd2a0', 2.6, 4);
  P(4.2, 2.25, 4.9, '#ffd8a8', 2.4);
  P(4.1, 2.25, 7.8, '#ffd8a8', 2.2, 6, false);
  fire.light = P(2.85, 0.55, 8.39, '#ff8a3a', 1.3, 4);
  for (const zc of [7.55, 8.32, 9.09]) spot(0.18, 2.12, zc, 0.0, 1.45, zc, 9);
}

/** sun direction from a plan heading (x, z toward the sun) and an elevation in degrees */
function placeSun(dir, elev) {
  const e = (elev * Math.PI) / 180, c = Math.cos(e), len = Math.hypot(dir[0], dir[1]);
  L.sun.position.set(W / 2 + (dir[0] / len) * c * 25, Math.sin(e) * 25, D / 2 + (dir[1] / len) * c * 25);
}

export function setQualityLights(q) { quality = q; }

export function setTime(id) {
  const t = TIMES[id] || TIMES.day;
  L.sun.visible = !!t.sun;
  if (t.sun) {
    placeSun(t.sun.dir, t.sun.elev);
    L.sun.color.set(t.sun.color);
    L.sun.intensity = t.sun.i;
  }
  L.hemi.color.set(t.hemi[0]);
  L.hemi.groundColor.set(t.hemi[1]);
  L.hemi.intensity = t.hemi[2];
  scene.environmentIntensity = t.env;
  renderer.toneMappingExposure = t.exp;
  sky.uniforms.top.value.set(t.sky[0]);
  sky.uniforms.mid.value.set(t.sky[1]);
  sky.uniforms.bot.value.set(t.sky[2]);
  for (const { l, i, low } of L.interior) {
    const on = t.inside > 0 && (quality === 'high' || low);
    l.visible = on;
    l.intensity = i * t.inside * (quality === 'high' || !low ? 1 : 1.6);
  }
  fire.light.visible = t.fire > 0;
  fire.light.intensity = 1.3 * t.fire;
  fire.mat.uniforms.uOn.value = t.fire;
  M.lamp.emissiveIntensity = t.lamps;
  M.led.emissiveIntensity = t.lamps * 1.2;
  M.flame.emissiveIntensity = t.fire ? 6 : 0.4;
  scene.traverse((o) => { if (o.userData.glow) o.material.opacity = 0.9 * t.glow; });
  renderer.shadowMap.needsUpdate = true;
  return t;
}

/** Flicker of the fireplace light, called every frame. */
export function tickLights(time) {
  fire.mat.uniforms.uTime.value = time;
  if (fire.light && fire.light.visible) {
    const f = 0.85 + 0.1 * Math.sin(time * 11.3) + 0.05 * Math.sin(time * 23.7 + 1.3);
    fire.light.intensity = 1.3 * fire.mat.uniforms.uOn.value * f;
  }
}
