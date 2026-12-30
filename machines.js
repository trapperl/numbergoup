// The pinball machines that are each a different machine. pinball.js has the coin slot; this is what is under the glass.
// A table is 100 wide and 150 tall. Nothing before drawMachine touches the page. tools/blender/tables.py builds the pictures, and the places have to match.
import { PART } from './machineart.js';
import { want, pics, glow } from './art.js';
import { face as type } from './look.js';
import { head } from './you.js';
const TAU = Math.PI * 2, G = 92, R = 2.7, FAST = 215, STEP = 1 / 480, MID = 46, TH = 150, REST = 0.5, UP = -0.52, SWING = 17;

const bend = (a, b, c) => Array.from({ length: 13 }, (_, i) => { const u = i / 12, v = 1 - u; return [0, 1].map(j => a[j] * v * v + 2 * b[j] * u * v + c[j] * u * u); });       // a corner a ball can follow
// say: [the big thing happened, extra balls, one is lost, that was the last one]
export const MACHINES = {
  bit: {
    name: 'CONTINUE? 9', lanes: 'LAG', at: [[14, 46], [46, 137], [78, 46]], say: ["the dragon's down. it had a lot of balls in it", 'player 2 has joined', 'you lost a heart', 'game over. blow on it and try again'],
    build(m, k) {
      k.top([[4, 160], [4, 30], [22, 20], [25, 27], [67, 27], ...bend([70, 20], [97, 18], [97, 38]), [97, 160]]); k.lane(40);
      for (const [x, y] of [[7.5, 38], [8, 47], [7.5, 58]]) { k.wall(4, y - 7, x + 2.4, y - 1); k.wall(x + 2.4, y - 1, 4, y + 4); }
      for (const [x, y] of [[83.5, 58], [84, 68]]) { k.wall(88, y - 7, x - 2.4, y - 1); k.wall(x - 2.4, y - 1, 88, y + 4); }
      m.bricks = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { const q = { i, j, x: 23.5 + i * 9, y: 44 + j * 4.9, off: 0 }; m.bricks.push(q); k.box(q.x - 4.15, q.y - 2.1, q.x + 4.15, q.y + 2.1, { bounce: 0.5, gone: () => q.off, hit: (b, hard, x, y) => { q.off = 1; k.pay(40 + (2 - j) * 20, x, y); k.tell('brick', q); m.bits.push(...Array.from({ length: 5 }, () => ({ x: q.x, y: q.y, vx: (k.r() - 0.5) * 50, vy: -k.r() * 40, t: 0, c: j }))); } }); }
      m.bits = []; m.boss = { x: 46, y: 34, hp: 3, max: 3, hit: 0, away: 0, n: 0 }; const B = m.boss;
      B.round = k.round(46, 34, 7, { bounce: 0.7, gone: () => B.away > 0, hit: (b, hard) => { if (B.hit > 0.4) return; B.hit = 1; B.hp--; k.kick(b, B.round, 46); k.pay(300, B.x, B.y); k.tell('boss', B); if (B.hp > 0) return; B.n++; B.away = 7; k.pay(3000, B.x, B.y, true); if (m.balls.length < 2) k.more(1, B.x, B.y); B.max = Math.min(12, B.max + 1); } });
      for (const [i, x, y, n] of [[0, 26, 77, 100], [1, 65, 73, 200], [0, 45, 82, 100]]) k.bump(x, y, 5.9, n * 0.6, 'inv' + i);
      m.doors = [[13, 76, 1], [79, 84, -1]].map(([x, y, d]) => ({ x, y, d, wait: 0 }));
      k.flipper(84, 73.5, 1, 13, 0.42, -0.42, 'fl');
    },
    tick(m, k, dt) {
      const B = m.boss; B.hit = Math.max(0, B.hit - dt * 3); if (B.away > 0 && (B.away -= dt) <= 0) { B.hp = B.max; for (const q of m.bricks) q.off = 0; k.tell('back', B); }
      B.x = 46 + Math.sin(m.t * (0.6 + 0.12 * B.n)) * 13; B.round.x = B.x; for (const d of m.doors) d.wait = Math.max(0, d.wait - dt);
      for (const p of m.bits) { p.t += dt; p.vy += 160 * dt; p.x += p.vx * dt; p.y += p.vy * dt; } m.bits = m.bits.filter(p => p.t < 0.6);
    },
    each(m, k, b) { m.doors.forEach((d, i) => { if (d.wait > 0 || Math.hypot(b.x - d.x, b.y - d.y) > 3) return; const o = m.doors[1 - i], v = Math.max(75, Math.hypot(b.vx, b.vy) * 0.9); d.wait = o.wait = 0.8; b.x = o.x; b.y = o.y; b.vx = o.d * v * 0.55; b.vy = -v * 0.8; k.pay(150, o.x, o.y); k.tell('door', o); }); },
  },
  biz: {
    name: 'THE QUARTERLY', lanes: 'FAX', at: [[8, 56], [38, 80], [67, 80]], say: ['every number went up. next quarter they all have to do it again', 'two copies, stapled', 'that ball is pursuing other opportunities', "let's circle back to this table"],
    build(m, k) {
      k.top([[4, 160], ...bend([4, 34], [4, 6], [34, 6]), ...bend([66, 6], [97, 6], [97, 38]), [97, 160]]); k.lane(40); for (const x of [25, 36, 47, 58]) k.wall(x, 10, x, 20, { bounce: 0.3 });
      const START = [3, 5, 8.5, 12, 17]; m.bars = START.map((h, i) => ({ x: 17.5 + i * 11, h, to: h, wait: 0 })); m.quarter = 0;
      m.bars.forEach((q, i) => k.box(q.x - (i ? 5.5 : 4.1), 47.3, q.x + (i < 4 ? 5.5 : 4.1), 52.7, { bounce: 0.5, hit: (b, hard, x, y) => {
        if (y < 48) { b.vy = -78 - k.r() * 34; b.vx += (k.r() - 0.5) * 50; } if (q.wait > 0) return; q.wait = 0.25; q.to = Math.min(20, q.to + 3); k.pay(Math.round(q.to) * 20, q.x, 47); k.tell('bar', q);
        if (m.bars.every(z => z.to >= 20)) { m.quarter++; k.pay(5000, 40, 40, true); k.tell('big', q); m.bars.forEach((z, j) => { z.to = 2 + j; }); k.more(1, 40, 36); }
      } }));
      for (const [a, c, d] of [[12.5, 22, 31], [45, 54, 63]]) k.shape([[a, 73.5], [c, 69.5], [d, 73.5], [d, 89], [a, 89]]);
      k.shape([[88, 46], [71.5, 55], [71.5, 65.5], [74, 67], [74, 71], [73.2, 71]], false); k.wall(74, 65.8, 82, 65.8); k.shape([[82, 67], [82, 71], [82.8, 71], [88, 76]], false);
      m.seats = [[28, 94], [48, 94], [38, 63]].map(([x, y], i) => k.bump(x, y, 5.6, 100, 'seat' + i, true));
      m.copier = { x: 78, y: 69.4, held: null, t: 0, wait: 0, paper: true, lit: 0 };
      m.tube = k.path([[8, 86, 2], [8.2, 78, 4.4], [8.8, 66, 6.8], [9.5, 45, 7.5], [10, 33, 8], [15, 26.5, 8.2], [25, 24, 8.3], [60, 24, 8.3], [71, 25, 8], [77.5, 30, 7.6], [79, 40, 7.2], [78, 46, 4]]); m.tube.hot = 0;
    },
    tick(m, k, dt) {
      for (const q of m.bars) { q.h += (q.to - q.h) * Math.min(1, dt * 9); q.wait = Math.max(0, q.wait - dt); } m.tube.hot = Math.max(0, m.tube.hot - dt); const c = m.copier; c.wait = Math.max(0, c.wait - dt); c.lit = Math.max(0, c.lit - dt);
      if (c.held && (c.t -= dt) <= 0) { const b = c.held; c.held = null; b.held = false; c.wait = 1; b.vx = -20 - k.r() * 15; b.vy = 55; if (c.paper) { c.paper = false; k.pay(2000, c.x, c.y, true); k.more(1, c.x, c.y + 6, 55); } else { k.pay(200, c.x, c.y); k.tell('jam', c); } }
    },
    each(m, k, b) {
      const c = m.copier; if (!c.held && c.wait <= 0 && Math.hypot(b.x - c.x, b.y - c.y) < 3.2) { c.held = b; b.held = true; c.t = 1; c.lit = 1; b.x = c.x; b.y = c.y; b.vx = b.vy = 0; k.tell('in', c); }
      if (b.x < 12 && b.y > 78 && b.y < 87 && b.vy < -45) { b.ride = { path: m.tube, s: 0, v: Math.max(80, -b.vy), end: () => { b.vx = -30; b.vy = 25; } }; k.pay(750, b.x, b.y); k.tell('tube', b); }
    },
    spelled(m) { m.copier.paper = true; },
  },
  art: {
    name: 'UNTITLED (FLIPPERS)', order: true, lanes: 'WHY', at: [[16, 17], [24, 17], [32, 17]], say: ["the show's sold out. they're hanging the same three again", "it's a series now", 'the ball leaves, and so must we', 'the museum is closing'],
    build(m, k) {
      k.top([[4, 160], [4, 4], ...bend([70, 4], [97, 4], [97, 30]), [97, 160]]); k.lane(30); k.shape([[88, 60], [82.6, 64], [82.6, 94.5], [88, 98]], false, { bounce: 0.4 });
      m.sold = [0, 0, 0]; m.price = [250, 250, 250]; m.shows = 0; m.flash = [0, 0, 0];
      m.walls.at(-2).hit = (b, hard, x, y) => { if (hard < 12) return; const i = Math.max(0, Math.min(2, Math.floor((y - 63.5) / 10.4))); if (m.flash[i] > 0) return; m.flash[i] = 0.5; k.pay(m.price[i], 80, 68 + i * 11, m.price[i] >= 2000); m.price[i] = Math.min(2000, m.price[i] * 2); m.sold[i] = 1; k.tell('sold', { x: 80, y: 68 + i * 11, i }); if (m.sold.every(Boolean)) { m.sold = [0, 0, 0]; m.shows++; k.pay(2500, 78, 80, true); k.tell('big', {}); k.more(1, 60, 70); } };
      m.spiral = k.path(Array.from({ length: 49 }, (_, i) => { const u = i / 48, a = 0.4 - u * TAU * 1.95, r = 16.4 - u * 11.6; return [63 + Math.cos(a) * r, 37 + Math.sin(a) * r, 1 + u * 8]; })); m.tours = 0;
      for (let i = 0; i < 30; i++) { const a = 0.78 + i / 30 * (TAU - 0.95), c = 0.78 + (i + 1) / 30 * (TAU - 0.95); k.wall(63 + Math.cos(a) * 19, 37 + Math.sin(a) * 19, 63 + Math.cos(c) * 19, 37 + Math.sin(c) * 19, { bounce: 0.45 }); }
      k.wall(63 + Math.cos(0.78) * 19, 37 + Math.sin(0.78) * 19, 74, 43); k.wall(74, 43, 81.6, 33.5);
      m.arm = { a: 0.4, v: 0.5, b: [0, 1.6], w: [-0.9, 1.2] }; m.leaf = [4.6, 4.2, 3.6, 4.8].map((r, i) => { const q = k.round(0, 0, r, { bounce: 0.75, hit: (b, hard) => { m.arm.v += (i < 2 ? 1 : -1) * (b.x > 31 ? 0.5 : -0.5); m.arm.w[i >> 1] += i % 2 ? 0.8 : -0.8; if (q.wait > 0) return; q.wait = 0.2; q.lit = 1; k.kick(b, q, 30); k.pay(120, q.x, q.y); k.tell('bump', { x: q.x, y: q.y, r, i }); } }); q.lit = q.wait = 0; q.name = 'leaf' + i; return q; }); mobile(m, 0);
      m.fruit = { x: 13, y: 35, gone: 0 }; m.fruit.round = k.round(13, 35, 5.6, { bounce: 0.6, hit: b => { if (m.fruit.hit > 0) return; m.fruit.hit = 1; k.kick(b, m.fruit.round, 52); if (m.fruit.gone > 0) { k.pay(20, 13, 35); return; } k.pay(250, 13, 35); m.fruit.gone = 6; k.tell('ate', m.fruit); } }); m.fruit.hit = 0;
    },
    flips: [19, 10.5],
    tick(m, k, dt) { mobile(m, dt); for (const q of m.leaf) { q.lit = Math.max(0, q.lit - dt * 5); q.wait -= dt; } m.flash = m.flash.map(v => Math.max(0, v - dt)); const f = m.fruit; f.hit = Math.max(0, f.hit - dt * 5); f.gone = Math.max(0, f.gone - dt); },
    each(m, k, b) {
      if (b.x > 74.5 && b.x < 87 && Math.abs(b.y - 45) < 2.5 && b.vy < -30) { m.tours++; b.ride = { path: m.spiral, s: 0, v: Math.max(95, -b.vy), slow: true, end: () => { k.pay(1500, 63, 37, true); b.x = 13; b.y = 9; b.vx = 55; b.vy = 10; k.tell('shop', b); } }; k.tell('tour', b); }
    },
  },
  old: {
    name: 'BIG STRING', lanes: 'PIE', at: [[36, 21], [46, 21], [56, 21]], say: ["it's the biggest one in the world. they've unwound it so you can do it again", 'tourists', 'that one had a long drive home', 'closed for the season'],
    build(m, k) {
      k.top([[4, 160], ...bend([4, 50], [4, 5], [50, 5]), ...bend([50, 5], [97, 5], [97, 50]).slice(1), [97, 160]]); k.lane(46); for (const x of [41, 51, 61]) k.wall(x, 17, x, 25, { bounce: 0.3 });
      for (const [i, x, y] of [[0, 27, 41], [1, 52, 38], [2, 38, 54]]) k.bump(x, y, 6, [100, 100, 50][i], 'cap' + i);
      k.wall(21.5, 14.5, 31.5, 26, { bounce: 0.2, gone: b => b && (b.vx > 8 || b.x < 22 && b.y > 18) }); k.wall(12.6, 50, 12.6, 78); k.wall(4, 87, 9.6, 95); m.pump = { a: 0, v: 0, n: 0 };
      m.twine = { x: 44, y: 81, n: 0, r: 5.6, hit: 0, a: 0, dx: 0, dy: 0 }; const q = m.twine; q.round = k.round(q.x, q.y, q.r, { bounce: 0.6, hit(b) { const d = Math.hypot(b.x - q.x, b.y - q.y) || 1; q.dx = (q.x - b.x) / d * 1.6; q.dy = (q.y - b.y) / d * 1.6; q.a += (b.x - q.x) / d * 0.5; k.kick(b, q, 44); if (q.hit > 0.7) return; q.hit = 1; q.n++; k.pay(100 + q.n * 20, q.x, q.y); k.tell('wind', q); if (q.n < WOUND) return; q.n = 0; k.pay(5000, q.x, q.y, true); k.tell('big', q); if (m.balls.length < 2) k.more(1, q.x, q.y - 12, -60); } });
      k.shape([[88, 56], [84.4, 59], [84.4, 90], [88, 93]], false); m.signs = [0, 1, 2, 3].map(i => ({ i, x: 82.8, y: 63 + i * 7.6, off: 0 })); m.up = 0;
      for (const g of m.signs) k.box(g.x - 1.6, g.y - 3.3, g.x + 1.6, g.y + 3.3, { bounce: 0.4, gone: () => g.off, hit() { g.off = 1; k.pay(200, g.x, g.y); k.tell('sign', g); if (m.signs.every(z => z.off)) { m.up = 1.4; k.pay(1500, 80, 74, true); k.tell('signs', { x: 80, y: 74 }); } } });
      k.shape([[66, 52], [66, 44], [73, 38.5], [80, 44], [80, 52]], false, { bounce: 0.3 }); m.motel = { x: 73, y: 47.5, held: null, t: 0, wait: 0, guests: 0 };
    },
    tick(m, k, dt) {
      const q = m.twine, p = m.pump, h = m.motel; q.hit = Math.max(0, q.hit - dt * 4); q.r += (5.6 + q.n / WOUND * 3.6 - q.r) * Math.min(1, dt * 6); q.round.r = q.r; q.dx *= 1 - Math.min(1, dt * 7); q.dy *= 1 - Math.min(1, dt * 7);
      if (p.v) { const was = Math.floor(p.a / Math.PI); p.a += p.v * dt; p.v *= Math.exp(-dt * 1.5); if (p.v < 1.2) p.v = 0; const n = Math.floor(p.a / Math.PI) - was; if (n > 0) { p.n += n; k.pay(30 * n, 8.3, 64); k.tell('pump', p); } }
      if (m.up > 0 && (m.up -= dt) <= 0) { for (const g of m.signs) g.off = 0; k.tell('raise', { x: 80, y: 74 }); }
      h.wait = Math.max(0, h.wait - dt); if (h.held && (h.t -= dt) <= 0) { const b = h.held; h.held = null; b.held = false; h.wait = 1; b.vx = -26 + k.r() * 40; b.vy = 62; if (h.guests >= 3) { h.guests = 0; k.pay(1500, h.x, h.y, true); if (m.balls.length < 2) k.more(1, h.x, h.y + 6, 50); } k.tell('out', h); }
    },
    each(m, k, b) {
      if (b.x < 12.6 && b.y > 52 && b.y < 76 && (b.py - 64) * (b.y - 64) < 0) { m.pump.v = Math.min(60, m.pump.v + Math.abs(b.vy) * 0.42); m.pump.n = 0; k.tell('gas', m.pump); } b.py = b.y;
      const h = m.motel; if (!h.held && h.wait <= 0 && Math.hypot(b.x - h.x, b.y - h.y) < 3.2) { h.held = b; b.held = true; h.t = 1.2; h.guests++; b.x = h.x; b.y = h.y; b.vx = b.vy = 0; k.pay(300 * h.guests, h.x, h.y); k.tell('in', h); }
    },
  },
  synth: {
    name: 'MIAMI, LATE', lanes: 'VHS', at: [[9, 58], [60, 90], [83, 76]], say: ['88. you got there before you left', 'triple feature', 'be kind, rewind', 'the credits are rolling and they all have mustaches'],
    build(m, k) {
      k.top([[4, 160], [4, 28], [21, 8], [79, 8], [97, 28], [97, 160]]); k.lane(38); for (const [x, y] of [[28, 23], [46, 19], [64, 23]]) k.shape([[x, y - 5], [x + 5, y + 4], [x - 5, y + 4]], true, { bounce: 0.55 });
      for (const [i, x, y] of [[0, 27, 41], [1, 55, 37], [2, 41, 49]]) k.bump(x, y, 5.6, 60, 'amp' + i);
      m.tape = { at: 0, side: 0, a: 0, v: 3, hit: 0, reels: [] }; const T = m.tape;
      T.reels = [0, 1].map(i => { const q = { i, x: i ? 50.5 : 31.5, y: 71, r: 7 }; q.round = k.round(q.x, q.y, 7, { bounce: 0.55, hit(b) { const d = Math.hypot(b.x - q.x, b.y - q.y) || 1, nx = (b.x - q.x) / d, ny = (b.y - q.y) / d, s = T.side ? -1 : 1; k.kick(b, q, 32); b.vx += -ny * 46 * s; b.vy += nx * 46 * s; T.v = 16; if (T.hit > 0.6) return; T.hit = 1; T.at++; k.pay(70, q.x, q.y); k.tell('reel', q); if (T.at < LONG_PLAY) return; T.at = 0; T.side ^= 1; k.pay(3500, 41, 71, true); k.tell('flip', T); if (m.balls.length < 2) k.more(1, 41, 58, -50); } }); return q; });
      k.wall(65, 46.5, 65, 56); k.wall(78, 41, 78, 68); k.wall(65, 46.5, 79, 40); m.speed = 0; m.lap = 0;
      m.road = k.path(smooth([[72, 62, 1], [72, 50, 5], [70, 34, 9], [60, 24, 11], [44, 25, 11], [22, 29, 12], [13, 41, 13], [20, 54, 14], [33, 52, 15], [35, 40, 16], [24, 33, 16], [12, 40, 14], [9, 56, 11], [9.5, 74, 8], [13, 88, 5], [14.5, 97, 1]]));
      k.wall(4, 74, 10.5, 82.4); k.flipper(12, 86, 0, 12, 0.5, -0.42, 'fl');
    },
    tick(m, k, dt) { const T = m.tape; T.hit = Math.max(0, T.hit - dt * 4); T.v += (3 - T.v) * Math.min(1, dt * 1.4); T.a += T.v * dt * (T.side ? -1 : 1); T.reels.forEach((q, i) => { const u = T.at / LONG_PLAY, f = (i === T.side) ? 1 - u : u, to = 4.6 + 3.2 * Math.sqrt(f); q.r += (to - q.r) * Math.min(1, dt * 5); q.round.r = q.r; }); m.lap = Math.max(0, m.lap - dt); },
    each(m, k, b) {
      if (b.x > 65 && b.x < 78 && b.y > 50 && b.y < 64 && b.vy < -18) { const n = m.speed, v = [75, 100, 135][n]; b.ride = { path: m.road, s: 0, v: Math.max(v, -b.vy * 0.8), end: () => { b.vx = 0; b.vy = 30; } }; m.lap = 1; k.pay([300, 700, 3000][n], b.x, b.y, n > 1); k.tell('lap', { x: b.x, y: b.y, n }); m.speed = (n + 1) % 3; if (n === 2 && m.balls.length < 2) k.more(1, 46, 30); }
    },
  },
};
export const WOUND = 18, LONG_PLAY = 20;
function smooth(p, n = 5) { const at = i => p[Math.max(0, Math.min(p.length - 1, i))], o = []; for (let i = 0; i < p.length - 1; i++) for (let j = 0; j < n; j++) { const u = j / n, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; o.push([0, 1, 2].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u ** 3))); } o.push(p.at(-1)); return o; }
function mobile(m, dt) {                          // one long rod, two short ones, and four leaves
  const q = m.arm; q.v += (Math.sign(q.v || 1) * 0.45 - q.v) * dt * 0.6; q.v = Math.max(-2.4, Math.min(2.4, q.v)); q.a += q.v * dt; q.w = q.w.map((w, i) => Math.max(-3, Math.min(3, w + ((i ? 1.1 : -0.8) - w) * dt * 0.5))); q.b = q.b.map((b, i) => b + q.w[i] * dt);
  q.ends = [0, 1].map(i => { const d = i ? 11 : -11, x = 31 + Math.cos(q.a) * d, y = 66 + Math.sin(q.a) * d; return [x, y, ...[0, 1].flatMap(j => { const e = j ? 6.6 : -6.6; return [x + Math.cos(q.b[i]) * e, y + Math.sin(q.b[i]) * e]; })]; });
  m.leaf.forEach((l, i) => { const e = q.ends[i >> 1], x = e[2 + i % 2 * 2], y = e[3 + i % 2 * 2]; if (dt) { l.vx = Math.max(-60, Math.min(60, (x - l.x) / dt)); l.vy = Math.max(-60, Math.min(60, (y - l.y) / dt)); } l.x = x; l.y = y; });
}

