import { volley } from './runs.js';
// Slice: fruit goes up, a finger goes through it. Three dropped or one too many bombs and the run is over.
import { worth, owned } from './core.js';
import { digit } from './games.js';
import { look, mix, ACCENT, plainInk, WARNING } from './look.js';
import { hat } from './wear.js';
import * as LOUD from './skins.js';

const TAU = Math.PI * 2, rnd = Math.random;
// What each is worth a cut, how big it is, and the colour of what comes out of it.
export const FRUIT = [
  { k: 'orange', n: 3, s: 1, juice: '#ffa21f' }, { k: 'apple', n: 4, s: 1, juice: '#f4e3a0' }, { k: 'lemon', n: 5, s: 0.9, juice: '#ffe94a' },
  { k: 'kiwi', n: 6, s: 0.85, juice: '#8fd12f' }, { k: 'melon', n: 2, s: 1.4, juice: '#ff4552' }, { k: 'coco', n: 7, s: 1.12, juice: '#ffffff' },
];
export function makeSlice(api) {
  let W = 360, H = 400, things = [], halves = [], juice = [], stains = [], trail = [], held = null, cut = 0, lost = 0, wait = 1, combo = 0, comboAt = 0, where = [0, 0], prior = 0, clock = 0, boom = 0, rest = 0, botAt = 0;
  const R = () => Math.max(20, Math.min(40, Math.min(W, H) * 0.1)), G = () => H * 1.15;
  const crosses = [], own = id => owned(api.s, 's_' + id), lives = () => 3 + own('life');
  function toss() {
    const hard = Math.min(1, cut / 80), n = 1 + Math.floor(rnd() * (1.6 + hard * 2.6)), bomb = cut > 6 && rnd() < 0.2 + hard * 0.25;
    for (let i = 0; i < n + (bomb ? 1 : 0); i++) {
      const f = i === n ? null : FRUIT[Math.floor(rnd() * FRUIT.length)], r = R() * (f ? f.s : 1.05), x = W * (0.16 + rnd() * 0.68), high = H * (0.62 + rnd() * 0.26);
      things.push({ f, r, x, y: H + r + 6, vx: (W / 2 - x) * (0.15 + rnd() * 0.45) + (rnd() - 0.5) * 40, vy: -Math.sqrt(2 * G() * high), a: rnd() * TAU, va: (rnd() - 0.5) * 5, in: i * (0.07 + rnd() * 0.12) });
    }
    if (cut >= 6 && n > 1 && rnd() < .48) volley(things.slice(-n - Number(bomb)), W, H, G(), rnd);
    wait = 1.55 - hard * 0.55 + n * 0.12;
  }
  function strike(x) {
    lost++; crosses.push({ x: Math.max(24, Math.min(W - 24, x)), t: 0 }); api.streak = 0;
    if (lost < lives()) return;
    api.say(own('sure') ? `${cut} cut. your fruit claim was denied` : `${cut} cut${cut > prior ? '. your best' : ''}`, 3000); api.sound.thud(); game.enter(); rest = 0.9;
  }
  function endCombo() {
    if (combo >= 3) { api.win(worth(api.s) * combo * combo, where[0], where[1] - 34, true); api.say(`${combo} in one go`); api.sound.coin(); }
    combo = 0;
  }
  function split(o, angle, now) {
    things.splice(things.indexOf(o), 1);
    if (!o.f) { api.tally?.('bomb'); boom = 1; api.sound.boom(); api.say(look.theme === 'dino' ? 'leave the burrs on the stem' : look.theme === 'fish' ? 'that one was a boot' : look.theme === 'mini' ? 'that one was the solvent' : 'you sliced a bomb'); combo = 0; things = things.filter(t => t.in > 0); return strike(o.x); }
    const nx = -Math.sin(angle), ny = Math.cos(angle);
    for (const e of [-1, 1]) halves.push({ f: o.f, r: o.r, x: o.x + nx * e * o.r * 0.12, y: o.y + ny * e * o.r * 0.12, vx: o.vx * 0.5 + nx * e * (70 + rnd() * 50), vy: Math.min(o.vy, 40) * 0.5 + ny * e * 70 - 60, a: angle + (e < 0 ? Math.PI : 0), va: e * (1 + rnd() * 2.5), t: 0, tail: e < 0 });
    for (let i = 0; i < 14; i++) { const d = angle + (i % 2 ? 0 : Math.PI) + (rnd() - 0.5) * 1.3, v = 60 + rnd() * 260; juice.push({ x: o.x, y: o.y, vx: Math.cos(d) * v, vy: Math.sin(d) * v - 60, r: 1.5 + rnd() * o.r * 0.13, c: o.f.juice, t: 0 }); }
    if (juice.length > 160) juice.splice(0, juice.length - 160);
    stains.push({ x: o.x, y: o.y, r: o.r * (0.9 + rnd() * 0.5), c: o.f.juice, seed: Math.floor(rnd() * 99), t: 0 }); if (stains.length > 9) stains.shift();
    combo = clock - comboAt < 0.32 ? combo + 1 : 1; comboAt = clock; where = [o.x, o.y];
    cut++; api.streak++; api.record('slice', cut); api.sound.splat(o.f.n);
    api.win(worth(api.s) * (6 + o.f.n) * (1 + 0.5 * own('ripe')) * api.mult(), o.x, o.y - o.r, o.f.n > 6);
  }
  const reach = () => 1.05 + 0.22 * own('blade');
  const game = {
    hint: 'swipe through the fruit',
    enter() { things = []; halves = []; juice = []; trail = []; crosses.length = 0; held = null; cut = 0; lost = 0; wait = 0.7; combo = 0; rest = 0; prior = api.s.best.slice || 0; },
    down(x, y) { held = [x, y]; trail = [{ x, y, t: 0 }]; },
    move(x, y) {
      const from = held; this.swing(x, y);
      // The second blade does the same on the other side, and stays off the bombs.
      if (from && own('two')) { const [x0, y0] = from, e = p => W - p; for (const o of things.filter(o => o.f && o.in <= 0)) { const dx = e(x) - e(x0), dy = y - y0, l2 = dx * dx + dy * dy; if (l2 < 9 || !things.includes(o)) continue; const q = Math.max(0, Math.min(1, ((o.x - e(x0)) * dx + (o.y - y0) * dy) / l2)); if (Math.hypot(e(x0) + dx * q - o.x, y0 + dy * q - o.y) < o.r * reach()) split(o, Math.atan2(dy, dx)); } }
    },
    swing(x, y) {
      if (!held) { held = [x, y]; return; }
      const [x0, y0] = held, dx = x - x0, dy = y - y0, len = Math.hypot(dx, dy);
      if (len < 3) return;
      if (trail.length < 2) api.sound.slash();
      held = [x, y]; trail.push({ x, y, t: 0 });
      for (const o of [...things]) {
        if (o.in > 0 || !things.includes(o)) continue;                  // a bomb took the rest with it
        const q = Math.max(0, Math.min(1, ((o.x - x0) * dx + (o.y - y0) * dy) / (len * len)));
        if (Math.hypot(x0 + dx * q - o.x, y0 + dy * q - o.y) < o.r * (o.f ? reach() : 0.8)) split(o, Math.atan2(dy, dx));
      }
    },
    up() { held = null; },
    turn() {},
    tick(dt) {
      clock += dt; rest = Math.max(0, rest - dt); boom = Math.max(0, boom - dt * 2.5);
      if (combo && clock - comboAt > 0.32) endCombo();
      if (!rest) { wait -= dt; if (wait <= 0 || (!things.length && wait > 0.45 && cut > 3)) toss(); }
      const g = G();
      for (const o of [...things]) {
        if (o.in > 0) { o.in -= dt; continue; }
        o.vy += g * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.a += o.va * dt;
        if (o.y > H + o.r + 10 && o.vy > 0) { things.splice(things.indexOf(o), 1); if (o.f) { strike(o.x); if (rest) return; } }
      }
      for (const o of halves) { o.t += dt; o.vy += g * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.a += o.va * dt; }
      halves = halves.filter(o => o.y < H + o.r * 2);
      for (const o of juice) { o.t += dt * 1.6; o.vy += g * 0.8 * dt; o.x += o.vx * dt; o.y += o.vy * dt; } juice = juice.filter(o => o.t < 1);
      for (const o of stains) o.t += dt / 5; stains = stains.filter(o => o.t < 1);
      for (const o of trail) o.t += dt * 6; trail = trail.filter(o => o.t < 1);
      for (const o of crosses) o.t += dt;
    },
    // Waits for one to slow down near the top, then cuts it, unless there is a bomb in the way.
    bot(dt) {
      botAt -= dt; if (botAt > 0) return;
      const o = things.find(t => t.f && t.in <= 0 && t.vy > -H * 0.35 && t.y < H * 0.85); if (!o) return;
      botAt = 0.24; if (things.some(t => !t.f && t.in <= 0 && Math.abs(t.y - o.y) < t.r * 2 && Math.abs(t.x - o.x) < o.r * 2 + t.r * 2)) return;
      const e = rnd() < 0.5 ? 1 : -1, k = (rnd() - 0.5) * o.r; this.down(o.x - e * o.r * 1.7, o.y - k); this.move(o.x + e * o.r * 1.7, o.y + k); this.up();
    },
    draw(g) {
      if (look.n) return LOUD.slice(g, W, H, { things, halves, juice, stains, trail, crosses, lost, cut, boom, prior, lives: lives(), two: own('two') });
      for (const o of things) {
        if (o.in > 0) continue;
        g.save(); g.translate(o.x, o.y); g.rotate(o.a * 0.3);
        g.fillStyle = o.f ? '#fff' : plainInk(ACCENT.slice, WARNING); g.beginPath(); g.arc(0, 0, o.r, 0, TAU); g.fill();
        if (o.f) digit(g, o.f.n, 0, o.r * 0.06, o.r * 1.15, '#000'); else { g.fillStyle = '#000'; g.fillRect(-o.r * 0.5, -o.r * 0.13, o.r, o.r * 0.26); } if (o.f) hat(g, 0, 0, o.r, 0, 0.85); g.restore();
      }
      for (const o of halves) { g.save(); g.translate(o.x, o.y); g.rotate(o.a); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, o.r, 0, Math.PI); g.fill(); g.restore(); }
      for (const o of juice) { g.globalAlpha = 1 - o.t; g.fillStyle = mix('#ffffff', 170); g.fillRect(o.x - o.r, o.y - o.r, o.r * 2, o.r * 2); } g.globalAlpha = 1;
      g.strokeStyle = plainInk(ACCENT.slice); g.lineCap = 'round'; for (let i = 1; i < trail.length; i++) { g.lineWidth = 7 * (1 - trail[i].t); g.beginPath(); g.moveTo(trail[i - 1].x, trail[i - 1].y); g.lineTo(trail[i].x, trail[i].y); g.stroke(); } g.lineCap = 'butt';
      if (own('two')) { g.strokeStyle = '#777'; for (let i = 1; i < trail.length; i++) { g.lineWidth = 6 * (1 - trail[i].t); g.beginPath(); g.moveTo(W - trail[i - 1].x, trail[i - 1].y); g.lineTo(W - trail[i].x, trail[i].y); g.stroke(); } }
      for (let i = 0; i < lives(); i++) digit(g, '×', W - 22 * lives() + i * 22, 44, 26, i < lost ? plainInk(ACCENT.slice, WARNING) : plainInk('#444', '#999')); digit(g, cut, 28, 44, 26, '#fff');
    },
  };
  return { games: { slice: game }, resize(w, h) { W = w; H = h; } };
}
