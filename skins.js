// The loud version of every game, drawn over exactly the same shapes and rules as the quiet one.
import { wings, crumbs, tracks } from './quarry.js';
import { clearing, perch, flyerHat, leafStroke } from './dinoTown.js';
import { sheet, frame } from './motion.js';
import { face, look, lift } from './look.js';
import { want, put, pics, pic as pic_, pixels, glow } from './art.js';
import { worn, hat, inSkull, round, buttonHole } from './wear.js';
import * as on from './guise.js';
import { courses, course, passing } from './courses.js';
const TAU = Math.PI * 2;
const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
const rect = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const text = (g, t, x, y, size, color, edge, thick = 0) => {
  g.font = face(size); g.textAlign = 'center'; g.textBaseline = 'middle';
  if (edge) { g.strokeStyle = edge; g.lineWidth = thick; g.lineJoin = 'round'; g.strokeText(t, x, y); }
  g.fillStyle = color; g.fillText(t, x, y);
};
// Pixel art: rows of characters, each looked up in `ink`. Centred on x, y.
export function sprite(g, rows, x, y, px, ink) {
  const w = rows[0].length, h = rows.length, x0 = x - w * px / 2, y0 = y - h * px / 2;
  rows.forEach((r, j) => { for (let i = 0; i < w; i++) if (ink[r[i]]) { g.fillStyle = ink[r[i]]; g.fillRect(x0 + i * px, y0 + j * px, px + 0.4, px + 0.4); } });
}
// The raised gray edge of an old office computer.
export function bevel(g, x, y, w, h, sunk) {
  rect(g, '#c3c3c3', x, y, w, h);
  const [a, b] = sunk ? ['#7b7b7b', '#fff'] : ['#fff', '#5a5a5a'];
  rect(g, a, x, y, w, 2); rect(g, a, x, y, 2, h); rect(g, b, x, y + h - 2, w, 2); rect(g, b, x + w - 2, y, 2, h);
}

function snacks(g, w, h, now, p, nice, snack) {
  for (let i = 0; i < 18; i++) {
    const r = 9 + hash(i, 1) * 13, x = hash(i, 2) * w, y = (now / (22 + hash(i, 3) * 30) + hash(i, 4) * h * 2) % (h + 80) - 40;
    if (Math.hypot(x - p.x, y - p.y) < p.r * 1.12 + r) continue;
    if (nice) { g.save(); g.translate(x, y); g.rotate(now / (900 + i * 90) * (i % 2 ? 1 : -1) + i); g.globalAlpha = 0.35 + r / 34; put(g, snack, 0, 0, r * 2.2); g.restore(); continue; }
    g.fillStyle = '#d9954a'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  }
}
// ---- tap: baked goods drift past, over a glass of milk ----
export function tap(g, w, h, now, p) {
  const nice = want('tap'), snack = worn.button && want(worn.button) ? worn.button : 'cookie';
  if (on.dressed()) return on.tap(g, w, h, now, p, () => snacks(g, w, h, now, p, nice, snack));
  g.save(); g.translate(p.x, p.y); g.rotate(now / 9000);                    // light turning behind the button
  for (const [n, len, a] of [[10, 2.5, 0.13], [7, 1.9, 0.12]]) { g.rotate(now / 14000); const s = g.createRadialGradient(0, 0, p.r * 0.9, 0, 0, p.r * len); s.addColorStop(0, `rgba(255,255,255,${a * 2.4})`); s.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = s; for (let i = 0; i < n; i++) { const b = i / n * TAU; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, p.r * len, b, b + TAU / n * 0.45); g.fill(); } }
  g.restore();
  g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); round(g, p); g.fillStyle = '#000'; g.fill(); g.restore();
  buttonHole(g, p);
  snacks(g, w, h, now, p, nice, snack);
  for (const [lift, speed, color] of [[34, 900, 'rgba(255,248,232,.55)'], [24, -700, '#fff9ec']]) {
    g.fillStyle = color; g.beginPath(); g.moveTo(0, h);
    for (let x = 0; x <= w + 8; x += 8) g.lineTo(x, h - lift - Math.sin(x / 46 + now / speed) * 6 - Math.sin(x / 19 - now / 1300) * 2);
    g.lineTo(w, h); g.fill();
  }
}

// ---- beat: a sun, a grid, and neon ----
export function beat(g, w, h, now, p, notes, lead, flash, ph) { if (on.dressed()) return on.beat(g, w, h, now, p, notes, lead, flash, ph);
  const hy = h * 0.62, R = p.r * 1.85, pulse = (1 - ph) ** 2;
  g.save();
  for (let i = 0; i < 70; i++) { const tw = 0.35 + 0.65 * Math.abs(Math.sin(now / 700 + i * 2.1)); rect(g, `rgba(255,255,255,${tw * 0.8})`, hash(i, 3) * w, hash(i, 8) * hy, i % 9 ? 1.3 : 2.4, i % 9 ? 1.3 : 2.4); }
  glow(g, p.x, p.y, R * (1.75 + pulse * 0.25), '255,60,160', 0.5);
  const sun = g.createLinearGradient(0, p.y - R, 0, p.y + R * 0.8);
  sun.addColorStop(0, '#fff38a'); sun.addColorStop(0.35, '#ffae3d'); sun.addColorStop(0.65, '#ff3f94'); sun.addColorStop(1, '#8a1cff');
  g.save(); g.beginPath(); g.rect(0, 0, w, hy); g.clip();
  g.save(); g.beginPath(); for (let i = 0, y = p.y - R; i < 12; i++) { const top = i ? p.y - R * 0.12 + i * R * 0.115 : p.y - R, gap = i * 1.15; if (!i) g.rect(0, y, w, R * 0.985); else g.rect(0, top + gap, w, R * 0.115 - gap); } g.clip();
  g.fillStyle = sun; g.beginPath(); g.arc(p.x, p.y, R, 0, TAU); g.fill(); g.restore();
  for (const [seed, tall, fill, edge] of [[3, 0.2, '#2a0a55', '#8a3cff'], [9, 0.13, '#14032e', '#ff2fd0']]) {                 // hills
    g.beginPath(); g.moveTo(-5, hy + 5); for (let i = 0; i <= 12; i++) { const side = Math.abs(i / 6 - 1); g.lineTo(i * w / 12, hy - h * tall * (0.15 + hash(i, seed)) * (0.25 + side)); } g.lineTo(w + 5, hy + 5); g.closePath(); g.fillStyle = fill; g.fill(); g.strokeStyle = edge; g.lineWidth = 1.5; g.stroke();
  }
  g.restore();
  const floor = g.createLinearGradient(0, hy, 0, h); floor.addColorStop(0, '#5a0f86'); floor.addColorStop(0.3, '#1c0440'); floor.addColorStop(1, '#0a0118'); g.fillStyle = floor; g.fillRect(0, hy, w, h - hy);
  g.globalCompositeOperation = 'lighter';
  const shine = g.createLinearGradient(0, hy, 0, h); shine.addColorStop(0, 'rgba(255,90,160,.55)'); shine.addColorStop(1, 'rgba(255,60,160,0)'); g.fillStyle = shine; g.beginPath(); g.moveTo(p.x - R * 0.7, hy); g.lineTo(p.x + R * 0.7, hy); g.lineTo(p.x + R * 0.35, h); g.lineTo(p.x - R * 0.35, h); g.fill();
  const lines = () => { g.beginPath(); for (let i = -12; i <= 12; i++) { g.moveTo(w / 2 + i * w * 0.055, hy); g.lineTo(w / 2 + i * w * 0.36, h); } for (let i = 0; i < 11; i++) { const z = (i + ph) / 11, y = hy + (h - hy) * z * z; g.moveTo(0, y); g.lineTo(w, y); } g.stroke(); };
  g.strokeStyle = 'rgba(255,47,208,.22)'; g.lineWidth = 6; lines(); g.strokeStyle = 'rgba(255,120,230,.9)'; g.lineWidth = 1.2; lines();
  const edge = g.createLinearGradient(0, hy - 16, 0, hy + 16); edge.addColorStop(0, 'rgba(95,244,255,0)'); edge.addColorStop(0.5, 'rgba(160,250,255,.95)'); edge.addColorStop(1, 'rgba(95,244,255,0)'); g.fillStyle = edge; g.fillRect(0, hy - 16, w, 32);
  const n = 26, bw = w / n;                                       // equaliser, in little lamps
  for (let i = 0; i < n; i++) { const v = Math.round((0.25 + 0.75 * Math.abs(Math.sin(now / 260 + i * 1.3))) * (0.45 + pulse * 0.55) * 11); for (let k = 0; k < v; k++) rect(g, k > 7 ? '#ff4f8b' : k > 4 ? '#ffd23f' : '#36e6ff', i * bw + 2, h - 6 - k * 6, bw - 4, 4); }
  // Cut the button out once instead of clipping every lamp and grid line.
  g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(p.x, p.y - 3, p.r * 1.06, 0, TAU); g.fillStyle = '#000'; g.fill();
  g.restore();
  g.save(); g.globalCompositeOperation = 'lighter';
  for (const o of notes) {
    const left = (o.at - now) / lead;
    if (left > 1) continue;
    const q = 1 - Math.max(0, left), r = p.r + (1 - q) * Math.max(w, h) * 0.42, c = q > 0.75 ? '255,225,77' : '95,244,255', a = 0.25 + 0.75 * q;
    for (const [lw, s] of [[26, 0.1], [14, 0.2], [7, 0.45]]) { g.strokeStyle = `rgba(${c},${a * s})`; g.lineWidth = lw; g.beginPath(); g.arc(p.x, p.y, r + 4, 0, TAU); g.stroke(); }
    g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = 2.5; g.beginPath(); g.arc(p.x, p.y, r + 4, 0, TAU); g.stroke();
  }
  if (flash > 0) {
    glow(g, p.x, p.y, p.r * (1.5 + (1 - flash) * 1.4), '255,235,130', flash * 0.8);
    g.strokeStyle = `rgba(255,240,160,${flash})`; g.lineWidth = 16 * flash; g.beginPath(); g.arc(p.x, p.y, p.r + 14 + 80 * (1 - flash), 0, TAU); g.stroke();
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + i, d = p.r + 20 + (1 - flash) * (70 + hash(i, 2) * 80); g.fillStyle = `rgba(${i % 2 ? '255,79,139' : '95,244,255'},${flash})`; g.beginPath(); g.arc(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, 4 * flash + 1, 0, TAU); g.fill(); }
  }
  g.restore();
}

