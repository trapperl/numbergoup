// What the drawn games are made of once a skin is on: tiles, capsules, pipes and scenery out of art/w_<skin>_kit and _land.
// Same shapes and rules as skins.js, which calls these when look.theme is set.
import * as quarry from './quarry.js';
import { coast, fernBank } from './dino.js';
import { face, look, lift } from './look.js';
import { want, put, pic, pixels, glow, coated } from './art.js';
import { hat, round, buttonHole } from './wear.js';
import { backbeat } from './backbeats.js';
const TAU = Math.PI * 2;
const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
// The colors each skin paints what is not a picture. board: under a board, cell: an empty place on it, line: marks on a road.
export const PAL = {
  dino: { sky: ['#7e999f', '#ffdc9f'], sea: ['#93a08a', '#374b45'], deck: ['#d0a982', '#735543'], rail: ['#82813c', '#e2c18e'], board: '#213933', cell: '#475046', line: '#fff1c4', kerb: '#dc994d', sun: '#fff4bb', glow: '255,227,122', dug: '#242625', metal: ['#372f26', '#91734e', '#ecc58d'], hot: '#df9335', ink: '#fff6d6', edge: '#102724' },
  mini: { sky: ['#4b977a', '#205c49'], sea: ['#53a6aa', '#306574'], board: '#215d4d', cell: '#34765f', line: '#ffedc2', kerb: '#abb1b5', deck: ['#b17641', '#85512e'], rail: ['#ed3624', '#fff0ca'], sun: '#ffdc7e', glow: '255,220,126', dug: 'rgba(13,45,37,.75)', metal: ['#533521', '#cb8c36', '#ffe2a0'], hot: '#ffcb55', ink: '#fff3d8', edge: '#122e2a' },
  fish: { sky: ['#46c3dc', '#17608f'], sea: ['#2fa3c4', '#0c3f63'], board: '#0e3a4d', cell: '#17576e', line: '#fff1c9', kerb: '#f2ead6', deck: ['#8a6a48', '#7b5d3e'], rail: ['#e3372f', '#fbfbf7'], sun: '#e9fbff', glow: '190,245,255', dug: 'rgba(4,28,42,.72)', metal: ['#0d2a38', '#8aa4b0', '#e6f4f8'], hot: '#ffd23f', ink: '#ffffff', edge: '#0b3245' },
  study: { sky: ['#f0c79a', '#fdebd0'], sea: ['#a9cbbf', '#5d8f8f'], board: '#4a262e', cell: '#6b3b44', line: '#fff1d8', kerb: '#fbe6c4', deck: ['#c08a62', '#b27c55'], rail: ['#d4564a', '#fff1d8'], sun: '#fff3cf', glow: '255,214,140', dug: 'rgba(38,18,20,.74)', metal: ['#3a1e22', '#b98d63', '#ecc99a'], hot: '#ffcf6b', ink: '#fff6e6', edge: '#3a1e22' },
  bit: { sky: ['#29366f', '#41a6f6'], sea: ['#41a6f6', '#29366f'], board: '#1a1c2c', cell: '#29366f', line: '#ffcd75', kerb: '#f4f4f4', deck: ['#94b0c2', '#7f9bb0'], rail: ['#b13e53', '#f4f4f4'], sun: '#ffcd75', glow: '255,205,117', dug: 'rgba(16,16,32,.78)', metal: ['#1a1c2c', '#566c86', '#94b0c2'], hot: '#ffcd75', ink: '#f4f4f4', edge: '#1a1c2c' },
  biz: { sky: ['#2f74d8', '#d8ecff'], sea: ['#00a8a8', '#006c6c'], board: '#c3c3c3', cell: '#9a9a9a', line: '#ffff00', kerb: '#ffffff', deck: ['#d4d0c8', '#c3bfb6'], rail: ['#000080', '#ffffff'], sun: '#ffff00', glow: '255,255,190', dug: 'rgba(0,0,0,.72)', metal: ['#000000', '#c3c3c3', '#ffffff'], hot: '#ffff00', ink: '#ffffff', edge: '#000000' },
  synth: { sky: ['#12022e', '#d8308f'], sea: ['#7a1fb0', '#0a0118'], board: '#0d0222', cell: '#2b0a55', line: '#5ff4ff', kerb: '#ff2fd0', deck: ['#2b0a55', '#220846'], rail: ['#ff2fd0', '#5ff4ff'], sun: '#ffae3d', glow: '255,60,160', dug: 'rgba(8,0,24,.8)', metal: ['#0a0118', '#ff2fd0', '#ffd0f4'], hot: '#ffe14d', ink: '#ffffff', edge: '#12022e' },
  drift: { sky: ['#0a0c14', '#5a3a3a'], sea: ['#2c3340', '#0b0d12'], board: '#101218', cell: '#252932', line: '#ffb52e', kerb: '#e8ebf0', deck: ['#3a3f4a', '#323641'], rail: ['#ff5a1f', '#e8ebf0'], sun: '#ffd9a0', glow: '255,140,60', dug: 'rgba(5,6,9,.78)', metal: ['#050608', '#8b93a3', '#eef2f8'], hot: '#ffb52e', ink: '#ffffff', edge: '#0b0c0f' },
  rave: { sky: ['#12041f', '#7a1fa8'], sea: ['#4a1a8a', '#0d0618'], board: '#12041f', cell: '#34135a', line: '#7dff3a', kerb: '#ff2fb3', deck: ['#3a1560', '#2e104d'], rail: ['#7dff3a', '#ff2fb3'], sun: '#ffffff', glow: '255,60,200', dug: 'rgba(12,4,24,.8)', metal: ['#12041f', '#22e3ff', '#e8fbff'], hot: '#ffe600', ink: '#ffffff', edge: '#12041f' },
  art: { sky: ['#b9cbd8', '#f6efe2'], sea: ['#b5c9cc', '#7d989f'], board: '#a57a2a', cell: '#e9e2d4', line: '#d9a53a', kerb: '#ffffff', deck: ['#f0ebe0', '#e4ddcf'], rail: ['#d9a53a', '#ffffff'], sun: '#fff8e0', glow: '255,232,170', dug: 'rgba(40,32,24,.68)', metal: ['#5a3f10', '#d9a53a', '#fff0c0'], hot: '#ffd76a', ink: '#ffffff', edge: '#3a2c16' },
};
// Five house colors for the street the runner goes down.
export const HOUSE = { dino: ['#8a5438','#966544','#845637','#88573e','#976b45'], mini: ['#c8382a', '#2f7d8c', '#e0a53a', '#5d8f4a', '#7a5aa0'], fish: ['#c9503f', '#2f7f9a', '#d9a441', '#5f9a7a', '#7a6a9a'], study: ['#c8574a', '#e0a94f', '#6d9a8c', '#9a6a86', '#7f9a55'], bit: ['#b13e53', '#ef7d57', '#3b5dc9', '#5d275d', '#38b764'], biz: ['#c0c0c0', '#008080', '#800000', '#808000', '#000080'], synth: ['#3a0a6e', '#5a0f86', '#1b0a4a', '#7a1fb0', '#2b0a55'], drift: ['#2a2e38', '#3a3f4a', '#5a2a1e', '#1f2e44', '#23262f'], rave: ['#5a1a8a', '#8a1a6a', '#1a4a8a', '#2a7a4a', '#34135a'], art: ['#e9e2d4', '#d8cdb8', '#c9d3d6', '#e4d3c9', '#d3d8c8'] };
export const pal = () => look.theme === 'mini' ? bench() : PAL[look.theme];
// Before anybody has painted anything, the colors are primer.
const SHADES = [], hexes = (c, f) => typeof c === 'string' ? /^#/.test(c) ? f(c) : c : c.map(f);
function bench() {
  const v = Math.round(coated() * 20); if (v === 20) return PAL.mini;
  return SHADES[v] ||= Object.fromEntries(Object.entries(PAL.mini).map(([k, c]) => [k, /^(ink|edge|hot|line)$/.test(k) ? c : hexes(c, x => { const n = [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)), l = n[0] * 0.3 + n[1] * 0.59 + n[2] * 0.11; return '#' + n.map((q, i) => Math.round(q * v / 20 + (l + [-4, 0, 7][i]) * (1 - v / 20))).map(q => Math.max(0, Math.min(255, q)).toString(16).padStart(2, '0')).join(''); })]));
}
export const dressed = () => !!look.n && !!look.theme && want('kit');
const say = (g, t, x, y, size, color = pal().ink, thick = size * 0.2) => { g.font = face(size); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = pal().edge; g.lineWidth = thick; g.strokeText(t, x, y); g.fillStyle = color; g.fillText(t, x, y); };

