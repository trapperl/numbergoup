// You. The button, after it got up and left. It has your hat on, and a face: one from the shop, or your own picture.
import { sheet, frame, reduced } from './motion.js';
import { cheers } from './cheers.js';
import { loop } from './loops.js';
import { want, put } from './art.js';
import { hat, hatRise, worn } from './wear.js';
import { bend } from './gravity.js';
const TAU = Math.PI * 2, INK = '#17171d';
export const you = { photo: null, on: false, nice: false, hd: false, body: '', number: '0', mark: 0, lit: 0 };       // photo is a square picture, on says to use it. main.js keeps these up to date

const dot = (g, x, y, r, c = INK) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const line = (g, pts, w = 0.07, c = INK) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(pts[0], pts[1]); if (pts.length === 6) g.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); else for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.stroke(); };
const both = f => { f(-1); f(1); };
const eyes = (g, t, r = 0.09, y = -0.12, x = 0.28) => both(e => { g.save(); g.translate(e * x, y); g.scale(1, t % 4.3 < 0.13 ? 0.12 : 1.25); dot(g, 0, 0, r); g.restore(); });
const mouth = (g, mood, y = 0.3, w = 0.22) => mood === 'win' ? (g.fillStyle = INK, g.beginPath(), g.arc(0, y - 0.05, w, 0, Math.PI), g.fill()) : line(g, [-w, y + (mood === 'sad' ? 0.1 : 0), 0, y + (mood === 'sad' ? -0.12 : mood === 'smile' ? 0.2 : 0), w, y + (mood === 'sad' ? 0.1 : 0)]);
const heart = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y + r); g.bezierCurveTo(x - r * 1.7, y - r * 0.1, x - r * 0.8, y - r * 1.3, x, y - r * 0.4); g.bezierCurveTo(x + r * 0.8, y - r * 1.3, x + r * 1.7, y - r * 0.1, x, y + r); g.fill(); };
const words = (g, s, x, y, size, c = INK, w = 1.5) => { g.fillStyle = c; g.textAlign = 'center'; g.textBaseline = 'middle'; g.save(); g.translate(x, y); g.scale(0.01, 0.01); g.font = `800 ${size * 100}px Archivo, Arial, sans-serif`; const q = Math.min(1, w * 100 / g.measureText(s).width); g.scale(q, q); g.fillText(s, 0, 0); g.restore(); };
// Every one is drawn in a circle of radius 1. The mood is '', win or sad.
const FACE = {
  '': (g, m, t) => { eyes(g, t); mouth(g, m); },
  smile: (g, m, t) => { eyes(g, t); g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 0.06; g.beginPath(); g.moveTo(-0.42, 0.12); g.quadraticCurveTo(0, 0.24, 0.42, 0.12); g.quadraticCurveTo(0.3, 0.6, 0, 0.6); g.quadraticCurveTo(-0.3, 0.6, -0.42, 0.12); g.fill(); g.stroke(); for (const x of [-0.2, 0, 0.2]) line(g, [x, 0.2, x, 0.54], 0.03); if (m === 'sad') both(e => dot(g, e * 0.34, 0.08, 0.05, '#4fb7ff')); },
  shades: (g, m) => { line(g, [-0.8, -0.22, 0.8, -0.22], 0.08); both(e => { g.fillStyle = INK; g.beginPath(); g.roundRect(e * 0.36 - 0.28, -0.26, 0.56, 0.36, [0.04, 0.04, 0.18, 0.18]); g.fill(); line(g, [e * 0.36 - 0.14, -0.04, e * 0.36 - 0.02, -0.18], 0.05, '#8fa3c4'); }); line(g, m === 'sad' ? [-0.18, 0.44, 0, 0.3, 0.2, 0.44] : [-0.16, 0.36, 0.08, 0.42, 0.26, 0.28]); },
  tired: (g, m, t) => { both(e => { dot(g, e * 0.3, -0.06, 0.2, '#fff'); dot(g, e * 0.3, 0, 0.09); g.fillStyle = '#c3bccb'; g.beginPath(); g.arc(e * 0.3, -0.06, 0.21, Math.PI, TAU); g.fill(); line(g, [e * 0.3 - 0.22, -0.06, e * 0.3 + 0.22, -0.06], 0.05); line(g, [e * 0.3 - 0.16, 0.22, e * 0.3, 0.3, e * 0.3 + 0.16, 0.22], 0.04, '#8b7f99'); }); line(g, [-0.16, 0.48, 0, m === 'win' ? 0.54 : 0.44, 0.16, 0.48]); },
  tache: (g, m, t) => { eyes(g, t, 0.09, -0.2); both(e => line(g, [e * 0.42, -0.46, e * 0.18, -0.4], 0.1)); g.fillStyle = '#3a2313'; both(e => { g.beginPath(); g.moveTo(0, 0.16); g.bezierCurveTo(e * 0.2, 0.02, e * 0.42, 0.2, e * 0.66, 0.08); g.bezierCurveTo(e * 0.6, 0.48, e * 0.14, 0.48, 0, 0.26); g.fill(); }); if (m === 'win') mouth(g, m, 0.46, 0.13); },
  one: (g, m, t) => { dot(g, 0, -0.12, 0.42); dot(g, 0, -0.12, 0.36, '#fff'); const x = Math.sin(t * 0.8) * 0.1; dot(g, x, -0.1, 0.2, '#3f9be0'); dot(g, x, -0.1, 0.1); dot(g, x + 0.06, -0.16, 0.04, '#fff'); mouth(g, m, 0.5, 0.18); },
  love: (g, m, t) => { const b = 0.19 + Math.sin(t * 6) * 0.02; both(e => heart(g, e * 0.32, -0.12, b, '#ff2f5f')); mouth(g, m === 'sad' ? m : 'win', 0.3, 0.24); },
  clown: (g, m, t) => { both(e => { g.fillStyle = '#3f8bff'; g.beginPath(); g.ellipse(e * 0.32, -0.2, 0.14, 0.3, 0, 0, TAU); g.fill(); }); eyes(g, t, 0.09, -0.18, 0.32); g.fillStyle = '#e8202f'; g.beginPath(); g.ellipse(0, 0.42, 0.44, 0.2, 0, 0, TAU); g.fill(); line(g, m === 'sad' ? [-0.3, 0.5, 0, 0.3, 0.3, 0.5] : [-0.3, 0.36, 0, 0.56, 0.3, 0.36], 0.05, '#fff'); dot(g, 0, 0.06, 0.19, '#ff2334'); dot(g, -0.06, 0, 0.05, '#ffb3b8'); },
  fangs: (g, m) => { both(e => { g.save(); g.translate(e * 0.3, -0.1); g.rotate(e * 0.3); dot(g, 0, 0, 0.13, '#d3122b'); dot(g, 0, 0, 0.05); line(g, [-0.2, -0.18, 0.2, -0.18], 0.08); g.restore(); }); line(g, [-0.34, 0.26, 0, m === 'sad' ? 0.14 : 0.38, 0.34, 0.26]); g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 0.03; both(e => { g.beginPath(); g.moveTo(e * 0.26, 0.3); g.lineTo(e * 0.18, 0.52); g.lineTo(e * 0.1, 0.32); g.fill(); g.stroke(); }); },
  cat: (g, m, t) => { eyes(g, t, 0.1, -0.14, 0.34); g.fillStyle = '#ff8fab'; g.beginPath(); g.moveTo(-0.1, 0.08); g.lineTo(0.1, 0.08); g.lineTo(0, 0.2); g.fill(); both(e => { line(g, [0, 0.2, e * 0.04, 0.4, e * 0.24, 0.3], 0.05); for (const y of [-0.06, 0.04, 0.14]) line(g, [e * 0.42, 0.18 + y * 0.4, e * 0.84, 0.14 + y * 1.6], 0.03); }); if (m === 'win') mouth(g, m, 0.46, 0.1); },
  px: (g, m) => { g.fillStyle = INK; const u = 0.125, on = m === 'sad' ? [[-2, 3], [-1, 2], [0, 2], [1, 2], [2, 3]] : [[-3, 2], [-2, 3], [-1, 3], [0, 3], [1, 3], [2, 3], [3, 2]]; for (const [x, y] of [[-2, -2], [-2, -1], [2, -2], [2, -1], ...on]) g.fillRect((x - 0.5) * u * 1.3, (y - 0.5) * u * 1.3, u * 1.31, u * 1.31); },
  wait: (g, m, t) => { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, k = ((i / 10 - t * 0.9) % 1 + 1) % 1; dot(g, Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0.08, `rgba(23,23,29,${0.12 + k * 0.85})`); } },
  crash: (g, m) => { g.fillStyle = '#1767c9'; g.beginPath(); g.arc(0, 0, 0.99, 0, TAU); g.fill(); words(g, m === 'win' ? ':)' : ':(', -0.3, -0.2, 0.7, '#fff'); for (const [y, w] of [[0.24, 1.1], [0.38, 0.9]]) { g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(-0.55, y, w, 0.06); } words(g, '0% complete', -0.18, 0.62, 0.14, '#fff', 0.8); },
  money: (g, m, t) => { both(e => words(g, '$', e * 0.3, -0.12, 0.56, '#1c8f45')); mouth(g, m === 'sad' ? m : 'win', 0.34, 0.26); g.fillStyle = '#ffd23f'; g.fillRect(-0.05, 0.3, 0.12, 0.1); },
  self: (g, m, t) => { g.save(); g.translate(0.02, 0.02); g.rotate(-0.05); line(g, [-0.42, -0.3, -0.36, -0.1, -0.22, -0.28], 0.06); dot(g, 0.3, -0.2, 0.13, 'rgba(23,23,29,.18)'); line(g, [0.16, -0.22, 0.32, -0.34, 0.44, -0.16, 0.28, -0.08, 0.18, -0.2], 0.05); line(g, [0.02, -0.1, -0.1, 0.12, 0.06, 0.14], 0.05); line(g, [-0.36, 0.42, -0.12, 0.3, 0.04, 0.46, 0.4, 0.28], 0.07); g.restore(); },
  num: g => words(g, you.number, 0, 0.02, 0.62, INK, 1.55),
};
// The mark: a stripe over the top of your head and an arrow between the eyes. It glows, and more so when you are on a roll.
export function mark(g, lit = 0, t = performance.now() / 1000) {
  const p = 0.5 + Math.sin(t * 2.2) * 0.5, m = g.getTransform(), k = Math.hypot(m.a, m.b); g.save(); g.beginPath(); g.moveTo(-0.1, -0.96); g.lineTo(0.1, -0.96); g.lineTo(0.1, -0.52); g.lineTo(0.25, -0.52); g.lineTo(0, -0.2); g.lineTo(-0.25, -0.52); g.lineTo(-0.1, -0.52); g.closePath();
  g.lineJoin = 'round'; g.lineWidth = 0.05; g.shadowColor = lit > 0.3 ? '#9fe8ff' : '#2fb4ff'; g.shadowBlur = k * (0.12 + p * 0.1 + Math.min(1, lit) * 0.3); const c = g.createLinearGradient(0, -0.96, 0, -0.2); c.addColorStop(0, lit > 0.3 ? '#d8f6ff' : '#5cc6ff'); c.addColorStop(1, lit > 0.3 ? '#8fe0ff' : '#1a8df0'); g.fillStyle = g.strokeStyle = c; g.fill(); if (lit > 0.3) g.fill(); g.stroke(); g.restore();
}
export const FACES = Object.keys(FACE).filter(Boolean);
// What is on the front of the button: a circle at x, y.
export function face(g, x, y, r, mood = '', kind) {
  if (!(r > 0)) return; const mine = kind === undefined; if (mine) kind = you.on && you.photo ? 'photo' : worn.face || '';
  g.save(); g.translate(x, y);
  if (kind === 'photo') { g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip(); if (mood === 'sad') g.rotate(-0.16); g.drawImage(you.photo, -r, -r, r * 2, r * 2); }
  else { g.scale(r, r); (FACE[kind.replace(/^f_/, '')] || FACE[''])(g, mood, reduced() ? 1 : performance.now() / 1000); }
  g.restore(); if (mine) forehead(g, x, y, r);
}
function forehead(g, x, y, r) { if (!you.mark) return; g.save(); g.translate(x, y); g.scale(r, r); g.beginPath(); g.arc(0, 0, 1.02, 0, TAU); g.clip(); mark(g, you.lit); g.restore(); }
// Somebody else to be. The number is how far the top of them is above the top of the button, for hats.
export const BODY = { frill: 0.11, drum: 0.22, rosette: 0.39, bell: 0.52, mini: 0.05, mini0: 0.05, rock: 0.02, toast: 0.14, egg: 0.2, cart: 0.24, mug: 0.44, memo: 0.02, pickle: 0.12, sunset: 0.05, puffer: 0.05, tire: 0.32, telly: 0, disco: 0.04, posh: 0, frame: 0.4, cash: 0.5, hole: 0.3 };
export const ready = b => !b || ['', '_win', '_walk', '_head'].map(p => want(`me_${b}${p}`)).every(Boolean);
// Only the head: for driving, digging, and anything else done sitting down.
export function head(g, x, y, r, mood = '') {
  const b = you.body, n = b && `me_${b}_head`;
  if (b && want(n)) { const q = r / (1 + BODY[b] * 0.6), size = q / WIDE; if (b === 'hole') bend(g, x, y, size * 0.32, size * 0.95); put(g, n, x, y + size * 0.074, size); if (b !== 'hole') face(g, x, y, q * 0.93, mood); else forehead(g, x, y, q * 0.93); return hat(g, x, y - hatRise(BODY[b]) * q, q * 1.08, 0, 0.95, b !== 'hole'); }
  g.save(); const s = g.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r); s.addColorStop(0, '#fff'); s.addColorStop(0.75, '#f1f2f5'); s.addColorStop(1, '#c3c8d2');
  g.fillStyle = you.nice ? '#7d838f' : '#000'; g.beginPath(); g.arc(x, y, r * 1.14, 0, TAU); g.fill(); g.fillStyle = you.nice ? s : '#fff'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.restore();
  face(g, x, y, r * 0.93, mood); hat(g, x, y - hatRise(0) * r, r, 0, 0.92);
}
// The whole of you, standing on y. `size` is how big the picture is; you are about nine tenths of it tall.
const UP = 0.402, WIDE = 0.222;              // how far the feet are below the middle of the picture, and the size of the front
// Start at the arms-up still when the sheet arrives. Each canvas has its own clock.
const dancing = new WeakMap();
function winFrame(g, key) {
  const now = performance.now();
  let dance = dancing.get(g);
  if (dance?.key !== key || now - dance.last > 250) {
    dance = { key, start: now };
    dancing.set(g, dance);
  }
  dance.last = now;
  return Math.floor((now - dance.start) / 72) % 12;
}

