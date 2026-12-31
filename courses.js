// Texture coordinates are in game pixels. The front and lid share a repeat
// and a starting point even when half of the course is falling away.
import { want, pic } from './art.js';
import { look } from './look.js';

export function courses() {
  const name = look.theme ? 'courses' : 'w_plain_stack';
  return want(name) && pic(name);
}

export function course(g, im, x, y, w, h, i, alpha, shade, depth, offset = 0, cut = false) {
  if (w <= 0) return;
  const row = i ? ((i - 1) % 6 + 1) * 128 : 0;
  g.save();
  g.globalAlpha = alpha;
  g.translate(x, y);
  function repeat(top) {
    for (let a = offset % 320, b = 0; b < w; a = 0) {
      const n = Math.min(w - b, 320 - a);
      g.drawImage(im, a * 2, row + (top ? 0 : 64), n * 2, 64, b, 0, n, top ? 32 : h + 0.4);
      b += n;
    }
  }
  g.save();
  g.transform(1, 0, -depth / 32, 14 / 32, depth, -14);
  repeat(true);
  g.restore();
  g.save();
  g.transform(depth / 32, -14 / 32, 0, 1, w, 0);
  g.drawImage(im, cut ? 704 : 640, row + 64, 64, 64, 0, 0, 32, h + 0.5);
  g.restore();
  repeat(false);
  g.fillStyle = '#140b2666';
  g.fillRect(0, 0, Math.min(1, w), h);
  g.fillRect(w - Math.min(1, w), 0, Math.min(1, w), h);
  if (!shade && alpha === 1) { g.fillStyle = "#ffffffe0"; for (const a of [0, w - 1.5]) g.fillRect(a, 1, 1.5, h - 2); }
  if (shade) { g.fillStyle = '#120a2744'; g.fillRect(0, 0, w, 5); }
  g.restore();
}

export function passing(g, im, w, h, now, cam) {
  g.save();
  for (let i = 0; i < 4; i++) {
    const y = ((i * 0.25 + 0.11) * (h + 120) + cam * 0.72) % (h + 120) - 60;
    const size = Math.min(w * 0.22, i % 3 ? 72 : 102);
    const x = (i % 2 ? 0.89 : 0.11) * w + 8 * Math.sin(now / 1700 + i * 4);
    g.globalAlpha = i % 3 ? 0.6 : 0.4;
    g.drawImage(im, (i % 2) * 256, 896, 256, 256, x - size / 2, y - size / 2, size, size);
  }
  g.restore();
}
