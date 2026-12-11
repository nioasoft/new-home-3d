/**
 * Renderer, environment light and the post-processing chain:
 * scene → ambient occlusion (high quality) → bloom → tone mapping.
 * The polished porcelain floor is a mirror under a semi-transparent marble layer.
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { SHADOW_ONLY } from './kit.js';
import { W, D } from './layout.js';

const KEY = 'tal-home-quality';

/** Phones and small screens start on the light preset; the choice is remembered. */
export const Q = (() => {
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch { /* storage blocked in some frames */ }
  const small = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 600;
  const id = saved === 'high' || saved === 'low' ? saved : small ? 'low' : 'high';
  return id === 'high'
    ? { id, dpr: Math.min(devicePixelRatio, 2), msaa: 4, shadow: 2048, ao: true, mirror: true, tex: 1 }
    : { id, dpr: Math.min(devicePixelRatio, 1.75), msaa: 0, shadow: 1024, ao: false, mirror: false, tex: 0.6 };
})();

export function saveQuality(id) {
  try { localStorage.setItem(KEY, id); } catch { /* ignore */ }
}

export const R = { renderer: null, scene: new THREE.Scene(), composer: null, renderPass: null, gtao: null, bloom: null, mirror: null };

export function initRender(canvas) {
  const renderer = (R.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }));
  renderer.setPixelRatio(Q.dpr);
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const pm = new THREE.PMREMGenerator(renderer);
  R.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  pm.dispose();
  return renderer;
}

/** Called once the scene is built and a camera exists. */
export function initComposer(camera) {
  const { renderer, scene } = R, w = innerWidth, h = innerHeight;
  const rt = new THREE.WebGLRenderTarget(w * Q.dpr, h * Q.dpr, { type: THREE.HalfFloatType, samples: Q.msaa });
  const composer = (R.composer = new EffectComposer(renderer, rt));
  composer.setPixelRatio(Q.dpr);
  composer.setSize(w, h);
  R.renderPass = new RenderPass(scene, camera);
  composer.addPass(R.renderPass);
  if (Q.ao) {
    const g = (R.gtao = new GTAOPass(scene, camera, w, h));
    g.updateGtaoMaterial({ radius: 0.32, distanceExponent: 1.4, thickness: 1, scale: 1.15, samples: 16 });
    g.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, rings: 2, samples: 16 });
    g.blendIntensity = 1;
    // leave out what should not darken corners: cut-away walls, glass, curtains, glows, the mirror
    g.overrideVisibility = function () {
      const cache = this._visibilityCache;
      this.scene.traverse((o) => {
        cache.set(o, o.visible);
        if (o.isPoints || o.isLine) o.visible = false;
        else if (o.isMesh && (o.userData.noAO || o.material === SHADOW_ONLY || (o.material.transparent && !o.userData.ao))) o.visible = false;
      });
    };
    composer.addPass(g);
  }
  R.bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.3, 0.5, 1.2);
  composer.addPass(R.bloom);
  composer.addPass(new OutputPass());
}

/** A mirror just under the floor; the floor itself turns slightly transparent over it. */
export function addMirror(floorMesh, floorMat) {
  if (!Q.mirror) return;
  const m = (R.mirror = new Reflector(new THREE.PlaneGeometry(W, D), {
    color: new THREE.Color(0.5, 0.5, 0.5),
    textureWidth: Math.round(innerWidth * Q.dpr * 0.6),
    textureHeight: Math.round(innerHeight * Q.dpr * 0.6),
    clipBias: 0.003,
    multisample: 0,
  }));
  m.rotation.x = -Math.PI / 2;
  m.position.set(W / 2, 0.0005, D / 2);
  m.userData.noAO = true;
  const draw = m.onBeforeRender;
  m.onBeforeRender = function (renderer, scene, camera) {
    if (scene.overrideMaterial) return; // the AO normal pass: no reflection needed
    floorMesh.visible = false;
    draw.call(this, renderer, scene, camera);
    floorMesh.visible = true;
  };
  R.scene.add(m);
  floorMat.transparent = true;
  floorMat.opacity = 0.8;
  floorMesh.userData.ao = true;
  floorMesh.renderOrder = -1;
}

export function setCamera(camera) {
  if (R.renderPass) R.renderPass.camera = camera;
  if (R.gtao) {
    // the AO shader is compiled for a perspective camera; the plan view goes without it
    R.gtao.enabled = !!camera.isPerspectiveCamera;
    if (camera.isPerspectiveCamera) R.gtao.camera = camera;
  }
}

/** Bloom per time of day: strong for lamps at night, barely there in daylight. */
export function setBloom(strength, threshold) {
  if (!R.bloom) return;
  R.bloom.strength = strength;
  R.bloom.threshold = threshold;
}

export function resize(w, h) {
  R.renderer.setSize(w, h, false);
  R.composer.setSize(w, h);
  if (R.mirror) R.mirror.getRenderTarget().setSize(Math.round(w * Q.dpr * 0.6), Math.round(h * Q.dpr * 0.6));
}
