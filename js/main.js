/**
 * Tal's new house, the central space (kitchen, dining, living) in 3D.
 * Views: dollhouse overview, plan, first-person walk. Three times of day, three design styles.
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';
import { W, D } from './layout.js';
import { M, STYLES, initMats, applyStyle } from './mats.js';
import { setTexRes } from './tex.js';
import { SHADOW_ONLY } from './kit.js';
import { buildHouse, groups, floorMesh } from './house.js';
import { buildKitchen, buildDining } from './kitchen.js';
import { buildLiving, buildHall } from './living.js';
import { buildLights, setTime, tickLights, setQualityLights } from './lights.js';
import { initWalk, stepWalk, goSpot } from './walk.js';
import { buildLabels, zoneLabels, dims } from './plan.js';
import { Q, R, initRender, initComposer, addMirror, setCamera, setBloom, resize, saveQuality } from './render.js';

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const T = {
  fail: 'משהו השתבש בטעינת ההדמיה. נסו לרענן את הדף.',
  noGL: 'הדפדפן הזה לא מציג תלת־ממד (WebGL). נסו בכרום או בספארי מעודכנים.',
  slow: 'הטעינה לוקחת יותר מהרגיל. אם המסך נשאר ריק, נסו לרענן או לעבור למצב חסכוני.',
  hintTouch: 'ג׳ויסטיק כדי ללכת · גרירה על המסך כדי להסתכל',
  hintKeys: 'חיצים או WASD כדי ללכת · גרירה כדי להסתכל',
};
const BLOOM = { day: [0.12, 2.6], golden: [0.26, 1.5], evening: [0.32, 1.1] };

function showMsg(text, sticky = true) {
  const m = $('#msg');
  m.textContent = text;
  m.hidden = false;
  m.classList.toggle('sticky', sticky);
}

addEventListener('error', (e) => { console.error('[tal-home] error', e.error || e.message); showMsg(T.fail); });
addEventListener('unhandledrejection', (e) => { console.error('[tal-home] rejection', e.reason); showMsg(T.fail); });
const slowTimer = setTimeout(() => { if (!window.__home?.ready) showMsg(T.slow); }, 25000);

const state = { mode: 'overview', time: 'golden', style: 'tal', labels: true, cut: {} };
const canvas = $('#c');
let renderer;
try {
  renderer = initRender(canvas);
} catch (err) {
  console.error('[tal-home] WebGL init failed', err);
  showMsg(T.noGL);
  throw err;
}
const scene = R.scene;

// ---------- build ----------
const t0 = performance.now();
setTexRes(Q.tex);
initMats();
applyStyle(state.style);
buildHouse(scene);
buildKitchen(scene);
buildDining(scene);
buildLiving(scene);
buildHall(scene);
setQualityLights(Q.id);
buildLights(scene, renderer);
renderer.shadowMap.enabled = true;
scene.traverse((o) => { if (o.isDirectionalLight) o.shadow.mapSize.set(Q.shadow, Q.shadow); });
buildLabels(scene);
addMirror(floorMesh, M.floor);
console.info(`[tal-home] scene built in ${Math.round(performance.now() - t0)} ms, quality ${Q.id}`);

// ---------- cameras and controls ----------
const aspect = () => innerWidth / innerHeight;
const persp = new THREE.PerspectiveCamera(45, aspect(), 0.1, 300);
const walkCam = new THREE.PerspectiveCamera(70, aspect(), 0.05, 300);
const plan = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
plan.up.set(0, 0, -1); // north wall at the top, as on the permit plan

const orbit = new OrbitControls(persp, canvas);
orbit.enableDamping = true;
orbit.dampingFactor = 0.08;
orbit.minDistance = 4;
orbit.maxDistance = 28;
orbit.maxPolarAngle = 1.32;

const PLAN_C = new THREE.Vector3(W / 2 - 0.1, 0, D / 2 + 0.5);
const pan = new OrbitControls(plan, canvas);
pan.enableRotate = false;
pan.screenSpacePanning = true;
pan.mouseButtons = { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN };
pan.touches = { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_PAN };
pan.minZoom = 0.8;
pan.maxZoom = 6;
pan.target.copy(PLAN_C);
plan.position.set(PLAN_C.x, 40, PLAN_C.z);
pan.update();

function overviewHome() {
  const a = aspect(), dist = a < 0.8 ? 21 : a < 1.2 ? 17 : 14;
  orbit.target.set(3.1, 0.4, 5.6);
  const phi = 0.78, theta = -0.42;
  persp.position.set(
    orbit.target.x + dist * Math.sin(phi) * Math.sin(theta),
    orbit.target.y + dist * Math.cos(phi),
    orbit.target.z + dist * Math.sin(phi) * Math.cos(theta),
  );
  orbit.update();
}

function fitCameras() {
  const a = aspect();
  persp.aspect = a;
  persp.fov = a < 1 ? 55 : 45;
  persp.updateProjectionMatrix();
  walkCam.aspect = a;
  walkCam.fov = a >= 1 ? 68 : Math.min(88, 68 + (1 - a) * 40);
  walkCam.updateProjectionMatrix();
  let hw = (W + 1.8) / 2, hh = (D + 4.4) / 2;
  if (hw / hh > a) hh = hw / a; else hw = hh * a;
  Object.assign(plan, { left: -hw, right: hw, top: hh, bottom: -hh });
  plan.updateProjectionMatrix();
}

// ---------- the dollhouse cut ----------
function setGroup(name, hide) {
  if (state.cut[name] === hide) return;
  state.cut[name] = hide;
  for (const m of groups[name]) m.material = hide ? SHADOW_ONLY : m.userData.mat;
}

function updateCut() {
  const p = persp.position, over = state.mode !== 'walk';
  setGroup('north', over && p.z < 0.5);
  setGroup('south', over && p.z > D - 0.5);
  setGroup('west', over && p.x < 0.5);
  setGroup('east', over && p.x > W - 0.5);
  setGroup('ceiling', over);
}

// ---------- modes ----------
const labelRenderer = new CSS2DRenderer({ element: $('#labels') });
labelRenderer.setSize(innerWidth, innerHeight);

function activeCam() { return state.mode === 'walk' ? walkCam : state.mode === 'plan' ? plan : persp; }

function setMirror(on) {
  if (!R.mirror) return;
  R.mirror.visible = on;
  M.floor.transparent = on;
  M.floor.opacity = on ? 0.8 : 1;
  M.floor.needsUpdate = true;
}

function setMode(mode) {
  state.mode = mode;
  orbit.enabled = mode === 'overview';
  pan.enabled = mode === 'plan';
  for (const m of groups.shaft) m.visible = mode === 'walk';
  for (const m of groups.caps) m.visible = mode !== 'walk';
  setMirror(mode === 'walk');
  setCamera(activeCam());
  if (mode === 'plan') { setGroup('north', false); setGroup('south', false); setGroup('west', false); setGroup('east', false); }
  updateCut();
  zoneLabels.visible = state.labels && mode !== 'walk';
  dims.visible = state.labels && mode === 'plan';
  $('#labels').style.display = mode === 'walk' ? 'none' : '';
  document.body.dataset.mode = mode;
  mark('[data-view]', 'view', mode);
  if (mode === 'walk') toast(matchMedia('(pointer: coarse)').matches ? T.hintTouch : T.hintKeys);
}

function applyTime(id) {
  state.time = id;
  setTime(id);
  setBloom(...BLOOM[id]);
  mark('[data-time]', 'time', id);
}

function pickStyle(id) {
  state.style = id;
  const s = applyStyle(id);
  $('#styleName').textContent = s.name;
  $('#styleDesc').textContent = s.desc;
  mark('[data-style]', 'style', id);
}

function mark(sel, key, val) {
  for (const b of $$(sel)) b.setAttribute('aria-pressed', String(b.dataset[key] === val));
}

let toastTimer;
function toast(text) {
  const t = $('#toast');
  t.textContent = text;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 4200);
}

// ---------- UI ----------
for (const b of $$('[data-view]')) b.addEventListener('click', () => setMode(b.dataset.view));
for (const b of $$('[data-time]')) b.addEventListener('click', () => applyTime(b.dataset.time));
for (const b of $$('[data-style]')) b.addEventListener('click', () => pickStyle(b.dataset.style));
for (const b of $$('[data-spot]')) b.addEventListener('click', () => { goSpot(b.dataset.spot); setMode('walk'); });
$('#lbl').addEventListener('click', () => {
  state.labels = !state.labels;
  $('#lbl').setAttribute('aria-pressed', String(state.labels));
  setMode(state.mode);
});
$('#home').addEventListener('click', () => {
  if (state.mode === 'plan') { pan.target.copy(PLAN_C); plan.position.set(PLAN_C.x, 40, PLAN_C.z); plan.zoom = 1; plan.updateProjectionMatrix(); pan.update(); }
  else if (state.mode === 'walk') goSpot('start');
  else overviewHome();
});
const qBtn = $('#quality');
qBtn.textContent = Q.id === 'high' ? 'איכות: גבוהה' : 'איכות: חסכונית';
qBtn.addEventListener('click', () => { saveQuality(Q.id === 'high' ? 'low' : 'high'); location.reload(); });
$('#panelBtn').addEventListener('click', () => {
  const open = document.body.classList.toggle('panel-open');
  $('#panelBtn').setAttribute('aria-expanded', String(open));
});

initWalk(canvas, $('#joy'), () => state.mode === 'walk');

addEventListener('resize', () => {
  fitCameras();
  resize(innerWidth, innerHeight);
  labelRenderer.setSize(innerWidth, innerHeight);
});

// ---------- start ----------
fitCameras();
overviewHome();
initComposer(persp);
pickStyle(state.style);
applyTime(state.time);
goSpot('start');
const hash = location.hash.slice(1);
if (['living', 'kitchen', 'dining'].includes(hash)) { goSpot(hash); setMode('walk'); }
else setMode(hash === 'plan' ? 'plan' : 'overview');

const clock = new THREE.Clock();
let frames = 0;
renderer.setAnimationLoop(() => {
  const dt = Math.min(0.05, clock.getDelta());
  if (state.mode === 'walk') stepWalk(dt, walkCam);
  else if (state.mode === 'plan') pan.update();
  else {
    orbit.update();
    orbit.target.x = THREE.MathUtils.clamp(orbit.target.x, -1, W + 1);
    orbit.target.z = THREE.MathUtils.clamp(orbit.target.z, -1, D + 1);
    orbit.target.y = THREE.MathUtils.clamp(orbit.target.y, 0, 2);
    updateCut();
  }
  tickLights(clock.elapsedTime);
  R.composer.render(dt);
  if (state.mode !== 'walk' && state.labels) labelRenderer.render(scene, activeCam());
  if (++frames === 2) {
    $('#msg').hidden = true;
    clearTimeout(slowTimer);
    window.__home = { ready: true, state, setMode, applyTime, pickStyle, goSpot, Q, renderer, scene };
    console.info(`[tal-home] first frame at ${Math.round(performance.now())} ms`);
  }
});