// ---- catch: a program that came with the computer ----
const LCD = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', '-': 'g' };
function lcd(g, n, x, y) {                                    // three red digits, seven little bars each
  bevel(g, x - 2, y, 72, 27, true); rect(g, '#140000', x, y + 2, 68, 23);
  String(Math.max(0, Math.min(999, Math.floor(n)))).padStart(3, '0').split('').forEach((c, i) => {
    const X = x + 14 + i * 14, Y = y + 4, on = LCD[c], bar = { a: [1, 0, 8, 2], b: [8, 1, 2, 8], c: [8, 10, 2, 8], d: [1, 17, 8, 2], e: [0, 10, 2, 8], f: [0, 1, 2, 8], g: [1, 8.5, 8, 2] };
    for (const k in bar) rect(g, on.includes(k) ? '#ff2020' : '#4a0505', X + bar[k][0], Y + bar[k][1], bar[k][2], bar[k][3]);
  });
}
const began = typeof performance === 'undefined' ? 0 : performance.now();
export function fall(g, w, h, drops, x, bump, pw, streak = 0, best = 0, caught, pull) { if (on.dressed()) return on.fall(g, w, h, drops, x, bump, pw, streak, best, caught, pull);
  bevel(g, 4, 2, w - 8, h - 4);
  const bar = g.createLinearGradient(8, 0, w - 8, 0); bar.addColorStop(0, '#000a7a'); bar.addColorStop(1, '#1b84d1');
  g.fillStyle = bar; g.fillRect(8, 6, w - 16, 22);
  bevel(g, 11, 9, 16, 16); text(g, '9', 19, 17.5, 14, '#0000f5');
  const say = (t, px, py, size, weight = 400, color = '#000', align = 'left') => { g.font = `${weight} ${size}px ${look.font}`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(t, px, py); };
  say('catch.exe', 33, 17.5, 13, 700, '#fff');
  for (let i = 0; i < 3; i++) { const bx = w - 66 + i * 18, by = 9; bevel(g, bx, by, 17, 16); g.strokeStyle = '#000'; g.lineWidth = 1.7; g.beginPath(); if (i === 0) { g.moveTo(bx + 4, by + 11); g.lineTo(bx + 10, by + 11); } else if (i === 1) { g.rect(bx + 4, by + 3.5, 8, 8); g.moveTo(bx + 4, by + 5); g.lineTo(bx + 12, by + 5); } else { g.moveTo(bx + 4.5, by + 4); g.lineTo(bx + 12, by + 11.5); g.moveTo(bx + 12, by + 4); g.lineTo(bx + 4.5, by + 11.5); } g.stroke(); }
  ['Game', 'Numbers', 'Help'].forEach((m, i) => { const mx = [14, 58, 126][i]; say(m, mx, 38, 13); g.fillStyle = '#000'; g.fillRect(mx, 45, 8, 1); });
  const top = 88, bh = h - top - 40;
  bevel(g, 8, 50, w - 16, 36, true); rect(g, '#c3c3c3', 10, 52, w - 20, 32); lcd(g, streak, 15, 54.5); lcd(g, best, w - 83, 54.5);
  const fx = w / 2, hurt = drops.some(d => !d.n && d.y > h * 0.62 && Math.abs(d.x - x) < pw), near = drops.some(d => d.n && d.y > h * 0.7);
  bevel(g, fx - 14, 54, 28, 28); g.fillStyle = '#ffe600'; g.strokeStyle = '#000'; g.lineWidth = 1.5; g.beginPath(); g.arc(fx, 68, 9.5, 0, TAU); g.fill(); g.stroke();
  rect(g, '#000', fx - 4.5, 64, 2.5, 3); rect(g, '#000', fx + 2, 64, 2.5, 3); g.beginPath(); if (hurt) { g.arc(fx, 72.5, 2.4, 0, TAU); g.fillStyle = '#000'; g.fill(); } else { g.arc(fx, 68.5, near ? 6 : 5, 0.35, Math.PI - 0.35); g.stroke(); }
  bevel(g, 8, top, w - 16, bh, true);
  g.save(); g.beginPath(); g.rect(10, top + 2, w - 20, bh - 4); g.clip();
  const k = 32, tile = pixels('mines', k, k, c => { c.fillStyle = '#bdbdbd'; c.fillRect(0, 0, k, k); c.fillStyle = '#adadad'; c.fillRect(0, 0, k, 1); c.fillRect(0, 0, 1, k); c.fillStyle = '#c9c9c9'; c.fillRect(1, 1, k, 1); c.fillRect(1, 1, 1, k); });
  for (let ty = top + 2; ty < top + bh; ty += k) for (let tx = 10; tx < w; tx += k) g.drawImage(tile, tx, ty);
  const ink = ['', '#0000f5', '#0a7d0a', '#e00000', '#00007b', '#7b0000', '#007b7b', '#000', '#7b007b', '#c04b00'];   // you know these colours
  for (const d of drops) {
    const s = 42; rect(g, 'rgba(0,0,0,.22)', d.x - s / 2 + 4, d.y - s / 2 + 5, s, s); bevel(g, d.x - s / 2, d.y - s / 2, s, s); rect(g, '#fff', d.x - s / 2, d.y - s / 2, s, 3); rect(g, '#fff', d.x - s / 2, d.y - s / 2, 3, s); rect(g, '#7b7b7b', d.x - s / 2, d.y + s / 2 - 3, s, 3); rect(g, '#7b7b7b', d.x + s / 2 - 3, d.y - s / 2, 3, s);
    if (d.n) { text(g, d.n, d.x, d.y + 1.5, 32, ink[d.n]); continue; }
    rect(g, '#f00000', d.x - s / 2 + 3, d.y - s / 2 + 3, s - 6, s - 6); g.strokeStyle = '#000'; g.lineWidth = 2.6; g.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; g.moveTo(d.x - Math.cos(a) * 14, d.y - Math.sin(a) * 14); g.lineTo(d.x + Math.cos(a) * 14, d.y + Math.sin(a) * 14); } g.stroke();
    g.fillStyle = '#000'; g.beginPath(); g.arc(d.x, d.y, 10, 0, TAU); g.fill(); rect(g, '#fff', d.x - 6, d.y - 1.7, 12, 3.4);
  }
  g.restore();
  const by = h - 58 - lift(h) + bump * 3; rect(g, 'rgba(0,0,0,.25)', x - pw / 2 + 4, by + 5, pw, 44); rect(g, '#000', x - pw / 2 - 1, by - 1, pw + 2, 46); bevel(g, x - pw / 2, by, pw, 44, bump > 0.3); say('OK', x, by + 22.5, 17, 400, '#000', 'center');
  g.setLineDash([1, 1]); g.strokeStyle = '#000'; g.lineWidth = 1; g.strokeRect(x - pw / 2 + 4.5, by + 4.5, pw - 9, 35); g.setLineDash([]);
  hat(g, x, by + 20, 26);
  bevel(g, 8, h - 37, 84, 29, true); rect(g, '#c3c3c3', 9, h - 36, 82, 27); rect(g, '#000080', 15, h - 29, 15, 13); rect(g, '#fff', 17, h - 24, 4, 1.500); rect(g, '#fff', 23, h - 20, 5, 1.500); say('Ready', 37, h - 22, 14);
  bevel(g, 95, h - 37, w - 120, 29, true); rect(g, '#000080', 97, h - 35, w - 124, 25);      // the goal is written in here (#streak)
  for (let i = 0; i < 3; i++) { g.strokeStyle = '#7b7b7b'; g.beginPath(); g.moveTo(w - 9, h - 18 + i * 4); g.lineTo(w - 20 + i * 4, h - 7); g.stroke(); }
}

// ---- stack: soft light and good taste ----
export const DEEP = 26;
let print;
export function stackBlock(g, x, y, w, h, i, alpha = 1, shade = 0, piece) {
  if (print) return course(g, print, x, y, w, h, i, alpha, shade, DEEP, piece?.offset, piece?.cut, piece?.full);
  if (on.dressed()) return on.stackBlock(g, x, y, w, h, i, alpha, shade, DEEP);
  if (w <= 0) return;
  const hue = (205 + i * 7) % 360, dx = DEEP, dy = 14, tone = (s, l) => `hsl(${hue} ${s}% ${l}%)`, front = g.createLinearGradient(0, y, 0, y + h), side = g.createLinearGradient(x + w, 0, x + w + dx, 0), top = g.createLinearGradient(x, y, x + w, y - dy);
  front.addColorStop(0, tone(58, 67)); front.addColorStop(1, tone(52, 58)); side.addColorStop(0, tone(42, 47)); side.addColorStop(1, tone(44, 39)); top.addColorStop(0, tone(72, 84)); top.addColorStop(1, tone(66, 78));
  g.globalAlpha = alpha;
  g.fillStyle = top; g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx, y - dy); g.lineTo(x + w + dx, y - dy); g.lineTo(x + w, y); g.fill();
  g.fillStyle = side; g.beginPath(); g.moveTo(x + w - 0.5, y); g.lineTo(x + w + dx, y - dy); g.lineTo(x + w + dx, y + h - dy + 0.5); g.lineTo(x + w - 0.5, y + h + 0.5); g.fill();
  g.fillStyle = front; g.fillRect(x, y, w, h + 0.5); rect(g, 'rgba(255,255,255,.35)', x, y, w, 1);
  if (shade) { const s = g.createLinearGradient(0, y, 0, y + h); s.addColorStop(0, `rgba(30,20,60,${shade})`); s.addColorStop(1, 'rgba(30,20,60,0)'); g.fillStyle = s; g.fillRect(x, y, w, h); }
  g.globalAlpha = 1;
}
// Something floats past, and a perfect drop sends a ring out from under the block.
export function stackAir(g, w, h, now, cam) {
  if (on.dressed()) on.hushed(g, w, h, 0.2);
  print = courses();
  if (print) passing(g, print, w, h, now, cam);
  for (let i = 0; i < 26; i++) { const r = 1 + hash(i, 4) * 3, y = h - (now / (30 + hash(i, 7) * 60) + hash(i, 9) * h * 2) % (h + 20); g.fillStyle = `rgba(255,255,255,${0.12 + hash(i, 2) * 0.35})`; g.beginPath(); g.arc(hash(i, 5) * w + Math.sin(now / 1400 + i) * 8, y, r, 0, TAU); g.fill(); } }
export function stackRing(g, x, y, w, h, t) { if (look.theme === 'dino') wings(g, x, y, w, t); const q = 6 + t * 34, dx = DEEP, dy = 14; g.strokeStyle = `rgba(255,255,255,${(1 - t) * 0.9})`; g.lineWidth = 3.5 * (1 - t) + 0.5; g.beginPath(); g.moveTo(x - q, y + h + q * 0.4); g.lineTo(x + dx - q * 0.6, y + h - dy - q * 0.4); g.lineTo(x + w + dx + q, y + h - dy - q * 0.4); g.lineTo(x + w + q * 0.6, y + h + q * 0.4); g.closePath(); g.stroke(); }

// ---- snake: one screen, two colours, no colour ----
export function snake(g, k) { if (on.dressed()) return on.snake(g, k);
  const { ox, oy, cell, cols, rows, body, food, dir } = k, D = '#1d2708', pad = 1.5;
  g.strokeStyle = D; g.lineWidth = 3; g.strokeRect(ox - 4, oy - 4, cols * cell + 8, rows * cell + 8);
  g.fillStyle = 'rgba(29,39,8,.055)'; for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) g.fillRect(ox + i * cell + pad, oy + j * cell + pad, cell - pad * 2, cell - pad * 2);
  text(g, food.n, ox + (food.x + 0.5) * cell, oy + (food.y + 0.5) * cell, cell * 0.9, D);
  body.forEach((b, i) => {
    const x = ox + b.x * cell, y = oy + b.y * cell, s = (cell - pad * 2 - 2) / 2;
    g.fillStyle = 'rgba(29,39,8,.22)'; g.fillRect(x + 4, y + 4, cell - 3, cell - 3);          // the slow shadow of an old screen
    g.fillStyle = D;
    if (!i) g.fillRect(x + pad, y + pad, cell - pad * 2, cell - pad * 2);
    else for (const [a, c] of [[0, 0], [1, 0], [0, 1], [1, 1]]) g.fillRect(x + pad + a * (s + 2), y + pad + c * (s + 2), s, s);
  });
  const line = pixels('lcd', 3, 3, c => { c.fillStyle = 'rgba(210,225,120,.32)'; c.fillRect(0, 0, 3, 1); c.fillRect(0, 0, 1, 3); }), W = cols * cell + 8, H = rows * cell + 8; g.fillStyle = g.createPattern(line, 'repeat'); g.fillRect(ox - 4, oy - 4, W, H);
  const s0 = g.createLinearGradient(ox, oy, ox + W, oy + H); s0.addColorStop(0, 'rgba(255,255,210,.2)'); s0.addColorStop(0.4, 'rgba(255,255,210,0)'); s0.addColorStop(1, 'rgba(29,39,8,.16)'); g.fillStyle = s0; g.fillRect(ox - 4, oy - 4, W, H);
  const hx = ox + (body[0].x + 0.5) * cell, hy = oy + (body[0].y + 0.5) * cell;
  for (const s of [-1, 1]) rect(g, '#a9ba4c', hx + dir.x * cell * 0.16 + dir.y * s * cell * 0.22 - 2, hy + dir.y * cell * 0.16 + dir.x * s * cell * 0.22 - 2, 4, 4);
  k.cap(g, hx, hy, cell * 0.62);
}

