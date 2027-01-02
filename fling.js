import { tour } from './ramp.js';
import { towers } from './levels.js';
// Fling: pull back, let go, and something falls over. Break every gnome bank before you run out of birds.
import { worth, owned } from './core.js';
import { digit } from './games.js';
import { look, mix, ACCENT, face, plainInk } from './look.js';
import { makeWorld } from './bodies.js';
import { hat } from './wear.js';
import * as LOUD from './skins.js';

const TAU = Math.PI * 2, rnd = Math.random, WIDE = 9.6, SLING = { x: 2.35, y: -1.75 }, BIRD = 0.42, BANK = 0.46, PULL = 1.7, SPEED = 14, FALL = 15;
export const STUFF = { pane: { hp: 3, dense: 0.7, grey: 150 }, plank: { hp: 7.5, dense: 0.8, grey: 105 }, crate: { hp: 8, dense: 0.6, grey: 90 }, beam: { hp: 16, dense: 1.7, grey: 62 } };
// A tower for each level: rooms side by side and on top of each other, a bank in most of them.
export function plan(level, r = rnd, rank = level) {
  if (towers[level - 1]) return towers[level - 1][1].map(piece => ({ ...piece }));
  // Keep two short, breakable stacks before mixing in the tall singles.
  level = rank <= 9 ? 5 : Math.min(level, 80);
  const out = [], T = 0.36, L = 1.5, mats = level < 3 ? ['pane', 'plank'] : level < 6 ? ['pane', 'plank', 'plank'] : ['pane', 'plank', 'beam'], pick = () => mats[Math.floor(r() * mats.length)];
  const cols = level < 2 ? 1 : level < 7 || r() < 0.7 ? 2 : 1, x0 = 8.5 - (cols - 1) * 1.9; let banks = 0;
  for (let c = 0; c < cols; c++) {
    const floors = Math.min(cols === 1 && level > 6 ? 4 : 3, 1 + Math.floor(r() * (1 + level * 0.45))), x = x0 + c * 1.9; let y = 0;
    for (let f = 0; f < floors; f++) {
      const legs = pick();
      for (const e of [-1, 1]) out.push({ k: legs, x: x + e * 0.7, y: y - L / 2, w: T, h: L });
      out.push({ k: pick(), x, y: y - L - T / 2, w: 1.78, h: T });
      if (banks < 1 || r() < 0.55) { out.push({ k: 'bank', x, y: y - BANK }); banks++; }
      y -= L + T;
    }
    if (r() < 0.45) { out.push({ k: 'bank', x, y: y - BANK }); banks++; } else if (r() < 0.5) out.push({ k: 'crate', x, y: y - 0.4, w: 0.8, h: 0.8 });
  }
  return out;
}
// How to throw so that it comes down on a spot: the flat way there, if there is one.
export function aimAt(x, y, v) {
  const dx = x - SLING.x, up = SLING.y - y, d = v ** 4 - FALL * (FALL * dx * dx + 2 * up * v * v);
  return d < 0 ? null : Math.atan2(v * v - Math.sqrt(d), FALL * dx);
}
export function makeFling(api) {
  const visit = tour(towers, [5, 10, 14, 29]);
  const own = id => owned(api.s, 'f_' + id);
  let used = false;                    // the one in the air has already gone off
  let W = 360, H = 400, world, level = 0, birds, bird, pull, from, bits = [], flown, over, dust = [], tries = 0, bot = null, big = 0;
  const K = () => W / WIDE, base = () => H - Math.max(30, H * 0.15), at = (x, y) => [x * K(), base() + y * K()];
  const banks = () => world.list.filter(b => b.k === 'bank');
  function build() {
    world = makeWorld({ gravity: FALL, hit });
    for (const p of plan(level, rnd, visit.rank)) if (p.k === 'bank') world.ball(p.x, p.y, BANK, { k: 'bank', hp: 3.2, dense: 0.7, bounce: 0.2 }); else world.box(p.x, p.y, p.w, p.h, { k: p.k, hp: STUFF[p.k].hp, dense: STUFF[p.k].dense });
    birds = 4 + own('more'); bird = null; pull = from = null; flown = 0; over = 0; bits = []; dust = []; bot = null;
  }
  function hit(b, speed, by) {
    if (b.gone || !b.hp) return;
    const heavy = by.ground ? 0.75 : by.k === 'bird' ? 1.5 : Math.min(1.3, 0.5 + by.m / b.m * 0.4), pain = speed * heavy;
    if (pain < 2.4) return;
    b.hp -= pain - 1.6; if (b.hp > 0) { if (pain > 4) api.sound.click(0.25); return; }
    b.gone = true;
  }
  function smash(b) {
    world.drop(b); const [x, y] = at(b.x, b.y);
    for (let i = 0; i < (b.k === 'bank' ? 18 : 9); i++) bits.push({ k: b.k, coin: b.k === 'bank' && i % 2, x, y, vx: (rnd() - 0.5) * 330, vy: -60 - rnd() * 280, a: rnd() * TAU, va: (rnd() - 0.5) * 14, s: 0.6 + rnd() * 0.8, t: 0 });
    if (bits.length > 140) bits.splice(0, bits.length - 140);
    if (b.k === 'bank') { api.streak++; dust.push({ x, y, t: 0 }); big = 1; api.sound.crack(true); api.sound.coin(); api.win(worth(api.s) * 30 * api.mult(), x, y - 20, true); }
    else { api.sound.crack(false); api.win(worth(api.s) * (b.k === 'beam' ? 12 : 6), x, y - 10); }
  }
  function launch() {
    const len = Math.hypot(pull.x, pull.y); if (len < 0.35) { pull = null; return; }
    const v = SPEED * len / PULL; bird = world.ball(SLING.x + pull.x, SLING.y + pull.y, BIRD, { k: 'bird', dense: 2.1 * (1 + 0.3 * own('bird')), bounce: 0.35, vx: -pull.x / len * v, vy: -pull.y / len * v }); bird.free = true; used = false;
    world.wake(); birds--; flown = 0; pull = null; api.sound.twang(); trailOf = [];
  }
  let trailOf = [];
  // The bird with a plan: everything near it is thrown outward.
  function burst() {
    used = true; const [x, y] = at(bird.x, bird.y); dust.push({ x, y, t: 0 }, { x: x + 14, y: y - 10, t: 0 }, { x: x - 14, y: y - 8, t: 0 }); big = 1; api.sound.boom(); navigator.vibrate?.(30);
    for (const b of world.list) { if (b === bird) continue; const dx = b.x - bird.x, dy = b.y - bird.y, d = Math.hypot(dx, dy) || 0.1, q = 1 - Math.max(0, d - b.reach) / 2.4; if (q <= 0) continue; b.vx += dx / d * 11 * q; b.vy += (dy / d - 0.4) * 11 * q; b.va += (rnd() - 0.5) * 8 * q; if (b.hp) { b.hp -= 7 * q; if (b.hp <= 0) b.gone = true; } }
    world.wake();
  }
  const game = {
    hint: 'pull back and let go',
    get busy() { return !!bird || over > 0; },            // nothing for you to do yet
    enter() {
      const best = api.s.best.fling || 0;
      if (!world || best >= towers.length) { level = visit.open(best); build(); }
      pull = from = null; bot = null;
    },
    down(x, y) { if (bird && !used && own('boom')) return burst(); if (over || bird || !birds) return; from = [x, y]; pull = { x: 0, y: 0 }; },
    move(x, y) {
      if (!from || !pull) return; let dx = (x - from[0]) / K(), dy = (y - from[1]) / K(); const len = Math.hypot(dx, dy), k = len > PULL ? PULL / len : 1;
      pull = { x: Math.min(0.3, dx * k), y: Math.min(dy * k, -SLING.y - BIRD) };
    },
    cancel() { from = pull = null; },
    up() { if (from && pull) launch(); from = null; },
    turn(dx, dy) {                                       // arrows aim, and the space bar is a tap: see down()
      if (over || bird || !birds) return; pull ||= { x: -1.4, y: 0.5 }; const a = Math.atan2(pull.y, pull.x) + (dy || -dx) * -0.06; pull = { x: Math.cos(a) * PULL, y: Math.sin(a) * PULL };
    },
    fire() { if (bird) { if (!used && own('boom')) burst(); } else if (pull && !from) launch(); else if (!over && !bird && birds) pull = { x: -1.6, y: 0.55 }; },
    tick(dt) {
      big = Math.max(0, big - dt * 4);
      world.step(dt);
      for (const b of world.list.filter(b => b.gone)) smash(b);
      for (const b of world.list) if (b !== bird && (b.x < -2 || b.x > WIDE + 3)) { if (b.k === 'bank') smash(b); else world.drop(b); }
      if (bird) {
        flown += dt; if (flown < 1.6 && (!trailOf.length || Math.hypot(trailOf.at(-1)[0] - bird.x, trailOf.at(-1)[1] - bird.y) > 0.38)) trailOf.push([bird.x, bird.y]);
        const slow = Math.hypot(bird.vx, bird.vy) < 0.5;
        if ((flown > 1.3 && slow) || flown > 5 || bird.x < -1 || bird.x > WIDE + 1) { const [x, y] = at(bird.x, bird.y); dust.push({ x, y, t: 0 }); world.drop(bird); bird = null; }
      }
      if (!over && !banks().length) {
        over = api.s.best.fling >= towers.length ? 1.35 : 1.7; const left = birds; api.tally?.('spare', left, true); api.record('fling', level); api.say(left ? `level ${level}. ${left} ${left === 1 ? 'bird' : 'birds'} to spare` : `level ${level}`, 3000); api.sound.fanfare();
        api.win(worth(api.s) * ((25 + 15 * left) * api.mult() + (towers[level - 1] ? 48 : 0)), W * 0.5, H * 0.35, true); level = visit.won(level);
      } else if (!over && !bird && !birds && !world.awake) { visit.retry(); api.tally?.('bank0'); over = 1.7; api.streak = 0; api.say(`the banks won. level ${level} again`, 3000); api.sound.thud(); }
      if (over) { over -= dt; if (over <= 0) build(); }
      for (const o of bits) { o.t += dt * 0.9; o.vy += 900 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.a += o.va * dt; if (o.y > base() && o.vy > 0) { o.y = base(); o.vy *= -0.35; o.vx *= 0.6; } } bits = bits.filter(o => o.t < 1);
      for (const o of dust) o.t += dt * 2.5; dust = dust.filter(o => o.t < 1);
    },
    // Picks a bank, works out the throw, and gets it slightly wrong.
    bot(dt) {
      if (over || bird || !birds) { bot = null; return; }
      if (!bot) {
        const list = banks(); if (!list.length) return; const b = list[Math.floor(rnd() * list.length)], a = aimAt(b.x, b.y, SPEED) ?? 0.75, k = a + (rnd() - 0.5) * 0.12; bot = { t: 0, x: -Math.cos(k) * PULL, y: Math.sin(k) * PULL };
      }
      bot.t += dt; const q = Math.min(1, bot.t / 0.7); pull = { x: bot.x * q, y: Math.min(bot.y * q, -SLING.y - BIRD) }; from = null; if (bot.t > 1) { launch(); bot = null; }
    },
    draw(g) {
      const k = K(), o = { W, H, k, at, base: base(), world, bird, birds, pull, bits, dust, trail: trailOf, SLING, BIRD, BANK, PULL, SPEED, FALL, big, over, far: own('line'), no: own('no') };
      const label = () => {
        const name = towers[level - 1]?.[0];
        g.save(); g.textAlign = 'right'; g.textBaseline = 'middle';
        g.lineWidth = 4; g.lineJoin = 'round'; g.strokeStyle = '#28323a'; g.fillStyle = '#fff';
        const write = (text, x, limit) => {
          if (look.n) g.strokeText(text, x, 45, limit);
          g.fillText(text, x, 45, limit);
        };
        g.font = face(look.n ? 21 : 18);
        write(`level ${level}`, W - 14, 86);
        if (name && !over && W >= 320 && base() - 6.5 * k >= 65) {
          g.font = `600 15px ${look.font}`;
          write(name, W - 118, W - 158);
        }
        g.restore();
      };
      if (look.n) { LOUD.fling(g, o); return label(); }
      g.fillStyle = '#fff'; g.fillRect(0, base(), W, 2);
      for (const b of world.list) {
        const [x, y] = at(b.x, b.y); g.save(); g.translate(x, y); g.rotate(b.a);
        if (b.r) { g.fillStyle = b.k === 'bank' ? plainInk(ACCENT.fling, '#ccc') : '#fff'; g.beginPath(); g.arc(0, 0, b.r * k, 0, TAU); g.fill(); if (b.k === 'bank') { g.fillStyle = '#000'; g.fillRect(-b.r * k * 0.4, -b.r * k * 0.55, b.r * k * 0.8, 3); } hat(g, 0, 0, b.r * k); }
        else { g.fillStyle = mix('#ffffff', STUFF[b.k].grey); g.fillRect(-b.w * k / 2 + 0.5, -b.h * k / 2 + 0.5, b.w * k - 1, b.h * k - 1); } g.restore();
      }
      const [sx, sy] = at(SLING.x, SLING.y); g.fillStyle = '#777'; g.fillRect(sx - 2, sy, 4, base() - sy);
      if (!bird && birds) { const p = pull || { x: 0, y: 0 }, [x, y] = at(SLING.x + p.x, SLING.y + p.y); g.strokeStyle = '#777'; g.lineWidth = 3; g.beginPath(); g.moveTo(sx, sy); g.lineTo(x, y); g.stroke(); path(g, o); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, BIRD * k, 0, TAU); g.fill(); hat(g, x, y, BIRD * k); }
      if (own('no')) { g.fillStyle = '#999'; g.beginPath(); g.arc(W - 16, base() - 9, 7, 0, TAU); g.fill(); digit(g, 'no', W - 16, base() - 28, 14, '#999'); }
      for (let i = 0; i < birds - (bird ? 0 : 1); i++) { g.fillStyle = '#999'; g.beginPath(); g.arc(14 + i * 20, base() - 9, 7, 0, TAU); g.fill(); }
      for (const b of bits) { g.globalAlpha = 1 - b.t; g.fillStyle = b.coin ? plainInk(ACCENT.fling, '#ccc') : '#aaa'; g.fillRect(b.x - 3, b.y - 3, 6, 6); } g.globalAlpha = 1;
      label();
    },
  };
  return { games: { fling: game }, resize(w, h) { W = w; H = h; } };
}
// The first stretch of where it is going to go.
export function path(g, { far, pull, SLING: s, PULL: p, SPEED: v0, FALL: f, at }) {
  if (!pull) return; const len = Math.hypot(pull.x, pull.y); if (len < 0.35) return;
  const v = v0 * len / p, vx = -pull.x / len * v, vy = -pull.y / len * v;
  for (let i = 1; i < (far ? 21 : 11); i++) { const t = i * 0.055, [x, y] = at(s.x + pull.x + vx * t, s.y + pull.y + vy * t + f * t * t / 2); g.globalAlpha = 1 - i / (far ? 22 : 12); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 3.6 - i * (far ? 0.09 : 0.18), 0, TAU); g.fill(); } g.globalAlpha = 1;
}
