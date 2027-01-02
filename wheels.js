import { tour } from './ramp.js';
import { mudPit, ground } from './dinoTown.js';
import { roadside, street, cutaway, markers } from './roadside.js';
import { routes } from './levels.js';
// Okay wheels. You, on something with wheels that should not have them. Getting there pays. So does not getting there: you are insured.
// Everything is points held apart by sticks. When it goes wrong the sticks between you and it are taken away.
// makeRun does not touch the page. x goes right and y goes down; one unit is a bit more than half of you.
import { worth, owned, extra, short } from './core.js';
import { digit } from './games.js';
import { look, ACCENT, face as type, plainInk } from './look.js';
import * as on from './guise.js';
import { head } from './you.js';
import { want, put, glow, pic } from './art.js';

const TAU = Math.PI * 2, rnd = Math.random, G = 17, STEP = 1 / 240, WR = 0.46, HR = 0.62, BASE = 1.75, CELL = 0.25;
// What each skin drives: [what it is, what it says when it gets there]
const shellClaim = { rake: 'fern comb, teeth first', weight: 'overhead nest', ball: 'seed pod, full', saw: 'serrated leaf', pit: 'mud in both seats', helmet: 'shell fragments' };
export const RIDES = {
  dino: ['a two-seat eggshell', 'still room for a second driver'],
  '': ['a shopping cart', 'made it clear across the parking lot'], fish: ['a bathtub', "fastest tub in the county"], study: ['an armchair', 'you never even stood up'], bit: ['an arcade machine', 'somebody still has a quarter on it'],
  mini: ['a field kitchen', "most of the soup's still in it"], biz: ['an office chair', 'facilities would like it back'], synth: ['a hot tub', "it's still bubbling"], drift: ['a tricycle with a spoiler', "that's a personal best for a six-year-old"], rave: ['a speaker', 'the drop was mostly downhill'], art: ['a pedestal', "please don't touch the art. it's going forty"],
};
// What the form says, for each thing that can happen to you.
export const CLAIM = { arm0: 'one arm, left', arm1: 'one arm, right', leg0: 'one leg, left', leg1: 'the other leg', rake: 'rake, to face', weight: 'piano, from above', ball: 'wrecking ball, other party', saw: 'saw, running', pit: 'pothole (entire vehicle)', ground: 'the ground', bump: 'repeat impact', helmet: 'helmet, one', quit: 'gave up' };
const LIMBS = ['arm0', 'arm1', 'leg0', 'leg1'];

// The ground is a list of heights. Nothing is put on a slope, and every hole can be jumped by somebody in a hurry.
export function makeTrack(number, r = rnd, rank = number) {
  const h = [], things = [], coins = [], pits = [], boost = []; let y = 0; const x = () => h.length * CELL, run = (l, f) => { const n = Math.round(l / CELL), y0 = y; for (let i = 1; i <= n; i++) h.push(y = y0 + f(i / n)); };
  const flat = l => run(l, () => 0), hill = (l, up) => run(l, t => -up * (1 - Math.cos(t * TAU)) / 2), slope = (l, d) => run(l, t => d * (1 - Math.cos(t * Math.PI)) / 2), line = (n, high) => { for (let i = 0; i < n; i++) coins.push({ x: x() + i * 1.3, up: high, n: 1 + Math.floor(r() * 9) }); };
  const route = routes[number - 1], level = route ? number : rank;
  const KINDS = ['rake', 'spring', 'weight', 'ball', 'saw'].slice(0, Math.min(5, 1 + level)), long = 80 + Math.min(90, level * 8), put_ = k => things.push({ k, x: x(), t: 0, lead: 2.5 + r() * 7.5 }); flat(12); let last = '';
  const jump = w => {
    flat(4); const from = x(); slope(6, 1); const low = y; run(3.4, t => -1.05 * t * t); const lip = x(); boost.push([from, lip]); for (let i = 0; i < 4; i++) coins.push({ x: lip + w * (i + 0.5) / 4, up: 2.6, n: 5 + Math.floor(r() * 5), y: low - 1 }); pits.push([lip, lip + w]); h.push(y = low + 9); run(w - CELL * 2, () => 0); y = low + 0.9; h.push(y); flat(7);
  };
  if (route) {
    for (const token of route[1].split(' ')) {
      const [part, param] = token.split('/'), n = Number(part.slice(1));
      if (+part) flat(+part);
      else if (part === 'weight') things.push({ k: part, x: x(), t: 0, lead: +param });
      else if (KINDS.includes(part)) { put_(part); if (part === 'spring') line(4, 4.2); }
      else if (part[0] === 'h') hill(n, +param);
      else if (part[0] === 's') slope(n, +param);
      else if (part[0] === 'j') jump(n);
      else if (part[0] === 'c') line(n, 1.6);
      else if (part[0] === 'b') { boost.push([x(), x() + n]); flat(n); }
    }
  } else while (x() < long) {
    const q = r(); if (q < 0.2) { line(3, 1.6); hill(9 + r() * 5, 1 + r() * (1 + Math.min(1.4, level * 0.15))); } else if (q < 0.4) slope(8 + r() * 5, 1.5 + r() * 2.5); else if (q < 0.5) slope(9, -1.2 - r()); else if (q < 0.62) for (let i = 0; i < 3; i++) hill(3.4, 0.35 + r() * 0.3);
    else if (q < 0.76 && level > 1) {                 // up a ramp, over a hole
      jump(2.4 + Math.min(2.4, level * 0.2) * r());
    } else { const k = KINDS.filter(k => k !== last)[Math.floor(r() * Math.max(1, KINDS.length - (KINDS.includes(last) ? 1 : 0)))] || KINDS[0]; last = k; flat(5); put_(k); if (k === 'spring') line(4, 4.2); flat(k === 'spring' ? 9 : 6); }
  }
  const end = x() + 5; flat(26);
  const at = v => { const i = Math.max(0, Math.min(h.length - 1.001, v / CELL)), a = Math.floor(i); return h[a] + (h[a + 1] - h[a]) * (i - a); };
  for (const o of things) o.y = at(o.x); for (const c of coins) c.y = (c.y ?? at(c.x)) - c.up; return { h, at, things, coins, pits, boost, end, level: number };
}

