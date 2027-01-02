import { tour } from './ramp.js';
import { caves, cave } from './levels.js';
// Pins: the game from the advert, as promised. Pull them in the right order, get the gold to the man, keep everything else off him.
import { worth, owned, extra } from './core.js';
import { digit } from './games.js';
import { look, mix, ACCENT, face, plainInk, WARNING } from './look.js';
import * as on from './guise.js';
import { restingRex } from './quarry.js';
import { hat, inSkull, worn } from './wear.js';
import { drawYou } from './you.js';
import { want, put, pic, pixels, glow } from './art.js';

const TAU = Math.PI * 2, rnd = Math.random, WIDE = 6, TALL = 8, R = 0.13, FALL = 17, MAN = 0.62;
// Each place is walls, pins (the handle is at the first end), what is in it, and the order that works. Six across, eight down.
const LAND = m => [[0, 6.9, m - 0.75, TALL], [m + 0.75, TALL, WIDE, 6.9]];      // the ground runs down to him
const PLACES = {
  one: () => ({ walls: [[2, 0.4, 2, 3.2], [4, 0.4, 4, 3.2], ...LAND(3)], pins: [[1.5, 3.2, 4.1, 3.2]], fill: [['gold', 2.15, 1.3, 1.7, 36]], man: 3, solve: [0] }),
  two: () => ({ walls: [[0.5, 0.6, 0.5, 3], [2.5, 0.6, 2.5, 3], [3.5, 0.6, 3.5, 3], [5.5, 0.6, 5.5, 3], ...LAND(3)], pins: [[0.1, 3, 2.6, 3], [5.9, 3, 3.4, 3]], fill: [['gold', 0.65, 1.1, 1.7, 36], ['lava', 3.65, 1.1, 1.7, 34]], man: 3, solve: [0], traps: [1] }),
  over: () => ({ walls: [[2, 0.2, 2, 5], [4, 0.2, 4, 5], ...LAND(3)], pins: [[4.6, 2.4, 1.9, 2.4], [1.4, 5, 4.1, 5]], fill: [['lava', 2.15, 0.6, 1.7, 32], ['gold', 2.15, 3.1, 1.7, 36]], man: 3, solve: [1] }),
  water: () => ({ walls: [[2, 0.2, 2, 2.7], [2, 3.6, 2, 5], [4, 0.2, 4, 5], [0, 3, 2, 3.6], ...LAND(3)], pins: [[2, 1.9, 2, 3.65], [4.7, 2.3, 1.9, 2.3], [4.7, 5, 1.9, 5]], fill: [['water', 0.15, 0.9, 1.7, 42], ['gold', 2.15, 0.3, 1.7, 34], ['lava', 2.15, 3.45, 1.7, 30]], man: 3, solve: [0, 2, 1], traps: [1, 2] }),
  drain: () => ({ walls: [[2, 0.2, 2, 4], [4, 0.2, 4, 3.5], [4, 4.7, 4, 6.5], [4, 6.5, 6, 6.5], ...LAND(2.8)], pins: [[4, 2.9, 4, 4.75], [1.3, 2.2, 4.1, 2.2], [1.3, 3.75, 4, 4.7]], fill: [['gold', 2.15, 0.2, 1.7, 34], ['lava', 2.15, 2.6, 1.7, 26]], man: 2.8, solve: [0, 2, 1], traps: [1, 2] }),
  beast: () => ({ walls: [[3.6, 0.2, 3.6, 4.9], [5.6, 0.2, 5.6, 4.9], [0, 4.9, 3.6, 4.9], [5.6, 4.9, 6, 4.9], [3, 4.9, 3, 5.7], [6, 6.8, 2.15, TALL], [0, 7.2, 0.65, TALL]], pins: [[3, 5, 3, 7.8], [5.95, 4.9, 3.5, 4.9], [3, 2.6, 5.7, 2.6]], fill: [['rock', 3.74, 3.05, 1.7, 8], ['gold', 3.75, 0.7, 1.7, 36]], man: 1.4, beast: 4.7, solve: [1, 2, 0], traps: [0] }),
  roast: () => ({ walls: [[3.6, 0.6, 3.6, 4.6], [5.6, 0.6, 5.6, 4.6], [0.5, 0.6, 0.5, 3], [2.4, 0.6, 2.4, 3], [3.6, 4.6, 3, 4.6], [3, 4.6, 3, 5.4], [5.6, 4.6, 6, 4.6], [6, 7.6, 3, 7.6], [0, 6.9, 0.8, TALL], [2.3, TALL, 3, 7.6]], pins: [[3, 4.7, 3, 7.55], [0, 3, 2.5, 3], [6, 3, 3.5, 3]], fill: [['gold', 0.6, 1.1, 1.6, 36], ['lava', 3.75, 1.1, 1.7, 30]], man: 1.55, beast: 4.7, solve: [1], traps: [0] }),
};
export const FIRST = ['one', 'two', 'over', 'beast', 'water', 'roast', 'drain'];
export function place(name, flip = false) {
  const p = PLACES[name](), f = x => flip ? WIDE - x : x, line = ([a, b, c, d]) => [f(a), b, f(c), d];
  return { name, solve: p.solve, traps: p.traps || [], man: f(p.man), beast: p.beast === undefined ? null : f(p.beast), pins: p.pins.map(line),
    walls: [...p.walls.map(line), [0, 0, 0, TALL], [WIDE, 0, WIDE, TALL], [0, TALL, WIDE, TALL]], fill: p.fill.map(([k, x, y, w, n]) => [k, flip ? WIDE - x - w : x, y, w, n]) };
}
// ---- what happens in there. No drawing, so it can be tested ----
export function makeRun(p, heard = () => {}, share = 0.6, random = rnd) {
  const balls = [], pins = p.pins.map(at => ({ at, out: 0, gone: false })), puffs = [];
  for (const [k, x, y, w, n] of p.fill) { const r = k === 'rock' ? 0.27 : R, per = Math.max(1, Math.floor(w / (r * 2.04))); for (let i = 0; i < n; i++) { const row = Math.floor(i / per); balls.push({ k, r, x: x + r + (i % per) * r * 2.04 + (row % 2) * 0.03 + random() * 0.01, y: y + r + row * r * 2.02, px: 0, py: 0, a: random() * TAU, t: 0 }); } }
  for (const b of balls) { b.px = b.x; b.py = b.y; }
  const total = balls.filter(b => b.k === 'gold').length, need = Math.ceil(total * share);
  const run = { p, balls, pins, puffs, got: 0, need, total, end: '', why: '', quiet: 0, beast: p.beast === null ? null : { x: p.beast, y: 7, vy: 0, dead: 0 },
    pull(i) { if (run.end || !pins[i] || pins[i].gone) return false; pins[i].gone = true; run.quiet = 0; heard('slash'); return true; },
    step(dt) { const n = Math.max(1, Math.round(dt / (1 / 180))); for (let i = 0; i < n; i++) tick(dt / n); for (const q of pins) if (q.gone) q.out = Math.min(1, q.out + dt * 6); for (const f of puffs) f.t += dt * 1.6; for (let i = puffs.length; i--;) if (puffs[i].t >= 1) puffs.splice(i, 1); } };
  const finish = (end, why) => { if (!run.end) { run.end = end; run.why = why; } };
  const edges = [...p.walls, ...p.pins].map(([x, y, x2, y2], i) => ({
    x, y, dx: x2 - x, dy: y2 - y, pin: pins[i - p.walls.length],
    left: Math.min(x, x2), right: Math.max(x, x2), top: Math.min(y, y2), bottom: Math.max(y, y2),
  }));
  const hold = (o, r, bounce) => {                     // keeps a round thing out of the walls and the pins still in
    const min = r + 0.07;
    for (const edge of edges) {
      if (edge.pin?.gone || o.x + min < edge.left || o.x - min > edge.right || o.y + min < edge.top || o.y - min > edge.bottom) continue;
      const { x: x1, y: y1, dx, dy } = edge, q = Math.max(0, Math.min(1, ((o.x - x1) * dx + (o.y - y1) * dy) / (dx * dx + dy * dy))), ex = o.x - x1 - dx * q, ey = o.y - y1 - dy * q, d = Math.hypot(ex, ey);
      if (d < min && d > 1e-6) { o.x += ex / d * (min - d); o.y += ey / d * (min - d); bounce?.(ey / d); }
    }
  };
  const near = new Map(), CELL = 0.56;
  function tick(dt) {
    let moving = 0;
    for (const b of balls) { const vx = (b.x - b.px) * 0.998, vy = (b.y - b.py) * 0.998; b.px = b.x; b.py = b.y; b.x += Math.max(-0.1, Math.min(0.1, vx)); b.y += Math.max(-0.1, Math.min(0.1, vy + FALL * dt * dt)); }
    for (let round = 0; round < 2; round++) {
      near.clear(); for (const b of balls) { const key = Math.floor(b.x / CELL) * 64 + Math.floor(b.y / CELL); (near.get(key) || near.set(key, []).get(key)).push(b); }
      for (const [key, list] of near) for (const step of [0, 1, 63, 64, 65]) {
        const other = near.get(key + step); if (!other) continue;
        for (let i = 0; i < list.length; i++) for (let j = step ? 0 : i + 1; j < other.length; j++) {
          const a = list[i], b = other[j]; if (a.dead || b.dead) continue; const dx = b.x - a.x, dy = b.y - a.y, min = a.r + b.r, d2 = dx * dx + dy * dy;
          if (d2 >= min * min || d2 < 1e-9) continue;
          const pair = a.k + b.k;
          if (pair === 'lavawater' || pair === 'waterlava') { a.dead = b.dead = true; puffs.push({ k: 'steam', x: a.x, y: a.y, t: 0 }); heard('hiss'); continue; }
          if (pair === 'lavagold' || pair === 'goldlava') { const g = a.k === 'gold' ? a : b; g.dead = true; puffs.push({ k: 'burn', x: g.x, y: g.y, t: 0 }); heard('hiss'); continue; }
          const d = Math.sqrt(d2), push = (min - d) / d * 0.5, heavy = a.r > b.r ? 0.15 : b.r > a.r ? 0.85 : 0.5; a.x -= dx * push * 2 * heavy; a.y -= dy * push * 2 * heavy; b.x += dx * push * 2 * (1 - heavy); b.y += dy * push * 2 * (1 - heavy);
        }
      }
      for (const b of balls) hold(b, b.r);
    }
    const m = p.man, c = run.beast;
    for (const b of balls) {
      const vx = b.x - b.px, vy = b.y - b.py; if (Math.hypot(vx, vy) > 0.35 * dt) moving++; b.a += vx / b.r;
      if (b.dead) continue;
      if (Math.hypot(b.x - m, b.y - (TALL - MAN)) < MAN + b.r) {
        if (b.k === 'gold') { b.dead = true; run.got++; heard('coin'); if (run.got >= need) finish('win', 'saved'); } else if (b.k === 'lava') finish('lose', 'that was lava'); else if (b.k === 'rock') finish('lose', 'that was a rock'); else { b.dead = true; run.wet = true; }
      }
      if (c && !c.dead && b.k !== 'gold' && b.k !== 'water' && Math.hypot(b.x - c.x, b.y - c.y) < 0.5 + b.r) { c.dead = dt; heard('boom'); }
      if (b.k === 'rock' && vy < 0.4 * dt && (c ? c.dead : 1) && b.y > 6) { b.t += dt; if (b.t > 0.7) { b.dead = true; puffs.push({ k: 'dust', x: b.x, y: b.y, t: 0 }); } }
    }
    if (balls.some(b => b.dead)) balls.splice(0, balls.length, ...balls.filter(b => !b.dead));
    if (c) {
      if (c.dead) c.dead += dt; else {
        c.vy += FALL * dt; c.y += c.vy * dt; const gate = pins.some(q => !q.gone && q.at[0] === q.at[2] && (q.at[0] - c.x) * (q.at[0] - m) < 0);
        if (!gate && !run.end) c.x += Math.sign(m - c.x) * 2.1 * dt;
        hold(c, 0.5, up => { if (up < -0.5) c.vy = 0; }); if (Math.hypot(c.x - m, c.y - (TALL - MAN)) < 1) finish('lose', 'the beast got him');
      }
    }
    run.quiet = moving > 3 ? 0 : run.quiet + dt;
    if (!run.end && run.got + balls.filter(b => b.k === 'gold').length < need) finish('lose', 'the gold is gone');
    if (!run.end && pins.every(q => q.gone) && run.quiet > 1.5) finish('lose', 'gold\'s stuck up there');
  }
  return run;
}

