// Texture coordinates are in game pixels. The front and lid share a repeat
// and a starting point even when half of the course is falling away.
import { want, pic } from './art.js';
import { look } from './look.js';

export function courses() {
  const name = look.theme ? 'courses' : 'w_plain_stack';
  return want(name) && pic(name);
}

// What is written on the side. A new piece always has the whole word on it, sized to fit. Whatever is missing after that, you cut off.
const DARK = '#171126', PALE = '#fff4d0';
const WORDS = {
  dino: { list: ['EGG', 'NEST', 'MUD', 'FERN', 'ROCK', 'ROOST'], font: 'bold', face: '"DejaVu Sans", sans-serif', size: 17, ink: n => [DARK, PALE, DARK, DARK, PALE, PALE][n] },
  biz: { list: ['INBOX', 'FILE COPY', 'Q3', 'REVISED', 'FINAL', 'FINAL 2'], font: 'bold', face: 'monospace', size: 13, ink: () => DARK, card: '#fbf8ee' },
  study: { list: ['ALGEBRA', 'SLEEP', 'VOLUME III', 'CAT CARE', 'PREFACE', 'DUE FRIDAY'], font: 'bold', face: 'Georgia, "DejaVu Serif", serif', size: 15, ink: n => [PALE, PALE, DARK, DARK, DARK, PALE][n] },
  drift: { list: ['GRIP', 'V8', 'TURBO', 'PIT', 'SLICK', 'RACE'], font: 'bold', face: '"Russo One", Arial, sans-serif', size: 17, ink: n => INKS[n] },
};
const INKS = ['#ff4b47', '#4077dc', '#ff902a', '#47edfb', '#ffdc39', '#b166ff'];
export function write(g, w, h, i, full, offset) {
  const k = WORDS[look.theme]; if (!k || !i) return;
  const n = (i - 1) % 6, word = k.list[n], room = full - (look.theme === 'dino' ? 4 : look.theme === 'study' ? 26 : 16);
  g.font = `${k.font} ${k.size}px ${k.face}`; const wide = g.measureText(word).width + (k.card ? 26 : 0), z = Math.min(1, room / wide); if (z < (look.theme === 'dino' ? .08 : .42)) return;      // too small to read
  g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip(); g.translate(full / 2 - offset, h * 0.53); g.scale(z, look.theme === 'dino' ? Math.max(.68, z) : z);
  if (k.card) { g.fillStyle = k.card; g.fillRect(-wide / 2, -10, wide, 20); }
  g.fillStyle = k.ink(n); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(word, 0, 1); g.restore();
}

export function course(g, im, x, y, w, h, i, alpha, shade, depth, offset = 0, cut = false, full = w) {
  if (w <= 0) return;
  if (look.theme === 'dino') {
    depth = Math.max(.01, Math.min(depth, g.canvas.clientWidth - x - w));
    if (!i) for (const e of [-1, 1]) {
      g.fillStyle = '#59351e'; g.beginPath(); g.ellipse(x+w/2+e*(w/2-13), y+h+4, 47, 10, e*.18, 0, Math.PI*2); g.fill();
    }
  }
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
  write(g, w, h, i, full, offset);
  g.fillStyle = '#140b2666';
  g.fillRect(0, 0, Math.min(1, w), h);
  g.fillRect(w - Math.min(1, w), 0, Math.min(1, w), h);
  if (!shade && alpha === 1) { g.fillStyle = "#ffffffe0"; for (const a of [0, w - 1.5]) g.fillRect(a, 1, 1.5, h - 2); }
  if (shade) { g.fillStyle = '#120a2744'; g.fillRect(0, 0, w, 5); }
  g.restore();
}

export function passing(g, im, w, h, now, cam) {
  g.save();
  if (look.theme === 'dino') {
    const size = h * .86;
    g.globalAlpha = .75;
    g.translate(Math.min(0, w * .21 - size * .18), h + cam - size * .96);
    g.rotate(Math.PI / 2);
    g.drawImage(im, 0, 896, 768, 256, 0, -size * .30, size, size * .30);
    g.restore(); return;
  }
  for (let i = 0; i < 4; i++) {
    const y = ((i * 0.25 + 0.11) * (h + 120) + cam * 0.72) % (h + 120) - 60;
    const size = Math.min(w * 0.22, i % 3 ? 72 : 102);
    const x = (i % 2 ? 0.89 : 0.11) * w + 8 * Math.sin(now / 1700 + i * 4);
    g.globalAlpha = i % 3 ? 0.6 : 0.4;
    g.drawImage(im, (i % 2) * 256, 896, 256, 256, x - size / 2, y - size / 2, size, size);
  }
  g.restore();
}