export function makeRun(level = 1, tell = () => {}, r = rnd, o = {}) {
  const track = makeTrack(level, r, o.rank), P = (x, y, m, rr) => ({ x, y, px: x, py: y, m, r: rr }), pts = [], sticks = [], add = p => (pts.push(p), p), tie = (a, b, k = 1, on_ = '') => { const s = { a, b, k, on: on_, l: Math.hypot(a.x - b.x, a.y - b.y) }; sticks.push(s); return s; };
  const back = add(P(3, -WR, 1, WR)), front = add(P(3 + BASE, -WR, 1, WR)), seat = add(P(3 + BASE * 0.45, -1.15, 0.5, 0.2)), top = add(P(3 + BASE * 0.42, -2.25, 0.35, HR)); back.wheel = front.wheel = true; top.head = true;
  tie(back, front); tie(back, seat); tie(front, seat); for (const q of [back, front, seat]) tie(q, top, 1, 'ride');
  // Each arm and leg is two sticks: near end on you, far end on whatever this is.
  const limb = (id, ax, ay, mx, my, ex, ey, to) => { const a = add(P(top.x + mx, top.y + my, 0.05, 0.1)), b = add(P(top.x + ex, top.y + ey, 0.05, 0.13)); a.soft = b.soft = true; return { id, a, b, ax, ay, s1: tie(top, a, 0.7, id), s2: tie(a, b, 0.7, 'x' + id), grip: { b, to, u: 0, v: 0 }, off: false }; };
  const limbs = [limb('arm0', -0.3, 0.3, 0.3, 0.75, 1.0, 0.7), limb('arm1', 0.3, 0.3, 0.55, 0.6, 1.15, 0.6), limb('leg0', -0.2, 0.5, 0.35, 1.1, 0.75, 1.6), limb('leg1', 0.2, 0.5, 0.6, 1.05, 1.0, 1.55)];
  const m = { track, pts, sticks, back, front, seat, top, limbs, on: true, gas: 0, over: 0, end: '', done: false, t: 0, claims: [], far: 3, still: 0, helmet: !!o.helmet, flash: 0, ground: 0, spin: [0, 0], speed: 0, level };
  const frame = () => { const dx = front.x - back.x, dy = front.y - back.y, l = Math.hypot(dx, dy) || 1; return { ux: dx / l, uy: dy / l, nx: dy / l, ny: -dx / l }; };        // along it, and up out of it
  { const f = frame(); for (const l of limbs) { const g = l.grip; g.u = (l.b.x - back.x) * f.ux + (l.b.y - back.y) * f.uy; g.v = (l.b.x - back.x) * f.nx + (l.b.y - back.y) * f.ny; } }
  const push = (p, vx, vy) => { p.px -= vx * STEP; p.py -= vy * STEP; }, claim = (k, p, n = 1) => { m.claims.push(k); tell('claim', { k, x: p.x, y: p.y, n }); };
  function lose(id, vx = 0, vy = 0) {                 // it comes off. It was going to anyway
    const l = limbs.find(l => l.id === id); if (!l || l.off) return false; l.off = true; sticks.splice(sticks.indexOf(l.s1), 1); push(l.a, vx, vy); push(l.b, vx * 1.3, vy * 1.2); claim(id, l.b); return true;
  }
  const loseOne = (vx, vy, list = LIMBS) => { const left = list.filter(id => !limbs.find(l => l.id === id).off); return left.length ? lose(left[Math.floor(r() * left.length)], vx, vy) : false; };
  function crash(why, vx = 0, vy = 0) {
    if (!m.on) return; m.on = false; m.over = 0.001; m.end = why; m.sticks = m.sticks; for (let i = sticks.length - 1; i >= 0; i--) if (sticks[i].on === 'ride') sticks.splice(i, 1); tie(back, seat); claim(why, top, 3); push(top, vx, vy); tell('crash', { why, x: top.x, y: top.y });
  }
  function hitHead(why, vx, vy) { if (m.helmet) { m.helmet = false; m.flash = 1; claim('helmet', top); push(top, vx * 0.3, vy * 0.3); return; } crash(why, vx, vy); }
  function ground(p) {
    const y = track.at(p.x); if (p.y + p.r < y - 0.9) return false; if (p.y > y + 0.8) { const w = p.x - p.px; p.x = p.px; p.px = p.x + w * 0.2; return true; }       // the side of a hole
    const s0 = (y - track.at(p.x - 0.12)) / 0.12, s1 = (track.at(p.x + 0.12) - y) / 0.12, s = Math.max(Math.abs(s0), Math.abs(s1)) > 3 ? (Math.abs(s0) < Math.abs(s1) ? s0 : s1) : (s0 + s1) / 2; if (Math.abs(s) > 3) return false; const l = Math.hypot(1, s), nx = s / l, ny = -1 / l, deep = (p.y - y) * -ny + p.r; if (deep <= 0) return false;
    const vx = p.x - p.px, vy = p.y - p.py, into = vx * nx + vy * ny, hard = -into / STEP; p.x += nx * deep; p.y += ny * deep; const tx = -ny, ty = nx, along = vx * tx + vy * ty, b = p.wheel ? 0.12 : 0.3;
    let keep = p.wheel ? 1 : 0.965; if (p.wheel && m.on && !m.done) { const fast = track.boost.some(([a, b]) => p.x > a && p.x < b); if (m.gas > 0 && along / STEP < (fast ? 10.5 : 8) + (o.grip || 0) * 0.5) { p.push = fast ? 2.4 : 1; } if (m.gas < 0) keep = along > 0 ? 0.984 - (o.grip || 0) * .002 : 1; if (m.gas < 0 && along / STEP > -3) p.push = -0.6; } else if (p.wheel) keep = m.done ? 0.985 : 0.997;
    const k = (p.push || 0) * (18 + 3 * (o.grip || 0)) * STEP * STEP; p.push = 0; const nv = into < 0 ? -into * b : into, tv = along * keep + k; p.px = p.x - (nx * nv + tx * tv); p.py = p.y - (ny * nv + ty * tv); p.hard = Math.max(p.hard || 0, hard); return true;
  }
  function sub() {
    m.t += STEP; const f = frame(); let down = 0;
    for (const p of pts) { let vx = p.x - p.px, vy = p.y - p.py; const v = Math.hypot(vx, vy) / STEP, q = (v > 17 ? 17 / v : 1) * (1 - (0.03 + (v > 8 && m.on ? (v - 8) * 0.12 : 0)) * STEP); vx *= q; vy *= q; p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + G * STEP * STEP; }
    for (let n = 0; n < 4; n++) for (const s of sticks) { const { a, b } = s, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6, wa = 1 / a.m, wb = 1 / b.m, q = (d - s.l) / d * s.k / (wa + wb); a.x += dx * q * wa; a.y += dy * q * wa; b.x -= dx * q * wb; b.y -= dy * q * wb; }
    if (m.on) for (const l of limbs) if (!l.off) { const g = l.grip, x = back.x + f.ux * g.u + f.nx * g.v, y = back.y + f.uy * g.u + f.ny * g.v; l.b.px = l.b.x; l.b.py = l.b.y; l.b.x = x; l.b.y = y; }
    for (const p of pts) { p.hard = 0; const was = ground(p); if (p.wheel && was) down++; }
    m.ground = down; if (m.on && !m.done) {
      const spin = ((front.y - front.py) * f.ux - (front.x - front.px) * f.uy - (back.y - back.py) * f.ux + (back.x - back.px) * f.uy) / STEP / BASE;       // turning forwards is more than nought
      if (!down) { const lean = Math.atan2(f.uy, f.ux), want_ = m.gas > 0 && lean > -0.3 ? -2.2 : m.gas < 0 && lean < 0.8 ? 2.4 : m.gas ? 0 : -lean * 1.5, a = Math.max(-1, Math.min(1, (want_ - spin) * 0.6)) * (m.gas ? 11 : 7) * STEP; push(front, -f.nx * a, -f.ny * a); push(back, f.nx * a, f.ny * a); }
      if (top.hard > 3.2 || top.hard && down === 0 && f.ny > 0.2) hitHead('ground', 0, -2); else if (top.hard && m.helmet) { m.helmet = false; claim('helmet', top); } else if (top.hard) crash('ground');
    } else if (!m.on) for (const p of pts) if (p.hard > 5.5 && (p.head || p.soft) && m.claims.filter(k => k === 'bump').length < 4 && !(p.sore > m.t)) { p.sore = m.t + 0.5; if (p.hard > 9 && r() < 0.6 && loseOne(-1 + r() * 3, -3 - r() * 3)) continue; claim('bump', p); }
  }
  // Things that were left on the road.
  function hazards(dt) {
    const v = m.speed; for (const q of track.things) {
      const d = top.x - q.x; q.t += dt; if (Math.abs(d) > 14) continue;
      if (q.k === 'rake') { if (!q.up && [back, front].some(w => Math.abs(w.x - q.x) < 0.5 && Math.abs(w.y + WR - q.y) < 0.3)) { q.up = 0.001; tell('rake', q); } if (q.up) { q.up = Math.min(1, q.up + dt * 7); if (q.up === 1 && !q.hit) { q.hit = true; if (m.on && !m.done && Math.abs(d) < 1.6 && top.y > q.y - 3.2) { claim('rake', top); m.flash = 1; if (!m.helmet) loseOne(-3, -6, ['arm0', 'arm1']); else m.helmet = false; for (const p of [top, seat]) push(p, -1.6, -1); } } } }
      else if (q.k === 'spring') { q.up = Math.max(0, (q.up || 0) - dt * 2.4); if (m.on && !q.up && [back, front].some(w => Math.abs(w.x - q.x) < 0.6 && Math.abs(w.y + WR - q.y) < 0.35)) { q.up = 1; for (const p of pts) { if (p.soft && !m.on) continue; const vy = (p.y - p.py) / STEP; push(p, 1.2, -9.4 - Math.max(0, vy)); } tell('spring', q); } }
      else if (q.k === 'weight') { if (!q.go && m.on && d > -q.lead) { q.go = 0.001; tell('weight', q); } if (q.go && !q.sunk) { q.go += dt; const y = q.fall = Math.max(0, q.go - 0.45) ** 2 * 26; if (!q.hit && m.on && !m.done && Math.abs(d) < 1.05 + HR * 0.6 && q.y - 8 + y > top.y - HR && q.y - 8 + y < top.y + 1.6) { q.hit = true; hitHead('weight', 0, 7); loseOne(4, -5); } else if (y >= 8) { q.fall = 8; q.sunk = true; tell('thump', q); } } }
      else if (q.k === 'ball') { const a = Math.sin(q.t * 1.9) * 0.95; q.bx = q.x + Math.sin(a) * 5.4; q.by = q.y - 7.4 + Math.cos(a) * 5.4; if (m.on && !m.done && Math.hypot(top.x - q.bx, top.y - q.by) < HR + 0.85) { const s = Math.cos(q.t * 1.9) > 0 ? 1 : -1; hitHead('ball', s * 11, -5); loseOne(s * 9, -6); } }
      else if (q.k === 'saw') { q.sy = q.y + 0.35 - Math.max(0, Math.sin(q.t * 1.7)) * 1.3; for (const l of limbs) if (!l.off && m.on && !m.done && Math.hypot(l.b.x - q.x, l.b.y - q.sy) < 0.95) { lose(l.id, 2 - r() * 4, -7); m.flash = 1; break; } if (m.on && !m.done && Math.hypot(top.x - q.x, top.y - q.sy) < 0.8 + HR) hitHead('saw', 3, -6); for (const w of [back, front]) if (Math.hypot(w.x - q.x, w.y - q.sy) < 0.7 + WR && w.y < q.sy) push(w, 0, -26 * dt); }
    }
  }
  let rest = 0;
  return Object.assign(m, {
    frame, crash, step(dt) {
      if (m.over > 0) m.over += dt; m.flash = Math.max(0, m.flash - dt * 3); const x0 = seat.x;
      for (rest += dt; rest >= STEP; rest -= STEP) sub(); m.speed = (front.x - front.px) / STEP; [back, front].forEach((w, i) => { m.spin[i] += (w.x - w.px) / STEP * dt / WR; });
      hazards(dt); for (const c of track.coins) if (!c.got && m.on && (Math.hypot(top.x - c.x, top.y - c.y) < 1.25 || Math.hypot(front.x - c.x, front.y - c.y) < 1)) { c.got = true; tell('coin', c); }
      if (m.on && !m.done) {
        if (seat.x > m.far) { const was = Math.floor(m.far / 10); m.far = seat.x; if (Math.floor(m.far / 10) > was) tell('far', { x: top.x, y: top.y, n: Math.floor(m.far / 10) }); }
        const p = track.pits.find(([a, b]) => front.x > a - 1 && back.x < b + 1); if (p && Math.min(back.y, front.y) > track.at(p[0] - 1) + 2.2) crash('pit');
        m.still = Math.abs(seat.x - x0) / dt < 0.25 ? m.still + dt : 0; if (m.still > 7 && m.gas > 0) crash('quit', 2, -6);
        if (m.on && seat.x > track.end) { m.done = true; m.over = 0.001; tell('done', { x: top.x, y: top.y, whole: limbs.every(l => !l.off) }); }
      }
    },
  });
}