// ---- flap: the one with the bushes ----
const BIRD = [                       // the button, with a beak
  '....kkkkkk....', '..kkwwwkeeek..', '.kwwwwkeeeeek.', '.kwwwwkeeekek.', 'kwwwwwkeeekek.', 'kkkkwwwkeeekkk', 'kwwAkwwwkkooook', 'kwAAkwwwkokkkk', '.kkkssssskoook.', '..kkssssskkkk.', '....kkkkkk....'];
const BIRD_UP = [...BIRD.slice(0, 3), 'kkkkwwkeeekek.', 'kwwAkwkeeekek.', 'kwAAkwwkeeekkk', '.kkkwwwwkkooook', 'kwwwwwwwkokkkk', '.kwsssssskoook.', ...BIRD.slice(9)];
const disc = (g, c, x, y, r) => { g.fillStyle = c; for (let j = -r; j <= r; j++) { const s = Math.floor(Math.sqrt(r * r + r * 0.6 - j * j)); g.fillRect(Math.round(x) - s, Math.round(y) + j, s * 2 + 1, 1); } };
// The whole world is drawn small, one dot at a time, and then blown up. The far things repeat, so each is painted once.
export function flapWorld(g, w, h, gates, gw, far) { if (on.dressed()) return on.flapWorld(g, w, h, gates, gw, far);
  const u = 2.5, W = Math.ceil(w / u), H = Math.ceil(h / u), G = 24, gy = H - 11, back = pixels(`flap${W}x${H}`, W, H, () => {}), c = back.getContext('2d'), sx = v => Math.round(v / u);
  rect(c, '#4ec0ca', 0, 0, W, H);
  const layer = (key, wide, tall, slow, y, paint) => { const im = pixels(key, wide, tall, paint), off = Math.floor(far / u * slow) % wide; for (let x = -off; x < W; x += wide) c.drawImage(im, x, y); };
  layer('fclouds', 160, 50, 0.1, gy - 62, (g, a, b) => { const p = [[8, 26, 14], [28, 20, 12], [44, 30, 16], [66, 24, 13], [86, 30, 18], [108, 22, 12], [126, 30, 15], [148, 24, 14]]; for (const o of [0, -160, 160]) for (const [x, y, r] of p) disc(g, '#e9fcd9', x + o, y, r); rect(g, '#e9fcd9', 0, 30, a, b); });
  layer('fcity', 128, 46, 0.18, gy - 44, (g, a, b) => { let x = 0; [18, 30, 22, 38, 16, 27, 34, 20, 31].forEach((t, i) => { const bw = [15, 12, 17, 13, 16, 12, 14, 16, 13][i]; rect(g, '#8ed1be', x, b - t, bw, t); rect(g, '#a7dfc8', x + 1, b - t + 1, bw - 2, t); if (i % 3 === 1) rect(g, '#8ed1be', x + (bw >> 1), b - t - 5, 1, 5); for (let wy = b - t + 4; wy < b - 4; wy += 5) for (let wx = x + 3; wx < x + bw - 3; wx += 4) if (hash(wx, wy + i) > 0.35) rect(g, hash(wy, wx) > 0.6 ? '#f4ffd8' : '#cbf0d8', wx, wy, 2, 3); x += bw; }); });
  layer('fbush', 96, 24, 0.34, gy - 14, (g, a, b) => { const p = [[6, 12, 9], [20, 9, 8], [34, 13, 10], [52, 9, 9], [68, 13, 9], [84, 10, 8]]; for (const [k, dy] of [['#4bbf5c', 0], ['#5ee270', 2]]) for (const o of [0, -96, 96]) for (const [x, y, r] of p) disc(g, k, x + o, y + dy, r); rect(g, '#5ee270', 0, 14, a, b); });
  // Bushes. The ones at the top are also bushes. The leaves stop exactly where the gap does.
  const pw = Math.round(gw / u), hedge = up => pixels(`fhedge${pw}${up}`, pw, 200, c => {
    const DARK = '#173d2a', leaf = ['#1f5a36', '#2b7a42', '#3f9c4c', '#66c05a'], lump = [];
    for (let y = 0; y < 210; y += 7) for (let i = 0; i < 4; i++) lump.push([Math.round((i + 0.5) * pw / 4 + (hash(i, y) - 0.5) * 3), y + 5 + Math.floor(hash(y, i + 9) * 4), 4 + Math.floor(hash(i + 3, y) * 2)]);
    for (const [x, y, r] of lump) disc(c, DARK, Math.max(r, Math.min(pw - 1 - r, x)), Math.max(r, y), r);
    for (const [x, y, r] of lump) { const q = Math.max(r, Math.min(pw - 1 - r, x)), v = Math.max(r, y), lit = q / pw < 0.35 ? 1 : 0; disc(c, leaf[lit], q, v, r - 1); disc(c, leaf[1 + lit], q - 1, v - (up ? 1 : -1), r - 2); rect(c, leaf[2 + lit], q - 2, v - (up ? 2 : -1), 2, 1); }
    for (let i = 0; i < 16; i++) { const x = 3 + Math.floor(hash(i, 5) * (pw - 7)), y = 6 + i * 12 + Math.floor(hash(5, i) * 5); rect(c, '#ff8fc0', x, y + 1, 3, 1); rect(c, '#ff8fc0', x + 1, y, 1, 3); rect(c, '#fff3a0', x + 1, y + 1, 1, 1); }
  });
  for (const t of gates) {
    const x = sx(t.x), a = Math.round(t.top * h / u), b = Math.round((t.top + t.gap) * h / u), low = hedge(1), n = Math.min(200, gy - b), m = Math.min(200, a);
    if (n > 0) c.drawImage(low, 0, 0, pw, n, x, b, pw, n);
    if (m > 0) { c.save(); c.translate(0, a); c.scale(1, -1); c.drawImage(hedge(0), 0, 0, pw, m, x, 0, pw, m); c.restore(); if (a > 200) c.drawImage(hedge(0), 0, 0, pw, a - 200, x, 0, pw, a - 200); }
  }
  layer('fground', 7, 13, 1, gy, (g, a, b) => { rect(g, '#ded895', 0, 0, a, b); rect(g, '#543847', 0, 0, a, 1); rect(g, '#e4fd8b', 0, 1, a, 1); rect(g, '#73bf2e', 0, 2, a, 4); for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) rect(g, '#9ce659', (i + 6 - j) % 7, 2 + j, 1, 1); rect(g, '#558022', 0, 6, a, 1); rect(g, '#d2a84c', 0, 7, a, 1); });
  g.imageSmoothingEnabled = false; g.drawImage(back, 0, 0, W * u, H * u); g.imageSmoothingEnabled = true;
}
export const bird = (g, r, wing) => on.dressed() ? on.bird(g, r, wing) : sprite(g, wing > 0.4 ? BIRD_UP : BIRD, 0, 0, r / 5, { k: '#543847', w: '#ffffff', e: '#ffffff', s: '#cfd3e2', A: '#b9bfd2', o: '#fc7858' });
export const flapScore = (g, t, x, y, size) => text(g, t, x, y, size, '#fff', '#543847', 7);

// ---- merge: beige, rounded, and somehow four hours have passed ----
const BEIGE = ['#eee4da', '#ede0c8', '#f2b179', '#f59563', '#f67c5f', '#f65e3b', '#edcf72', '#edcc61', '#edc850', '#edc53f', '#edc22e'];
export function mergeBoard(g, cells) { if (on.dressed()) return on.mergeBoard(g, cells);
  const a = cells[0], z = cells[15], round = (c, x, y, w) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, w, 5); g.fill(); };
  round('#bbada0', a.x - 8, a.y - 8, z.x + z.k - a.x + 16);
  for (const c of cells) round('#cdc1b4', c.x, c.y, c.k);
}
export function mergeTile(g, v, x, y, k, grow = 1) { if (on.dressed()) return on.mergeTile(g, v, x, y, k, grow);
  const up = Math.log2(v) - 1, t = String(v), d = k * (1 - grow) / 2, s = k * grow; x += d; y += d;
  if (up > 5) glow(g, x + s / 2, y + s / 2, s * (0.8 + up * 0.03), '243,205,90', 0.75);
  g.fillStyle = 'rgba(90,70,50,.22)'; g.beginPath(); g.roundRect(x, y + 2.5, s, s, 6); g.fill();
  g.fillStyle = BEIGE[Math.min(up, 10)]; g.beginPath(); g.roundRect(x, y, s, s, 6); g.fill();
  const f = g.createLinearGradient(0, y, 0, y + s); f.addColorStop(0, 'rgba(255,255,255,.2)'); f.addColorStop(0.5, 'rgba(255,255,255,0)'); f.addColorStop(1, 'rgba(80,40,0,.06)'); g.fillStyle = f; g.beginPath(); g.roundRect(x, y, s, s, 6); g.fill();
  text(g, t, x + s / 2, y + s / 2 + 2, s * (t.length < 3 ? 0.5 : 1.35 / t.length), up < 2 ? '#776e65' : up > 5 ? '#493312' : '#f9f6f2');
}

// ---- match: glossy, sugary, urgent ----
const SWEET = [null, ['#ff8aa0', '#f0113c', '#8d0020'], ['#fff3a0', '#ffc800', '#b36b00'], ['#a8ff9a', '#22c43a', '#0a6a1c'], ['#a0e4ff', '#1b8cff', '#0a3f9e'], ['#f6c8ff', '#c12cff', '#5f0a8f']];
const SHAPE = [null,
  (g, r) => g.arc(0, 0, r, 0, TAU),
  (g, r) => { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.62 : r * 1.1; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } },
  (g, r) => g.roundRect(-r * 0.88, -r * 0.88, r * 1.76, r * 1.76, r * 0.35),
  (g, r) => { g.moveTo(0, -r * 1.08); g.lineTo(r * 0.98, 0); g.lineTo(0, r * 1.08); g.lineTo(-r * 0.98, 0); },
  (g, r) => { for (let i = 0; i < 6; i++) g.lineTo(Math.cos(i * TAU / 6) * r * 1.04, Math.sin(i * TAU / 6) * r * 1.04); }];
