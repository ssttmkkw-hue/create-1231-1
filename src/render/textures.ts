import * as THREE from 'three';
import { rng } from './geo';

function canvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  return [c, c.getContext('2d') as CanvasRenderingContext2D];
}

function finish(c: HTMLCanvasElement, repeat = true): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

const shade = (hex: string, k: number): string => {
  const c = new THREE.Color(hex).multiplyScalar(k);
  return `#${c.getHexString()}`;
};

/** Stone mosaic: square setts with grout, a few accent tiles and a soft worn centre. */
export function mosaicTexture(opts: { base: string[]; accent: string[]; grout: string; tiles?: number; accentRate?: number; seed?: number }): THREE.CanvasTexture {
  const size = 512;
  const [c, g] = canvas(size);
  const n = opts.tiles ?? 8;
  const r = rng(opts.seed ?? 5);
  const cell = size / n;
  g.fillStyle = opts.grout;
  g.fillRect(0, 0, size, size);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const accent = r() < (opts.accentRate ?? 0.1);
      const pal = accent ? opts.accent : opts.base;
      g.fillStyle = shade(pal[Math.floor(r() * pal.length)], 0.92 + r() * 0.16);
      const gap = cell * 0.06;
      const x = i * cell + gap;
      const y = j * cell + gap;
      const w = cell - gap * 2;
      g.beginPath();
      g.roundRect(x, y, w, w, cell * 0.12);
      g.fill();
      // soft top-left highlight for a hand-set feel
      const grad = g.createLinearGradient(x, y, x + w, y + w);
      grad.addColorStop(0, 'rgba(255,255,255,0.10)');
      grad.addColorStop(1, 'rgba(0,0,0,0.10)');
      g.fillStyle = grad;
      g.fill();
    }
  }
  return finish(c);
}

/** Tileable soft noise (soil, moss, plaster) built from blurred random blobs. */
export function noiseTexture(colors: string[], seed = 3, blobs = 260, size = 256): THREE.CanvasTexture {
  const [c, g] = canvas(size);
  const r = rng(seed);
  g.fillStyle = colors[0];
  g.fillRect(0, 0, size, size);
  for (let i = 0; i < blobs; i++) {
    const x = r() * size;
    const y = r() * size;
    const rad = 6 + r() * 26;
    g.fillStyle = colors[1 + Math.floor(r() * (colors.length - 1))];
    g.globalAlpha = 0.12 + r() * 0.25;
    for (const dx of [-size, 0, size]) {
      for (const dy of [-size, 0, size]) {
        g.beginPath();
        g.arc(x + dx, y + dy, rad, 0, Math.PI * 2);
        g.fill();
      }
    }
  }
  g.globalAlpha = 1;
  return finish(c);
}

/** Radial glow sprite. */
export function glowTexture(inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)'): THREE.CanvasTexture {
  const [c, g] = canvas(128);
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.25, inner.replace(/[\d.]+\)$/, '0.55)'));
  grad.addColorStop(1, outer);
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return finish(c, false);
}

/** Planks / metal plates: long strips with seams and optional rivets. */
export function plankTexture(opts: { base: string[]; seam: string; rivet?: string; planks?: number; seed?: number }): THREE.CanvasTexture {
  const size = 512;
  const [c, g] = canvas(size);
  const r = rng(opts.seed ?? 9);
  const n = opts.planks ?? 6;
  const h = size / n;
  for (let i = 0; i < n; i++) {
    g.fillStyle = shade(opts.base[Math.floor(r() * opts.base.length)], 0.92 + r() * 0.16);
    g.fillRect(0, i * h, size, h);
    g.fillStyle = opts.seam;
    g.fillRect(0, i * h, size, 3);
    const off = r() * size;
    g.fillRect(off, i * h, 3, h);
    if (opts.rivet) {
      g.fillStyle = opts.rivet;
      for (const x of [off + 14, off - 14 + size]) {
        for (const y of [i * h + h * 0.25, i * h + h * 0.75]) {
          g.beginPath();
          g.arc(x % size, y, 4, 0, Math.PI * 2);
          g.fill();
        }
      }
    }
  }
  return finish(c);
}

/** Vertical gradient sky dome texture is done in a shader; this makes a soft cloud band. */
export function ringTexture(color = '#ffffff'): THREE.CanvasTexture {
  const [c, g] = canvas(128);
  g.strokeStyle = color;
  g.lineWidth = 9;
  g.beginPath();
  g.arc(64, 64, 52, 0, Math.PI * 2);
  g.stroke();
  return finish(c, false);
}