export function makePins(api) {
  const visit = tour(caves, [1, 4, 6, 8]);
  let W = 360, H = 400, level = 0, run = null, last = -1, over = 0, ad = null, picked = -1, plan = 0, since = 9, shake = 0, hiss = 0, coins = 0, clock = 0, idle = 0;
  const own = id => owned(api.s, id), share = () => 0.6 - 0.12 * own('i_low');
  const tipped = () => own('i_hint') && !ad && !over && idle > 3 && run.quiet > 0.3 ? run.p.solve.find(i => !run.pins[i].gone) : -1;
  const K = () => Math.min(W / (WIDE + 0.9), (H - 40) / (TALL + 0.5)), X0 = () => (W - WIDE * K()) / 2, Y0 = () => H - 12 - TALL * K(), at = (x, y) => [X0() + x * K(), Y0() + y * K()];
  const heard = what => { if (what === 'coin') { if (clock - coins > 0.06) { coins = clock; api.sound.click(0.3); } } else if (what === 'hiss') { if (clock - hiss > 0.12) { hiss = clock; api.sound.splat(3); } } else api.sound[what]?.(); };
  function build() {
    let index = level - 1;
    if (index >= caves.length) {
      const end = visit.rank === 12 ? caves.length : Math.min(caves.length, 3 * visit.rank + 4);
      index = 8 + Math.floor(rnd() * (end - 8));
      if (index === last) index = index + 1 < end ? index + 1 : 8;
    }
    const room = cave(index);
    last = index;
    run = makeRun(typeof room === 'string' ? place(room, rnd() < .5) : room, heard, share()); idle = 0; over = 0; picked = -1; plan = 0; since = 9;
  }
  function advert() { ad = { t: 0, run: makeRun(place('two', rnd() < 0.5)) }; }
  function closeAd() {
    const [x, y] = [W / 2, H * 0.4]; ad = null; api.win(worth(api.s) * 60, x, y, true); api.sound.coin(); api.say('thank you for watching. you are already playing it', 4000); build();
  }
  const game = {
    hint: 'pull the pins. gold good, lava bad',
    get busy() { return over > 0 || since < 3 || !!ad; },
    enter() {
      const best = Math.floor(api.s.best.pins || 0);
      if (!run || (!best && !api.s.seen.pins) || best >= caves.length) { level = visit.open(best); ad = null; build(); }
    },
    down(x, y) {
      if (ad) { if (ad.t > 1) closeAd(); return; }
      if (over || !run) return; let best = 0.6, i = -1;
      run.pins.forEach((q, n) => { if (q.gone) return; const [x1, y1, x2, y2] = q.at, px = (x - X0()) / K(), py = (y - Y0()) / K(), dx = x2 - x1, dy = y2 - y1, t = Math.max(-0.12, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy))), d = Math.hypot(px - x1 - dx * t, py - y1 - dy * t); if (d < best) { best = d; i = n; } });
      if (run.pull(i)) { since = idle = 0; navigator.vibrate?.(12); }
    },
    turn(dx, dy) { if (!run || ad) return; const left = run.pins.map((q, i) => i).filter(i => !run.pins[i].gone); if (left.length) picked = left[(left.indexOf(picked) + (dx + dy > 0 ? 1 : left.length - 1) + (picked < 0 ? 1 : 0)) % left.length]; },
    fire() { if (ad) { if (ad.t > 1) closeAd(); } else if (run && !over && run.pull(picked)) { since = idle = 0; picked = -1; } },
    tick(dt) {
      clock += dt; since += dt; idle += dt; shake = Math.max(0, shake - dt * 3);
      if (ad) { ad.t += dt; if (ad.t > 1.9) ad.run.pull(1); ad.run.step(dt); return; }
      run.step(dt);
      if (run.end && !over) {
        over = 1.7;
        if (run.end === 'win') { api.streak++; api.record('pins', level); api.win(worth(api.s) * (110 + run.got + (caves[last][2] ? 33 * (run.p.solve.length - 1) : 0)) * extra(api.s, 'i_rich') * api.mult(), W / 2, H * 0.45, true); api.sound.fanfare(); api.say(run.wet ? 'saved and rinsed' : level % 4 === 3 ? 'only 3% of people get this far' : `level ${level}. he's loaded`, 2600); }
        else { api.tally?.('pinl'); if (!own('i_double')) api.streak = 0; shake = 1; api.sound.thud(); api.say(run.why, 2600); }
      } else if (over) { over -= dt; if (over <= 0) { if (run.end === 'win') { const pause = level % 5 === 0; level = visit.won(level); if (pause) { over = 0; return advert(); } } else { const again = run.p; run = makeRun(again, heard, share()); idle = 0; over = 0; plan = 0; picked = -1; since = 9; return; } build(); } }
    },
    bot(dt) {
      if (ad) { if (ad.t > 5) closeAd(); return; } if (over || since < 1 || (run.quiet < 0.3 && since < 5)) return; const i = run.p.solve.find(i => !run.pins[i].gone); if (i === undefined) return;
      // A rock can be still for a moment before it crumbles. Keep the gate shut until then.
      const [x, , end] = run.pins[i].at;
      if (run.beast && x === end && since < 5 && run.balls.some(b => b.k === 'rock' && b.y > 5)) return;
      if (run.pull(i)) since = 0;
    },
    draw(g) { if (!run) return; g.save(); if (shake) g.translate((rnd() - 0.5) * 10 * shake, 0); scene(g, ad ? ad.run : run); g.restore(); if (ad) return poster(g); label(g); },
  };
  const loud = () => look.n && want('pins') && want('events');
  function label(g) {
    if (level <= caves.length && Y0() > 46 && W >= 325) {
      g.font = `600 15px ${look.font}`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = '#fff'; g.fillText(caves[last][0], W / 2, 34, W - 196);
    }
    g.font = face(look.n ? 20 : 17); g.textAlign = 'right'; g.textBaseline = 'middle';
    g.fillStyle = '#fff'; g.fillText(`level ${level}`, W - 10, 34, 84);
    if (run.got || over) digit(g, `${Math.min(100, Math.round(run.got / run.need * 100))}%`, 36, 34, look.n ? 20 : 17, look.n ? '#ffe14d' : '#fff'); }
  function scene(g, run) {
    const k = K(), nice = loud(), [x0, y0] = at(0, 0), now = performance.now(), p = run.p;
    const kit = on.dressed(), P = kit && on.pal(); if (kit) on.hushed(g, W, H, 0.25); else if (look.n) { g.drawImage(pixels(`cave${Math.round(k * 10)}`, Math.ceil(WIDE * k), Math.ceil(TALL * k), (c, w, h) => { c.fillStyle = '#5b3a63'; c.fillRect(0, 0, w, h); const b = k * 0.5; for (let r = 0; r * b < h; r++) for (let i = -1; i * b * 2 < w; i++) { const v = Math.abs(Math.sin(r * 12.9 + i * 78.2) * 43758) % 1; c.fillStyle = `hsl(${288 + v * 12} 26% ${27 + v * 7}%)`; c.beginPath(); c.roundRect(i * b * 2 + (r % 2) * b + 1.5, r * b + 1.5, b * 2 - 3, b - 3, 3); c.fill(); } const s = c.createRadialGradient(w / 2, h * 0.45, 0, w / 2, h * 0.45, h * 0.7); s.addColorStop(0, 'rgba(255,190,120,.22)'); s.addColorStop(1, 'rgba(10,0,20,.55)'); c.fillStyle = s; c.fillRect(0, 0, w, h); }), x0, y0); }
    const [mx, my] = at(p.man, TALL - MAN);
    const themed = kit && nice && want('pn_grip');
    // the ones it is about
    const drawMan = () => {
      const hop = run.end === 'win' ? Math.abs(Math.sin(now / 110)) * k * 0.3 : 0, fail = run.end === 'lose';
      if (themed) {
        const x = mx + (run.end ? 0 : Math.sin(now / 40) * 0.8), y = my - hop - k * 0.14;
        const view = look.theme === 'dino' && (fail ? 'mans' : run.end === 'win' ? 'manw' : 'man0');
        const skull = inSkull(g, view, x, y, 1.58 * k, () =>
          put(g, run.end === 'win' ? 'man_win' : fail ? 'man_sad' : 'man', x, y, 1.58 * k));
        if (look.theme === 'dino') {
          const perch = worn.hat === 'shell' || worn.hat === 'roost';
          const up = perch ? (fail ? -.055 : run.end === 'win' ? .544 : .405) : (fail ? .14 : run.end === 'win' ? .566 : .463);
          if (!skull) hat(g, x + k * .49, y - k * up, k * .126);
          if (fail) { g.fillStyle = '#dfbf87aa'; for (let j = 0; j < 7; j++) { g.beginPath(); g.arc(x + k*(j-3)*.15, y+k*(.52+.04*Math.sin(j)), k*.082, 0, TAU); g.fill(); } }
        } else hat(g, x, y - 0.23 * k, 0.45 * k);
        return;
      }
      drawYou(g, mx + (!run.end ? Math.sin(now / 40) * 0.8 : 0), my + k * 0.56, k * 1.5, run.end === 'win' ? 'win' : fail ? 'sad' : '');
    };
    const rex = themed && look.theme === 'dino';
    const c = run.beast; if (!rex && c && c.dead < 0.7) { const [x, y] = at(c.x, c.y), q = 1 - c.dead / 0.7; g.save(); g.globalAlpha = q; g.translate(x, y + (1 - q) * k * 0.4); g.scale(1 + (1 - q) * 0.5, q); if (nice) put(g, 'beast', 0, Math.sin(now / 130) * k * 0.03 - k * (themed ? 0.15 : 0.05), k * 1.45); else { g.fillStyle = plainInk(ACCENT.pins, WARNING); g.beginPath(); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, d = k * (i % 2 ? 0.42 : 0.56); g.lineTo(Math.cos(a) * d, Math.sin(a) * d); } g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(0, -k * 0.05, k * 0.14, 0, TAU); g.fill(); } hat(g, 0, 0, k * 0.44); g.restore(); }
    drawMan();
    // what falls
    for (const [kind, big, dark] of [['water', '#1c86e6', '#7fd4ff'], ['lava', '#e2390c', '#ffcf3a']]) {
      const list = run.balls.filter(b => b.k === kind); if (!list.length) continue;
      if (themed) {
        // Keep a continuous blue or red bed even under unpainted miniatures.
        const im = pic('pn_' + kind);
        g.fillStyle = big;
        g.beginPath();
        for (const b of list) {
          const x = x0 + b.x * k, y = y0 + b.y * k, r = k * b.r * 1.36;
          g.moveTo(x + r, y);
          g.arc(x, y, r, 0, TAU);
        }
        g.fill();
        const opacity = look.theme === 'mini' ? 0.67 : 1;
        g.globalAlpha = opacity;
        for (const b of list) {
          const r = k * b.r;
          g.drawImage(im, x0 + b.x * k - r, y0 + b.y * k - r, 2 * r, 2 * r);
        }
        g.globalAlpha = 1;
        continue;
      }
      if (look.n) { if (kind === 'lava') for (let i = 0; i < list.length; i += 5) { const [x, y] = at(list[i].x, list[i].y); glow(g, x, y, k * 0.9, '255,110,20', 0.28); } g.fillStyle = big; g.beginPath(); for (const b of list) { const [x, y] = at(b.x, b.y); g.moveTo(x + k * b.r * 1.45, y); g.arc(x, y, k * b.r * 1.45, 0, TAU); } g.fill(); g.fillStyle = dark; g.globalAlpha = kind === 'lava' ? 0.85 : 0.5; g.beginPath(); for (const [i, b] of list.entries()) { const [x, y] = at(b.x, b.y), r = k * b.r * (kind === 'lava' ? 0.55 + 0.25 * Math.sin(now / 300 + i * 2) : 0.45); g.moveTo(x + r, y); g.arc(x - k * 0.02, y - k * 0.03, r, 0, TAU); } g.fill(); g.globalAlpha = 1; }
      else { g.fillStyle = kind === 'lava' ? plainInk(ACCENT.pins, WARNING) : '#8f8f8f'; g.beginPath(); for (const b of list) { const [x, y] = at(b.x, b.y); g.moveTo(x + k * b.r, y); g.arc(x, y, k * b.r, 0, TAU); } g.fill(); }
    }
    const loot = themed && pic('pn_loot'), heavy = themed && pic('pn_heavy');
    for (const b of run.balls) {
      if (b.k !== 'gold' && b.k !== 'rock') continue; const [x, y] = at(b.x, b.y);
      if (themed) {
        const good = b.k === 'gold', r = k * b.r;
        g.save();
        g.translate(x, y);
        if (good) {
          g.fillStyle = '#d08a16';
          g.beginPath();
          g.arc(0, 0, r * 1.04, 0, TAU);
          g.fill();
        }
        g.rotate(good ? Math.sin(b.a) * 0.47 : b.a);
        g.drawImage(good ? loot : heavy, -r, -r, 2 * r, 2 * r);
        g.restore();
      }
      else if (nice && !kit && b.k === 'gold') { b.v ??= Math.floor(rnd() * 3); g.fillStyle = 'rgba(60,20,0,.5)'; g.beginPath(); g.arc(x, y + k * 0.025, k * b.r * 1.12, 0, TAU); g.fill(); g.save(); g.translate(x, y); g.rotate(b.a); put(g, 'pn_coin' + b.v, 0, 0, k * b.r * 2.45); g.restore(); }
      else if (nice) { g.save(); g.translate(x, y); g.rotate(b.a); put(g, b.k === 'gold' ? 'gcoin' : 'boulder', 0, 0, k * b.r * (b.k === 'gold' ? 2.75 : 2.5)); g.restore(); if (b.k === 'gold') { g.fillStyle = 'rgba(255,214,60,.42)'; g.beginPath(); g.arc(x, y, k * b.r * 1.1, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(x - k * b.r * 0.4, y - k * b.r * 0.45, k * b.r * 0.2, 0, TAU); g.fill(); } }
      else if (b.k === 'gold') { g.strokeStyle = '#fff'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x - k * b.r * 0.7, y); g.lineTo(x + k * b.r * 0.7, y); g.moveTo(x, y - k * b.r * 0.7); g.lineTo(x, y + k * b.r * 0.7); g.stroke(); }
      else { g.fillStyle = mix('#8b8f98', 90); g.beginPath(); for (let i = 0; i < 7; i++) g.lineTo(x + Math.cos(b.a + i * 0.9) * k * b.r, y + Math.sin(b.a + i * 0.9) * k * b.r); g.fill(); }
    }
    if (rex && c && c.dead < 0.7) restingRex(g, ...at(c.x, c.y), k, 1 - c.dead / 0.7);
    // walls
    const lines = (w, color, dy = 0) => { g.strokeStyle = color; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); for (const [a, b, c, d] of p.walls) { const [x1, y1] = at(a, b), [x2, y2] = at(c, d); g.moveTo(x1, y1 + dy); g.lineTo(x2, y2 + dy); } g.stroke(); };
    if (nice && !kit) pipes(g, p.walls, k); else if (look.n) { const M = kit ? P.metal : ['#1d1026', '#8d93ad', '#cdd3ea']; lines(k * 0.29, M[0]); lines(k * 0.2, M[1]); lines(k * 0.07, M[2], -k * 0.04); if (kit === true && look.theme === 'study') { g.setLineDash([k * 0.14, k * 0.1]); lines(k * 0.045, '#fff6e6'); g.setLineDash([]); } } else lines(k * 0.12, '#666');
    // pins
    run.pins.forEach((q, i) => {
      if (q.out >= 1) return; const [a, b] = at(q.at[0], q.at[1]), [c, d] = at(q.at[2], q.at[3]), len = Math.hypot(c - a, d - b), slide = q.out * len; g.save(); g.globalAlpha = 1 - q.out * q.out; g.translate(a, b); g.rotate(Math.atan2(d - b, c - a)); g.translate(-slide, 0);
      const hot = i === picked || (i === tipped() && now % 700 < 450); g.lineCap = 'round';
      if (themed) {
        const r = k * 0.09;
        const finish = g.createLinearGradient(0, -r, 0, r);
        finish.addColorStop(0, '#fffdd3');
        finish.addColorStop(0.48, look.theme === 'dino' ? '#ffe6b3' : P.hot);
        finish.addColorStop(1, '#a55312');
        g.fillStyle = finish;
        g.strokeStyle = '#291329';
        g.lineWidth = 2;
        g.beginPath();
        g.roundRect(0, -r, len, r * 2, r);
        g.fill();
        g.stroke();
        put(g, 'pn_guard', Math.min(k * 0.32, len / 2), 0, k * 0.43);
        if (hot) glow(g, -k * 0.09, 0, k * 0.73, '255,255,255');
        g.translate(-k * 0.09, 0);
        if (look.theme === 'rave' || look.theme === 'mini') g.rotate(-Math.atan2(d - b, c - a));
        put(g, 'pn_grip', 0, 0, k * 0.72);
      }
      else if (nice && !kit) { const s = g.createLinearGradient(0, -k * 0.085, 0, k * 0.085); s.addColorStop(0, '#c97a00'); s.addColorStop(0.25, '#fff3b8'); s.addColorStop(0.5, '#ffb51f'); s.addColorStop(1, '#8a4300'); g.fillStyle = 'rgba(20,6,0,.55)'; g.beginPath(); g.roundRect(0, -k * 0.09, len + 2, k * 0.24, k * 0.09); g.fill(); g.fillStyle = s; g.strokeStyle = '#3a1a00'; g.lineWidth = 1.5; g.beginPath(); g.roundRect(k * 0.3, -k * 0.085, Math.max(1, len - k * 0.3), k * 0.17, [0, k * 0.085, k * 0.085, 0]); g.fill(); g.stroke(); if (hot) glow(g, -k * 0.13, 0, k * 0.75, '255,255,255', 1); put(g, 'pn_pull', 0, 0, k * 0.95); }
      else if (look.n) { const s = g.createLinearGradient(0, -k * 0.09, 0, k * 0.09); s.addColorStop(0, '#fff6c9'); s.addColorStop(0.45, '#ffc21a'); s.addColorStop(1, '#a35a00'); g.fillStyle = '#2a1400'; g.beginPath(); g.roundRect(-2, -k * 0.09 - 2, len + 4, k * 0.18 + 4, k * 0.1); g.fill(); g.fillStyle = s; g.beginPath(); g.roundRect(0, -k * 0.09, len, k * 0.18, k * 0.09); g.fill(); g.lineWidth = k * 0.15 + 4; g.strokeStyle = '#2a1400'; g.beginPath(); g.arc(-k * 0.13, 0, k * 0.2, 0, TAU); g.stroke(); g.lineWidth = k * 0.15; g.strokeStyle = hot ? '#fff' : '#ffb51a'; g.stroke(); g.lineWidth = k * 0.05; g.strokeStyle = '#fff2b0'; g.beginPath(); g.arc(-k * 0.13, 0, k * 0.22, Math.PI * 1.05, Math.PI * 1.7); g.stroke(); }
      else { g.strokeStyle = hot ? plainInk('#ffd400') : plainInk('#fff', '#ccc'); g.lineWidth = k * 0.1; g.beginPath(); g.moveTo(0, 0); g.lineTo(len, 0); g.stroke(); g.beginPath(); g.arc(-k * 0.14, 0, k * 0.17, 0, TAU); g.stroke(); }
      g.restore();
    });
    g.lineCap = 'butt'; g.lineJoin = 'miter';
    for (const f of run.puffs) { const [x, y] = at(f.x, f.y - f.t * 0.7); g.globalAlpha = (1 - f.t) * 0.5; g.fillStyle = f.k === 'burn' ? mix('#3a2a20', 60) : f.k === 'dust' ? '#a7a39b' : '#e9f3ff'; g.beginPath(); g.arc(x, y, k * (0.13 + f.t * 0.3), 0, TAU); g.fill(); } g.globalAlpha = 1;
  }
  // Steel pipe, with something bolted on wherever two of them meet.
  function pipes(g, walls, k) {
    const ends = [], each = f => { for (const [a, b, c, d] of walls) { const [x1, y1] = at(a, b), [x2, y2] = at(c, d); g.save(); g.translate(x1, y1); g.rotate(Math.atan2(y2 - y1, x2 - x1)); f(Math.hypot(x2 - x1, y2 - y1), Math.abs(x2 - x1) < 1); g.restore(); } };
    each(len => { g.fillStyle = '#161024'; g.beginPath(); g.roundRect(-k * 0.13, -k * 0.13, len + k * 0.26, k * 0.26, k * 0.13); g.fill(); });
    each((len, up) => { const s = g.createLinearGradient(0, -k * 0.1, 0, k * 0.1), c = ['#4b5670', '#aab6d2', '#ffffff', '#93a0bf', '#39425c']; [0, 0.2, 0.36, 0.6, 1].forEach((t, i) => s.addColorStop(up ? 1 - t : t, c[i])); g.fillStyle = s; g.beginPath(); g.roundRect(-k * 0.1, -k * 0.1, len + k * 0.2, k * 0.2, k * 0.1); g.fill(); });
    for (const [a, b, c, d] of walls) for (const [x, y] of [[a, b], [c, d]]) if (!ends.some(e => Math.hypot(e[0] - x, e[1] - y) < 0.3)) ends.push([x, y]);
    for (const [x, y] of ends) put(g, 'pn_collar', ...at(x, y), k * 0.36);
  }
  // An advert for the game you are playing, in the game you are playing.
  function poster(g) {
    const t = ad.t, lost = ad.run.end === 'lose', k = K(), [x, y] = at(...ad.run.pins[1].at.slice(0, 2)), q = Math.min(1, t / 1.6), bw = Math.min(W - 24, 330), cx = W / 2;
    const say = (text, px, py, size, color, thick = 6) => { g.font = `${look.n ? look.weight : 800} ${size}px ${look.font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = thick; g.strokeStyle = '#000'; g.strokeText(text, px, py); g.fillStyle = color; g.fillText(text, px, py); };
    if (!lost && want('tap')) { g.save(); g.translate(x + (1 - q) * 60, y + k * 0.15 + (1 - q) * 110); g.rotate(Math.PI); put(g, 'hand', 0, -20, 54); g.restore(); }
    say('CAN YOU SAVE HIM?', cx, 58, Math.min(30, bw / 11), '#ffe14d'); if (lost) { g.save(); g.translate(cx, H * 0.42); g.rotate(-0.14); const s = Math.min(1, (t % 100) / 3); say('FAIL', 0, 0, 74 * s, look.n ? '#ff3420' : ACCENT.pins, 10); g.restore(); say('only 1% can do this', cx, H * 0.42 + 58, 20, '#fff'); }
    if (lost) { const pulse = 1 + Math.sin(t * 6) * 0.04; g.save(); g.translate(cx, H - 46); g.scale(pulse, pulse); g.fillStyle = look.n ? '#34c234' : '#fff'; g.beginPath(); g.roundRect(-92, -25, 184, 50, 25); g.fill(); g.fillStyle = look.n ? '#fff' : '#000'; g.font = `${look.n ? look.weight : 700} 22px ${look.font}`; g.fillText('PLAY NOW', 0, 2); g.restore(); }
    g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(8, 8, 34, 20); digit(g, 'ad', 25, 18.5, 13, '#fff'); if (t > 1) digit(g, '×', W - 22, 20, 26, '#fff');
  }
  return { games: { pins: game }, resize(w, h) { W = w; H = h; } };
}