export function matchBoard(g, c, cols, rows) { if (on.dressed()) return on.matchBoard(g, c, cols, rows);
  g.fillStyle = 'rgba(40,8,80,.35)'; g.beginPath(); g.roundRect(c.x - 7, c.y - 3, c.k * cols + 14, c.k * rows + 12, 16); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; g.beginPath(); g.roundRect(c.x - 5, c.y - 5, c.k * cols + 10, c.k * rows + 10, 14); g.stroke();
  for (let i = 0; i < cols * rows; i++) { const x = c.x + (i % cols) * c.k, y = c.y + Math.floor(i / cols) * c.k, odd = (i + Math.floor(i / cols)) % 2; rect(g, '#6a4a98', x, y, c.k, c.k); g.drawImage(pixels(`socket${odd}`, 64, 64, s => { const f = s.createLinearGradient(0, 0, 0, 64); f.addColorStop(0, odd ? '#231240' : '#2b1849'); f.addColorStop(1, odd ? '#3c2160' : '#472a6c'); s.fillStyle = f; s.beginPath(); s.roundRect(1.5, 1.5, 61, 61, 7); s.fill(); s.fillStyle = 'rgba(0,0,0,.28)'; s.fillRect(6, 2, 52, 3); }), x, y, c.k, c.k); }
}
// A sweet going off: a flash, a ring, and bits of itself.
export function pop(g, n, x, y, k, t) {
  if (look.theme === 'dino') return crumbs(g, x, y, k, t);
  const rgb = ['', '255,60,90', '255,190,40', '70,220,90', '80,160,255', '200,90,255'][n]; g.save(); g.globalCompositeOperation = 'lighter';
  glow(g, x, y, k * (0.5 + t * 0.5), rgb, 1 - t); g.strokeStyle = `rgba(255,255,255,${1 - t})`; g.lineWidth = 4 * (1 - t) + 0.5; g.beginPath(); g.arc(x, y, k * (0.2 + t * 0.5), 0, TAU); g.stroke();
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + n, d = k * (0.2 + t * 0.75); g.fillStyle = `rgba(${i % 2 ? '255,255,255' : rgb},${1 - t})`; g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, k * 0.07 * (1.3 - t), 0, TAU); g.fill(); }
  g.restore();
}
export function sweet(g, n, x, y, r, picked) {
  if (r < 1) return;
  if (look.theme === 'dino' && want('match')) {
    if (picked) glow(g, x, y, r * 1.4, '255,228,161', .76);
    return put(g, 'sweet' + n, x, y - (picked ? .17 * r : 0), r * (picked ? 2.22 : 1.95));
  }
  if (want('match')) { if (picked) { glow(g, x, y, r * 1.7, '255,255,255', 0.95); r *= 1.1; } put(g, 'sweet' + n, x, y + r * 0.03, r * 2.42); return; }
  const [hi, mid, lo] = SWEET[n], draw = (dy, c, s = 1) => { g.save(); g.translate(x, y + dy); g.beginPath(); SHAPE[n](g, r * s); g.closePath(); g.lineJoin = 'round'; g.fillStyle = g.strokeStyle = c; g.lineWidth = r * 0.16; g.fill(); g.stroke(); g.restore(); };
  if (picked) draw(0, '#fff', 1.14);
  draw(r * 0.12, lo, 0.92);
  const f = g.createRadialGradient(x - r * 0.35, y - r * 0.5, r * 0.1, x, y, r * 1.15); f.addColorStop(0, hi); f.addColorStop(0.55, mid); f.addColorStop(1, lo);
  g.save(); g.translate(x, y); g.beginPath(); SHAPE[n](g, r * 0.92); g.closePath(); g.translate(-x, -y); g.fillStyle = f; g.fill(); g.restore();
  g.fillStyle = 'rgba(255,255,255,.62)'; g.beginPath(); g.ellipse(x - r * 0.1, y - r * 0.55, r * 0.48, r * 0.17, -0.12, 0, TAU); g.fill();
  text(g, n, x, y + r * 0.08, r * 0.95, '#fff', lo, r * 0.2);
}