const TOWN = { sky: ['#5cc4f2', '#e4f7ff'], hill: '#9fd6a0', near: '#6fbf6a', turf: '#58b948', dirt: '#9a6a3f', deep: '#7a4f2d' }, FORM = '#fdf6dc';
export function makeWheels(api) {
  const visit = tour(routes, [3, 5, 6]);
  let W = 360, H = 400, m = null, level = 0, held = new Map(), key = 0, keyT = 0, cam = { x: 0, y: 0 }, bits = [], paid = [], total = 0, shake = 0, form = 0, stop = 0, plan = 0, peel = 0, pinch = null;
  const own = id => owned(api.s, id), pay = () => worth(api.s) * extra(api.s, 'wh_pay') * api.mult(), K = () => Math.max(27, Math.min(46, W / 10.5, H / 10.5)), at = (x, y) => [W * 0.36 + (x - cam.x) * K(), H * 0.56 + (y - cam.y) * K()];
  const spray = (x, y, n, c) => { const [a, b] = at(x, y); for (let i = 0; i < n; i++) bits.push({ x: a, y: b, vx: (rnd() - 0.5) * 340, vy: -90 - rnd() * 260, t: 0, n: 1 + Math.floor(rnd() * 9), c, a: rnd() * 6 }); if (bits.length > 70) bits = bits.slice(-70); };
  function tell(what, o) {
    const [x, y] = o.x === undefined ? [W / 2, H / 2] : at(o.x, o.y);
    if (what === 'coin') { api.win(pay() * o.n * 1.6, x, y - 10); api.sound.note(o.n); }
    else if (what === 'far') { api.streak++; api.win(pay() * 14, x, y - 40); }
    else if (what === 'claim') { if (/^(arm|leg)/.test(o.k)) api.tally?.('limb'); if (o.k === 'rake') api.tally?.('rake'); const n = pay() * (o.k === 'bump' ? 9 : 18) * (own('wh_bone') && /arm|leg/.test(o.k) ? 2 : 1) * o.n; total += n; const l = paid.at(-1); if (l?.k === o.k) { l.n += n; l.x++; } else paid.push({ k: o.k, n, x: 1 }); api.win(n, x, y - 20, o.n > 1); spray(o.x, o.y, o.k === 'bump' ? 3 : 7, '#fff'); shake = Math.max(shake, 0.5); if (o.k === 'bump') api.sound.thud(); else if (/arm|leg/.test(o.k)) { api.sound.pop(); api.sound.crack(); } navigator.vibrate?.(20); }
    else if (what === 'crash') { api.sound.boom(); shake = 1; api.streak = Math.floor(api.streak / 2); form = 0; }
    else if (what === 'rake') { api.sound.crack(); }
    else if (what === 'spring') { api.sound.twang(); }
    else if (what === 'weight') api.sound.woosh();
    else if (what === 'thump') { api.sound.boom(); shake = 0.8; }
    else if (what === 'done') { if (o.whole) api.tally?.('whole'); api.record('wheels', level); api.win(pay() * (routes[level - 1] ? 110 + 8 * level : 150 + 12 * Math.min(20, level)) * (o.whole ? 1.5 : 1), x, y - 40, true); api.sound.fanfare(); spray(o.x, o.y, 24, '#ffd23f'); api.say(o.whole ? RIDES[look.theme]?.[1] || RIDES[''][1] : 'finished under warranty', 3200); }
  }
  const fresh = () => { peel = 0; pinch = null; m = makeRun(level, tell, rnd, { helmet: own('wh_hat'), grip: own('wh_grip'), rank: visit.rank }); paid = []; total = 0; bits = []; cam = { x: m.seat.x + 1.5, y: m.seat.y }; stop = routes[level - 1] && m.track.things.some(o => o.k === 'ball' || o.k === 'saw') ? rnd() * 3.3 : 0; };
  const leave = () => { if (m.done) level = visit.won(level); else visit.retry(); fresh(); };
  const game = {
    hint: 'hold right to go, left to brake. both tilt you',
    get busy() { return !!m && m.over > 0; },
    get run() { return m; },              // for looking at from a test
    enter() {
      const best = api.s.best.wheels || 0;
      if (!m || best >= routes.length) { level = visit.open(best); fresh(); } else if (m.over) leave();
      held.clear();
    },
    down(x, y, now, id = 0) { if (!m.on && m.over > 1.1 && corner(x, y)) { pinch = { x, y, id }; return; } if (m.over > 1.1) return leave(); held.set(id, x < W * 0.42 ? -1 : 1); },
    move(x, y, now, id = 0) { if (pinch && pinch.id === id) peel = Math.max(0, pinch.x - x, pinch.y - y) * 1.2; },
    up(id) { if (pinch && (id === undefined || pinch.id === id)) { pinch = null; peel = 0; } if (id === undefined) held.clear(); else held.delete(id); },
    turn(dx) { if (dx) { key = dx; keyT = 0.25; } else { key = 1; keyT = 0.25; } },
    fire() { if (m.over > 1.1) leave(); else { key = 1; keyT = 0.4; } },
    tick(dt) {
      keyT -= dt; m.gas = [...held.values()].at(-1) || (keyT > 0 ? key : 0); m.step(Math.min(dt, 0.05)); const f = m.on ? m.seat : m.top; cam.x += (f.x + 1.5 + (m.on ? Math.min(2.2, m.speed * 0.2) : 0) - cam.x) * Math.min(1, dt * 6);
      // Keep the hanging piano below the score while it comes into view.
      const piano = m.on && m.track.things.find(q => q.k === 'weight' && !q.sunk && q.x - f.x < 14 && q.x > f.x - 3);
      const raise = piano ? Math.max(0, Math.min(H * .2, K() * 9.2 + 58 - H * .56)) / K() : 0;
      cam.y += (f.y - raise - cam.y) * Math.min(1, dt * 7);
      shake = Math.max(0, shake - dt * 3); for (const b of bits) { b.t += dt * 1.1; b.vy += 640 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += dt * 5; } bits = bits.filter(b => b.t < 1); if (!m.on) form = Math.min(1, form + dt * 1.2);
      if (pinch) m.over = Math.min(m.over, 4); if (m.over > (m.done ? 3.2 : 5)) leave();
    },
    // It goes, and it tries to land on its wheels. It has never once looked up.
    bot(dt) {
      if (m.over) { if (m.over > 2.8) leave(); return; }
      // Rocking in a valley can keep resetting the standstill timer forever.
      if (m.mark !== Math.floor(m.far)) { m.mark = Math.floor(m.far); m.stalled = 0; }
      if ((m.stalled += dt) > 12) return m.crash('quit', 2, -6);
      if (m.t < stop || (plan -= dt) > 0) return; plan = 0.05; const f = m.frame(), lean = Math.atan2(f.uy, f.ux), x = m.seat.x, g = m.track, near = g.things.find(o => o.x > x - 0.5 && o.x < x + 7);
      if (!m.ground) { const to = Math.atan2(g.at(x + 2.4) - g.at(x + 0.6), 1.8); key = lean > to + 0.12 ? 1 : lean < to - 0.12 ? -1 : 0; }
      else if (near?.k === 'ball' && near.x > x + 2.5 && near.x < x + 5.5 && Math.abs(Math.sin(near.t * 1.9)) < 0.75) key = -1; else if (near?.k === 'saw' && near.x > x + 1.8 && near.x < x + 5 && Math.sin(near.t * 1.7) > -0.2) key = m.speed > 0.5 ? -1 : 0;
      else key = lean < -0.75 ? -1 : m.speed > 7.6 && !g.pits.some(([a]) => a > x && a < x + 14) ? 0 : 1; keyT = 0.08;
    },
    draw(g) { if (m) { g.save(); if (shake) g.translate((rnd() - 0.5) * 10 * shake, (rnd() - 0.5) * 8 * shake); scene(g); g.restore(); } },
  };
  const words = (g, t, x, y, size, c, edge, to = 'center') => { g.font = type(size); g.textAlign = to; g.textBaseline = 'middle'; if (edge) { g.lineJoin = 'round'; g.lineWidth = size * 0.22; g.strokeStyle = edge; g.strokeText(t, x, y); } g.fillStyle = c; g.fillText(t, x, y); };
  function limb(g, x0, y0, a, b, k, foot) {             // rubbery, with a glove or a shoe on the end
    const loud = look.n, line = (c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(a[0], a[1], b[0], b[1]); g.stroke(); }; if (loud) line('#17171d', k * 0.27); line(loud && look.theme === 'dino' ? '#cb9b4a' : loud ? '#f1f2f5' : '#fff', k * (loud ? 0.16 : 0.12));
    if (loud && look.theme === 'dino') {
      for (const [x, y] of [a, b]) {
        g.beginPath(); g.arc(x,y,k*.105,0,TAU); g.fillStyle='#6f432a'; g.fill();
        g.lineWidth=k*.04; g.strokeStyle='#ebca77'; g.stroke();
      }
    }
    const r = k * (foot ? 0.2 : 0.18); for (const [c, w] of loud ? [['#17171d', k * 0.05], [look.theme === 'dino' ? foot ? '#9f3923' : '#e7ba76' : foot ? '#e23b2e' : '#fff', 0]] : [['#fff', 0]]) { g.fillStyle = c; g.beginPath(); g.ellipse(b[0] + (foot ? r * 0.4 : 0), b[1], r * (foot ? 1.45 : 1) + w, r + w, 0, 0, TAU); g.fill(); }
  }
  const FRAMES = ['cart', 'fish', 'study', 'bit', 'biz', 'synth', 'drift', 'rave', 'art'];
  function ride(g, k, nice, P) {
    const f = m.frame(), [ax, ay] = at(m.back.x, m.back.y), [bx, by] = at(m.front.x, m.front.y), a = Math.atan2(f.uy, f.ux), own = look.theme === 'mini' && want('ride_mini'), n = look.theme === 'dino' ? 'wh_dino_shell' : 'wh_' + (own ? 'mini' : FRAMES.includes(look.theme) ? look.theme : 'cart');
    g.save(); g.translate((ax + bx) / 2, (ay + by) / 2); g.rotate(a); if (nice) put(g, n, 0, -k * 0.62, k * 3.05); else { g.strokeStyle = '#fff'; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-k * 1.25, -k * 1.5); g.lineTo(-k * 0.95, -k * 1.25); g.lineTo(-k * 0.75, -k * 0.35); g.lineTo(k * 0.8, -k * 0.35); g.lineTo(k * 1.05, -k * 1.15); g.lineTo(-k * 0.95, -k * 1.25); g.stroke(); } g.restore();
    for (const [x, y, s] of [[ax, ay, m.spin[0]], [bx, by, m.spin[1]]]) { g.save(); g.translate(x, y); g.rotate(s); if (nice) put(g, look.theme === 'dino' ? 'wh_dino_wheel' : own ? 'wh_mini_wheel' : 'wh_wheel', 0, 0, k * WR * 2.25); else { g.fillStyle = '#000'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, k * WR - 1.5, 0, TAU); g.fill(); g.moveTo(-k * WR, 0); g.lineTo(k * WR, 0); g.stroke(); } g.restore(); }
  }
  function scene(g) {
    const kit = on.dressed(), P = kit && on.pal(), k = K(), loud = look.n, nice = loud && want(look.theme === 'dino' ? 'wh_dino' : 'wheels'), now = performance.now(), base = H * 0.72 - cam.y * k * 0.12, T = m.track, x0 = cam.x - W * 0.36 / k - 1, x1 = cam.x + W * 0.64 / k + 1;
    const view = loud && roadside(level);
    if (view) street(g, view, W, H, k, cam, level);
    else if (kit && look.theme === 'dino') on.sky(g, W, H);
    else if (kit) { on.sky(g, W, H, H); on.sunAt(g, W * 0.8, H * 0.18, W * 0.05); on.strip(g, 'k_hills', W, base, H * 0.36, cam.x * k * 0.18); on.strip(g, 'k_bush', W, base + 26, H * 0.18, cam.x * k * 0.45); }
    else if (loud) {
      const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, TOWN.sky[0]); s.addColorStop(1, TOWN.sky[1]); g.fillStyle = s; g.fillRect(-10, -10, W + 20, H + 20);
      for (let i = 0; i < 4; i++) { const x = ((i * 167 - cam.x * k * 0.06) % (W + 200) + W + 200) % (W + 200) - 100, y = 40 + i * 47 % 120; g.fillStyle = 'rgba(255,255,255,.85)'; for (const [a, b, r] of [[-24, 4, 15], [0, -5, 22], [26, 4, 16]]) { g.beginPath(); g.arc(x + a, y + b, r, 0, TAU); g.fill(); } }
      for (const [c, q, up, w] of [[TOWN.hill, 0.18, 70, 210], [TOWN.near, 0.42, 34, 130]]) { g.fillStyle = c; g.beginPath(); g.moveTo(-10, H + 10); for (let x = -10; x <= W + 10; x += 10) { const v = (x + cam.x * k * q) / w; g.lineTo(x, base + 20 - up * (0.6 + 0.4 * Math.sin(v * 2) + 0.3 * Math.sin(v * 0.9 + 2))); } g.lineTo(W + 10, H + 10); g.fill(); }
    }
    if (view) markers(g, view, m, at, k, x0, x1);
    const land = () => { g.beginPath(); g.moveTo(...at(x0, cam.y + 30)); for (let x = Math.floor(x0 / CELL) * CELL; x <= x1 + CELL; x += CELL) g.lineTo(...at(x, T.at(x))); g.lineTo(...at(x1 + 1, cam.y + 30)); g.closePath(); };
    const [ox, oy] = at(0, 0); if (T.pits.length) for (const [a, b] of T.pits) if (b > x0 && a < x1) { const [p, q] = at(a - CELL, Math.max(T.at(a - 0.3), T.at(b + 0.3))), [p2] = at(b - CELL, 0); g.fillStyle = loud ? '#120b16' : '#000'; const s = g.createLinearGradient(0, q, 0, q + k * 3); s.addColorStop(0, look.theme === 'dino' ? '#b57442' : loud ? 'rgba(18,11,22,.55)' : '#000'); s.addColorStop(1, loud ? '#120b16' : '#000'); g.fillStyle = s; g.fillRect(p - 1, q, p2 - p + 2, H); if (nice && look.theme === 'dino') mudPit(g, p, p2, q, k, now); }
    land(); if (!view && loud) { if (kit) { (look.theme === 'dino' ? ground : on.pave)(g, 'k_road', ox, oy, k * 3, 1, 0.1); land(); } else { const s = g.createLinearGradient(0, H * 0.5, 0, H); s.addColorStop(0, TOWN.dirt); s.addColorStop(1, TOWN.deep); g.fillStyle = s; g.fill(); } } else if (!view) { g.fillStyle = '#000'; g.fill(); }
    const top = (dy, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.beginPath(); for (let x = Math.floor(x0 / CELL) * CELL, up = false; x <= x1 + CELL; x += CELL) { const pit = T.pits.some(([a, b]) => x > a - 0.05 && x < b - CELL - 0.05); const [p, q] = at(x, T.at(x)); if (pit) up = false; else if (up) g.lineTo(p, q + dy); else { g.moveTo(p, q + dy); up = true; } } g.stroke(); };
    if (view) cutaway(g, view, W, H, k, ox, oy, top);
    else if (loud) { top(5, kit ? P.edge : '#2f6e2a', 13); top(3, kit ? P.kerb : TOWN.turf, 9); top(0, 'rgba(255,255,255,.35)', 2); } else top(1.5, '#fff', 3);
    for (const [a, b] of T.boost) for (let x = a + 0.8; x < b - 1.1; x += 1.3) if (x > x0 && x < x1) { const lit = (now / 90 + 90 - x) % 6 < 2, [p, q] = at(x, T.at(x)), [p2, q2] = at(x + 0.7, T.at(x + 0.7)); g.strokeStyle = lit ? (loud ? kit ? P.hot : '#ffd23f' : plainInk(ACCENT.wheels)) : loud ? 'rgba(255,255,255,.55)' : '#555'; g.lineWidth = 6; g.beginPath(); g.moveTo(p, q + 2); g.lineTo(p2, q2 + 2); g.stroke(); }
    for (const [a] of T.pits) if (a > x0 && a - 11 < x1) { const [x, y] = at(a - 9, T.at(a - 9)); g.fillStyle = loud ? '#8a5a30' : '#777'; g.fillRect(x - 2, y - k * 1.5, 4, k * 1.5); g.save(); g.translate(x, y - k * 1.6); g.rotate(-0.06); g.fillStyle = loud ? '#ffd23f' : '#000'; g.strokeStyle = loud ? '#17171d' : '#fff'; g.lineWidth = 2; g.beginPath(); g.roundRect(-k * 0.95, -k * 0.42, k * 1.9, k * 0.84, 4); g.fill(); g.stroke(); words(g, loud && look.theme === 'dino' ? 'MUD →' : 'HOLE →', 0, 1, k * 0.42, loud ? '#17171d' : '#fff'); g.restore(); }
    // the end of it
    { const [x, y] = at(T.end, T.at(T.end)); if (x < W + 60) { for (let i = 0; i < 2; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#fff' : '#111'; g.fillRect(x + i * k * 0.3, y - k * 4.4 + j * k * 0.3, k * 0.3, k * 0.3); } g.fillStyle = loud ? (kit ? P.rail[0] : '#e23b2e') : '#fff'; g.fillRect(x - 3, y - k * 4.5, 5, k * 4.5); words(g, 'okay', x + k * 1.6, y - k * 3.2, k * 0.6, '#fff', '#000'); } }
    for (const c of T.coins) if (!c.got && c.x > x0 && c.x < x1) { const [x, y] = at(c.x, c.y + Math.sin(now / 300 + c.x) * 0.08); if (loud && want('gold')) put(g, 'g' + c.n, x, y, k * 0.95); else digit(g, c.n, x, y, k * 0.6, loud ? '#ffd23f' : plainInk(ACCENT.wheels)); }
    for (const q of T.things) thing(g, q, k, nice, loud, x0, x1);
    // you, and it
    const pt = p => at(p.x, p.y), f = m.frame(), h = pt(m.top), wrap = (l, far) => { const a = pt(l.a), b = pt(l.b), foot = l.id.startsWith('leg'); if (l.off) limb(g, a[0] + (a[0] - b[0]) * 0.8, a[1] + (a[1] - b[1]) * 0.8, a, b, k, foot); else { const c = Math.cos(tilt), s = Math.sin(tilt), u = l.ax * k * 1.3, v = l.ay * k; limb(g, h[0] + u * c - v * s, h[1] + u * s + v * c, a, b, k, foot); } };
    let tilt = m.on ? Math.atan2(f.uy, f.ux) : (m.roll = (m.roll ?? Math.atan2(f.uy, f.ux)) + (m.top.x - m.top.px) / STEP * 0.016 / HR);
    const [a0, a1, l0, l1] = m.limbs; if (m.on || a0.off) wrap(a0); if (!m.on) { wrap(l0); if (!a0.off) wrap(a0); } const body = () => { for (const l of m.on ? [l0, l1] : [l1]) wrap(l); g.save(); g.translate(...h); g.rotate(tilt); head(g, 0, 0, k * HR * 0.95, m.done ? 'win' : !m.on || m.limbs.some(l => l.off) || m.flash ? 'sad' : ''); if (nice && look.theme === 'dino') {
      g.save(); g.scale(1,-1); put(g, 'wh_dino_cap', 0, k*.34, k*(m.helmet ? 1.68 : 1.41)); g.restore();
    } else if (m.helmet) { g.strokeStyle = loud ? '#ffb01a' : '#fff'; g.lineWidth = k * 0.13; g.beginPath(); g.arc(0, 0, k * HR * 1.08, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); } g.restore(); };
    if (m.on) { body(); ride(g, k, nice, P); wrap(a1); } else { ride(g, k, nice, P); body(); wrap(a1); }
    for (const b of bits) { g.globalAlpha = Math.min(1, (1 - b.t) * 2); g.save(); g.translate(b.x, b.y); g.rotate(b.a); words(g, b.n, 0, 0, 19, loud ? (b.c === '#fff' ? '#ffd23f' : b.c) : '#fff', '#000'); g.restore(); } g.globalAlpha = 1;
    // how far, and which way the thumbs go
    const name = W >= 350 && routes[level - 1]?.[0], left = name ? 220 : 100;
    if (loud) { g.fillStyle = 'rgba(20,24,36,.8)'; g.beginPath(); g.roundRect(8, 27, left - 20, 25, 13); g.fill(); }
    g.font = type(15); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(`level ${level}`, 48, 40.5, 72);
    if (name) { g.textAlign = 'left'; g.fillText(name, 88, 40.5, 110); }
    { const l = W - left - 18, p = Math.min(1, m.far / T.end); if (l > 60) { g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.roundRect(left, 35, l, 9, 5); g.fill(); g.fillStyle = loud ? (kit ? P.hot : '#ffd23f') : '#fff'; g.beginPath(); g.roundRect(left + 2, 37, Math.max(5, (l - 4) * p), 5, 3); g.fill(); } }
    if (m.on && !m.done && m.far < 7) { const s = Math.max(15, Math.min(19, W / 21)); words(g, 'stop', W * 0.2, H - 34, s, '#fff', '#000'); words(g, 'hold to go', W * 0.72, H - 34, s, '#fff', '#000'); }
    if (!m.on && m.over > 1) claimForm(g, k);
  }
  function thing(g, q, k, nice, loud, x0, x1) {
    const shell = look.theme === 'dino';
    if (q.x < x0 - 6 || q.x > x1 + 6) return; const [x, y] = at(q.x, q.y), pen = () => { g.strokeStyle = loud ? '#2a2f3a' : '#fff'; g.lineWidth = 3; g.lineCap = 'round'; };
    if (q.k === 'rake') { const a = (q.up || 0) * 1.45; g.save(); g.translate(x, y - 2); g.rotate(a); if (nice) put(g, shell ? 'wh_dino_rake' : 'wh_rake', -k * 1.15, -k * 0.08, k * 2.9); else { pen(); g.beginPath(); g.moveTo(0, 0); g.lineTo(-k * 2.3, 0); g.moveTo(0, 0); g.lineTo(0, -k * 0.35); g.stroke(); } g.restore(); }
    else if (q.k === 'spring') { const u = 0.4 + (q.up || 0) * 1.1; if (nice) { const im = pic(shell ? 'wh_dino_spring' : 'wh_spring'); g.drawImage(im, x - k * 0.75, y - k * 1.5 * u, k * 1.5, k * 1.5 * u); } else { pen(); g.beginPath(); for (let i = 0; i <= 6; i++) g.lineTo(x + (i % 2 ? 0.4 : -0.4) * k, y - i / 6 * k * u); g.moveTo(x - k * 0.6, y - k * u); g.lineTo(x + k * 0.6, y - k * u); g.stroke(); } }
    else if (q.k === 'weight') { const [, py] = at(q.x, q.y - 8 + (q.fall || 0)); if (q.go && !q.sunk) { g.fillStyle = `rgba(0,0,0,${0.15 + (q.fall || 0) * 0.04})`; g.beginPath(); g.ellipse(x, y, k * 1.2, k * 0.22, 0, 0, TAU); g.fill(); } if (!q.go) { g.strokeStyle = loud ? '#5a4632' : '#666'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, -20); g.lineTo(x, py - k * 1.6); g.stroke(); } if (nice) put(g, shell ? 'wh_dino_weight' : 'wh_piano', x, py - k * 0.95 + (q.sunk ? k * 0.12 : 0), k * 2.7); else { pen(); g.fillStyle = '#000'; g.beginPath(); g.rect(x - k, py - k * 1.6, k * 2, k * 1.6); g.fill(); g.stroke(); words(g, '♪', x, py - k * 0.8, k, '#fff'); } }
    else if (q.k === 'ball') { const [cx, cy] = at(q.x, q.y - 7.4), [bx, by] = at(q.bx ?? q.x, q.by ?? q.y - 2); g.strokeStyle = loud ? '#2a2f3a' : '#888'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, cy - 400); g.lineTo(cx, cy); g.lineTo(bx, by); g.stroke(); if (nice) put(g, shell ? 'wh_dino_pod' : 'wh_ball', bx, by, k * 2.15); else { g.fillStyle = '#000'; pen(); g.beginPath(); g.arc(bx, by, k * 0.85, 0, TAU); g.fill(); g.stroke(); } }
    else if (q.k === 'saw') { const [, sy] = at(0, q.sy ?? q.y + 1); g.save(); g.beginPath(); g.rect(x - k * 2, y - k * 4, k * 4, k * 4 + 2); g.clip(); g.translate(x, sy); g.rotate(performance.now() / 90); if (nice) put(g, shell ? 'wh_dino_saw' : 'wh_saw', 0, 0, k * 1.95); else { g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 24; i++) g.lineTo(Math.cos(i / 24 * TAU) * k * (i % 2 ? 0.7 : 0.9), Math.sin(i / 24 * TAU) * k * (i % 2 ? 0.7 : 0.9)); g.fill(); } g.restore(); g.fillStyle = loud ? '#2a2f3a' : '#fff'; g.fillRect(x - k, y - 2, k * 2, 5); }
  }
  // The insurance. Nobody is hurt; everybody is paid.
  // The form. There's a pink copy underneath: pull the bottom corner. Whatever hit you hardest went through both.
  const ASKS = ['nearest cross street at time of landing', 'number of wheels heard rolling away', 'circle the first part of the cart to arrive', 'estimated speed of the ground', 'was the ramp there on the way to work', "where you'd like the rest of the vehicle sent"];
  const size = () => [Math.min(310, W - 24), 124 + Math.min(6, paid.length) * 21], corner = (x, y) => { const [w, h] = size(); return x > W / 2 + w / 2 - 62 && x < W / 2 + w / 2 + 16 && y > H / 2 + h / 2 - 62 && y < H / 2 + h / 2 + 16; };
  function claimForm(g, k) {
    const loud = look.n, t = Math.min(1, (m.over - 1) * 3.5), rows = paid.slice(0, 6), [w, h] = size(), x = W / 2, y = H * 0.5 + (1 - t) * (1 - t) * H, ink = loud ? '#3a2d1c' : '#fff', plain = s => `${s}px "Courier New", "DejaVu Sans Mono", monospace`;
    const worst = rows.reduce((b, c, i) => c.n / c.x > (rows[b]?.n ?? 0) / (rows[b]?.x ?? 1) ? i : b, 0), p = Math.max(20, Math.min(Math.min(w, h) - 6, peel));
    const sheet = pink => {
      const c = pink && loud ? '#8f3a5c' : ink; g.fillStyle = pink ? loud ? '#f9c3d3' : '#222' : loud ? FORM : '#000'; g.fillRect(-w / 2, -h / 2, w, h); g.strokeStyle = loud ? pink ? '#d98fa8' : '#d9c99a' : '#fff'; g.lineWidth = 2; g.strokeRect(-w / 2, -h / 2, w, h);
      g.textBaseline = 'middle'; g.fillStyle = c; g.textAlign = 'left'; g.font = '700 ' + plain(16); g.fillText('CLAIM FORM', -w / 2 + 14, -h / 2 + 21); g.textAlign = 'right'; g.font = plain(12); g.fillText(pink ? 'your copy' : 'page 1 of 40', w / 2 - 14, -h / 2 + 21); g.fillRect(-w / 2 + 14, -h / 2 + 34, w - 28, 1.5);
      rows.forEach((r, i) => { const v = -h / 2 + 50 + i * 21, tag = '+' + short(r.n); g.font = plain(13); g.textAlign = 'right'; g.fillText(tag, w / 2 - 14, v); const room = w - 40 - g.measureText(tag).width; g.textAlign = 'left'; g.fillText((look.theme === 'dino' && shellClaim[r.k] || CLAIM[r.k]) + (r.x > 1 ? ` ×${r.x}` : ''), -w / 2 + 14, v, room); });
      const v = h / 2 - 32, q = v - 30; g.font = plain(11.5); g.textAlign = 'left'; g.globalAlpha = 0.8; g.fillText(ASKS[(level + rows.length) % ASKS.length] + ':', -w / 2 + 14, q, w - 28); g.globalAlpha = 1; g.fillRect(-w / 2 + 14, v - 13, w - 28, 1.5);
      g.font = '700 ' + plain(16); g.fillText('paid', -w / 2 + 14, v + 2); g.textAlign = 'right'; g.fillText('+' + short(total), w / 2 - 14, v + 2); g.font = plain(11.5); g.textAlign = 'center'; g.fillText('tap to do it again', 0, h / 2 - 11);
      if (rows.length) { const hx = w * 0.22, hy = -h / 2 + 50 + worst * 21; g.fillStyle = loud ? '#17131f' : '#000'; g.strokeStyle = pink ? '#fff' : loud ? '#fffaf0' : '#fff'; g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, r = 8 + (i * 37 % 5) * 1.1 - (i % 2) * 3; g.lineTo(hx + Math.cos(a) * r, hy + Math.sin(a) * r * 0.85); } g.closePath(); g.fill(); g.stroke(); }
    };
    g.save(); g.translate(x, y); g.rotate(-0.025); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-w / 2 + 5, -h / 2 + 7, w, h); sheet(true);
    g.save(); g.beginPath(); g.moveTo(-w / 2 - 2, -h / 2 - 2); g.lineTo(w / 2 + 2, -h / 2 - 2); g.lineTo(w / 2 + 2, h / 2 - p); g.lineTo(w / 2 - p, h / 2 + 2); g.lineTo(-w / 2 - 2, h / 2 + 2); g.closePath(); g.clip(); sheet(false);
    if (m.over > 1.7) { g.save(); g.translate(w * 0.05, -h * 0.02); g.rotate(-0.3); g.globalAlpha = 0.75; g.strokeStyle = g.fillStyle = loud ? '#d3202a' : plainInk(ACCENT.wheels); g.lineWidth = 3; g.font = '700 ' + plain(24); g.textAlign = 'center'; g.strokeRect(-72, -20, 144, 40); g.fillText('APPROVED', 0, 1); g.restore(); }
    g.restore(); g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.moveTo(w / 2, h / 2 - p); g.lineTo(w / 2 - p, h / 2); g.lineTo(w / 2 - p - 5, h / 2 - p - 5); g.fill(); g.fillStyle = loud ? '#fff6dc' : '#333'; g.strokeStyle = loud ? '#d9c99a' : '#fff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(w / 2, h / 2 - p); g.lineTo(w / 2 - p, h / 2); g.lineTo(w / 2 - p, h / 2 - p); g.closePath(); g.fill(); g.stroke(); g.restore();
  }
  return { games: { wheels: game }, resize(a, b) { W = a; H = b; } };
}