// ---- pieces ----
export const tile = (g, i, x, y, k) => { const o = k * 0.022; g.drawImage(pic('k_t' + i), x - o, y - o, k + o * 2, k + o * 2); };
const TONE = new WeakMap();
const toneOf = i => { const key = pic('k_t' + i); if (!TONE.has(key)) { const c = document.createElement('canvas'); c.width = c.height = 1; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(pic('k_t' + i), 90, 90, 76, 76, 0, 0, 1, 1); TONE.set(key, [...g.getImageData(0, 0, 1, 1).data].slice(0, 3)); } return TONE.get(key); };
const lit = (i, k) => `rgb(${toneOf(i).map(v => Math.max(0, Math.min(255, Math.round(v * k)))).join()})`;
// A tile pulled to any size: the corners stay as they are, the middle is what stretches.
export function slab(g, i, x, y, w, h) {
  const im = typeof i === 'string' ? pic(i) : pic('k_t' + i), a = 8, c = 52, m = 256 - (a + c) * 2, e = Math.min(w / 2, h / 2, h * 0.3 + 4), X = [[a, c, x, e], [a + c, m, x + e, w - e * 2], [256 - a - c, c, x + w - e, e]], Y = [[a, c, y, e], [a + c, m, y + e, h - e * 2], [256 - a - c, c, y + h - e, e]];
  for (const [sy, sh, dy, dh] of Y) for (const [sx, sw, dx, dw] of X) if (dw > 0 && dh > 0) g.drawImage(im, sx, sy, sw, sh, dx, dy, dw + (sx === a ? 0.6 : 0), dh + (sy === a ? 0.6 : 0));
}
// Floor laid inside the path that has just been drawn. ox, oy: where the pattern starts, size: how big one piece of it is.
export function pave(g, name, ox, oy, size, squash = 1, shade = 0) {
  const im = pic(name), key = im, p = PAVE.get(key) || PAVE.set(key, g.createPattern(im, 'repeat')).get(key); g.save(); g.clip(); g.translate(ox, oy); g.scale(size / 256, size / 256 * squash); g.fillStyle = p; const m = g.getTransform().inverse(), c = g.canvas, q = [[0, 0], [c.width, 0], [0, c.height], [c.width, c.height]].map(([a, b]) => m.transformPoint({ x: a, y: b })), x0 = Math.min(...q.map(v => v.x)), y0 = Math.min(...q.map(v => v.y));
  g.fillRect(x0, y0, Math.max(...q.map(v => v.x)) - x0, Math.max(...q.map(v => v.y)) - y0); if (shade) { g.fillStyle = `rgba(0,0,0,${shade})`; g.fillRect(x0, y0, 1e5, 1e5); } g.restore();
}
const PAVE = new WeakMap();
// The wall from the slicing game, for anything played in front of one.
export function wall(g, w, h, dim = 0.3) {
  const name = `sl_${look.theme}_wall`; if (!want(name) || look.theme === 'mini' && !want('sl_mini0_wall')) { sky(g, w, h, h); return; } const im = pic(name), k = Math.max((w + 20) / im.width, (h + 20) / im.height); g.drawImage(im, (w - im.width * k) / 2, (h - im.height * k) * 0.4, im.width * k, im.height * k); if (look.theme === 'dino') quarry.shore(g, w, h); if (dim) { g.fillStyle = `rgba(0,0,0,${dim})`; g.fillRect(-10, -10, w + 20, h + 20); }
}
// The same wall with the pattern turned down, for games where the pieces have to stand out.
const MEAN = new WeakMap();
const mean = im => { if (!MEAN.has(im)) { const c = document.createElement('canvas'); c.width = c.height = 1; const g = c.getContext('2d'); g.drawImage(im, 0, 0, 1, 1); MEAN.set(im, g.getImageData(0, 0, 1, 1).data); } return MEAN.get(im); };
export function hushed(g, w, h, dim = 0.3) {
  wall(g, w, h, 0); const name = `sl_${look.theme}_wall`, im = want(name) && pic(name); if (im) { const [r, a, b] = mean(im); g.fillStyle = `rgba(${r},${a},${b},.62)`; g.fillRect(-10, -10, w + 20, h + 20); }
  g.fillStyle = `rgba(0,0,0,${dim})`; g.fillRect(-10, -10, w + 20, h + 20);
}
// The same, behind whatever is about to be drawn, however big the screen is.
const behind = (g, dim) => { g.save(); wall(g, g.canvas.clientWidth, g.canvas.clientHeight, dim); g.restore(); };
export function sky(g, w, to, h = to) {
  const p = pal(), s = g.createLinearGradient(0, 0, 0, to); s.addColorStop(0, p.sky[0]); s.addColorStop(1, p.sky[1]); g.fillStyle = s; g.fillRect(-10, -10, w + 20, h + 20);
  if (look.theme === 'dino' && look.skin !== 'flap') UP.dino(g, w, to, performance.now());
  if (look.theme === 'fish') return water(g, w, to);
  if (/synth|drift|bit/.test(look.theme)) for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(255,255,255,${0.15 + hash(i, 4) * 0.55})`; const s = i % 7 ? 1.5 : 3; g.fillRect(hash(i, 1) * w, hash(i, 2) * to * 0.7, s, s);   UP[look.theme]?.(g, w, to, performance.now());
}
}
// What is up there, theme by theme. All of it slow and faint: the game goes on in front of it.
const round_ = (n, w, h, now, speed, f) => { for (let i = 0; i < n; i++) f((hash(i, 21) * (w + 160) + now / (speed + i * 40)) % (w + 160) - 80, (0.06 + hash(i, 22) * 0.6) * h, i); };
const UP = {
  dino: quarry.horizon,
  study(g, w, h, now) {                          // the string of little lights from every bedroom in every picture
    g.strokeStyle = 'rgba(90,50,40,.55)'; g.lineWidth = 1.5; for (const [y, d] of [[h * 0.05, 26], [h * 0.13, 34]]) { g.beginPath(); for (let x = -10; x <= w + 10; x += 6) g.lineTo(x, y + Math.abs(Math.sin(x / w * Math.PI * 2 + y)) * d); g.stroke(); for (let i = 0; i < 11; i++) { const x = (i + 0.5) / 11 * w, q = y + Math.abs(Math.sin(x / w * Math.PI * 2 + y)) * d + 5, on = 0.45 + 0.4 * Math.sin(now / 900 + i * 2.1 + y); glow(g, x, q, 15, '255,200,110', on); g.fillStyle = ['#ffe9b0', '#ffc0a0', '#fff6dc'][i % 3]; g.beginPath(); g.ellipse(x, q, 2.6, 4, 0, 0, TAU); g.fill(); } }
  },
  bit(g, w, h, now) { g.fillStyle = 'rgba(244,244,244,.8)'; round_(5, w, h * 0.8, now, 90, (x, y, i) => { const p = 6 + i % 2 * 2; x = Math.round(x / p) * p; y = Math.round(y / p) * p; for (const [a, b, c] of [[2, 0, 4], [1, 1, 7], [0, 2, 10]]) g.fillRect(x + a * p, y + b * p, c * p, p); }); },
  biz(g, w, h, now) {                            // paper, on its way to somebody else's desk
    round_(6, w, h, now, 70, (x, y, i) => { g.save(); g.translate(x, y + Math.sin(now / 900 + i) * 8); g.rotate(Math.sin(now / 1300 + i * 2) * 0.35); g.fillStyle = '#000'; g.fillRect(-12, -15, 25, 32); g.fillStyle = '#fff'; g.fillRect(-11, -14, 22, 29); g.fillStyle = i % 3 ? '#9aa4b4' : '#e02020'; for (let k = 0; k < 5; k++) g.fillRect(-8, -9 + k * 5, k === 4 ? 9 : 16, 1.6); g.restore(); });
  },
  synth(g, w, h, now) {                          // one shooting star at a time, and the lines of the old screen
    const q = now / 2600, n = Math.floor(q), t = (q - n) * 2.2; if (t < 1) { const x = (0.15 + hash(n, 5) * 0.8) * w - t * 130, y = hash(n, 6) * h * 0.3 + t * 80, s = g.createLinearGradient(x, y, x + 60, y - 37); s.addColorStop(0, `rgba(255,255,255,${1 - t})`); s.addColorStop(1, 'rgba(95,244,255,0)'); g.strokeStyle = s; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 60, y - 37); g.stroke(); }
    g.fillStyle = 'rgba(5,0,25,.16)'; for (let y = 0; y < h; y += 5) g.fillRect(-10, y, w + 20, 1.6);
  },
  drift(g, w, h, now) {                          // it always rained in those
    g.strokeStyle = 'rgba(190,210,235,.3)'; g.lineWidth = 1.2; g.beginPath(); for (let i = 0; i < 46; i++) { const v = 0.55 + hash(i, 31) * 0.5, y = (now * v + hash(i, 32) * h * 9) % (h + 60) - 30, x = (hash(i, 33) * (w + 90) - y * 0.16 + w + 90) % (w + 90) - 20; g.moveTo(x, y); g.lineTo(x - 3.5, y + 20); } g.stroke();
  },
  rave(g, w, h, now) { for (let i = 0; i < 40; i++) { const y = (now / (16 + hash(i, 41) * 20) + hash(i, 42) * h * 5) % (h + 20) - 10; g.save(); g.translate(hash(i, 43) * w + Math.sin(now / 700 + i) * 9, y); g.rotate(now / 500 + i); g.scale(1, Math.cos(now / 260 + i * 2)); g.fillStyle = ['#ff2fb3', '#9dff1a', '#1ad4ff', '#ffe01a'][i % 4]; g.globalAlpha = 0.7; g.fillRect(-3.5, -2.5, 7, 5); g.restore(); } },
  mini(g, w, h, now) {                           // the squares on the cutting mat, and the brush of whoever is painting all this
    g.strokeStyle = 'rgba(255,240,205,.13)'; g.lineWidth = 1; g.beginPath(); for (let x = 20; x < w; x += 44) { g.moveTo(x, 0); g.lineTo(x, h); } for (let y = 20; y < h; y += 44) { g.moveTo(-10, y); g.lineTo(w + 10, y); } g.stroke();
    const t = now % 17000 / 5200; if (t > 1) return; const x = -190 + t * (w + 380), y = h * 0.3 + Math.sin(t * 19) * 16, c = ['#d8412f', '#2f8fa8', '#e8b23a'][Math.floor(now / 17000) % 3], bar = (a, b, r, f) => { g.fillStyle = f; g.beginPath(); g.roundRect(a, -r, b - a, r * 2, r * 0.6); g.fill(); };
    g.save(); g.translate(x, y); g.rotate(-0.5); g.globalAlpha = 0.85; bar(-190, -26, 9, '#7c2f22'); bar(-190, -26, 4, '#a9432f'); bar(-34, 14, 13, '#aeb6bd'); bar(-34, 14, 4, '#e6ebee'); g.fillStyle = '#6b4a30'; g.beginPath(); g.moveTo(12, -13); g.quadraticCurveTo(40, -20, 74, 0); g.quadraticCurveTo(40, 20, 12, 13); g.fill(); g.fillStyle = c; g.beginPath(); g.moveTo(36, -14); g.quadraticCurveTo(52, -13, 78, 0); g.quadraticCurveTo(52, 13, 36, 14); g.quadraticCurveTo(42, 0, 36, -14); g.fill(); g.restore();
  },
  art(g, w, h, now) {                            // painted by somebody who saw the wind
    g.lineCap = 'round'; for (const [x, y, r, k] of [[0.2, 0.17, 34, 1], [0.76, 0.12, 26, -1], [0.55, 0.36, 40, 1], [0.05, 0.46, 24, -1]]) for (let i = 0; i < 4; i++) { const a = k * now / 5200 + i * 1.3; g.strokeStyle = ['rgba(60,110,190,.42)', 'rgba(240,190,50,.5)', 'rgba(110,160,215,.42)', 'rgba(255,255,255,.7)'][i]; g.lineWidth = 5; g.setLineDash([16, 8]); g.beginPath(); g.arc(x * w, y * h, r * (0.35 + i * 0.27), a, a + 4.6); g.stroke(); }
    g.setLineDash([]); g.lineCap = 'butt';
  },
};
// Up where the clouds would be: flowers. Nobody down here has asked.
const BLOOM = [[0.16, 0.2, 40, 5, '#7fe0b0'], [0.62, 0.13, 30, 6, '#8fb8ff'], [0.9, 0.36, 46, 5, '#c6a6ff'], [0.36, 0.42, 26, 6, '#8ff0e0'], [0.7, 0.55, 22, 5, '#a8e88a']];
function flowers(g, w, h) {
  const now = performance.now(), wide = w + 160; g.save(); g.globalAlpha = 0.34; g.lineJoin = 'round';
  for (const [fx, fy, r0, n, c] of BLOOM) {
    const r = r0 * Math.min(1.5, Math.max(0.8, w / 400)), x = (fx * wide + now / 260) % wide - 80, y = fy * h * 0.9; g.save(); g.translate(x, y); g.rotate(fx * 5 + Math.sin(now / 4000 + fx * 9) * 0.1);
    g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, d = r * (0.62 + 0.38 * Math.abs(Math.cos(a * n / 2)) ** 0.7); g.lineTo(Math.cos(a) * d, Math.sin(a) * d * 0.86); } g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; g.stroke();
    g.beginPath(); g.ellipse(0, 0, r * 0.2, r * 0.17, 0, 0, TAU); g.stroke(); g.restore();
  }
  g.restore();
}
// Light coming down from above, and somebody breathing.
function water(g, w, h) {
  flowers(g, w, h); const now = performance.now(), s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, 'rgba(255,255,255,.2)'); s.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = s;
  for (let i = 0; i < 5; i++) { const x = w * (i * 0.26 - 0.12) + Math.sin(now / 2600 + i * 2) * 14, l = w * (0.07 + hash(i, 1) * 0.08); g.beginPath(); g.moveTo(x, -10); g.lineTo(x + l, -10); g.lineTo(x + l * 2.4 + h * 0.22, h); g.lineTo(x + h * 0.2, h); g.fill(); }
  g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 1.5; for (let i = 0; i < 14; i++) { const r = 2 + hash(i, 2) * 5, y = h - (now / (26 + hash(i, 3) * 40) + hash(i, 4) * h) % (h + 20), x = hash(i, 5) * w + Math.sin(now / 500 + i) * 5; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); }
}
// The synth one is already going down behind the hills.
export const sunAt = (g, x, y, r) => { if (look.theme === 'synth') return; if (/fish|study/.test(look.theme)) return glow(g, x, y, r * 5, pal().glow, 0.45); glow(g, x, y, r * 4, pal().glow, 0.6); put(g, 'k_sun', x, y, r * 2.2); };
// Hills and trees go round and round. `y` is where they stand, `tall` how high the picture is.
export function strip(g, name, w, y, tall, off = 0) { const im = pic(name), l = tall * im.width / im.height; for (let x = -(((off % l) + l) % l); x < w; x += l) g.drawImage(im, x, y - tall, l + 0.7, tall); }
const panel = (g, t, x, y) => { g.font = face(15); const w = Math.max(44, g.measureText(t).width + 26); slab(g, 13, x - w / 2, y - 15, w, 30); say(g, t, x, y + 1, 15); };

// ---- the games ----
export function tap(g, w, h, now, p, snacks) {
  g.save(); g.beginPath(); g.rect(0, 0, w, h); round(g, p); g.clip();       // this is drawn over the button, so it leaves a hole for it
  const c = pal(); sky(g, w, h); strip(g, 'k_hills', w, h - 26, Math.min(230, h * 0.34), now / 160); if (look.theme === 'dino') sunAt(g, w * .77, h * .19, 28); else snacks(); strip(g, 'k_bush', w, h - 14, Math.min(110, h * 0.17), now / 60);
  g.beginPath(); g.rect(0, h - 18, w, 20); pave(g, 'k_floor', -(now / 40) % 72, h - 18, 72); glow(g, p.x, p.y, p.r * 2.1, c.glow, 0.5); g.restore(); buttonHole(g, p);
}
export function beat(g, w, h, now, p, notes, lead, flash, ph) {
  const c = pal(), hy = h * 0.66, R = p.r * 1.75, pulse = (1 - ph) ** 2, n = Math.max(9, Math.round(w / 38)), k = w / n;
  g.save(); g.beginPath(); g.rect(0, 0, w, h); g.arc(p.x, p.y - 3, p.r * 1.06, 0, TAU, true); g.clip();
  if (!backbeat(g, w, h, now, ph)) {
    sky(g, w, hy, h); strip(g, 'k_hills', w, hy + 8, h * 0.24, now / 220); glow(g, p.x, p.y, R * (1.7 + pulse * 0.3), c.glow, 0.75); for (const [q, a] of [[1.32, 0.2], [1.02, 0.35]]) { g.globalAlpha = a; g.fillStyle = c.hot; g.beginPath(); g.arc(p.x, p.y, R * (q + pulse * 0.07) * 0.86, 0, TAU); g.fill(); } g.globalAlpha = 1;
    g.beginPath(); g.rect(0, hy, w, h - hy); pave(g, 'k_road', p.x, hy + (now / 14) % 88, 88, 0.7, 0.12);
    for (let i = 0; i < n; i++) { const v = Math.round((0.2 + 0.8 * Math.abs(Math.sin(now / 260 + i * 1.3))) * (0.45 + pulse * 0.55) * Math.min(6, (h - hy) / k + 1)); for (let j = 0; j < v; j++) tile(g, [4, 3, 2, 1, 0, 11, 10][j], i * k + 1, h - (j + 1) * k, k - 2); }
  }
  g.restore();
  if (look.theme === 'dino') return quarry.ripples(g, w, h, now, p, notes, lead, flash);
  g.globalAlpha = 1; if (flash > 0) { glow(g, p.x, p.y, p.r * (1.5 + (1 - flash) * 1.4), c.glow, flash); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, d = p.r + 20 + (1 - flash) * 110, s = 26 * flash; tile(g, i, p.x + Math.cos(a) * d - s / 2, p.y + Math.sin(a) * d - s / 2, s); } }
  for (const o of notes) { const left = (o.at - now) / lead; if (left > 1) continue; const q = 1 - Math.max(0, left), r = p.r + (1 - q) * Math.max(w, h) * 0.42; g.globalAlpha = 0.3 + 0.7 * q; for (const [s, lw] of [[c.edge, 11], [q > 0.75 ? c.hot : c.rail[0], 7], ['#fff', 2]]) { g.strokeStyle = s; g.lineWidth = lw; if (look.theme === 'study') g.setLineDash([12, 6]); g.beginPath(); g.arc(p.x, p.y, r + 5, 0, TAU); g.stroke(); g.setLineDash([]); } }
  g.globalAlpha = 1;
}
const NUMBER = [0, 7, 4, 0, 9, 1, 6, 10, 2, 11];
export function fall(g, w, h, drops, x, bump, pw, streak, best, caught, pull) {
  wall(g, w, h, 0.28); if (look.theme === 'dino') return quarry.sorting(g, w, h, drops, x, bump, pw, streak, best, caught, pull); const by = h - 50 - lift(h) + bump * 3;
  g.beginPath(); g.rect(0, h - 20, w, 20); pave(g, 'k_floor', 0, h - 20, 80);
  for (const d of drops) { const s = 48; g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(d.x + 4, d.y + s * 0.5, s * 0.46, s * 0.16, 0, 0, TAU); g.fill(); if (d.n) { tile(g, NUMBER[d.n], d.x - s / 2, d.y - s / 2, s); say(g, d.n, d.x, d.y + 1, 30); } else put(g, 'k_mine', d.x, d.y, s * 1.3); }
  const im = pic('k_pad'); g.drawImage(im, 0, 92, 256, 72, x - pw / 2, by - 4, pw, 38); hat(g, x, by + 14, 26); panel(g, streak + ' in a row', 62, 34); panel(g, 'best ' + best, w - 48, 34);
}
export function stackBlock(g, x, y, w, h, i, alpha, shade, DEEP) {
  if (w <= 0) return; const t = (i + 6) % 12, dx = DEEP, dy = 14, side = (c, ...p) => { g.fillStyle = c; g.beginPath(); for (const [a, b] of p) g.lineTo(a, b); g.fill(); }; g.globalAlpha = alpha;
  side(lit(t, 1.35), [x, y + 1], [x + dx, y - dy], [x + w + dx, y - dy], [x + w, y + 1]); side(lit(t, 0.55), [x + w - 0.5, y], [x + w + dx, y - dy], [x + w + dx, y + h - dy + 0.5], [x + w - 0.5, y + h + 0.5]); slab(g, t, x, y, w, h + 0.5); if (shade) { g.fillStyle = `rgba(0,0,0,${shade * 0.8})`; g.fillRect(x, y, w, h * 0.3); } g.globalAlpha = 1;
}
// What a snake is made of: two tiles, turn about.
const SNAKE = { mini: [6, 14], study: [1, 15], biz: [15, 12], synth: [9, 11], drift: [0, 15], rave: [2, 11], art: [0, 8] };
export function snake(g, { ox, oy, cell, cols, rows, body, food, dir, cap }) {
  if (look.theme === 'dino') {
    behind(g, .22);
    return quarry.neck(g, { ox, oy, cell, cols, rows, body, food, dir, cap });
  }
  const W = cols * cell, H = rows * cell; behind(g, 0.2); slab(g, 14, ox - 10, oy - 10, W + 20, H + 20); g.beginPath(); g.rect(ox, oy, W, H); pave(g, 'k_floor', ox, oy, cell * 4, 1, 0.34);
  for (let i = body.length - 1; i > 0; i--) { const b = body[i], s = cell * (i === body.length - 1 ? 0.72 : 0.94); tile(g, (SNAKE[look.theme] || [5, 4])[i % 2], ox + b.x * cell + (cell - s) / 2, oy + b.y * cell + (cell - s) / 2, s); }
  const fx = ox + (food.x + 0.5) * cell, fy = oy + (food.y + 0.5) * cell, z = cell * (1.12 + Math.sin(performance.now() / 180) * 0.07); tile(g, 0, fx - z / 2, fy - z / 2, z); say(g, food.n, fx, fy + 1, cell * 0.74);
  const hx = ox + (body[0].x + 0.5) * cell, hy = oy + (body[0].y + 0.5) * cell; g.save(); g.translate(hx, hy); if (dir.x < 0) g.scale(-1, 1); else g.rotate(Math.atan2(dir.y, dir.x)); put(g, 'k_head', 0, 0, cell * 1.22); g.restore(); cap(g, hx, hy, cell * 0.62);
}
// The top of the water, from below, with the reason to stay down here.
function surface(g, w, far) {
  const now = performance.now(), wave = x => 9 + Math.sin(x / 19 + now / 500) * 3; if (want('fish_boat')) { const l = 190, x = w + 60 - (far * 0.3) % (w + l * 2.4); g.drawImage(pic('fish_boat'), x, -62 + Math.sin(now / 700) * 3, l, l); }
  g.beginPath(); g.moveTo(-10, -10); for (let x = -10; x <= w + 10; x += 8) g.lineTo(x, wave(x)); g.lineTo(w + 10, -10); g.fillStyle = 'rgba(214,248,255,.9)'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); for (let x = -10; x <= w + 10; x += 8) g.lineTo(x, wave(x)); g.stroke();
}
export function flapWorld(g, w, h, gates, gw, far) {
  const gy = h - 30; sky(g, w, gy, h);
  const dino = look.theme === 'dino';
  if (dino) coast(g, w, h, far, look.seconds);
  else { sunAt(g, w * 0.78, h * 0.17, w * 0.06); if (look.theme === 'fish') surface(g, w, far); strip(g, 'k_hills', w, gy + 4, h * 0.3, far * 0.18); strip(g, 'k_bush', w, gy + 6, h * 0.15, far * 0.42); }
  const pipe = pic('k_pipe'), lip = pic('k_lip'), L = gw * 0.42, tube = (x, a, b) => { g.save(); g.beginPath(); g.rect(x, a, gw, b - a); g.clip(); for (let y = a; y < b; y += gw * 0.98) g.drawImage(pipe, 12, 0, 232, 256, x + 3, y, gw - 6, gw); g.restore(); };
  for (const t of gates) {
    const a = t.top * h, b = (t.top + t.gap) * h;
    if (a > 0) tube(t.x, 0, a - L * 0.6);
    tube(t.x, b + L * 0.6, dino ? h : gy);
    if (dino) { g.save(); g.translate(0, a); g.scale(1, -1); }
    g.drawImage(lip, 0, 76, 256, 104, t.x - 3, dino ? 0 : a - L, gw + 6, L);
    if (dino) g.restore();
    g.drawImage(lip, 0, 76, 256, 104, t.x - 3, b, gw + 6, L);
  }
  if (dino) return fernBank(g, w, h, far);
  g.beginPath(); g.rect(0, gy, w, h - gy + 2); pave(g, 'k_floor', -(far % 80), gy, 80); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, gy, w, 2);
}
export const bird = (g, r, wing) => {
  if (look.theme === 'dino') return put(g, wing > 0.4 ? 'k_bird_up' : 'k_bird', 0, 0, r * 3.38);
  g.save(); g.scale(1, 1 + (wing || 0) * 0.08); put(g, 'k_bird', 0, 0, r * 2.75); g.restore(); };
// Merge is a number on a color, in every skin. Each skin starts somewhere else on the wheel.
const RISE = ['#9a6c49', '#bb5849', '#ca423f', '#b53c6e', '#833c95', '#5945ad', '#2e54a7', '#08758d', '#06826a', '#43862e', '#af721c', '#be4726'], FIRST = { study: 0, synth: 4, biz: 6, rave: 3, bit: 5, art: 1, fish: 10, drift: 2, mini: 2 };
const bare = hex => { const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), l = r * 0.3 + g * 0.59 + b * 0.11, k = coated(); return `rgb(${[r, g, b].map(v => Math.round(l + 12 + (v - l - 12) * k))})`; };      // mini painting's are gray until they're painted
export function mergeBoard(g, cells) {
  g.save(); hushed(g, g.canvas.clientWidth, g.canvas.clientHeight, 0.2); g.restore(); const a = cells[0], z = cells[15], c = pal(); if (look.theme === 'dino') quarry.measure(g, a, z); for (const f of [c.cell, 'rgba(0,0,0,.38)']) { g.fillStyle = f; g.beginPath(); g.roundRect(a.x - 9, a.y - 9, z.x + z.k - a.x + 18, z.y + z.k - a.y + 18, 12); g.fill(); } for (const q of cells) { g.fillStyle = c.cell; g.beginPath(); g.roundRect(q.x, q.y, q.k, q.k, 7); g.fill(); } }
export function mergeTile(g, v, x, y, k, grow = 1) {
  if (look.theme === 'dino') return quarry.stone(g, v, x, y, k, grow);
  const up = Math.log2(v) - 1, t = String(v), s = k * grow, r = look.theme === 'bit' || look.theme === 'biz' ? 2 : 9, hex = RISE[(up + FIRST[look.theme]) % 12];
  x += (k - s) / 2; y += (k - s) / 2;
  g.fillStyle = look.theme === 'mini' ? bare(hex) : hex; g.beginPath(); g.roundRect(x, y, s, s, r); g.fill();
  g.save(); g.font = `${look.weight} ${s * (t.length < 3 ? 0.52 : t.length < 4 ? 0.43 : 0.36) * look.scale}px ${look.font}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#fff'; g.fillText(t, x + s / 2, y + s * 0.53, s * 0.86); g.restore();
}
export function matchBoard(g, c, cols, rows) {
  const p = pal(); behind(g, 0.2); slab(g, look.theme === 'dino' ? 15 : 14, c.x - 11, c.y - 11, c.k * cols + 22, c.k * rows + 22);
  for (let i = 0; i < cols * rows; i++) { const x = c.x + (i % cols) * c.k, y = c.y + Math.floor(i / cols) * c.k; g.fillStyle = p.cell; g.fillRect(x, y, c.k + 0.5, c.k + 0.5); g.fillStyle = (i + Math.floor(i / cols)) % 2 ? 'rgba(0,0,0,.28)' : 'rgba(0,0,0,.14)'; g.fillRect(x + 1, y + 1, c.k - 2, c.k - 2); }
}
const LAYER = { '#a35a22': 14, '#7c8797': 12, '#7a3dff': 9, '#f0321a': 0, '#4a3a70': 8 }, layer = l => LAYER[l.face] ?? 14;
export function dirt(g, col, row, x, y, k, l, rock) {
  if (look.theme === 'dino' && rock && want('sweet4')) {
    tile(g, 13, x, y, k + .5); put(g, 'sweet4', x + k/2, y + k/2, k * .79); return;
  }
  tile(g, rock ? 13 : layer(l), x, y, k + 0.5); const v = hash(col, row); g.fillStyle = v > 0.5 ? `rgba(255,255,255,${(v - 0.5) * 0.2})` : `rgba(0,0,0,${(0.5 - v) * 0.4})`; g.fillRect(x, y, k + 0.5, k + 0.5); if (rock) { g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + k * 0.2, y + k * 0.3); g.lineTo(x + k * 0.45, y + k * 0.5); g.lineTo(x + k * 0.35, y + k * 0.8); g.moveTo(x + k * 0.45, y + k * 0.5); g.lineTo(x + k * 0.8, y + k * 0.4); g.stroke(); } }