// ---- mine: everything is a cube ----
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), lit = (c, k) => `rgb(${hex(c).map(v => Math.max(0, Math.min(255, Math.round(v * k)))).join()})`;
// Sixteen by sixteen, four versions of each, like it ought to be.
function block(face, rock, v) {
  return pixels(`b${face}${rock}${v}`, 16, 16, g => {
    const base = rock ? '#7d7d7d' : face, r = (a, b) => hash(a * 3.1 + v * 17, b * 5.3 + v * 7 + (rock ? 9 : 0));
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const n = r(x, y), m = r(x >> 1, (y >> 1) + 40); rect(g, lit(base, n < 0.16 ? 0.68 : n > 0.88 ? 1.24 : m < 0.3 ? 0.84 : m > 0.75 ? 1.1 : 0.97), x, y, 1, 1); }
    if (rock) for (const [x, y, w, h] of [[0, 0, 7, 5], [8, 0, 8, 4], [0, 6, 4, 5], [5, 6, 7, 5], [13, 5, 3, 6], [0, 12, 8, 4], [9, 12, 7, 4]]) { rect(g, lit(base, 0.42), x, y + h, w + 1, 1); rect(g, lit(base, 0.42), x + w, y, 1, h + 1); rect(g, lit(base, 1.32), x, y, w, 1); rect(g, lit(base, 1.2), x, y, 1, h); }
    else for (let i = 0; i < 4; i++) { const x = Math.floor(r(i, 90) * 13), y = Math.floor(r(90, i) * 14); rect(g, lit(base, 1.3), x, y, 2, 1); rect(g, lit(base, 0.55), x, y + 1, 3, 1); }
  });
}
const tileOn = (g, im, x, y, k) => { g.imageSmoothingEnabled = false; g.drawImage(im, Math.floor(x), Math.floor(y), Math.ceil(k) + 1, Math.ceil(k) + 1); g.imageSmoothingEnabled = true; };
export function dirt(g, col, row, x, y, k, look, rock) { if (on.dressed()) return on.dirt(g, col, row, x, y, k, look, rock); tileOn(g, block(look.face, rock, Math.floor(hash(col, row) * 4)), x, y, k); }
export function dug(g, col, row, x, y, k, look, solid) { const kit = on.dressed(); if (kit) on.dug(g, x, y, k, look); else {                 // the wall behind, and the shade the edges throw on it
  tileOn(g, block(look.face, false, Math.floor(hash(col, row) * 4)), x, y, k); rect(g, 'rgba(0,0,0,.66)', x, y, k + 1, k + 1); }
  const s = k * 0.3, edge = (x0, y0, x1, y1, a, b, c, d) => { const f = g.createLinearGradient(x0, y0, x1, y1); f.addColorStop(0, 'rgba(0,0,0,.6)'); f.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = f; g.fillRect(a, b, c, d); };
  if (solid(col, row - 1)) edge(0, y, 0, y + s, x, y, k, s); if (solid(col - 1, row)) edge(x, 0, x + s, 0, x, y, s, k); if (solid(col + 1, row)) edge(x + k, 0, x + k - s, 0, x + k - s, y, s, k);
}
export function ore(g, n, x, y, k) { if (on.dressed()) return on.ore(g, n, x, y, k);
  const c = n > 6 ? '#5cf7ee' : n > 3 ? '#ffd23f' : '#ffb27a', u = k / 16;
  for (const [a, b] of [[2, 3], [12, 2], [13, 11], [3, 12], [7, 1], [1, 8]]) { rect(g, lit(c, 0.45), x - k / 2 + a * u, y - k / 2 + b * u + u, u * 2, u * 2); rect(g, c, x - k / 2 + a * u, y - k / 2 + b * u, u * 2, u * 2); rect(g, '#fff', x - k / 2 + a * u, y - k / 2 + b * u, u, u); }
  text(g, n, x, y, k * (0.5 + n * 0.022), c, '#1a0d05', k * 0.15);
  if (n > 6) { const t = (performance.now() / 1400 + hash(n, Math.round(x / k))) % 1; if (t < 0.25) { const s = Math.sin(t * 4 * Math.PI) * u * 2.4, X = x + k * 0.24, Y = y - k * 0.24; rect(g, '#fff', X - s, Y - u / 2, s * 2, u); rect(g, '#fff', X - u / 2, Y - s, u, s * 2); } }
}
export function turf(g, w, y, k) { if (on.dressed()) return on.turf(g, w, y, k);
  const im = pixels('turf', 64, 6, g => { for (let x = 0; x < 64; x++) { const d = 3 + Math.floor(hash(x, 3) * 3); for (let j = 0; j < d; j++) rect(g, ['#7cc84a', '#6ab53c', '#5a9e33'][Math.min(2, Math.floor(hash(x, j + 5) * 3))], x, j, 1, 1); } }), u = k / 16;
  g.imageSmoothingEnabled = false; for (let x = 0; x < w; x += 64 * u) g.drawImage(im, x, y - u, 64 * u + 0.5, 6 * u); g.imageSmoothingEnabled = true;
}
// Only as light as your lamp makes it.
export function dark(g, w, h, x, y, k, deep) {
  if (look.theme === 'dino') return glow(g, x, y, k * 1.74, '255,205,99', .21);
  const a = Math.min(0.88, deep / 45); if (a <= 0) return;
  const s = g.createRadialGradient(x, y, k * 1.1, x, y, k * 5.2); s.addColorStop(0, 'rgba(4,2,12,0)'); s.addColorStop(0.45, `rgba(4,2,12,${a * 0.42})`); s.addColorStop(1, `rgba(4,2,12,${a})`); g.fillStyle = s; g.fillRect(0, 0, w, h);
  g.save(); g.globalCompositeOperation = 'soft-light'; glow(g, x, y, k * 3.2, '255,200,110', a * 0.8); g.restore();
}
export function sky(g, w, y, k, row) { if (on.dressed()) return on.yard(g, w, y, k, row);
  const cloud = (x, yy, s) => { rect(g, '#d4e8f8', x, yy + s * 0.45, s * 2.4, s * 0.4); rect(g, '#ffffff', x, yy + s * 0.1, s * 2.4, s * 0.45); rect(g, '#ffffff', x + s * 0.5, yy - s * 0.3, s * 1.3, s * 0.45); };
  if (row === -2) { cloud(w * 0.08, y + k * 0.1, k * 0.8); glow(g, w * 0.83, y + k * 0.1, k * 1.4, '255,250,190', 0.8); rect(g, '#fff6b0', w * 0.83 - k * 0.42, y - k * 0.32, k * 0.84, k * 0.84); rect(g, '#ffffff', w * 0.83 - k * 0.3, y - k * 0.2, k * 0.6, k * 0.6); }
  if (row === -3) cloud(w * 0.42, y + k * 0.4, k * 0.6);
}
// The machine itself: a steel ball on a brass bit.
export function drill(g, R, tip, face, spin) { if (on.dressed()) return on.drill(g, R, tip, face, spin);
  g.save(); g.rotate(face); const b = g.createLinearGradient(0, -R * 0.6, 0, R * 0.6); b.addColorStop(0, '#8a5a10'); b.addColorStop(0.35, '#ffe08a'); b.addColorStop(0.6, '#e09a1c'); b.addColorStop(1, '#6b3f06');
  g.fillStyle = b; g.strokeStyle = '#1a0d05'; g.lineWidth = 2; g.beginPath(); g.moveTo(R * 0.7, -R * 0.62); g.lineTo(R * tip, 0); g.lineTo(R * 0.7, R * 0.62); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(70,35,0,.8)'; for (let i = 0; i < 4; i++) { const a = 0.75 + ((i / 4 + spin * 0.15) % 1) * (tip - 0.82), q = R * 0.62 * (tip - a) / (tip - 0.7); g.beginPath(); g.moveTo(R * a, -q); g.lineTo(R * (a + 0.1), q); g.stroke(); }
  g.restore();
  const s = g.createRadialGradient(-R * 0.35, -R * 0.45, R * 0.1, 0, 0, R * 1.05); s.addColorStop(0, '#ffffff'); s.addColorStop(0.55, '#e3e7ef'); s.addColorStop(1, '#8d94a6'); g.fillStyle = s; g.strokeStyle = '#1a0d05'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = '#2b3a55'; g.beginPath(); g.arc(Math.cos(face) * R * 0.2, Math.sin(face) * R * 0.2, R * 0.48, 0, TAU); g.fill(); g.fillStyle = '#7fe0ff'; g.beginPath(); g.arc(Math.cos(face) * R * 0.2, Math.sin(face) * R * 0.2, R * 0.38, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(Math.cos(face) * R * 0.2 - R * 0.12, Math.sin(face) * R * 0.2 - R * 0.14, R * 0.11, 0, TAU); g.fill();
}

// ---- pills: a cartridge you had to blow into ----
const GERM = ['k.kkkk.k', '.kccccck', 'kcwkcwkc', 'kcwkcwkc', 'kccccccc', 'kckkkkkc', '.kcccck.', 'kk.kk.kk'];
const GERM2 = ['.kkkkkk.', 'kcccccck', 'kcwkcwkc', 'kcwkcwkc', 'kccccccc', 'kcckkccc', 'k.cccc.k', '.kk..kk.'];
export const germ = (g, x, y, k, color, step) => on.dressed() ? on.germ(g, x, y, k, color, step) : sprite(g, step ? GERM : GERM2, x, y, k / 8.6, { k: '#000', c: color, w: '#fff' });
export function capsule(g, px, py, k, c, dx, dy, grow) { if (on.dressed()) return on.capsule(g, px, py, k, c, dx, dy, grow);
  const u = k / 8, m = (1 - grow) * k / 2, s = k - m * 2;
  g.save(); g.translate(px + m, py + m); g.scale(s / k, s / k);
  // Eight dots by eight: the end that is not joined to anything is round.
  const end = [3, 1, 1, 0, 0, 1, 1, 3], lone = !dx && !dy;
  for (let n = 0; n < 8; n++) {
    const a = lone || dx > 0 ? end[n] : 0, b = lone || dx < 0 ? end[n] : 0, q = u + 0.3;
    if (dy) rect(g, c, n * u, (dy > 0 ? end[n] : 0) * u, q, (8 - end[n]) * u); else rect(g, c, a * u, n * u, (8 - a - b) * u, q);
  }
  const lo = 'rgba(0,0,0,.32)', hi = 'rgba(255,255,255,.92)', soft = 'rgba(255,255,255,.35)';
  if (dy) { rect(g, lo, u * 6.5, u * (dy > 0 ? 2 : 0), u * 1.5, u * 6); rect(g, hi, u * 1.5, u * (dy > 0 ? 2 : 0), u, u * (dy > 0 ? 3 : 4)); rect(g, soft, u * 2.5, u * (dy > 0 ? 1 : 0), u, u * 6); }
  else { rect(g, lo, u * (dx < 0 ? 0 : 2), u * 6.5, u * (lone ? 4 : 6), u * 1.5); rect(g, hi, u * (dx < 0 ? 0 : 2), u * 1.5, u * (dx < 0 ? 4 : 3), u); rect(g, soft, u * (dx < 0 ? 0 : 1), u * 2.5, u * 6, u); }
  g.restore();
}
export function bottle(g, ox, oy, w, h) { if (on.dressed()) return on.bottle(g, ox, oy, w, h);
  const a = ox - 6, b = ox + w + 6, t = oy - 6, n0 = ox + w * 0.3, n1 = ox + w * 0.7;
  g.lineJoin = 'miter';
  for (const [c, lw] of [['#fff', 12], ['#3cbcfc', 7]]) {
    g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(n0, t - 18); g.lineTo(n0, t); g.lineTo(a, t); g.lineTo(a, oy + h + 6); g.lineTo(b, oy + h + 6); g.lineTo(b, t); g.lineTo(n1, t); g.lineTo(n1, t - 18); g.stroke();
  }
  rect(g, '#000', ox - 1, oy - 1, w + 2, h + 2); for (let y = 0; y < 12; y++) for (let x = 0; x < 8; x++) if ((x + y) % 2) rect(g, '#0d0d24', ox + x * w / 8, oy + y * h / 12, w / 8, h / 12); rect(g, 'rgba(255,255,255,.75)', ox - 4, oy + 8, 2, h * 0.3); rect(g, 'rgba(255,255,255,.75)', ox - 4, oy + 14 + h * 0.3, 2, 8); rect(g, '#000', n0 + 6, t - 18, n1 - n0 - 12, 20);
}

// ---- the second screen: a boy, some trains, and no reason to stop ----
export function run(g, w, h, o) {
  if (look.theme === 'dino' && on.dressed()) return tracks(g, w, h, o, on.HOUSE.dino);
  const { things, x, legs, down, pops, next, GAP, k, X, Y, sky, floor } = o, near = -0.12, TALL = 1.5;
  const poly = (c, p) => { g.fillStyle = c; g.beginPath(); p.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](a, b)); g.fill(); }, strip = (a, b, z0, z1, c) => poly(c, [[X(a, z0), Y(z0)], [X(b, z0), Y(z0)], [X(b, z1), Y(z1)], [X(a, z1), Y(z1)]]);
  const kit = on.dressed(), P9 = kit && on.pal(); if (kit) { on.sky(g, w, sky, h); on.sunAt(g, w * 0.72, sky * 0.35, w * 0.05); on.strip(g, 'k_hills', w, sky + 4, sky * 0.62, performance.now() / 90); } else {
  const air = g.createLinearGradient(0, 0, 0, sky * 1.1); air.addColorStop(0, '#1f8df0'); air.addColorStop(1, '#bfeaff'); g.fillStyle = air; g.fillRect(0, 0, w, h);
  glow(g, w * 0.72, sky * 0.35, w * 0.4, '255,250,210', 0.9); g.fillStyle = '#fffbe0'; g.beginPath(); g.arc(w * 0.72, sky * 0.35, w * 0.07, 0, TAU); g.fill();
  for (let i = 0; i < 3; i++) { const s = w * (0.13 + i * 0.03), cx = ((hash(i, 91) * w * 1.6 + performance.now() / (260 - i * 50)) % (w * 1.6)) - w * 0.3, cy = sky * (0.2 + i * 0.17); g.fillStyle = 'rgba(255,255,255,.88)'; g.beginPath(); for (const [a, b, r] of [[-0.7, 0.05, 0.42], [-0.1, -0.2, 0.62], [0.6, 0, 0.48], [0, 0.16, 0.5]]) { g.moveTo(cx + a * s + r * s, cy + b * s); g.arc(cx + a * s, cy + b * s, r * s, 0, TAU); } g.fill(); }
  g.drawImage(pixels(`town${Math.round(w)}x${Math.round(sky)}`, Math.ceil(w * 3), Math.ceil(sky * 3), (c, W, H) => { for (const [far, n, low, high] of [[1, 11, 0.3, 0.72], [0, 8, 0.14, 0.42]]) for (let i = 0; i < n; i++) { const t = H * (low + hash(i, 4 + far) * (high - low)), a = i * W / n - W * 0.02, bw = W / n * (far ? 0.86 : 1.02), s = c.createLinearGradient(a, 0, a + bw, 0), [p, q] = far ? ['#a9d3f0', '#88b9de'] : ['#6fa3d2', '#4f7fb5']; s.addColorStop(0, p); s.addColorStop(1, q); c.fillStyle = s; c.fillRect(a, H - t, bw, t); c.fillRect(a + bw * 0.3, H - t - H * 0.03, bw * 0.4, H * 0.03); if (hash(i, 8) > 0.6) c.fillRect(a + bw * 0.48, H - t - H * 0.12, bw * 0.05, H * 0.1); const k = W * 0.016; for (let y = H - t + k * 1.6; y < H - k; y += k * 2.3) for (let x = a + k; x < a + bw - k * 1.2; x += k * 2.1) { c.fillStyle = hash(x, y) > 0.72 ? 'rgba(255,240,170,.9)' : far ? 'rgba(255,255,255,.32)' : 'rgba(255,255,255,.2)'; c.fillRect(x, y, k, k * 1.3); } } }), 0, 0, w, sky);
  const ground = g.createLinearGradient(0, sky, 0, h); ground.addColorStop(0, '#d9a066'); ground.addColorStop(1, '#a8652f'); g.fillStyle = ground; g.fillRect(0, sky, w, h - sky); }
  if (kit) { g.beginPath(); g.rect(0, sky, w, h - sky); on.pave(g, 'k_floor', X(1, 0), sky, w * 0.5, 0.6); }
  const flow = ((next % GAP) + GAP) % GAP;
  // Buildings and walls go by on both sides, near ones over far ones.
  for (let i = 7; i >= -1; i--) { const z0 = i * 0.31 + flow / 2 * (0.31 / (GAP / 2)), z1 = z0 + 0.29; if (z1 < near || z0 > 2.2) continue; const a = Math.max(near, z0), seed = Math.round(i - Math.floor((o.far || 0))); for (const e of [-1, 1]) { const l = e < 0 ? -0.95 : 2.95, tall = 2.2 + hash(seed, e) * 2.4, c = (kit ? on.HOUSE[look.theme] : ['#e8604c', '#f2b13c', '#4fa3c7', '#8a6bbf', '#58b368'])[Math.floor(hash(seed + 5, e * 3) * 5)], T = (z, v) => Y(z) - w * 0.3 * k(z) * v; poly(lit(c, e < 0 ? 0.92 : 0.7), [[X(l, a), Y(a)], [X(l, z1), Y(z1)], [X(l, z1), T(z1, tall)], [X(l, a), T(a, tall)]]);
      const at = u => z0 + 0.29 * u, wall = (u0, u1, v0, v1, col) => { const za = Math.max(near, at(u0)), zb = at(u1); if (zb > za) poly(col, [[X(l, za), T(za, v0)], [X(l, zb), T(zb, v0)], [X(l, zb), T(zb, v1)], [X(l, za), T(za, v1)]]); };
      for (let q = 0; q < 5; q++) wall(q / 5, (q + 1) / 5, 0, tall, `rgba(0,0,20,${(0.05 * (4 - q) * (e < 0 ? 0.6 : 1)).toFixed(3)})`);
      if (z0 < 1.1) { for (let v = 0.95; v < tall - 0.2; v += 0.24) wall(0, 1, v, v + 0.022, 'rgba(0,0,0,.13)'); }
      wall(0, 1, tall - 0.14, tall, lit(c, 1.25)); wall(0, 1, tall - 0.19, tall - 0.14, 'rgba(0,0,0,.3)'); wall(0, 1, 0, 0.16, 'rgba(20,16,30,.55)'); wall(0, 1, 0.8, 0.86, lit(c, 1.2));
      for (let f = 0; f < 4; f++) for (let m = 0; m < 3; m++) { const u = 0.1 + m * 0.3, v = 1.05 + f * 0.8; if (v + 0.62 > tall) continue; wall(u - 0.025, u + 0.215, v - 0.05, v + 0.52, lit(c, 1.32)); wall(u, u + 0.19, v, v + 0.47, hash(seed + f, m) > 0.5 ? '#fff0a8' : '#2b4468'); wall(u, u + 0.19, v + 0.33, v + 0.47, 'rgba(255,255,255,.28)'); wall(u - 0.04, u + 0.23, v - 0.09, v - 0.05, 'rgba(0,0,0,.28)'); }
      if (hash(seed, 7 + e) > 0.45) { wall(0.08, 0.92, 0.18, 0.62, '#22304a'); wall(0.12, 0.88, 0.22, 0.58, '#ffe9a0'); for (let q = 0; q < 6; q++) wall(0.06 + q * 0.147, 0.06 + (q + 1) * 0.147, 0.6, 0.8, q % 2 ? '#ffffff' : ['#ff4d6d', '#22b8a6', '#ff9f1c'][seed % 3 < 0 ? 0 : seed % 3]); }
      else { wall(0.14, 0.26, 0.3, 0.66, '#ff5fa2'); wall(0.38, 0.5, 0.3, 0.66, '#ff5fa2'); wall(0.14, 0.5, 0.24, 0.34, '#ff5fa2'); wall(0.6, 0.7, 0.24, 0.68, '#4fe3ff'); wall(0.6, 0.9, 0.58, 0.68, '#4fe3ff'); wall(0.8, 0.9, 0.42, 0.68, '#4fe3ff'); wall(0.6, 0.9, 0.42, 0.5, '#4fe3ff'); }      // somebody has written UP on it
    } }
  strip(-0.62, 2.62, 1.7, -0.25, kit ? P9.board : '#7b6152'); for (const e of [-0.66, 2.62]) strip(e, e + 0.07, 1.7, -0.25, '#e8e0d0');
  for (let i = 0; i < 150; i++) { const z = ((hash(i, 21) * 1.3 + (next % 1.3)) % 1.3 + 1.3) % 1.3 - 0.12, s = k(z) * w * 0.012, l = hash(i, 33) * 3.16 - 0.58; if (s < 0.35) continue; g.fillStyle = (kit ? P9.metal : ['#9a8070', '#5d473b', '#b39a88'])[i % 3]; g.fillRect(X(l, z), Y(z), s * 1.7, s); }
  const roll = (GAP / 4) - ((next % (GAP / 4)) + GAP / 4) % (GAP / 4);
  for (let z = 1.4; z > -0.2; z -= GAP / 4) for (let l = 0; l < 3; l++) { strip(l - 0.38, l + 0.38, z - roll + 0.035, z - roll - 0.012, kit ? P9.edge : '#4a3226'); strip(l - 0.38, l + 0.38, z - roll + 0.035, z - roll + 0.008, kit ? P9.cell : '#8c654a'); }
  for (let l = 0; l < 3; l++) for (const s of [-0.26, 0.26]) { strip(l + s - 0.035, l + s + 0.035, 1.7, -0.25, '#3a3f4a'); strip(l + s - 0.026, l + s + 0.02, 1.7, -0.25, kit ? P9.rail[0] : '#8f99a8'); strip(l + s - 0.016, l + s + 0.004, 1.7, -0.25, '#f4f8ff'); }
  if (!kit) { const haze = g.createLinearGradient(0, sky, 0, sky + (floor - sky) * 0.34); haze.addColorStop(0, 'rgba(200,232,250,.95)'); haze.addColorStop(1, 'rgba(200,232,250,0)'); g.fillStyle = haze; g.fillRect(0, sky, w, (floor - sky) * 0.34); }
  const runner = () => { const s = w * 0.62, f = down > 0 ? 'f' : ((Math.floor(legs / Math.PI * 2) % 4) + 4) % 4, px = X(x, 0); if (down > 0) { const t = Math.min(1, (1.3 - down) * 3); put(g, 'runf', px, floor - s * 0.24, s); for (let i = 0; i < 4; i++) { const a = down * 6 + i * TAU / 4; text(g, '★', px + Math.cos(a) * s * 0.22, floor - s * 0.42 + Math.sin(a) * s * 0.06, w * 0.08 * t, '#ffe14d', '#7a4300', 2); } } else {
      const im = !look.theme && sheet('runner', 'run'), y = floor - s * 0.31;
      if (im) {
        const i = Math.floor(legs * 8 / TAU) % 8;
        const [dx, dy, tilt] = frame(g, im, 'run', i, px, y, s);
        hat(g, px + dx, y - s * 0.1 + dy, s * 0.2, tilt);
      } else { put(g, 'run' + f, px, y, s); hat(g, px, y - s * 0.1, s * 0.2); }
    }
  };
  // Gantries over the line, one every other row, with their wires.
  const gantry = (z0, z1) => { for (let i = 3; i >= 0; i--) { const z = i * GAP * 2 + ((o.far || 0) % 4 >= 2 ? GAP : 0) + flow - GAP; if (z > z0 || z <= z1 || z < -0.05 || z > 1.6) continue; const u = w * 0.31 * k(z), y = Y(z), a = X(-0.8, z), b = X(2.8, z), t = y - u * 2.55; for (const p of [a, b]) { rect(g, '#39424f', p - u * 0.05, t, u * 0.1, y - t); rect(g, '#77828f', p - u * 0.05, t, u * 0.035, y - t); } rect(g, '#39424f', a, t, b - a, u * 0.13); rect(g, '#8a95a3', a, t, b - a, u * 0.04); for (let l = 0; l < 3; l++) { const x = X(l, z); rect(g, '#20262f', x - u * 0.09, t + u * 0.13, u * 0.18, u * 0.32); g.fillStyle = l === Math.round(x) ? '#3cff7a' : hash(i, l) > 0.5 ? '#3cff7a' : '#ff4b3e'; g.beginPath(); g.arc(x, t + u * 0.29, u * 0.06, 0, TAU); g.fill(); } } };
  let drawn = false, from = 9;
  for (const t of [...things].sort((a, b) => b.z - a.z)) {
    gantry(from, t.z); from = t.z;
    if (t.z < 0 && !drawn && down <= 0) { runner(); drawn = true; }
    const s = k(t.z), cx = X(t.l, t.z), y = Y(t.z), u = w * 0.31 * s;
    if (t.n) { const bob = Math.sin(performance.now() / 200 + t.l) * u * 0.06; g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(cx, y - u * 0.04, u * 0.32, u * 0.09, 0, 0, TAU); g.fill(); glow(g, cx, y - u * 0.62, u * 0.75, '255,220,90', 0.45); put(g, 'g' + t.n, cx, y - u * 0.62 + bob, u * 1.05); continue; }
    const bz = t.z + 0.42, b = k(bz), bx = X(t.l, bz), by = Y(bz), v = w * 0.31 * b, [body, trim] = [['#d92b3a', '#ffd23f'], ['#1f7fd6', '#ffffff'], ['#1c9a5b', '#ffe07a']][t.l], top = u * TALL, tb = v * TALL;
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(cx - u * 0.52, y - u * 0.05, u * 1.04, u * 0.09);
    poly(lit(body, 1.3), [[cx - u / 2, y - top], [cx + u / 2, y - top], [bx + v / 2, by - tb], [bx - v / 2, by - tb]]); poly(lit(body, 0.9), [[cx - u * 0.12, y - top], [cx + u * 0.12, y - top], [bx + v * 0.12, by - tb], [bx - v * 0.12, by - tb]]);
    if (t.l !== 1) { const e = t.l ? -1 : 1, P = (q, r) => { const zq = t.z + 0.42 * q, m = k(zq), W = w * 0.31 * m; return [X(t.l, zq) + e * W / 2, Y(zq) - W * TALL * r]; }; poly(lit(body, 0.62), [P(0, 0.04), P(0, 1), P(1, 1), P(1, 0.04)]); poly(lit(trim, 0.75), [P(0, 0.34), P(0, 0.4), P(1, 0.4), P(1, 0.34)]); for (let i = 0; i < 4; i++) poly('#9fdcff', [P(0.08 + i * 0.23, 0.52), P(0.08 + i * 0.23, 0.84), P(0.23 + i * 0.23, 0.84), P(0.23 + i * 0.23, 0.52)]); }
    for (let i = 1; i < 4; i++) { const m = k(t.z + 0.42 * i / 4), px = X(t.l, t.z + 0.42 * i / 4), py = Y(t.z + 0.42 * i / 4), U = w * 0.31 * m; rect(g, lit(body, 0.75), px - U * 0.3, py - U * TALL - U * 0.03, U * 0.6, Math.max(1, U * 0.06)); }
    put(g, 'train' + t.l, cx, y - u * 0.78, u * 1.6); for (const e of [-1, 1]) glow(g, cx + e * u * 0.33, y - u * 0.55, u * 0.3, '255,250,205', 0.75);
  }
  gantry(from, -1); if (!drawn) runner();
  for (const p of pops) { g.globalAlpha = 1 - p.t * p.t; g.font = face(Math.max(16, w * 0.17), 200); const half = g.measureText(p.text).width / 2 + 4; text(g, p.text, Math.max(half, Math.min(w - half, X(p.x, 0))), floor - w * 0.62 - p.t * 60, Math.max(16, w * 0.17), p.text === 'bonk' ? '#fff' : '#ffe14d', '#3a1c00', 5); }
  g.globalAlpha = 1;
}