export function makeMachine(kind, tell = () => {}, r = Math.random, o = {}) {
  const T = MACHINES[kind], grow = 0.9 * (o.long || 0);
  const m = { kind, T, walls: [], rounds: [], bumps: [], balls: [], fl: [], paths: [], slings: [], lanes: [...T.lanes].map((c, i) => ({ c, x: T.at[i][0], y: T.at[i][1], on: false })), left: 3, score: 0, bonus: 1, pull: 0, tilt: 0, shoves: [], saved: !!o.save, end: false, age: 0, quick: 0, kick: [true, true], t: 0 };
  const near = (b, x0, y0, x1, y1) => { const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((b.x - x0) * dx + (b.y - y0) * dy) / (dx * dx + dy * dy))); return [x0 + dx * t, y0 + dy * t, t]; };
  const bat = (b, x, y, rr, bounce, vx = 0, vy = 0) => { const dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy) || 1e-6; if (d >= rr) return -1; const nx = dx / d, ny = dy / d; b.x = x + nx * rr; b.y = y + ny * rr; const into = (b.vx - vx) * nx + (b.vy - vy) * ny; if (into < 0) { b.vx -= (1 + bounce) * into * nx; b.vy -= (1 + bounce) * into * ny; } return Math.max(0, -into); };
  const k = {
    r, tell,
    pay(n, x, y, big) { n *= m.bonus; m.score += n; tell('hit', { n, x, y, big }); },
    wall(x0, y0, x1, y1, q = {}) { const w = { x0, y0, x1, y1, bounce: 0.35, ...q }; m.walls.push(w); return w; },
    shape(p, shut = true, q) { p.forEach((a, i) => { const b = p[i + 1] || shut && p[0]; if (b) k.wall(...a, ...b, q); }); }, box(x0, y0, x1, y1, q) { k.shape([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], true, q); }, top(p) { m.edge = p; k.shape(p, false, { bounce: 0.15 }); },
    lane(y) { m.gate = y; k.wall(88, y, 88, 160); k.wall(88, y, 97, y - 6, { bounce: 0.3, gate: true }); },
    round(x, y, rr, q) { const c = { x, y, r: rr, vx: 0, vy: 0, ...q }; m.rounds.push(c); return c; },
    kick(b, c, v) { const d = Math.hypot(b.x - c.x, b.y - c.y) || 1, nx = (b.x - c.x) / d, ny = (b.y - c.y) / d, j = (r() - 0.5) * 16; v += r() * 16; b.vx += nx * v - ny * j; b.vy += ny * v + nx * j; },
    bump(x, y, rr, n, name, rolls) { const p = { x, y, r: rr, hit: 0, name, dx: 0, dy: 0, i: m.bumps.length }; m.bumps.push(p); k.round(x, y, rr, { bounce: 0.6, hit(b) { const d = Math.hypot(b.x - x, b.y - y) || 1; if (rolls) { p.dx = (x - b.x) / d * 3; p.dy = (y - b.y) / d * 3; } k.kick(b, p, 50); p.hit = 1; k.pay(n, x, y); tell('bump', p); } }); return p; },
    path(pts) { let s = 0; const p = pts.map((a, i) => { if (i) s += Math.hypot(a[0] - pts[i - 1][0], a[1] - pts[i - 1][1]); return [...a, s]; }); const q = { p, long: s }; m.paths.push(q); return q; },
    more(n, x, y, down = -20) { n += o.many || 0; let c = 0; for (let i = 0; i < n && m.balls.length < 6; i++, c++) m.balls.push(fresh(x + (i - (n - 1) / 2) * 6, y, (r() - 0.5) * 70, down)); if (c) tell('many', { x, y }); },
    flipper(x, y, e, long, rest, up, pic) { m.fl.push({ x, y, e, long: long + grow, was: long, rest, up, a: rest, v: 0, on: false, side: e, pic }); },
  };
  const fresh = (x, y, vx, vy) => ({ x, y, vx, vy, lane: false, slow: 0, spin: 0 });
  const [fa, fb] = T.flips || [14.7, 14.7]; k.flipper(29, 130, 0, fa, REST, UP, 'fl'); k.flipper(63, 130, 1, fb, REST, UP, PART[kind]?.fr ? 'fr' : 'fl'); T.build(m, k);
  for (const e of [-1, 1]) {                       // the bottom is the same on all of them, because thumbs are
    const f = x => e < 0 ? x : MID * 2 - x, s = { e, hit: 0 }; m.slings.push(s); k.wall(f(11), 104, f(11), 118, { bounce: 0.2 }); k.wall(f(11), 118, f(28.5), 129, { bounce: 0.15 }); k.wall(f(18), 98, f(18), 113); k.wall(f(18), 113, f(27), 119);
    k.wall(f(18), 98, f(27), 119, { bounce: 0.6, hit(b, hard, x, y) { if (hard < 16) return; s.hit = 1; b.vx += -e * (50 + r() * 24); b.vy -= 18 + r() * 36; k.pay(50, x, y); tell('sling', { x, y }); } });
  }
  const serve = () => { m.balls.push({ ...fresh(92.5, 141, 0, 0), lane: true }); m.tilt = 0; m.age = 0; m.pull = 0; m.kick = [true, true]; }; serve();
  const tip = (f, a = f.a) => [f.x + (f.e ? -1 : 1) * Math.cos(a) * f.long, f.y + Math.sin(a) * f.long];
  function one(b, dt) {
    if (b.ride) {
      const q = b.ride, p = q.path.p; q.s += q.v * dt; if (q.slow) q.v = Math.max(60, q.v - 14 * dt); let i = 1; while (i < p.length - 1 && p[i][3] < q.s) i++; const [a, c] = [p[i - 1], p[i]], u = Math.min(1, (q.s - a[3]) / (c[3] - a[3])); b.x = a[0] + (c[0] - a[0]) * u; b.y = a[1] + (c[1] - a[1]) * u; b.z = a[2] + (c[2] - a[2]) * u; b.spin += q.v * dt / R;
      if (q.s >= q.path.long) { b.ride = null; b.z = 0; q.end(); } return;
    }
    b.vy += G * dt; const v = Math.hypot(b.vx, b.vy); if (v > FAST) { b.vx *= FAST / v; b.vy *= FAST / v; } b.x += b.vx * dt; b.y += b.vy * dt; b.spin += b.vx * dt / R; if (b.lane && b.x < 84) b.lane = false;
    if (b.lane && b.y > 141 && b.x > 88) { b.y = 141; b.vy = Math.min(0, b.vy); if (Math.abs(b.vy) < 1) b.vx = 0; }
    for (const w of m.walls) { if (w.gate && b.lane || w.gone?.(b)) continue; const [x, y] = near(b, w.x0, w.y0, w.x1, w.y1), hard = bat(b, x, y, R, w.bounce); if (hard >= 0) w.hit?.(b, hard, x, y); }
    for (const c of m.rounds) if (!c.gone?.()) { const hard = bat(b, c.x, c.y, c.r + R, c.bounce, c.vx, c.vy); if (hard >= 0) c.hit(b, hard); }
    for (const f of m.fl) { const [x, y, t] = near(b, f.x, f.y, ...tip(f)), d = f.e ? -1 : 1; bat(b, x, y, R + 2.1 - t * 0.7, 0.28, -(y - f.y) * f.v * d, (x - f.x) * f.v * d); }
    if (!b.lane) for (const l of m.lanes) if (!l.on && Math.hypot(b.x - l.x, b.y - l.y) < 4.4 && (!T.order || l === m.lanes.find(q => !q.on))) { l.on = true; k.pay(100, l.x, l.y); tell('lane', l); if (m.lanes.every(q => q.on)) { m.bonus = Math.min(5, m.bonus + 1); m.quick = 1; for (const q of m.lanes) q.on = false; T.spelled?.(m); tell('bonus', { x: MID, y: 28 }); } }
    const e = b.x < 11 ? 0 : b.x > 81 && b.x < 88 ? 1 : -1; if (e >= 0 && b.y > 137 && m.kick[e] && !m.tilt) { m.kick[e] = false; b.vy = -165; b.vx = 0; b.x = e ? 84.5 : 7.5; tell('kick', b); }
    T.each(m, k, b); b.slow = v < 5 && !b.lane && !b.held ? b.slow + dt : 0; if (b.lane || b.held || b.ride || !(Math.hypot(b.x - b.ax, b.y - b.ay) < 9)) { b.ax = b.x; b.ay = b.y; b.here = 0; } else b.here += dt;
    if (b.slow > 2 || b.here > 8) { b.slow = b.here = 0; b.vx = (r() - 0.5) * 90; b.vy = -60 - r() * 50; tell('stuck', b); }
  }
  // One ball can knock another clean through the outside wall, which would then keep it out. Back in it goes.
  function keepIn(b) {
    const p = m.edge; let odd = false, best = Infinity, at;
    for (let i = 0; i < p.length; i++) {
      const [x0, y0] = p[i], [x1, y1] = p[(i + 1) % p.length];
      if (y0 > b.y !== y1 > b.y && b.x < (x1 - x0) * (b.y - y0) / (y1 - y0) + x0) odd = !odd;
      if (i === p.length - 1) continue;                  // the open end, at the bottom
      const [x, y] = near(b, x0, y0, x1, y1), d = Math.hypot(b.x - x, b.y - y), l = Math.hypot(x1 - x0, y1 - y0); if (d < best) { best = d; at = [x, y, (y0 - y1) / l, (x1 - x0) / l]; }
    }
    if (odd) return; const [x, y, nx, ny] = at, v = b.vx * nx + b.vy * ny; b.x = x + nx * R; b.y = y + ny * R; if (v < 0) { b.vx -= 1.15 * v * nx; b.vy -= 1.15 * v * ny; }
  }
  function out(b) {
    m.balls.splice(m.balls.indexOf(b), 1); if (m.balls.length) return tell('drop', { x: b.x, y: TH, more: true });
    if (m.age < 9 && !m.free || m.saved) { if (m.age < 9 && !m.free) m.free = true; else m.saved = false; const quick = m.free; serve(); m.free = quick; return tell('again', { x: b.x, y: TH }); }
    m.left--; m.bonus = 1; m.free = false; if (m.left > 0) { tell('drop', { x: b.x, y: TH }); serve(); } else { m.end = true; tell('end', { score: m.score }); }
  }
  let rest = 0;
  return Object.assign(m, {
    tip, waiting: () => m.balls.find(b => b.lane && b.y > 139.5 && Math.abs(b.vy) < 3),
    launch(p = 1) { const b = m.waiting(); if (!b) return false; b.vy = -(158 + 45 * Math.max(0, Math.min(1, p))) * (0.985 + r() * 0.03); m.pull = 0; tell('launch', b); return true; },
    shove(d = 0) { if (m.tilt) return; m.shoves = [...m.shoves.filter(t => t < 4), 0]; if (m.shoves.length > 3) { m.tilt = 1; tell('tilt', {}); return; } for (const b of m.balls) if (!b.lane && !b.ride && !b.held) { b.vx += d * 26 + (r() - 0.5) * 22; b.vy -= 32; } tell('shove', {}); },
    step(dt) {
      if (m.end) return; m.t += dt; m.age += m.balls.some(b => !b.lane) ? dt : 0; m.shoves = m.shoves.map(t => t + dt).filter(t => t < 4); m.quick = Math.max(0, m.quick - dt); for (const s of m.slings) s.hit = Math.max(0, s.hit - dt * 6);
      for (const p of m.bumps) { p.hit = Math.max(0, p.hit - dt * 5); p.dx *= 1 - Math.min(1, dt * 6); p.dy *= 1 - Math.min(1, dt * 6); } T.tick(m, k, dt);
      for (rest += dt; rest >= STEP; rest -= STEP) {
        for (const f of m.fl) { const to = f.on && !m.tilt ? f.up : f.rest, was = f.a; f.a += Math.max(-SWING * STEP, Math.min(SWING * STEP * 0.7, to - f.a)); f.v = (f.a - was) / STEP; }
        for (const b of [...m.balls]) if (!b.held) one(b, STEP);
        for (let i = 0; i < m.balls.length; i++) for (let j = i + 1; j < m.balls.length; j++) { const a = m.balls[i], b = m.balls[j]; if (a.held || b.held || a.ride || b.ride) continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d >= R * 2 || !d) continue; const nx = dx / d, ny = dy / d, q = (R * 2 - d) / 2; a.x -= nx * q; a.y -= ny * q; b.x += nx * q; b.y += ny * q; const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v < 0) { a.vx += v * nx * 0.95; a.vy += v * ny * 0.95; b.vx -= v * nx * 0.95; b.vy -= v * ny * 0.95; } }
        for (const b of m.balls) if (!b.ride && !b.held && b.y < TH) keepIn(b);
        for (const b of [...m.balls]) if (b.y > TH + 6) { out(b); if (m.end) return; }
      }
    },
  });
}

