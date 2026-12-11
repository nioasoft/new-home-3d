/**
 * Procedural textures drawn on canvases at load time: marble, fluted wood, plaster,
 * bouclé, leather, wave reliefs, grass and paving. No image files are downloaded.
 * Every pattern tiles seamlessly, because the noise lattice wraps around.
 */
import * as THREE from 'three';
import { rng } from './kit.js';

let RES = 1;
export const setTexRes = (r) => { RES = r; };
const px = (n) => Math.max(64, Math.round(n * RES));
const cache = new Map();

/** Tileable fractal value noise in [0, 1] over a w×h grid; cx×cy lattice cells at the first octave. */
export function fbm(w, h, cx, cy, oct, seed, gain = 0.5) {
  const out = new Float32Array(w * h), r = rng(seed);
  let amp = 1, sum = 0;
  for (let o = 0; o < oct; o++) {
    const nx = cx << o, ny = cy << o, L = new Float32Array(nx * ny);
    for (let i = 0; i < L.length; i++) L[i] = r();
    for (let y = 0; y < h; y++) {
      const v = (y / h) * ny, j0 = Math.floor(v), fy = v - j0, sy = fy * fy * (3 - 2 * fy);
      const r0 = j0 * nx, r1 = ((j0 + 1) % ny) * nx;
      for (let x = 0; x < w; x++) {
        const u = (x / w) * nx, i0 = Math.floor(u), fx = u - i0, sx = fx * fx * (3 - 2 * fx), i1 = (i0 + 1) % nx;
        const top = L[r0 + i0] + (L[r0 + i1] - L[r0 + i0]) * sx;
        const bot = L[r1 + i0] + (L[r1 + i1] - L[r1 + i0]) * sx;
        out[y * w + x] += amp * (top + (bot - top) * sy);
      }
    }
    sum += amp;
    amp *= gain;
  }
  for (let i = 0; i < out.length; i++) out[i] /= sum;
  return out;
}

const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  return { c, ctx, img: ctx.createImageData(w, h) };
}