// ---- slice: a wall, a blade, and a lot of juice ----
const splat = (g, x, y, r, seed) => { g.beginPath(); for (let i = 0; i <= 22; i++) { const a = i / 22 * TAU, d = r * (0.62 + hash(i % 22, seed) * 0.42); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * d, y + Math.sin(a) * d); } g.fill(); for (let i = 0; i < 9; i++) { const a = hash(i, seed + 3) * TAU, d = r * (1.05 + hash(i, seed + 5) * 0.75); g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r * (0.04 + hash(i, seed + 8) * 0.13), 0, TAU); g.fill(); } };
const paper = (g, x, y, r, seed) => { for (let i = 0; i < 7; i++) { const a = hash(i, seed) * TAU, d = r * hash(i, seed + 2) * 1.1, s = r * (0.16 + hash(i, seed + 4) * 0.2); g.fillRect(Math.round((x + Math.cos(a) * d) / 6) * 6, Math.round((y + Math.sin(a) * d) / 6) * 6, s, s); } };
// The blade in each skin, and what comes out of the fruit. `c` is for when it is not juice.
const CHOP = {
  dino: { glow: '#b1d068', edge: '#79a449', core: '#fff2b4', drop(g, r, t, l) {
    g.beginPath(); g.ellipse(0, 0, r*(1 + l/350), r*.87, 0, 0, TAU); g.fill();
    g.fillStyle = '#fff8'; g.beginPath(); g.arc(-r*.25, -r*.33, r*.31, 0, TAU); g.fill();
  } },
  plain: { glow: '#5fd0ff', edge: 'rgba(120,215,255,.75)', core: '#ffffff' },
  fish: { glow: '#9fe8ff', edge: 'rgba(170,235,255,.8)', core: '#ffffff', c: '#d8f1f8', drop(g, r, t) { g.rotate(t * 6 + r); g.scale(1, 0.35 + Math.abs(Math.cos(t * 9)) * 0.65); g.beginPath(); g.arc(0, 0, r * 1.15, 0, TAU); g.fill(); g.strokeStyle = 'rgba(40,110,140,.5)'; g.lineWidth = 1; g.stroke(); } },      // scales, and a wet patch
  study: { glow: '#ffc67a', edge: 'rgba(255,198,122,.7)', core: '#fff4e0', drop(g, r, t) { g.strokeStyle = g.fillStyle; g.lineWidth = r * 0.5; g.lineCap = 'round'; g.rotate(t * 5); g.beginPath(); g.arc(0, 0, r * 1.3, 0, 4); g.stroke(); } },      // bits of wool
  bit: { glow: '#41a6f6', edge: '#41a6f6', core: '#f4f4f4', stain: paper, drop(g, r) { const s = Math.max(4, Math.round(r / 2) * 4); g.fillRect(-s / 2, -s / 2, s, s); } },
  biz: { glow: '#000080', edge: '#000080', core: '#ffffff', c: '#f7f5ee', stain: paper, drop(g, r, t) { g.rotate(t * 7); g.scale(1, Math.abs(Math.cos(t * 9)) + 0.15); g.fillRect(-r * 1.4, -r, r * 2.8, r * 2); } },     // it has all been shredded
  synth: { glow: '#ff3fc8', edge: 'rgba(255,63,200,.8)', core: '#ffffff' },
  drift: { glow: '#ff7a1a', edge: 'rgba(255,122,26,.85)', core: '#fff3c0', c: '#ffb52e', stain(g, x, y, r) { g.fillStyle = '#08080a'; g.beginPath(); g.ellipse(x, y, r * 0.95, r * 0.6, 0.3, 0, TAU); g.fill(); }, drop(g, r, t, l) { g.fillRect(-l / 40, -r * 0.3, l / 20, r * 0.6); } },     // sparks, and an oil patch
  mini: { glow: '#ffcb55', edge: 'rgba(255,203,85,.85)', core: '#fff8e6', drop(g, r, t) { g.rotate(t * 8 + r); g.fillRect(-r * 1.3, -r * 0.35, r * 2.6, r * 0.7); g.fillRect(-r * 0.3, -r, r * 0.6, r * 1.2); } },     // clippings
  rave: { glow: '#7dff3a', edge: 'rgba(125,255,58,.85)', core: '#ffffff' },
  art: { glow: '#ffc04a', edge: 'rgba(216,160,50,.9)', core: '#fff8e6', c: '#d9a53a' },     // gold leaf
};
export function slice(g, w, h, { things, halves, juice, stains, trail, crosses, lost, cut, boom, lives = 3, two }) {
  const on = look.theme, pre = on ? `sl_${on}_` : '', nice = want(on ? 'slice_' + on : 'slice'), wall = nice && pic_(on ? pre + 'wall' : 'sl_wall'), bits = CHOP[on] || CHOP.plain;
  g.save(); if (boom > 0) g.translate((Math.random() - 0.5) * 16 * boom, (Math.random() - 0.5) * 16 * boom);
  if (wall) { const k = Math.max((w + 16) / wall.width, (h + 16) / wall.height); g.drawImage(wall, (w - wall.width * k) / 2, (h - wall.height * k) * 0.4, wall.width * k, wall.height * k); } else { g.fillStyle = '#4a2a14'; g.fillRect(-8, -8, w + 16, h + 16); }
  for (const o of stains) { g.globalAlpha = 0.5 * (1 - o.t) ** 0.7; g.fillStyle = bits.c || o.c; (bits.stain || splat)(g, o.x, o.y + o.t * 14, o.r, o.seed); } g.globalAlpha = 1;
  const show = (name, o, a, s = 2.2) => { g.save(); g.translate(o.x + o.r * 0.12, o.y + o.r * 0.22); g.globalAlpha = 0.28; g.fillStyle = '#000'; g.beginPath(); g.arc(0, 0, o.r * 0.95, 0, TAU); if (!/_[ht]$/.test(name)) g.fill(); g.globalAlpha = 1; g.translate(-o.r * 0.12, -o.r * 0.22); g.rotate(a); if (nice) put(g, pre + name, 0, 0, o.r * s); else { g.fillStyle = o.f?.juice || '#222'; g.beginPath(); g.arc(0, 0, o.r, 0, name.endsWith('_h') ? Math.PI : TAU); g.fill(); } g.restore(); };
  for (const o of halves) if (on === 'fish' || on === 'dino') show(o.f.k + (o.tail ? '_t' : '_h'), o, o.a, on === 'fish' ? 2.7 : 2.2); else show(o.f.k + '_h', o, o.a);
  for (const o of things) {
    if (o.in > 0) continue;
    if (o.f) { show(o.f.k, o, o.a); hat(g, o.x, o.y, o.r, o.a, 0.85); continue; }
    glow(g, o.x, o.y, o.r * (1.7 + Math.sin(performance.now() / 70) * 0.15), '255,60,40', 0.55); show('bomb', o, o.a * 0.25);
    const a = o.a * 0.25, fx = o.x + (Math.cos(a) * 0.86 + Math.sin(a) * 0.84) * o.r, fy = o.y + (Math.sin(a) * 0.86 - Math.cos(a) * 0.84) * o.r;      // the end of the fuse
    g.save(); g.globalCompositeOperation = 'lighter'; glow(g, fx, fy, o.r * 0.55, '255,190,60', 1); for (let i = 0; i < 7; i++) { const d = Math.random() * TAU, l = o.r * (0.15 + Math.random() * 0.4); g.strokeStyle = '#ffe9a0'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx + Math.cos(d) * l, fy + Math.sin(d) * l); g.stroke(); } g.restore();
  }
  for (const o of juice) { g.globalAlpha = 1 - o.t * o.t; g.fillStyle = bits.c || o.c; const l = Math.hypot(o.vx, o.vy) || 1; g.save(); g.translate(o.x, o.y); if (bits.drop) bits.drop(g, o.r, o.t, l); else { g.rotate(Math.atan2(o.vy, o.vx)); g.beginPath(); g.ellipse(0, 0, o.r * (1 + l / 260), o.r * 0.85, 0, 0, TAU); g.fill(); } g.restore(); } g.globalAlpha = 1;
  if (trail.length > 1) {                                             // the blade: thin at both ends, white in the middle
    for (const e of two ? [1, -1] : [1]) { g.save(); if (e < 0) { g.translate(w, 0); g.scale(-1, 1); g.globalAlpha = 0.75; }
    if (on === 'dino') trail = leafStroke(trail);
    const side = (k, wide) => trail.map((p, i) => { const a = trail[Math.max(0, i - 1)], b = trail[Math.min(trail.length - 1, i + 1)], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, q = wide * (1 - p.t) * (on === 'dino' ? Math.sin(Math.PI * i / (trail.length - 1)) : Math.min(1, i / 2) * (i === trail.length - 1 ? 0.2 : 1)); return [p.x - dy / l * q * k, p.y + dx / l * q * k]; });
    g.save(); g.shadowColor = bits.glow; g.shadowBlur = 14; for (const [wide, c] of on === 'dino' ? [[13, bits.edge], [2, bits.core]] : [[8, bits.edge], [4.5, bits.core]]) { g.fillStyle = c; g.beginPath(); [...side(1, wide), ...side(-1, wide).reverse()].forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.fill(); } g.restore(); g.restore(); }
  }
  for (const c of crosses) { const s = c.t < 0.15 ? 1 + (0.15 - c.t) * 6 : 1; if (c.t < 1.6) { g.globalAlpha = Math.min(1, (1.6 - c.t) * 2); text(g, '✕', c.x, h - 30, 38 * s, '#ff2a1a', '#3a0500', 6); } } g.globalAlpha = 1;
  g.restore();
  if (nice) put(g, pre + 'melon_h', 26, 62, 36); text(g, cut, 48 + String(cut).length * 9, 63, 30, '#ffd23f', '#3a1500', 6);
  for (let i = 0; i < lives; i++) text(g, '✕', w + 3 - (lives - i) * 25, 62, 20 + Math.min(i, 2) * 4, i < lost ? '#ff2a1a' : 'rgba(255,255,255,.28)', '#1a0800', 5);
  if (boom > 0) { g.fillStyle = `rgba(255,255,255,${boom * boom})`; g.fillRect(0, 0, w, h); }
}