// ---- what you see ----
const RGB = { bit: '255,205,117', biz: '255,255,170', art: '255,232,170', old: '255,220,140', synth: '255,80,220' }, HOT = { bit: '#ffcd75', biz: '#ffff00', art: '#d8352a', old: '#ffb52e', synth: '#5ff4ff' }, CHIP = ['#b13e53', '#ef7d57', '#ffcd75'];
export const ready = kind => !!PART[kind] && [`pin_${kind}`, `pin_${kind}_s`].map(n => want(n)).every(Boolean);
const HEART = ['.xx.xx.', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...'];
// v: k is how many pixels a table unit is, and x, y where the table's corner goes. line: what the display at the bottom says when it has something to say.
export function drawMachine(g, m, v) {
  const { kind } = m, { x: ox, y: oy, k, now } = v, S = pics[`pin_${kind}_s`], hot = HOT[kind], blink = Math.sin(now / 130) > 0;
  const part = (n, x, y, a = 1, only = 0) => { const [sx, sy, w, h, dx, dy] = PART[kind][n], q = only ? Math.min(h, only * 10) : h; if (a < 1) g.globalAlpha = a; g.drawImage(S, sx, sy, w, q, x + dx, y + dy, w / 10, q / 10); g.globalAlpha = 1; };
  const flash = (n, x, y, a) => { if (a <= 0) return; g.globalCompositeOperation = 'lighter'; part(n, x, y, Math.min(0.75, a)); g.globalCompositeOperation = 'source-over'; };
  const words = (t, x, y, z, c, edge) => { g.font = type(z); g.textAlign = 'center'; g.textBaseline = 'middle'; if (edge) { g.lineJoin = 'round'; g.lineWidth = z * 0.22; g.strokeStyle = edge; g.strokeText(t, x, y); } g.fillStyle = c; g.fillText(t, x, y); };
  const lamp = (x, y, r, a = 1) => { g.globalCompositeOperation = kind === 'art' ? 'source-over' : 'lighter'; glow(g, x, y, r, RGB[kind], a); g.globalCompositeOperation = 'source-over'; };
  g.save(); g.translate(ox, oy); g.scale(k, k); g.drawImage(pics[`pin_${kind}`], -0.5, -1, 102, 152);
  for (const l of m.lanes) if (l.on || m.quick && blink) { if (kind === 'art') { g.fillStyle = '#1d1d1f'; g.beginPath(); g.arc(l.x, l.y, 2.7, 0, TAU); g.fill(); words(l.c, l.x, l.y + 0.2, 3.6, '#fff'); } else { lamp(l.x, l.y, 9, 0.8); words(l.c, l.x, l.y + 0.2, 4.6, '#fff', '#0008'); } }
  for (const e of [0, 1]) { const x = e ? 84.5 : 7.5, on = m.kick[e] && !m.tilt; g.fillStyle = on ? hot : 'rgba(0,0,0,.35)'; if (on && kind !== 'art') lamp(x, 131, 6, 0.4); g.beginPath(); g.moveTo(x, 125); g.lineTo(x + 2.4, 130); g.lineTo(x - 2.4, 130); g.fill(); g.fillRect(x - 0.9, 130, 1.8, 5); }
  const tall = [], stand = (y, f) => tall.push([y, f]);
  ({
    bit() {
      for (let i = 0; i < 3; i++) if (i < m.left) HEART.forEach((l, j) => [...l].forEach((q, n) => { if (q === 'x') { g.fillStyle = j === 1 && n === 1 ? '#ffb3bf' : m.left === 1 && blink ? '#ff8fa0' : '#e0405c'; g.fillRect(33.5 + i * 9.5 + n * 0.8, 101.4 + j * 0.8, 0.82, 0.82); } }));
      m.doors.forEach((d, i) => { const u = now / 700 % 1; lamp(d.x, d.y, 9 + d.wait * 10, 0.35 + d.wait * 0.6); g.strokeStyle = ['#0f6a80', '#a02a6a'][i]; for (const z of [u, (u + 0.5) % 1]) { g.lineWidth = 0.5; const s = 1.5 + (1 - z) * 3.4; g.globalAlpha = z; g.strokeRect(d.x - s, d.y - s - 0.4, s * 2, s * 2); } g.globalAlpha = 1; });
      for (const q of m.bricks) if (!q.off) stand(q.y + 2, () => part('brick' + q.j, q.x, q.y)); const B = m.boss;
      if (B.away <= 0) stand(B.y + 5, () => { const hop = Math.abs(Math.sin(now / 260)) * 1.2, sx = (Math.random() - 0.5) * B.hit * 1.6; part('boss', B.x + sx, B.y - hop); flash('boss', B.x + sx, B.y - hop, B.hit); for (let i = 0; i < B.max; i++) { const w = 13 / B.max; g.fillStyle = '#1a1c2c'; g.fillRect(B.x - 6.9 + i * w, B.y - 14.4 - hop, w, 2.2); g.fillStyle = i < B.hp ? '#a7f070' : '#566c86'; g.fillRect(B.x - 6.5 + i * w, B.y - 14 - hop, w - 0.7, 1.4); } });
      else if (B.away > 6) { lamp(B.x, B.y, 26 * (B.away - 6), 0.9); }
    },
    biz() {
      [0, 1, 2, 3].forEach(i => { if (m.bonus < i + 2 && !(m.quick && blink)) return; const a = i / 4 * TAU - 2.2; g.fillStyle = 'rgba(255,255,255,.42)'; g.beginPath(); g.moveTo(46, 108); g.arc(46, 108, 9.8, a, a + TAU / 4); g.fill(); });
      const c = m.copier; if (c.lit) { const u = 1 - c.lit; lamp(78, 66, 20, 0.6); g.fillStyle = '#d8ffe4'; g.fillRect(73 + u * 9, 57, 1.2, 9); } if (c.paper) { lamp(78, 69.4, 7 + Math.sin(now / 160), 0.7); words('▲', 78, 82.6 - (now / 300 % 1) * 1.6, 3, '#fff'); } else words('spell FAX for paper', 77.6, 82, 1.9, '#fff');
      stand(53, () => { for (const [i, q] of m.bars.entries()) { const h = Math.max(0.5, q.h); part('bar' + i, q.x, 52.7 + (20 - h) * 0.51, 1, 5.4 + h * 0.51); if (q.wait > 0) { g.fillStyle = `rgba(255,255,255,${q.wait * 2})`; g.fillRect(q.x - 4.1, 47.3 - h * 0.51, 8.2, 5.4 + h * 0.51); } }
        g.strokeStyle = '#ff2020'; g.lineWidth = 0.9; g.lineJoin = 'round'; g.beginPath(); const p = m.bars.map(q => [q.x, 45.6 - q.h * 0.51]); g.moveTo(12, p[0][1] + 1); for (const a of p) g.lineTo(...a); const z = p[4], w = Math.atan2(z[1] - p[3][1], 11), e = [z[0] + Math.cos(w) * 5.5, z[1] + Math.sin(w) * 5.5]; g.lineTo(...e); g.stroke(); g.fillStyle = '#ff2020'; g.beginPath(); for (const t of [0, 2.4, -2.4]) g.lineTo(e[0] + Math.cos(w + t) * 2.4, e[1] + Math.sin(w + t) * 2.4); g.fill(); });
    },
    art() {
      for (let i = 2; i <= 5; i++) if (m.bonus >= i) { g.fillStyle = '#1d1d1f'; g.beginPath(); g.arc(34 + (i - 2) * 8, 112.5, 2.1, 0, TAU); g.fill(); words('×' + i, 34 + (i - 2) * 8, 112.7, 2.4, '#fff'); }
      m.sold.forEach((q, i) => { const y = 71.5 + i * 11; if (m.flash[i]) lamp(82, y - 4, 13, m.flash[i] * 1.6); g.fillStyle = q ? '#e0281a' : 'rgba(0,0,0,.14)'; g.beginPath(); g.arc(79.4, y, 0.95, 0, TAU); g.fill(); words(m.price[i].toLocaleString('en-US'), 76.4, y - 3.4, 1.9, '#5a554c'); });
      const f = m.fruit; if (f.gone <= 0) stand(36, () => { part('banana', f.x, f.y); flash('banana', f.x, f.y, f.hit); }); else stand(36, () => words('eaten', f.x, f.y - 1, 2.4, '#8a857a'));
      const q = m.arm; for (const l of m.leaf) { const s = l.r / [4.6, 4.2, 3.6, 4.8][+l.name[4]]; stand(l.y + 3, () => { part(l.name, l.x, l.y + 0.6, 1); flash(l.name, l.x, l.y + 0.6, l.lit * 0.6 * s); }); }
      v.over = () => { for (const [dx, dy, c, w] of [[2.4, 6, 'rgba(60,45,20,.16)', 0.7], [0, -4, '#1d1d1f', 0.5]]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); const [a, b] = q.ends; g.moveTo(a[0] + dx, a[1] + dy); g.quadraticCurveTo(31 + dx, 66 + dy - 3, b[0] + dx, b[1] + dy); for (const e of q.ends) { g.moveTo(e[2] + dx, e[3] + dy + 1.4); g.quadraticCurveTo(e[0] + dx, e[1] + dy - 1.6, e[4] + dx, e[5] + dy + 1.4); } g.stroke(); } g.fillStyle = '#1d1d1f'; g.beginPath(); g.arc(31, 60.6, 0.9, 0, TAU); g.fill(); };
    },
    old() {
      for (let i = 2; i <= 5; i++) if (m.bonus >= i) { lamp(34 + (i - 2) * 8, 121, 6, 0.9); words('×' + i, 34 + (i - 2) * 8, 121.2, 3.2, '#fff'); }
      const q = m.twine, p = m.pump, h = m.motel, z = q.r / 9.3; g.fillStyle = 'rgba(40,20,5,.3)'; g.beginPath(); g.ellipse(q.x + 1.6, q.y + 2.4, q.r, q.r * 0.92, 0, 0, TAU); g.fill();
      stand(q.y + 2, () => { g.save(); g.translate(q.x + q.dx, q.y + q.dy + 3.4 * z); g.scale(z, z); g.translate(0, -3.4); g.rotate(q.a); g.translate(0, 3.6); part('twine', 0, 0); flash('twine', 0, 0, q.hit * 0.5); g.restore(); });
      for (const s of m.signs) if (!s.off) stand(s.y + 3, () => part('sign' + s.i, s.x, s.y));
      stand(64.5, () => { const c = Math.cos(p.a), w = Math.max(0.5, Math.abs(c) * 4.2); g.fillStyle = '#2a2622'; g.fillRect(4.6, 63.6, 7.4, 0.8); g.fillStyle = c > 0 ? '#d8432a' : '#fff6da'; g.fillRect(5, 64 - w / 2, 6.6, w); if (w > 2.4) { g.save(); g.translate(8.3, 64); g.scale(1, w / 4.2); words(c > 0 ? 'GAS' : '61¢', 0, 0.2, 2.7, c > 0 ? '#fff6da' : '#d8432a'); g.restore(); } });
      if (h.held) { lamp(73, 50, 13, 0.8); if (blink) words('NO', 63.5, 43, 2.6, '#fff', '#d8432a'); }
      for (let i = 0; i < 3; i++) { g.fillStyle = i < h.guests ? '#ffe28a' : 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(70.4 + i * 2.6, 62, 0.85, 0, TAU); g.fill(); }
    },
    synth() {
      for (let i = 2; i <= 5; i++) if (m.bonus >= i) { lamp(34 + (i - 2) * 8, 119.5, 7, 0.9); words('×' + i, 34 + (i - 2) * 8, 120, 2.7, '#fff'); }
      const T = m.tape; words('SIDE ' + 'AB'[T.side], 41, 86, 2.6, '#ffe14d'); for (const q of T.reels) { for (const [n, z] of [['pack', q.r / 7.8], ['hub', 1]]) { g.save(); g.translate(q.x, q.y); g.rotate(T.a); g.scale(z, z); part(n, 0, 0); g.restore(); } if (T.hit) lamp(q.x, q.y, q.r + 4, T.hit * 0.45); } g.strokeStyle = '#6a4434'; g.lineWidth = 0.35; g.beginPath(); g.moveTo(T.reels[0].x - T.reels[0].r, 71); g.lineTo(24, 80); g.lineTo(58, 80); g.lineTo(T.reels[1].x + T.reels[1].r, 71); g.stroke();
      if (blink || m.lap) lamp(71.5, 62, 10, 0.5); [55, 70, 88].forEach((v, i) => words(v, 67.6 + i * 3.9, 53.4, 2.2, i < m.speed || m.lap && blink ? '#ffe14d' : '#7a5aa8'));
      stand(998, () => {                                 // the highway, up in the air. You can see through it, so you never lose the ball
        const p = m.road.p, at = i => [p[i][0], p[i][1] - p[i][2] * 0.51], side = d => { g.beginPath(); for (let i = 3; i < p.length; i++) { const [x, y] = at(i), [a, b] = at(Math.max(0, i - 1)), [c, e] = at(Math.min(p.length - 1, i + 1)), l = Math.hypot(c - a, e - b) || 1; g.lineTo(x - (e - b) / l * d, y + (c - a) / l * d); } };
        g.lineJoin = g.lineCap = 'round'; side(0); g.strokeStyle = `rgba(18,4,50,${0.42 + m.lap * 0.3})`; g.lineWidth = 6.4; g.stroke(); for (const [d, c] of [[-3.3, '#ff2fd0'], [3.3, '#5ff4ff']]) { side(d); g.globalAlpha = 0.25; g.strokeStyle = c; g.lineWidth = 1.9; g.stroke(); g.globalAlpha = 0.75 + m.lap * 0.25; g.lineWidth = 0.55; g.stroke(); g.globalAlpha = 1; }
        side(0); g.setLineDash([2.4, 3]); g.lineDashOffset = -now / (m.lap ? 25 : 130); g.strokeStyle = 'rgba(255,225,77,.7)'; g.lineWidth = 0.45; g.stroke(); g.setLineDash([]); g.lineDashOffset = 0;
      });
    },
  })[kind]();
  for (const p of m.bumps) stand(p.y + 3, () => { const s = 1 + p.hit * 0.1; g.save(); g.translate(p.x + p.dx, p.y + p.dy); g.scale(s, s); part(p.name, 0, 0); flash(p.name, 0, 0, p.hit); g.restore(); if (p.hit) lamp(p.x, p.y, 16, p.hit * 0.7); });
  for (const s of m.slings) if (s.hit > 0.05) { const f = x => s.e < 0 ? x : MID * 2 - x; g.strokeStyle = kind === 'art' ? '#e0405c' : '#fff'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(f(18.6), 98); g.quadraticCurveTo(f(23.5 + s.hit * 3), 108 - s.hit, f(27.4), 118); g.stroke(); lamp(f(22), 109, 11, s.hit * 0.8); }
  m.fl.forEach((f, i) => stand(f.y + 1, () => { const e = f.e ? -1 : 1, n = f.long / PART_LONG[kind][f.pic]; g.save(); g.translate(f.x, f.y); g.scale(e, 1); g.rotate(f.a); g.scale(n, 1); if (m.tilt) g.globalAlpha = 0.6; part(f.pic, 0, 0); g.restore(); }));
  const balls = up => m.balls.forEach((b, i) => { if (!!b.ride !== up || b.held) return; const z = b.z || 0, f = () => { if (!up) { g.fillStyle = 'rgba(0,0,0,.38)'; g.beginPath(); g.ellipse(b.x + 0.9, b.y + 1.3, R, R * 0.85, 0, 0, TAU); g.fill(); } if (i && want('pinball')) { const q = R * 2.3; g.drawImage(pics.pb_ball, b.x - q / 2, b.y - q / 2 - 0.5 - z * 0.51, q, q); return; } g.save(); g.translate(b.x, b.y - 0.5 - z * 0.51); g.rotate(Math.sin(b.spin) * 0.5); head(g, 0, 0, R * 1.04, m.tilt ? 'sad' : ''); g.restore(); }; up ? f() : stand(b.y, f); });
  balls(false); tall.sort((a, b) => a[0] - b[0]); for (const [, f] of tall) f(); balls(true); v.over?.(); if (kind === 'biz') part('tube', 46, 55);
  if (m.bits) for (const p of m.bits) { g.globalAlpha = 1 - p.t / 0.6; g.fillStyle = CHIP[p.c]; g.fillRect(p.x - 0.8, p.y - 0.8, 1.6, 1.6); g.globalAlpha = 1; }
  for (const p of v.pops) { g.globalAlpha = (1 - p.t) * 0.9; g.strokeStyle = hot; g.lineWidth = 1.3 * (1 - p.t); g.beginPath(); g.arc(p.x, p.y, (p.r || 6) + 1 + p.t * 8, 0, TAU); g.stroke(); g.globalAlpha = 1; }
  if (m.waiting()) { g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(90.9, 104, 3.2, 30); g.fillStyle = hot; g.fillRect(90.9, 134 - 30 * m.pull, 3.2, 30 * m.pull); }
  // the display
  g.save(); g.beginPath(); g.rect(22.4, 145.4, 47.2, 5); g.clip(); const c = { bit: '#73eff7', biz: '#7dff7a', art: '#ffb52e', old: '#ffb52e', synth: '#ff6fe0' }[kind], z = 3.4; g.font = `400 ${z * 1.35}px "VT323", monospace`; g.textBaseline = 'middle'; g.fillStyle = c; g.shadowColor = c; g.shadowBlur = 4 * Math.min(2, devicePixelRatio || 1);
  const t = m.tilt ? 'TILT' : v.line; if (t) { const w = g.measureText(t).width; g.textAlign = 'left'; g.fillText(t, w > 46 ? 23 - Math.max(0, Math.min(w - 45, (now - v.since) / 1000 * 14 - 8)) : 46 - w / 2, 148); } else if (kind === 'old') {      // little wheels with numbers on
    g.shadowBlur = 0; const s = String(m.score).padStart(6, '0'); [...s].forEach((d, i) => { const x = 23.2 + i * 3.7; g.fillStyle = '#f7ecd2'; g.fillRect(x, 145.8, 3.4, 4.3); g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x, 145.8, 3.4, 0.8); g.fillRect(x, 149.4, 3.4, 0.7); words(d, x + 1.7, 148.1, 3.4, '#1d1a16'); }); g.font = `400 ${z * 1.25}px "VT323", monospace`; g.fillStyle = c; g.textAlign = 'right'; g.fillText((m.bonus > 1 ? `×${m.bonus} ` : '') + (m.left === 1 ? 'last ball' : `${m.left} balls`), 68.8, 148);
  } else { g.textAlign = 'left'; g.fillText(m.score.toLocaleString('en-US'), 23.4, 148); g.textAlign = 'right'; g.fillText((m.bonus > 1 ? `×${m.bonus}  ` : '') + (m.left === 1 ? 'last ball' : `${m.left} balls`), 68.8, 148); }
  g.restore(); g.restore();
}
const PART_LONG = { bit: { fl: 14.7 }, biz: { fl: 14.7, fr: 14.7 }, art: { fl: 19, fr: 10.5 }, old: { fl: 14.7 }, synth: { fl: 14.7, fr: 14.7 } };
