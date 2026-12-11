/** First-person walk: a joystick on touch screens, WASD or arrows on a keyboard, drag to look. */
import { solids } from './kit.js';
import { EYE, SPOTS } from './layout.js';

export const walk = { x: SPOTS.start.x, z: SPOTS.start.z, yaw: 0, pitch: 0 };
const keys = {}, joy = { x: 0, y: 0, id: null }, R = 0.2;
let look = null, active = () => false;

const hit = (x, z) => solids.some((s) => x > s[0] - R && x < s[2] + R && z > s[1] - R && z < s[3] + R);

/** Stand at (x, z) and face the point (tx, ty, tz). */
export function lookFrom(x, z, [tx, ty, tz]) {
  walk.x = x;
  walk.z = z;
  walk.yaw = Math.atan2(x - tx, z - tz);
  walk.pitch = Math.atan2(ty - EYE, Math.hypot(tx - x, tz - z));
}

export function goSpot(name) {
  const s = SPOTS[name] || SPOTS.start;
  lookFrom(s.x, s.z, s.look);
}

export function stepWalk(dt, cam) {
  const kf = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
  const ks = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
  const kt = (keys.ArrowLeft ? 1 : 0) - (keys.ArrowRight ? 1 : 0);
  walk.yaw += kt * 1.8 * dt;
  const fw = kf - joy.y, sd = ks + joy.x, sp = 1.5 * dt;
  if (fw || sd) {
    const sy = Math.sin(walk.yaw), cy = Math.cos(walk.yaw);
    const mx = (-sy * fw + cy * sd) * sp, mz = (-cy * fw - sy * sd) * sp, stuck = hit(walk.x, walk.z);
    if (stuck || !hit(walk.x + mx, walk.z)) walk.x += mx;
    if (stuck || !hit(walk.x, walk.z + mz)) walk.z += mz;
  }
  cam.position.set(walk.x, EYE, walk.z);
  cam.rotation.set(walk.pitch, walk.yaw, 0, 'YXZ');
}

export function initWalk(canvas, joyEl, isActive) {
  active = isActive;
  canvas.addEventListener('pointerdown', (e) => {
    if (!active()) return;
    look = { id: e.pointerId, x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!look || e.pointerId !== look.id) return;
    walk.yaw -= (e.clientX - look.x) * 0.005;
    walk.pitch = Math.max(-1.1, Math.min(1.1, walk.pitch - (e.clientY - look.y) * 0.004));
    look.x = e.clientX;
    look.y = e.clientY;
  });
  const endLook = (e) => { if (look && e.pointerId === look.id) look = null; };
  canvas.addEventListener('pointerup', endLook);
  canvas.addEventListener('pointercancel', endLook);
  const knob = joyEl.firstElementChild;
  const moveJoy = (e) => {
    const r = joyEl.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const max = r.width / 2 - 18, l = Math.hypot(dx, dy);
    if (l > max) { dx *= max / l; dy *= max / l; }
    joy.x = dx / max;
    joy.y = dy / max;
    knob.style.transform = `translate(${dx}px,${dy}px)`;
  };
  joyEl.addEventListener('pointerdown', (e) => { joy.id = e.pointerId; joyEl.setPointerCapture(e.pointerId); moveJoy(e); e.preventDefault(); });
  joyEl.addEventListener('pointermove', (e) => { if (e.pointerId === joy.id) moveJoy(e); });
  const endJoy = (e) => { if (e.pointerId !== joy.id) return; joy.id = null; joy.x = joy.y = 0; knob.style.transform = ''; };
  joyEl.addEventListener('pointerup', endJoy);
  joyEl.addEventListener('pointercancel', endJoy);
  addEventListener('keydown', (e) => {
    if (!active()) return;
    keys[e.code] = true;
    if (e.code.startsWith('Arrow')) e.preventDefault();
  });
  addEventListener('keyup', (e) => { keys[e.code] = false; });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
}