// ---- fling: blue sky, green hills, and no hard feelings ----
export function fling(g, o) {
  const { W: w, H: h, k, at, base, world, bird, birds, pull, bits, dust, trail, SLING, BIRD, BANK } = o, nice = want('fling'), now = performance.now();
  const basin = look.theme === 'dino';
  const penguin = nice && (!look.theme || look.theme === 'study');
  const gnome = nice && (!look.theme || basin || look.theme === 'mini');
  if (basin) clearing(g, w, h, base); else if (on.dressed()) on.meadow(g, w, h, base); else g.drawImage(pixels(`hills${w}x${h}`, Math.ceil(w) * 2, Math.ceil(h) * 2, c => {
    c.scale(2, 2); const s = c.createLinearGradient(0, 0, 0, base); s.addColorStop(0, '#4fb4ee'); s.addColorStop(0.65, '#a8e2f7'); s.addColorStop(1, '#eaf9e4'); c.fillStyle = s; c.fillRect(0, 0, w, h);
    glow(c, w * 0.16, h * 0.16, w * 0.5, '255,250,200', 0.85); c.fillStyle = '#fffbe2'; c.beginPath(); c.arc(w * 0.16, h * 0.16, w * 0.055, 0, TAU); c.fill();
    const hill = (y, tall, seed, a, b, trees) => { const f = c.createLinearGradient(0, base - tall * 1.6, 0, base); f.addColorStop(0, a); f.addColorStop(1, b); const top = x => y - tall * (0.55 + 0.45 * Math.sin(x / w * 5.2 + seed) + 0.16 * Math.sin(x / w * 13 + seed * 2)); if (trees) for (let i = 0; i < 26; i++) { const x = hash(i, seed) * w, r = 5 + hash(i, seed + 2) * 9; c.fillStyle = i % 2 ? a : b; c.beginPath(); c.arc(x, top(x) - r * 0.6, r, 0, TAU); c.arc(x + r * 0.8, top(x) - r * 0.3, r * 0.75, 0, TAU); c.fill(); } c.fillStyle = f; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w + 6; x += 6) c.lineTo(x, top(x)); c.lineTo(w, h); c.fill(); };
    hill(base - h * 0.16, h * 0.17, 1, '#9ed7e0', '#c4ecdd'); hill(base - h * 0.06, h * 0.14, 3.4, '#6fbf8b', '#a3dc9c', 1); hill(base + 4, h * 0.09, 5.6, '#4c9f45', '#7cc552', 1);
    const e = c.createLinearGradient(0, base, 0, h); e.addColorStop(0, '#8a5a2b'); e.addColorStop(1, '#4b2d12'); c.fillStyle = e; c.fillRect(0, base, w, h - base); for (let i = 0; i < 60; i++) { c.fillStyle = i % 2 ? 'rgba(0,0,0,.16)' : 'rgba(255,210,150,.16)'; c.beginPath(); c.ellipse(hash(i, 61) * w, base + 12 + hash(i, 62) * (h - base), 2 + hash(i, 63) * 5, 1.5 + hash(i, 64) * 2.5, 0, 0, TAU); c.fill(); }
    c.fillStyle = '#5fae2c'; c.fillRect(0, base, w, 8); c.fillStyle = '#9ee04a'; c.fillRect(0, base, w, 3); for (let x = 0; x < w; x += 3) { const t = 3 + hash(x, 71) * 6; c.strokeStyle = ['#4f9a24', '#7cc93a', '#a9ea58'][x % 3]; c.lineWidth = 1.7; c.beginPath(); c.moveTo(x, base + 7 + hash(x, 72) * 4); c.lineTo(x + (hash(x, 73) - 0.5) * 5, base + 2 - t); c.stroke(); }
  }), 0, 0, w, h);
  if (!look.theme) for (let i = 0; i < 4; i++) { const s = 15 + hash(i, 81) * 15, x = (hash(i, 82) * w * 1.4 + now / (90 + i * 40)) % (w * 1.4) - w * 0.2, y = h * (0.2 + hash(i, 83) * 0.24); for (const [c, d] of [['rgba(150,200,225,.5)', 3], ['rgba(255,255,255,.93)', 0]]) { g.fillStyle = c; g.beginPath(); for (const [a, b, r] of [[-1.3, 0.2, 0.6], [-0.5, -0.2, 0.85], [0.5, -0.05, 0.75], [1.25, 0.25, 0.5]]) { g.moveTo(x + a * s + r * s, y + b * s + d); g.arc(x + a * s, y + b * s + d, r * s, 0, TAU); } g.fill(); } }
  for (const [i, p] of trail.entries()) { const [x, y] = at(...p); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(x, y, i % 3 ? 2 : 3.4, 0, TAU); g.fill(); }
  const pic = (name, x, y, s, a = 0) => { if (nice) { g.save(); g.translate(x, y); g.rotate(a); put(g, name, 0, 0, s); g.restore(); } else { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, s * 0.4, 0, TAU); g.fill(); } };
  for (const b of world.list) {
    const [x, y] = at(b.x, b.y), low = Math.min(1, Math.max(0, 1 + b.y / 3)); if (b === bird) continue;
    g.fillStyle = `rgba(30,50,10,${0.22 * low})`; g.beginPath(); g.ellipse(x + 4, base + 5, (b.r || b.reach * 0.8) * k, 3.5, 0, 0, TAU); g.fill();
    if (b.k === 'bank') {
      const size = BANK * 2.9 * k;
      if (!inSkull(g, nice && look.theme === 'fish' && 'bass', x, y, size, () => pic('pig', x, y, size, b.a), b.a))
        hat(g, x, y, BANK * k, b.a, 0.9);
      if (gnome && b.hp < 3.2) {
        // The crack turns with the glaze. Start at the rim and fork into the beard.
        g.save(); g.translate(x, y); g.rotate(b.a); g.scale(BANK * k, BANK * k);
        g.beginPath(); g.moveTo(-.48, -.56); g.lineTo(-.39, -.33); g.lineTo(-.54, -.26);
        g.lineTo(-.43, .08); g.lineTo(-.58, .29); g.lineTo(-.35, .56);
        g.moveTo(-.58, .29); g.lineTo(-.77, .34);
        if (b.hp < 1.6) { g.moveTo(-.54, -.26); g.lineTo(-.19, -.32); g.lineTo(-.08, -.44); }
        g.strokeStyle = 'rgba(255,245,207,.85)'; g.lineWidth = .11; g.stroke();
        g.strokeStyle = '#341d29'; g.lineWidth = .062; g.stroke(); g.restore();
      }
      continue;
    }
    g.save(); g.translate(x, y); g.rotate(b.a + (b.h > b.w ? Math.PI / 2 : 0)); const L = Math.max(b.w, b.h) * k, T = Math.min(b.w, b.h) * k;
    if (nice) { const im = pic_(b.k), u = im.width / 2, a = b.k === 'crate' ? 1.9 : 0.45; g.drawImage(im, u * (1 - 0.95), u * (1 - a / 2), u * 1.9, u * a, -L / 2, -T / 2, L, T); } else { g.fillStyle = { pane: '#a8e4ff', plank: '#c98a45', beam: '#9da3a8', crate: '#b67a38' }[b.k]; g.fillRect(-L / 2, -T / 2, L, T); }
    const hurt = { pane: 3, plank: 7.5, crate: 8, beam: 16 }[b.k]; if (b.hp < hurt * 0.75) { g.strokeStyle = b.k === 'pane' ? 'rgba(255,255,255,.95)' : 'rgba(30,12,0,.75)'; g.lineWidth = 1.3; g.beginPath(); for (let i = 0; i < (b.hp < hurt * 0.4 ? 4 : 2); i++) { const x0 = (hash(i, b.m * 9) - 0.5) * L * 0.8; g.moveTo(x0, -T / 2); g.lineTo(x0 + T * 0.25, -T * 0.1); g.lineTo(x0 - T * 0.12, T * 0.12); g.lineTo(x0 + T * 0.2, T / 2); } g.stroke(); } g.restore();
  }
  function flyer(x, y, size, r, angle = 0, lean = angle) {
    if (inSkull(g, nice && 'fling', x, y, size, () => pic('bird', x, y, size, angle), angle)) return;
    if (basin) flyerHat(g, x, y, size, lean);
    else if (penguin) {
      g.save(); g.translate(x, y); g.rotate(angle);
      // Perch above the rim, centered on the shell or knitted cuff.
      const knit = look.theme === 'study';
      hat(g, (knit ? .018 : .041) * size, (knit ? -.139 : -.158) * size, .196 * size, -.08);
      g.restore();
    } else hat(g, x, y, r, lean);
  }
  // The slingshot: one band behind the bird, one in front.
  const [sx, sy] = at(SLING.x, SLING.y), size = (-SLING.y + 0.35) * k * 1.12, wait = !bird && birds > 0, p = pull || { x: 0, y: 0 }, [bx, by] = at(SLING.x + p.x, SLING.y + p.y), len = Math.hypot(p.x, p.y) || 1, back = [bx + p.x / len * BIRD * k * 0.8, by + p.y / len * BIRD * k * 0.8], fork = [sx + size * 0.15, sy - size * 0.02], near = [sx - size * 0.16, sy - size * 0.02];
  const band = (from, c, lw) => { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(...from); g.lineTo(...back); g.stroke(); g.lineCap = 'butt'; };
  if (basin && nice) perch(g, k, sx, base, birds - (wait ? 1 : 0));
  else for (let i = 0; i < birds - (wait ? 1 : 0); i++) { const hop = Math.max(0, Math.sin(now / 260 + i * 1.9) - 0.75) * 22; flyer(sx - k * 0.95 - i * k * 0.55, base - BIRD * k * 0.85 - hop, BIRD * 2.35 * k, BIRD * k * 0.85); }
  if (o.no) { const x = w - k * 0.8, y = base - BIRD * k * 0.85; flyer(x, y, BIRD * 2.35 * k, BIRD * k * 0.85, Math.sin(now / 1400) > 0.8 ? Math.sin(now / 60) * 0.18 : 0, 0); if (Math.sin(now / 1400) > 0.8) text(g, 'no', x, y - k, 17, '#fff', '#28323a', 4); }
  if (wait && pull) {
    band(fork, basin ? '#304623' : '#3a130b', Math.max(4, k * 0.2));
    if (basin) { band(near, '#668a38', k * .22); band(near, '#b8cb70', 2); }
  }
  pic('sling', sx, sy + size * 0.42, size * 1.08);
  if (wait) {
    aim(g, o);
    const a = pull ? Math.max(-0.6, Math.min(0.6, Math.atan2(-p.y, -p.x) * 0.5)) : 0;
    flyer(bx, by, BIRD * 2.75 * k, BIRD * k, a, basin ? a : 0);
    if (pull && !basin) {
      // The chin sticks out over the near band, even on a steep pull.
      if (penguin) {
        const r = BIRD * k, knit = look.theme === 'study';
        const dx = knit ? .09 : .15, dy = knit ? .21 : .27;
        const hx = bx + r * (dx * Math.cos(a) + dy * Math.sin(a));
        const hy = by + r * (dx * Math.sin(a) - dy * Math.cos(a));
        g.save(); g.beginPath(); g.rect(0, 0, w, h);
        g.moveTo(hx + .68 * r, hy);
        g.arc(hx, hy, .68 * r, 0, TAU);
        g.clip('evenodd');
      }
      band(near, '#5b2114', Math.max(4, k * 0.2));
      if (penguin) g.restore();
      g.fillStyle = '#2d0d06'; g.beginPath(); g.arc(...back, k * 0.13, 0, TAU); g.fill();
    }
  }
  if (bird) {
    const [x, y] = at(bird.x, bird.y), r = BIRD * k;
    if (penguin) {
      // Tip onto the belly for launch. Keep the ball's spin on impact.
      const flat = .15 * Math.min(1, Math.max(0, 1 + (bird.y + BIRD) / .1));
      g.save(); g.translate(x, y + r * flat); g.scale(1 + flat * .5, 1 - flat);
      flyer(0, 0, r * 2.75, r, bird.a + .75 + .035 * bird.vy);
      g.restore();
    } else flyer(x, y, r * 2.75, r, bird.a);
  }
  for (const d of dust) for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r = k * (0.3 + d.t * 0.8); g.fillStyle = `rgba(255,255,255,${(1 - d.t) * 0.8})`; g.beginPath(); g.arc(d.x + Math.cos(a) * r, d.y + Math.sin(a) * r, k * 0.26 * (1 - d.t * 0.6), 0, TAU); g.fill(); }
  for (const b of bits) {
    g.globalAlpha = Math.min(1, (1 - b.t) * 2); g.save(); g.translate(b.x, b.y); g.rotate(b.a);
    if (b.coin && want('events')) { g.scale(Math.max(0.2, Math.abs(Math.cos(b.a))), 1); put(g, 'gcoin', 0, 0, k * 0.62); } else { const s = k * 0.2 * b.s; g.fillStyle = b.coin ? '#ffc21a' : { bank: gnome ? (basin ? '#b68c65' : b.s < 1 ? '#e53235' : '#fff4dd') : '#ff86a8', pane: '#c4ecff', plank: '#c98a45', crate: '#a86c2c', beam: '#8d9398' }[b.k]; g.beginPath(); g.moveTo(-s, -s * 0.6); g.lineTo(s, -s * 0.3); g.lineTo(s * 0.4, s * 0.8); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-s * 0.5, -s * 0.45, s * 0.7, s * 0.25); } g.restore();
  } g.globalAlpha = 1;
}
const aim = (g, { far, pull, SLING: s, PULL: p, SPEED: v0, FALL: f, at }) => { if (!pull) return; const l = Math.hypot(pull.x, pull.y); if (l < 0.35) return; const v = v0 * l / p; for (let i = 1; i < (far ? 21 : 11); i++) { const t = i * 0.055, [x, y] = at(s.x + pull.x - pull.x / l * v * t, s.y + pull.y - pull.y / l * v * t + f * t * t / 2); if (look.theme === 'dino' && y > at(0, 0)[1]) break; g.globalAlpha = 1 - i / (far ? 22 : 12); g.fillStyle = '#fff'; g.strokeStyle = 'rgba(40,60,70,.6)'; g.lineWidth = 1; g.beginPath(); if (look.theme === 'dino') { g.fillStyle = '#fff4be'; g.ellipse(x, y, 5-i*.14, 3-i*.08, i*.19, 0, TAU); } else g.arc(x, y, 4.6 - i * (far ? 0.11 : 0.22), 0, TAU); g.fill(); g.stroke(); } g.globalAlpha = 1; };