export function dug(g, x, y, k, l) { if (look.theme === 'dino') return; tile(g, layer(l), x, y, k + 0.5); g.fillStyle = pal().dug; g.fillRect(x, y, k + 1, k + 1); }
export function ore(g, n, x, y, k) {
  glow(g, x, y, k * 0.62, pal().glow, 0.55);
  if (!want('gold')) return say(g, n, x, y, k * 0.6);
  // Separate the relief from the rock where the two have the same value.
  if (!['dino', 'mini', 'biz'].includes(look.theme)) {
    g.fillStyle = 'rgba(16,10,21,.78)'; g.beginPath(); g.arc(x, y, k * .45, 0, TAU); g.fill();
  }
  put(g, 'g' + n, x, y, k * (0.92 + n * 0.014));
}
const TURF = { fish: 1, biz: 12, synth: 9, drift: 13, rave: 10, art: 15 };        // not everywhere has grass
export const turf = (g, w, y, k) => { for (let x = 0; x < w; x += k) slab(g, TURF[look.theme] ?? 4, x, y - k * 0.06, k + 0.5, k * 0.26); };
export function yard(g, w, y, k, row) { const p = pal();
  if (look.theme === 'dino') {
    const top = y-(row+5)*k, mist = g.createLinearGradient(0, top, 0, top+4*k);
    mist.addColorStop(0, p.sky[0]); mist.addColorStop(1, p.sky[1]); g.fillStyle = mist;
  } else g.fillStyle = p.sky[1]; g.fillRect(0, y - 1, w, k + 2); if (row === -2 && look.theme !== 'fish') sunAt(g, w * 0.83, y, k * 0.3); if (row === -1) strip(g, 'k_hills', w, y + k * 1.02, k * 1.9); }