export function drawYou(g, x, y, size, mood = '', step = 0, body = you.body) {
  const calm = reduced();
  if (calm) step = 0;
  let cy = y - size * (UP + 0.074);
  const key = body ? 'me_' + body : !you.nice ? 'quiet' : you.hd ? 'hd_you' : 'you';
  const win = mood === 'win';
  const im = body === you.body && (win ? cheers[key] && loop('win', 'win_' + key) : sheet('body', key));
  if (!win || !im) dancing.delete(g);
  if (im) {
    // The bridge passes time in 190 ms units. Each walk lasts 600 ms.
    const i = win ? winFrame(g, key) : step ? 12 + Math.floor(step * 3.8) % 12 : Math.floor(performance.now() / 180) % 12;
    const [dx, dy, tilt] = frame(g, im, key, i, x, y - size * UP, size, win ? cheers[key] : undefined), r = size * WIDE;
    g.save(); g.translate(x + dx, cy + dy); g.rotate(tilt);
    face(g, 0, 0, r * 0.93, mood);
    hat(g, 0, -hatRise(BODY[body] || 0) * r, r * 1.08, 0, 0.95);
    g.restore();
    return;
  }
  const pose = mood === 'win' ? 'you_win' : step && Math.floor(step * 2) % 2 ? 'you_walk' : 'you', good = you.hd ? 'hd/' + pose : '', n = good && want(good) ? good : pose, r = size * WIDE, me = body && `me_${body}${pose.slice(3)}`, up = me && want(me) ? BODY[body] : 0;
  if (me && want(me)) { if (body === 'hole') { if (!calm) cy -= Math.sin(performance.now() / 700) * size * 0.02; if (step) bend(g, x, cy, size * 0.32, size * 0.95); } put(g, me, x, cy + size * 0.074, size); }
  else if (you.nice && want(n)) put(g, n, x, y - size * UP, size);
  else {
    g.save(); g.strokeStyle = '#fff'; g.lineWidth = Math.max(2, size * 0.035); g.lineCap = 'round'; g.beginPath(); const s = pose === 'you_walk' ? 0.05 : 0;
    for (const e of [-1, 1]) { g.moveTo(x + e * size * 0.1, cy + r * 0.8); g.lineTo(x + e * size * (0.11 + s), y); g.lineTo(x + e * size * (0.16 + s), y); const u = mood === 'win' ? -0.16 : 0.1; g.moveTo(x + e * r * 0.95, cy); g.lineTo(x + e * size * 0.33, cy + size * u); } g.stroke(); dot(g, x, cy, r * 1.08, '#fff'); g.restore();
  }
  if (body !== 'hole') face(g, x, cy, r * 0.93, mood); else forehead(g, x, cy, r * 0.93); hat(g, x, cy - hatRise(up) * r, r * 1.08, 0, 0.95, body !== 'hole');
}
// ---- your picture. It is kept next to the save, on this device, and goes nowhere ----
const SPOT = 'number-go-up-face', SIDE = 256;
const square = () => { const c = document.createElement('canvas'); c.width = c.height = SIDE; return c; };
export const recall = () => new Promise(done => { let u = ''; try { u = localStorage.getItem(SPOT) || ''; } catch { /* private mode */ } if (!/^data:image\/(webp|jpeg|png);base64,/.test(u)) return done(false); const im = new Image(); im.onload = () => { const c = square(); c.getContext('2d').drawImage(im, 0, 0, SIDE, SIDE); you.photo = c; done(true); }; im.onerror = () => done(false); im.src = u; });
export const forget = () => { you.photo = null; try { localStorage.removeItem(SPOT); } catch { /* nothing to forget */ } };
export async function open(file) {              // a picture that is ready to be moved about, no bigger than it needs to be
  const u = URL.createObjectURL(file), im = new Image(); try { await new Promise((ok, no) => { im.onload = ok; im.onerror = no; im.src = u; }); } finally { setTimeout(() => URL.revokeObjectURL(u), 1000); }
  const k = Math.min(1, 1024 / Math.min(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); if (!c.width || !c.height) throw new Error('no size'); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c;
}
// x and y say which part is in the middle (0 to 1), zoom how close. Nothing outside the picture is ever shown.
export function crop(im, at) {
  const side = Math.min(im.width, im.height) / at.zoom, half = [side / 2 / im.width, side / 2 / im.height]; at.x = Math.max(half[0], Math.min(1 - half[0], at.x)); at.y = Math.max(half[1], Math.min(1 - half[1], at.y));
  const c = square(), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.fillStyle = '#fff'; g.fillRect(0, 0, SIDE, SIDE); g.drawImage(im, at.x * im.width - side / 2, at.y * im.height - side / 2, side, side, 0, 0, SIDE, SIDE); you.photo = c; return side;
}
export function keep() { if (!you.photo) return false; try { let u = you.photo.toDataURL('image/webp', 0.86); if (!u.startsWith('data:image/webp')) u = you.photo.toDataURL('image/jpeg', 0.86); localStorage.setItem(SPOT, u); return true; } catch { return false; } }