function toTex(c, srgb) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Tangent-space normal map from a height field. */
function normalFrom(hgt, w, h, strength) {
  const { c, ctx, img } = canvas(w, h), d = img.data;
  for (let y = 0; y < h; y++) {
    const yu = ((y - 1 + h) % h) * w, yd = ((y + 1) % h) * w;
    for (let x = 0; x < w; x++) {
      const xl = (x - 1 + w) % w, xr = (x + 1) % w;
      const dx = (hgt[y * w + xr] - hgt[y * w + xl]) * strength;
      const dy = (hgt[yd + x] - hgt[yu + x]) * strength;
      const l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
      d[i] = (-dx / l * 0.5 + 0.5) * 255;
      d[i + 1] = (dy / l * 0.5 + 0.5) * 255;
      d[i + 2] = (1 / l * 0.5 + 0.5) * 255;
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return toTex(c, false);
}

/**
 * Marble. veins come from a warped sine whose integer frequencies keep it tileable.
 * tiles > 0 draws grout lines for a tiles×tiles grid of square tiles.
 */
export function marble(key, { base, vein, w = 1024, h = 1024, f = [1, 3], warp = 2.4, width = 0.09, tiles = 0, seed = 1, v2 = 0.35, w2 = 3.4 }) {
  const k = `m:${key}:${base}:${vein}:${RES}`;
  if (cache.has(k)) return cache.get(k);
  w = px(w); h = px(h);
  const cr = Math.max(1, Math.round(h / w));
  const n1 = fbm(w, h, 3, 3 * cr, 5, seed), n2 = fbm(w, h, 5, 5 * cr, 4, seed + 11), n3 = fbm(w, h, 2, 2 * cr, 3, seed + 23);
  const B = rgb(base), V = rgb(vein), { c, ctx, img } = canvas(w, h), d = img.data;
  const tw = tiles ? w / tiles : 0, gw = Math.max(1, Math.round(w / 700));
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x, u = x / w, v = y / h;
      const s1 = Math.abs(Math.sin(Math.PI * 2 * (f[0] * u + f[1] * v) + warp * 6.283 * n1[i]));
      const s2 = Math.abs(Math.sin(Math.PI * 2 * (3 * u - 2 * v) + w2 * 6.283 * n2[i]));
      const m = (1 - sstep(0, width, s1)) * 0.85 + (1 - sstep(0, width * 0.45, s2)) * v2;
      const cloud = 1 + (n3[i] - 0.5) * 0.16;
      let r = B[0] * cloud, g = B[1] * cloud, b = B[2] * cloud;
      const mm = Math.min(1, m);
      r += (V[0] - r) * mm; g += (V[1] - g) * mm; b += (V[2] - b) * mm;
      if (tiles && ((x % tw) < gw || (y % tw) < gw)) { r *= 0.8; g *= 0.8; b *= 0.8; }
      const o = i * 4;
      d[o] = r; d[o + 1] = g; d[o + 2] = b; d[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const t = toTex(c, true);
  cache.set(k, t);
  return t;
}

/** Vertical fluting in wood: returns the colour map; the matching normal map is flutedNormal(). */
export function fluted(key, { base, dark, flutes = 16, seed = 5 }) {
  const k = `f:${key}:${base}:${dark}:${RES}`;
  if (cache.has(k)) return cache.get(k);
  const w = px(512), h = px(512);
  const grain = fbm(w, h, 32, 2, 4, seed), fine = fbm(w, h, 64, 8, 2, seed + 3);
  const B = rgb(base), K = rgb(dark), { c, ctx, img } = canvas(w, h), d = img.data;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x, t = ((x / w) * flutes) % 1, prof = Math.sin(Math.PI * t);
      const g = Math.min(1, Math.max(0, 0.55 + (grain[i] - 0.5) * 1.6 + (fine[i] - 0.5) * 0.5));
      const shade = 0.8 + 0.2 * prof;
      const o = i * 4;
      d[o] = (K[0] + (B[0] - K[0]) * g) * shade;
      d[o + 1] = (K[1] + (B[1] - K[1]) * g) * shade;
      d[o + 2] = (K[2] + (B[2] - K[2]) * g) * shade;
      d[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const t = toTex(c, true);
  cache.set(k, t);
  return t;
}

/** Plank or stripe texture for the deck and the pergola slats. */
export function planks(key, { base, dark, n = 8, seed = 9 }) {
  const k = `p:${key}:${base}`;
  if (cache.has(k)) return cache.get(k);
  const w = px(512), h = px(512), grain = fbm(w, h, 2, 24, 4, seed);
  const B = rgb(base), K = rgb(dark), { c, ctx, img } = canvas(w, h), d = img.data;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x, row = Math.floor((y / h) * n), gap = ((y / h) * n) % 1 < 0.03;
      const g = Math.min(1, Math.max(0, 0.5 + (grain[i] - 0.5) * 1.5 + ((row * 37) % 7) / 40));
      const o = i * 4, sh = gap ? 0.45 : 1;
      d[o] = (K[0] + (B[0] - K[0]) * g) * sh; d[o + 1] = (K[1] + (B[1] - K[1]) * g) * sh;
      d[o + 2] = (K[2] + (B[2] - K[2]) * g) * sh; d[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const t = toTex(c, true);
  cache.set(k, t);
  return t;
}

/** Grass seen from above: patchy greens with fine speckle. */
export function grass() {
  if (cache.has('grass')) return cache.get('grass');
  const w = px(512), h = w, a = fbm(w, h, 4, 4, 4, 31), b = fbm(w, h, 64, 64, 2, 37);
  const { c, ctx, img } = canvas(w, h), d = img.data;
  for (let i = 0; i < w * h; i++) {
    const t = a[i] * 0.7 + b[i] * 0.6, o = i * 4;
    d[o] = 70 + t * 45; d[o + 1] = 98 + t * 50; d[o + 2] = 52 + t * 22; d[o + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const t = toTex(c, true);
  cache.set('grass', t);
  return t;
}

const heights = {
  plaster: () => { const w = px(256); return [fbm(w, w, 8, 8, 4, 41), w, 1.6]; },
  boucle: () => {
    const w = px(256), a = fbm(w, w, 40, 40, 2, 43), b = fbm(w, w, 90, 90, 1, 47);
    const hh = new Float32Array(w * w);
    for (let i = 0; i < hh.length; i++) hh[i] = sstep(0.42, 0.72, a[i]) * 0.8 + b[i] * 0.4;
    return [hh, w, 4];
  },
  leather: () => {
    const w = px(256), a = fbm(w, w, 14, 14, 3, 53), hh = new Float32Array(w * w);
    for (let i = 0; i < hh.length; i++) hh[i] = 1 - Math.abs(2 * a[i] - 1);
    return [hh, w, 1.4];
  },
  waves: () => {
    const w = px(512), a = fbm(w, w, 3, 3, 3, 59), hh = new Float32Array(w * w);
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      hh[i] = 0.5 + 0.5 * Math.sin(Math.PI * 2 * ((y / w) * 5 + (x / w) * 1 + 1.3 * a[i]));
    }
    return [hh, w, 5];
  },
  ripples: () => {
    const w = px(512), a = fbm(w, w, 2, 2, 3, 61), hh = new Float32Array(w * w);
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      hh[i] = Math.pow(0.5 + 0.5 * Math.sin(Math.PI * 2 * ((x / w) * 2 + (y / w) * 9 + 1.6 * a[i])), 2);
    }
    return [hh, w, 6];
  },
  flute: () => {
    const w = px(256), hh = new Float32Array(w * w);
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) hh[y * w + x] = Math.sin(Math.PI * (((x / w) * 16) % 1));
    return [hh, w, 5];
  },
  weave: () => {
    const w = px(256), a = fbm(w, w, 64, 64, 1, 67), hh = new Float32Array(w * w);
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      hh[i] = 0.5 * Math.sin((x / w) * Math.PI * 2 * 48) * Math.sin((y / w) * Math.PI * 2 * 48) + a[i] * 0.6;
    }
    return [hh, w, 2];
  },
};

/** Normal map of one of: plaster, boucle, leather, waves, ripples, flute, weave. */
export function normal(kind) {
  const k = `n:${kind}:${RES}`;
  if (cache.has(k)) return cache.get(k);
  const [hh, w, s] = heights[kind]();
  const t = normalFrom(hh, w, w, s);
  cache.set(k, t);
  return t;
}

/** Soft vertical fade used by the LED washes: opaque at one end, clear at the other. */
export function fade(toTop) {
  const k = `fade:${toTop}`;
  if (cache.has(k)) return cache.get(k);
  const c = document.createElement('canvas');
  c.width = 4; c.height = 128;
  // alphaMap reads the green channel, so the fade is drawn opaque, white to black
  const ctx = c.getContext('2d'), g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(toTop ? 0 : 1, '#ffffff');
  g.addColorStop(toTop ? 0.3 : 0.7, '#595959');
  g.addColorStop(toTop ? 1 : 0, '#000000');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 4, 128);
  const t = new THREE.CanvasTexture(c);
  cache.set(k, t);
  return t;
}
