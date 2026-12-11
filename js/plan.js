/** Zone labels (overview and plan) and dimension lines with Tal's numbers (plan only). */
import * as THREE from 'three';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { H, W, D } from './layout.js';

export const zoneLabels = new THREE.Group();
export const dims = new THREE.Group();

function label(g, text, sub, x, y, z, cls = 'lbl') {
  const d = document.createElement('div');
  d.className = cls;
  d.textContent = text;
  if (sub) {
    const s = document.createElement('span');
    s.textContent = sub;
    d.append(s);
  }
  const o = new CSS2DObject(d);
  o.position.set(x, y, z);
  g.add(o);
}

const lineMat = new THREE.LineBasicMaterial({ color: '#c9a46a', depthTest: false, transparent: true });

function dim(x0, z0, x1, z1, text) {
  const y = H + 0.3, alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0), t = 0.12;
  const pts = [x0, y, z0, x1, y, z1];
  if (alongX) pts.push(x0, y, z0 - t, x0, y, z0 + t, x1, y, z1 - t, x1, y, z1 + t);
  else pts.push(x0 - t, y, z0, x0 + t, y, z0, x1 - t, y, z1, x1 + t, y, z1);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const l = new THREE.LineSegments(geo, lineMat);
  l.renderOrder = 10;
  dims.add(l);
  label(dims, text, '', (x0 + x1) / 2, y, (z0 + z1) / 2, 'dim');
}

export function buildLabels(scene) {
  label(zoneLabels, 'מטבח', '3.10 × 4.00', 1.3, 1.25, 3.4);
  label(zoneLabels, 'פינת אוכל', '2.38 × 4.03', 4.45, 1.3, 0.85);
  label(zoneLabels, 'סלון', '3.10 × 3.30', 1.6, 1.25, 8.3);
  label(zoneLabels, 'מזווה (ממ״ד)', '', 1.1, H + 0.25, 1.0, 'lbl mute');
  label(zoneLabels, 'חדרים ושירותים', 'לא בהדמיה', 7.2, H + 0.25, 5.4, 'lbl mute');
  label(zoneLabels, 'מדרגות', '', 5.25, 1.7, 7.6, 'lbl mute');
  label(zoneLabels, 'כניסה', '', 3.8, 0.3, -0.9, 'tag');
  label(zoneLabels, 'גינה', '', 2.8, 0.3, 12.2, 'tag');
  dim(0, 2.3, 3.1, 2.3, '3.10');
  dim(2.3, 1.99, 2.3, 5.99, '4.00');
  dim(3.25, 3.7, 5.63, 3.7, '2.38');
  dim(5.42, 0, 5.42, 4.03, '4.03');
  dim(0, 9.45, 3.11, 9.45, '3.10');
  dim(2.8, 6.74, 2.8, 10.04, '3.30');
  dim(0.85, 5.86, 2.37, 5.86, '1.50');
  dim(2.52, 6.02, 2.52, 7.22, '1.20');
  dim(0, -0.6, W, -0.6, '8.44');
  dim(-0.6, 0, -0.6, D, '10.04');
  dims.visible = false;
  scene.add(zoneLabels, dims);
}
