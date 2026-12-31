import { poses } from './poses.js';

const still = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
export const reduced = () => !!still?.matches;

// Keep just the last sheet for each part. The dressing room can visit a lot of bodies.
const loaded = {};
export function sheet(slot, name) {
  if (reduced() || !poses[name] || typeof Image === 'undefined') return;
  if (loaded[slot]?.name !== name) {
    const im = new Image();
    loaded[slot] = { name, im };
    im.src = 'art/motion/' + name + '.webp';
  }
  const { im } = loaded[slot];
  if (im.complete && im.naturalWidth) return im;
}

// Six columns. Offsets are relative to the original pose, independent of padding.
export function frame(g, im, name, i, x, y, size, pose = poses[name]) {
  const [pad, normal, wing] = pose, w = im.naturalWidth / 6, s = size * pad;
  g.drawImage(im, i % 6 * w, Math.floor(i / 6) * w, w, w, x - s / 2, y - s / 2, s, s);
  const offsets = i < 34 ? normal : wing;
  if (i >= 34) i -= 34;
  return [offsets[3 * i] * size / 10000, offsets[3 * i + 1] * size / 10000, offsets[3 * i + 2] / 10000];
}

// Travel per stride, in picture widths. Floating pets undulate at their own pace.
const stride = { rail: 2.19 / 3.6, pony: 2.35 / 2.6, pretty: 2.45 / 2.834, lion: 1.45 / 2.6, ring: 1.85 / 2.6,
  toast: 1.85 / 2.6, mat: 1.8 / 2.6, trike: 0.3 * Math.PI * 1.14 / 2.6, fuzz: Math.PI * 2 / 2.6,
  cat: 1.6 / 2.3, mini: 1.8 / 2.3,
  bagworm: 0.46 / 2.6, killdeer: 1.91 / 2.6, kiwi: 1.68 / 2.6, hermit: 0.71 / 2.6 };

export function petFrame(p, size) {
  if (p.moving) {
    const length = stride[p.kind];
    const cycle = length ? p.distance / (size * length) : p.walk / (p.kind === 'snail' ? 1.05 : 0.48);
    return 12 + Math.floor(cycle * 10) % 10;
  }
  // Branch from neutral and return to it. Only count time spent at rest.
  const t = p.rest % (p.loops * 2.16 + 1.2), extra = t - p.loops * 2.16;
  return extra >= 0 ? 22 + Math.floor(extra * 10) : Math.floor(t / 0.18) % 12;
}