export function drill(g, R, tip, way, spin) { g.save(); if (Math.cos(way) < -0.5) g.scale(-1, 1); else g.rotate(way); g.translate(R * 0.28 + Math.sin(spin * 4) * 0.6, 0); g.scale(0.86 + tip * 0.09, 1); put(g, 'k_drill', 0, 0, R * 3.1); g.restore(); }
const RYB = ['r', 'y', 'b'], ryb = c => RYB[['#e8213c', '#f8c81c', '#2c5cf0'].indexOf(c)] || 'r';
export function germ(g, x, y, k, color, step) { g.save(); g.translate(x, y); g.rotate(step ? 0.12 : -0.12); put(g, 'k_germ' + ryb(color), 0, 0, k * 1.12); g.restore(); }
export function capsule(g, px, py, k, c, dx, dy, grow) { const s = k * grow; g.save(); g.translate(px + k / 2, py + k / 2); if (!dx && !dy) put(g, 'k_pill' + ryb(c), 0, 0, s * 1.06); else { if (dx < 0) g.scale(-1, 1); else if (dy) g.rotate(dy * Math.PI / 2); g.drawImage(pic('k_cap' + ryb(c)), 0, 6, 250, 244, -s / 2, -s / 2, s + 0.6, s); } g.restore(); }
export function bottle(g, ox, oy, w, h) { behind(g, 0.3); if (look.theme === 'dino') return quarry.reed(g, ox, oy, w, h); slab(g, 7, ox + w * 0.28, oy - 34, w * 0.44, 40); slab(g, 7, ox - 13, oy - 13, w + 26, h + 26); const p = pal(); g.fillStyle = p.edge; g.fillRect(ox - 1, oy - 1, w + 2, h + 2); g.fillRect(ox + w * 0.36, oy - 34, w * 0.28, 36); for (let y = 0; y < 12; y++) for (let x = 0; x < 8; x++) if ((x + y) % 2) { g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(ox + x * w / 8, oy + y * h / 12, w / 8, h / 12); } }
const PIECE = [6, 2, 9, 4, 0, 7, 1];
// Resolve paint stages once for the well, including its preview.
let cargo;
export const brick = (g, x, y, k, c) => cargo ? g.drawImage(cargo[c], x, y, k, k) : tile(g, PIECE[c] ?? 12, x, y, k);
export function well(g, x, y, w, h, k) {
  cargo = want('hold') && PIECE.map((_, i) => pic('cargo' + i + '_block'));
  if (cargo) return g.drawImage(pic('hold'), x - k * 41 / 27, y - k * 43 / 27, k * 352 / 27, k * 539 / 27);
  slab(g, 12, x - 11, y - 11, w + 22, h + 22); g.fillStyle = pal().edge; g.fillRect(x, y, w, h); g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 1; g.beginPath(); for (let i = k; i < w - 1; i += k) { g.moveTo(x + i, y); g.lineTo(x + i, y + h); } for (let i = k; i < h - 1; i += k) { g.moveTo(x, y + i); g.lineTo(x + w, y + i); } g.stroke(); }
export function meadow(g, w, h, base) { const now = performance.now(); sky(g, w, base, h); sunAt(g, w * 0.16, h * 0.16, w * 0.05); strip(g, 'k_hills', w, base + 6, h * 0.42, now / 400); strip(g, 'k_bush', w, base + 6, h * 0.17, 60); g.beginPath(); g.rect(0, base, w, h - base + 2); pave(g, 'k_floor', 0, base, 84); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(0, base, w, 2); }
