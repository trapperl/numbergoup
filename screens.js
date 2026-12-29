// The third screen, and the ones after it. Each is half the last one. Nothing on them does anything.
import { look, mix, face } from './look.js';
import { want, put, pics, glow } from './art.js';

export const MOST = 6, TAU = Math.PI * 2;
// Where each goes, in shares of the strip: cut in half, sideways and then down, for as long as there are screens.
export function places(n) {
  const out = []; let x = 0, y = 0, w = 1, h = 1;
  for (let i = 0; i < n; i++) { const last = i === n - 1; if (last) out.push([x, y, w, h]); else if (i % 2 === 0) { h /= 2; out.push([x, y, w, h]); y += h; } else { w /= 2; out.push([x, y, w, h]); x += w; } }
  return out;
}
const KEYS = ['#ff5fa2', '#35c9ff', '#ffd23f', '#7be04a', '#a45cff', '#ff8a3d'], col = i => mix(KEYS[((i % 6) + 6) % 6], 110 + ((i % 6) + 6) % 6 * 25);
const SHOW = [
  // a bar of soap, being sliced for no reason
  (g, w, h, t) => {
    g.fillStyle = mix('#e9f6f4', 30); g.fillRect(0, 0, w, h); const c = Math.floor(t / 3.2), u = t / 3.2 - c, bw = w * 0.76, bh = h * 0.5, x = w * 0.12, y = h * 0.36, n = 9, at = u * (n + 1), done = Math.min(n, Math.floor(at));
    for (let i = 0; i < n; i++) { const off = i < done ? Math.min(1, (at - i - 1) * 1.2) : 0; if (off >= 1) continue; g.save(); g.globalAlpha = 1 - Math.max(0, off); g.translate(x + i * bw / n - Math.max(0, off) * bw / n, y + bh + Math.max(0, off) * h * 0.1); g.rotate(-Math.max(0, off) * 1.3); g.translate(0, -bh); g.fillStyle = col(c); g.fillRect(0, 0, bw / n + 0.6, bh); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, 0, bw / n + 0.6, bh * 0.16); g.restore(); }
    const k = x + Math.min(n, at) * bw / n; g.fillStyle = mix('#8e98a8', 200); const dy = Math.abs(Math.sin(at * Math.PI)) * -h * 0.2; g.fillRect(k - 1.5, y - h * 0.18 + dy, 3, bh * 1.1 + h * 0.1); g.fillStyle = mix('#5a3420', 120); g.fillRect(k - 3, y - h * 0.34 + dy, 6, h * 0.17);
  },
  // a press, and things that had it coming
  (g, w, h, t) => {
    g.fillStyle = mix('#39404e', 24); g.fillRect(0, 0, w, h); const c = Math.floor(t / 2.6), u = t / 2.6 - c, d = u < 0.45 ? u / 0.45 : u < 0.6 ? 1 : 1 - (u - 0.6) / 0.4, floor = h * 0.86, size = h * 0.36, flat = u < 0.3 ? 1 : u < 0.6 ? Math.max(0.14, 1 - (u - 0.3) / 0.15 * 0.86) : 0.14, top = floor - size * Math.max(flat, u > 0.6 ? 0 : flat) , plate = Math.min(top, h * 0.12 + d * (floor - size * 0.14 - h * 0.12));
    g.fillStyle = col(c + 2); g.beginPath(); g.ellipse(w / 2, floor - size * flat / 2, size * 0.5 * (1 + (1 - flat) * 0.9), size * flat / 2, 0, 0, TAU); g.fill();
    g.fillStyle = mix('#c9d0dc', 190); g.fillRect(w * 0.18, plate - h * 0.09, w * 0.64, h * 0.09); g.fillStyle = mix('#8a93a5', 120); g.fillRect(w * 0.42, 0, w * 0.16, plate - h * 0.09); g.fillRect(w * 0.1, floor, w * 0.8, h * 0.08);
  },
  // somebody watching the other screens
  (g, w, h, t) => {
    g.fillStyle = mix('#5b2bd0', 40); g.fillRect(0, 0, w, h); const m = Math.min(w, h), wow = Math.sin(t * 0.9) > 0.55, y = h * 0.56 + Math.sin(t * 5) * m * (wow ? 0.04 : 0.01); if (look.n && want('pins')) { put(g, wow ? 'man_win' : Math.sin(t * 0.37) > 0.6 ? 'man_sad' : 'man', w / 2, y, m * 1.05); }
    else { g.fillStyle = '#ddd'; g.beginPath(); g.arc(w / 2, y, m * 0.32, 0, TAU); g.fill(); g.fillStyle = '#000'; for (const e of [-1, 1]) { g.beginPath(); g.arc(w / 2 + e * m * 0.11, y - m * 0.05, m * 0.04, 0, TAU); g.fill(); } g.beginPath(); g.arc(w / 2, y + m * 0.12, m * (wow ? 0.08 : 0.02), 0, TAU); g.fill(); }
    if (w > 34) { g.fillStyle = '#e3261c'; g.fillRect(3, 3, 22, 10); g.fillStyle = '#fff'; g.font = '700 8px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('LIVE', 14, 8.5); }
  },
  // it will hit the corner. any minute now
  (g, w, h, t) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h); const bw = w * 0.36, bh = h * 0.24, fold = (v, m) => { const q = v % (2 * m); return q < m ? q : 2 * m - q; }, X = w - bw, Y = h - bh, a = t * w * 0.33 + 7, b = t * h * 0.27, n = Math.floor(a / X) + Math.floor(b / Y); g.fillStyle = col(n); g.beginPath(); g.ellipse(fold(a, X) + bw / 2, fold(b, Y) + bh / 2, bw / 2, bh / 2, 0, 0, TAU); g.fill(); g.fillStyle = '#000'; g.font = `800 ${bh * 0.8}px Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('UP', fold(a, X) + bw / 2, fold(b, Y) + bh * 0.54);
  },
  // marbles, going round
  (g, w, h, t) => { g.fillStyle = mix('#102a43', 20); g.fillRect(0, 0, w, h); const m = Math.min(w, h) * 0.42; for (let i = 0; i < 9; i++) { const q = ((t * 0.16 + i / 9) % 1), a = q * 19, d = m * (1 - q); g.fillStyle = col(i); g.beginPath(); g.arc(w / 2 + Math.cos(a) * d, h / 2 + Math.sin(a) * d, m * 0.13 * (1.1 - q * 0.6), 0, TAU); g.fill(); } },
  // this game
  (g, w, h, t, number) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, h * 0.64, Math.min(w, h) * (0.24 - (t % 0.7 < 0.1 ? 0.03 : 0)), 0, TAU); g.fill(); g.font = face(Math.max(5, h * 0.24)); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(number, w / 2, h * 0.2, w * 0.94); },
];
// Once the second screen has its graphics, these are films: sheets of frames, rendered from models. The drawings above are for before that, and while they load.
const FILM = { soap: [320, 6, 18, 15], marbles: [256, 6, 30, 20], press_duck: [256, 5, 20, 10], press_nine: [256, 5, 20, 10], press_mini: [256, 5, 20, 10], react: [256, 5, 5, 0] };   // size of a frame, frames in a row, frames, frames a second
function film(g, w, h, name, frame, zoom = 1, dx = 0, dy = 0) {
  if (!want('v_' + name)) return false;
  const [px, row, n] = FILM[name], i = ((Math.floor(frame) % n) + n) % n, cut = Math.min(1, w / h), low = Math.min(1, h / w), sw = px * cut / zoom, sh = px * low / zoom, x = Math.max(0, Math.min(px - sw, (px - sw) / 2 + dx * px)), y = Math.max(0, Math.min(px - sh, (px - sh) / 2 + dy * px));
  g.imageSmoothingQuality = 'high'; g.drawImage(pics['v_' + name], (i % row) * px + x + 0.5, Math.floor(i / row) * px + y + 0.5, sw - 1, sh - 1, 0, 0, w, h); return true;
}
// How far through the video is. It is always nearly finished.
const chrome = (g, w, h, u) => { if (w < 50) return; g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, h - 3, w, 3); g.fillStyle = '#ff2a2a'; g.fillRect(0, h - 3, w * u, 3); g.beginPath(); g.arc(w * u, h - 1.5, 3.2, 0, TAU); g.fill(); };
const heart = (g, x, y, r) => { g.beginPath(); g.moveTo(x, y + r); g.bezierCurveTo(x - r * 1.7, y - r * 0.1, x - r * 0.8, y - r * 1.3, x, y - r * 0.4); g.bezierCurveTo(x + r * 0.8, y - r * 1.3, x + r * 1.7, y - r * 0.1, x, y + r); g.fill(); };
const nearly = t => 1 - 0.75 * Math.exp(-(t % 90) / 22);
const REAL = [
  (g, w, h, t) => film(g, w, h, 'soap', t * FILM.soap[3]) && (chrome(g, w, h, nearly(t)), true),
  (g, w, h, t) => { const c = Math.floor(t / 2.6), all = ['press_duck', 'press_nine', 'press_mini']; for (const n of all) want('v_' + n); const u = t % 2.6 * 10; return film(g, w, h, all[c % 3], Math.min(19, u < 9 ? u : u < 14 ? 9 + Math.random() * 1.6 : u - 5), 1, 0, 0.02) && (chrome(g, w, h, nearly(t + 30)), true); },
  (g, w, h, t) => {
    const q = t % 14, i = q < 3 ? 0 : q < 5.5 ? 1 : q < 8 ? 2 : q < 10 ? 0 : q < 12 ? 3 : 4, wow = i === 2; if (!film(g, w, h, 'react', i, 1.1 + (wow ? 0.08 : 0), Math.sin(t * 0.9) * 0.01, (wow ? Math.abs(Math.sin(t * 9)) * 0.03 : Math.sin(t * 2) * 0.006))) return false;
    if (w > 34) { g.fillStyle = '#e3261c'; g.beginPath(); g.roundRect(4, 4, 24, 11, 3); g.fill(); g.fillStyle = '#fff'; g.font = '700 8px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('LIVE', 16, 10); }
    for (let k = 0; k < 4; k++) { const u = (t * (wow ? 0.7 : 0.35) + k / 4) % 1; g.globalAlpha = (1 - u) * 0.9; g.fillStyle = KEYS[(k * 2) % 6]; heart(g, w * 0.86 + Math.sin(u * 9 + k) * w * 0.05, h * (0.96 - u * 0.6), Math.min(5, w * 0.06)); } g.globalAlpha = 1; return true;
  },
  (g, w, h, t) => {
    const bw = w * (w < h * 0.7 ? 0.68 : 0.46), bh = Math.min(h * 0.4, bw * 0.62), fold = (v, m) => { const q = v % (2 * m); return q < m ? q : 2 * m - q; }, X = w - bw, Y = h - bh, a = t * w * 0.3 + 7, b = t * h * 0.23, n = Math.floor(a / X) + Math.floor(b / Y), x = fold(a, X), y = fold(b, Y), c = KEYS[n % 6];
    const s = g.createLinearGradient(0, 0, w, h); s.addColorStop(0, '#0b0b14'); s.addColorStop(1, '#1a1a2c'); g.fillStyle = s; g.fillRect(0, 0, w, h); g.globalAlpha = 0.3; g.fillStyle = c; g.beginPath(); g.ellipse(x + bw / 2, y + bh * 0.6, bw * 0.75, bh * 0.75, 0, 0, TAU); g.filter = 'none'; g.globalAlpha = 0.12; g.fill(); g.globalAlpha = 1;
    g.fillStyle = c; g.font = `italic 900 ${bh * 0.72}px "Archivo", Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('UP', x + bw / 2, y + bh * 0.34, bw); g.beginPath(); g.ellipse(x + bw / 2, y + bh * 0.82, bw * 0.48, bh * 0.17, 0, 0, TAU); g.fill(); g.fillStyle = '#0b0b14'; g.beginPath(); g.ellipse(x + bw / 2, y + bh * 0.82, bw * 0.11, bh * 0.05, 0, 0, TAU); g.fill(); return true;
  },
  (g, w, h, t) => film(g, w, h, 'marbles', t * FILM.marbles[3]) && (chrome(g, w, h, nearly(t + 11)), true),
  (g, w, h, t, number) => {
    if (!want('tap')) return false; const s = g.createRadialGradient(w / 2, h * 0.62, 0, w / 2, h * 0.62, Math.max(w, h) * 0.8); s.addColorStop(0, '#5fc3f0'); s.addColorStop(1, '#16619a'); g.fillStyle = s; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.13)'; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + t * 0.25; g.beginPath(); g.moveTo(w / 2, h * 0.62); g.arc(w / 2, h * 0.62, w + h, a, a + 0.34); g.fill(); }
    const m = Math.min(w * 0.72, h * 0.62), tap = t % 0.62 < 0.12; put(g, 'cookie', w / 2, h * 0.64, m * (tap ? 0.93 : 1)); g.save(); g.translate(w * 0.72, h * (tap ? 0.72 : 0.78)); g.rotate(-0.5); put(g, 'hand', 0, 0, m * 0.6); g.restore(); g.font = `400 ${Math.max(5, h * 0.23)}px "Kavoon", Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = h * 0.05; g.strokeStyle = '#0b3350'; g.strokeText(number, w / 2, h * 0.17, w * 0.92); g.fillStyle = '#fff'; g.fillText(number, w / 2, h * 0.17, w * 0.92); return true;
  },
];
// One of them, as big as you like: for the feed.
export function drawVideo(g, w, h, i, t) { g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip(); if (!look.n || !REAL[i](g, w, h, t, '')) SHOW[i](g, w, h, t, ''); g.restore(); }
let clock = 0;
export function drawScreens(g, w, h, n, dt, number) {
  clock += dt; g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  places(n).forEach(([x, y, a, b], i) => { const px = Math.round(x * w), py = Math.round(y * h), pw = Math.round(a * w) - 2, ph = Math.round(b * h) - 2; if (pw < 2 || ph < 2) return; g.save(); g.beginPath(); g.rect(px + 1, py + 1, pw, ph); g.clip(); g.translate(px + 1, py + 1); const t = clock + i * 1.7; if (!look.n || !REAL[i](g, pw, ph, t, number)) SHOW[i](g, pw, ph, t, number); g.restore(); });
}
