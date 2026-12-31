// The pinball machines that are each a different machine. pinball.js has the coin slot; this is what is under the glass.
// A table is 100 wide and 150 tall. Nothing before drawMachine touches the page. tools/blender/tables.py builds the pictures, and the places have to match.
import { mud, drawBath } from './dinoBath.js';
import { PART } from './machineart.js';
import { want, pics, glow, stickers } from './art.js';
import { face as type, look } from './look.js';
import { head } from './you.js';
const TAU = Math.PI * 2, G = 92, R = 2.7, FAST = 215, STEP = 1 / 480, MID = 46, TH = 150, REST = 0.5, UP = -0.52, SWING = 17;

const bend = (a, b, c) => Array.from({ length: 13 }, (_, i) => { const u = i / 12, v = 1 - u; return [0, 1].map(j => a[j] * v * v + 2 * b[j] * u * v + c[j] * u * u); });       // a corner a ball can follow
// say: [the big thing happened, extra balls, one is lost, that was the last one]
export const MACHINES = {
  dino: mud,
  mini: {
    name: 'WET PAINT', order: true, lanes: 'DIP', at: [[30, 21], [52, 20], [78, 47]],
    say: ["whole town's painted. now where do we put it", 'mind the wet ones', 'check the carpet', 'we can still use that bit for gravel'],
    build(m, k) {
      k.top([[4, 160], [4, 36], [14, 13], [31, 6], ...bend([61, 9], [97, 9], [97, 37]), [97, 160]]); k.lane(39);
      // A narrow return behind the red jar. On the other side, a wide chute to the right thumb.
      k.shape([[12, 44], [12, 65], [17, 74]], false);
      k.shape([[4, 67], [9, 78], [15, 83]], false);
      k.wall(69, 58, 65, 77); k.wall(88, 79, 82, 89);
      k.flipper(82, 89, 1, 15, 0.43, -0.5, 'fr');
      const rack = m.rack = { x: 75, y: 69, down: 0, held: null, time: 0, dry: 0, loads: 0 };
      const q = m.brush = { x: 41, y: 66, side: -1, a: -DIP, swing: 0 };
      for (const [x, y, name] of [[22, 50, 'red'], [60, 50, 'blue'], [41, 66, 'cup']]) k.bump(x, y, name === 'cup' ? 7.1 : 5.8, 45, name);
      // The bristles pass overhead. The heavy handle comes down on either stop.
      q.handle = k.wall(0, 0, 0, 0, { radius: 1.65, bounce: 0.55, gone: () => q.swing > 0, hit(b, hard, x, y) {
        k.kick(b, { x, y }, 34); q.side *= -1; q.swing = 1;
        k.pay(80, x, y); k.tell('dip', q);
      } });
      aimBrush(q);
      m.town = [[19, 31, 'cottage'], [41, 27, 'mill'], [63, 31, 'keep']].map(([x, y, name], i) => {
        const p = { x, y, name, i, r: 7, paint: 0, hit: 0 };
        k.round(x, y, p.r, { bounce: 0.57, hit(b) {
          k.kick(b, p, 31); if (p.hit > 0.55) return;
          p.hit = 1; k.tell('bump', p);
          if (p.paint) return k.pay(100, x, y);
          if (q.swing > 0 || i !== 1 && i !== 1 + q.side) return k.pay(45, x, y);
          p.paint = 1; k.pay(350, x, y); k.tell('paint', p);
          if (m.town.every(h => h.paint)) k.tell('lower', rack);
        } });
        return p;
      });
    },
    tick(m, k, dt) {
      const q = m.brush, h = m.rack;
      if (q.swing > 0) { q.swing = Math.max(0, q.swing - dt / 0.32); aimBrush(q); }
      for (const p of m.town) { p.hit = Math.max(0, p.hit - dt * 4); if (p.paint) p.paint = Math.min(2, p.paint + dt * 2); }
      if (h.dry > 0 && (h.dry -= dt) <= 0) { for (const p of m.town) p.paint = 0; k.tell('plastic', h); }
      h.down = Math.min(1, Math.max(0, h.down + dt * (h.dry <= 0 && m.town.every(p => p.paint) ? 2.5 : -2)));
      if (h.held && (h.time -= dt) <= 0) {
        const b = h.held; h.held = null; h.dry = DRY; h.loads++;
        b.held = false; b.x = h.x; b.y = 78; b.vx = -12; b.vy = 44;
        k.pay(2100, h.x, h.y, true); k.tell('big', h);
        const first = m.balls.length; k.more(2, h.x, h.y, 45);
        m.balls.slice(first).forEach((v, i) => {
          v.x = h.x + (i % 2 ? 6 : -6); v.y = 76 - Math.floor(i / 2) * 7;
          v.vx = i % 2 ? -10 : 1; v.vy = 26 + k.r() * 22;
        });
      }
    },
    each(m, k, b) {
      const h = m.rack;
      if (h.down === 1 && h.dry <= 0 && !h.held && Math.abs(b.x - h.x) < 9 && Math.abs(b.y - h.y) < 4) {
        h.held = b; h.time = 1.1; b.held = true; b.x = h.x; b.y = h.y; b.vx = b.vy = 0; k.tell('dry', h);
      }
    },
  },
  bit: {
    name: 'CONTINUE? 9', lanes: 'LAG', at: [[14, 46], [46, 137], [78, 46]], say: ["dragon down. castle for rent", 'player 2 has joined', 'you lost a heart', 'game over. blow on it and try again'],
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
    name: 'THE QUARTERLY', lanes: 'FAX', at: [[8, 56], [38, 80], [67, 80]], say: ['all bars maxed. send chart to investors', 'two copies, stapled', 'that ball is pursuing other opportunities', "let's circle back to this table"],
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
    name: 'UNTITLED (FLIPPERS)', order: true, lanes: 'WHY', at: [[16, 17], [24, 17], [32, 17]], say: ["sold out. fresh prints still warm from the copier", "it's a series now", 'lost in transit (insured)', 'the museum is closing'],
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
    name: 'BIG STRING', lanes: 'PIE', at: [[36, 21], [46, 21], [56, 21]], say: ["world's largest ball of string. now accepting more string", 'tourists', 'missed the exit', 'closed for the season'],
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
  fish: {
    name: 'BASS EFFECT', lanes: 'COD', at: [[29, 20], [40, 20], [51, 20]], say: ["catch and release, courtesy of the fish", 'they come in schools', 'it got away', 'it was this big'],
    build(m, k) {
      k.top([[4, 160], [4, 52], [15, 38], [15, 26], ...bend([15, 24], [15, 5], [38, 5]), ...bend([62, 5], [97, 5], [97, 42]), [97, 160]]); k.lane(42); for (const x of [34.5, 45.5]) k.wall(x, 16, x, 24, { bounce: 0.3 });
      for (const [i, x, y] of [[0, 30, 38], [1, 42, 53], [2, 25, 58]]) k.bump(x, y, 5.4, 80, 'bob' + i, true);
      m.pool = { x: 63, y: 40, r: 15, a: 0, held: null, t: 0, wait: 0, n: 0 };
      const B = m.bass = { x: 82, y: 72, open: 0, gape: 0, n: 0, hit: 0, held: null, t: 0, wait: 0 };
      k.shape([[88, 57], [79, 61], [75.5, 65.5]], false, { bounce: 0.4 }); k.shape([[75.5, 78.5], [79, 83], [88, 89]], false, { bounce: 0.4 });
      k.wall(75.5, 65.5, 75.5, 78.5, { bounce: 0.5, gone: () => B.open > 0 || !!B.held, hit(b, hard) { if (hard < 12 || B.hit > 0.5) return; B.hit = 1; B.open = 11; k.pay(150, 75, 72); k.tell('gape', B); } });
      m.ducks = Array.from({ length: 5 }, (_, i) => { const d = { i, x: 0, y: 87, off: 0, at: i / 5 }; d.round = k.round(0, 87, 3.4, { bounce: 0.5, gone: () => d.off > 0 || d.x < 25 || d.x > 67, hit(b) { d.off = 1; k.kick(b, d.round, 18); k.pay(200, d.x, d.y); k.tell('duck', d); if (m.ducks.every(q => q.off)) { m.flock = 1.6; k.pay(2000, 46, 84, true); k.tell('ducks', { x: 46, y: 84 }); } } }); return d; }); m.flock = 0;
      m.hook = { x: 11, y: 74, a: 0, wait: 0, n: 0, on: 0 }; m.line = k.path([[11, 74, 1], [11, 60, 4], [11.5, 46, 7], [13, 32, 9], [17, 20, 9], [22, 13, 5], [26, 11, 1]]);
    },
    tick(m, k, dt) {
      const B = m.bass, P = m.pool, h = m.hook; B.hit = Math.max(0, B.hit - dt * 3); B.wait = Math.max(0, B.wait - dt); if (B.open > 0 && !B.held) B.open = Math.max(0, B.open - dt); B.gape += ((B.open > 0 && !B.held ? 1 : 0) - B.gape) * Math.min(1, dt * 12);
      P.a += dt * 2.4; P.wait = Math.max(0, P.wait - dt); h.wait = Math.max(0, h.wait - dt); h.on = Math.max(0, h.on - dt); h.x = 11 + Math.sin(m.t * 1.7) * 2.6;
      if (m.flock > 0 && (m.flock -= dt) <= 0) for (const d of m.ducks) d.off = 0;
      for (const d of m.ducks) { const u = (d.at + m.t * 0.07) % 1; d.x = d.round.x = 20 + u * 52; d.round.vx = 3.6; }
      const spit = b => { b.held = false; b.x = 73; b.y = 72; b.vx = -75 - k.r() * 40; b.vy = -40 - k.r() * 35; B.wait = 0.7; k.tell('spit', B); };
      const full = () => { if (B.n < 3) return; B.n = 0; k.pay(4000, 78, 72, true); k.tell('big', B); if (m.balls.length < 2) k.more(1, 70, 66, -50); };          // the pool drains into him
      if (P.held && (P.t -= dt) <= 0) { const b = P.held; P.held = null; P.wait = 1.5; B.open = Math.max(B.open, 5); spit(b); B.n++; full(); }
      if (B.held && (B.t -= dt) <= 0) { const b = B.held; B.held = null; B.open = 0.5; spit(b); full(); }
    },
    each(m, k, b) {
      if (b.lane) return; const P = m.pool, B = m.bass, h = m.hook, dx = b.x - P.x, dy = b.y - P.y, d = Math.hypot(dx, dy) || 1;
      if (d < P.r && P.wait <= 0 && !P.held) { const f = 1 - d / P.r; b.vx += (-dx / d * (90 + 420 * f) - dy / d * 210) * STEP; b.vy += (-dy / d * (90 + 420 * f) + dx / d * 210 - 60) * STEP; b.vx *= 1 - 0.9 * STEP; b.vy *= 1 - 0.9 * STEP; if (d < 2.6 && Math.hypot(b.vx, b.vy) < 120) { P.held = b; b.held = true; b.x = P.x; b.y = P.y; b.vx = b.vy = 0; P.t = 1.1; P.n++; k.pay(600, P.x, P.y); k.tell('drain', P); } }
      if (!B.held && !P.held && B.wait <= 0 && b.x > 79 && b.x < 88 && b.y > 63 && b.y < 81) { B.held = b; b.held = true; b.x = 82; b.y = 72; b.vx = b.vy = 0; B.t = 1; B.n++; k.pay(500 * B.n, 78, 72); k.tell('gulp', B); }
      if (h.wait <= 0 && Math.hypot(b.x - h.x, b.y - h.y) < 4) { h.wait = 4; h.on = 1.9; h.n++; b.ride = { path: m.line, s: 0, v: 42, end: () => { b.vx = 34 + k.r() * 16; b.vy = -5; } }; k.pay(Math.min(5, h.n) * 300, h.x, h.y); k.tell('bite', h); }
    },
  },
  study: {
    name: 'OVERDUE', lanes: 'NAP', at: [[31, 22], [42, 22], [53, 22]], say: ["record finished. back to 33 rpm", 'group project. one of these does all the work', 'it went under the bed', 'ok, bed'],
    build(m, k) {
      k.top([[4, 160], [4, 36], [42, 6], [97, 30], [97, 160]]); k.lane(44); for (const x of [36.5, 47.5]) k.wall(x, 18, x, 26, { bounce: 0.3 });
      for (const [i, x, y] of [[0, 24, 37], [1, 56, 39], [2, 67, 70]]) k.bump(x, y, 5.2, 80, 'mug' + i);
      const D = m.disc = { x: 36, y: 62, r: 16.5, a: 0, v: 3.5, n: 0, hit: 0 }; D.round = k.round(36, 62, 2.6, { bounce: 0.6, hit(b) { k.kick(b, D.round, 34); if (D.hit > 0.4) return; D.hit = 1; D.n++; k.pay(400 * D.n, 36, 62); if (D.n < 3) return k.tell('speed', D); D.n = 0; k.pay(4000, 36, 62, true); k.tell('big', D); if (m.balls.length < 2) k.more(1, 36, 44, -30); } });
      m.books = Array.from({ length: 6 }, (_, i) => ({ i, x: 83.6, y: 59.4 + i * 5.7, off: 0, lean: 0, d: 1 })); m.up = 0; m.fine = 0; k.shape([[88, 53], [81, 56.2]], false); k.shape([[88, 90.4], [80.6, 94.6]], false);
      const fall = (i, d) => { const q = m.books[i]; if (!q || q.off) return; q.off = 1; q.d = d; m.fine += 25; k.pay(150, 80, q.y); k.tell('book', q); if (m.books.every(z => z.off)) { m.up = 1.8; k.pay(2000, 78, 74, true); k.tell('shelf', { x: 78, y: 74, fine: m.fine }); } };
      for (const q of m.books) k.box(81.2, q.y - 2.7, 87, q.y + 2.7, { bounce: 0.4, gone: () => q.off, hit(b, hard) { if (hard < 10) return; const d = b.vy < 0 ? -1 : 1, n = 1 + Math.floor(hard / 55); for (let j = 0; j < n; j++) m.later.push({ t: j * 0.11, i: q.i + d * j, d }); } }); m.later = []; m.fall = fall;
      const C = m.cat = { x: 60, y: 87, at: 0, n: 0, hit: 0, walk: 0, fx: 60, fy: 87 }; C.round = k.round(60, 87, 5, { bounce: 0.5, gone: () => C.walk > 0, hit(b) { k.kick(b, C.round, 40); if (C.hit > 0.5) return; C.hit = 1; k.pay(120, C.x, C.y); if (++C.n < 3) return k.tell('cat', C); C.n = 0; C.at = (C.at + 1) % CAT.length; C.fx = C.x; C.fy = C.y; C.walk = 1; k.tell('walk', C); } });
      m.bed = { x: 10.5, y: 60, held: null, t: 0, wait: 0, n: 0 };
    },
    tick(m, k, dt) {
      const D = m.disc, C = m.cat, h = m.bed; D.hit = Math.max(0, D.hit - dt * 3); D.v += ([3.5, 4.9, 8.2][D.n] - D.v) * Math.min(1, dt * 2); D.a += D.v * dt; C.hit = Math.max(0, C.hit - dt * 3); h.wait = Math.max(0, h.wait - dt);
      if (C.walk > 0) { C.walk = Math.max(0, C.walk - dt / 1.8); const [x, y] = CAT[C.at], u = 1 - C.walk; C.x = C.round.x = C.fx + (x - C.fx) * u; C.y = C.round.y = C.fy + (y - C.fy) * u; }
      for (const q of m.later) if ((q.t -= dt) <= 0) m.fall(q.i, q.d); m.later = m.later.filter(q => q.t > 0); for (const q of m.books) q.lean += (q.off - q.lean) * Math.min(1, dt * 9);
      if (m.up > 0 && (m.up -= dt) <= 0) { for (const q of m.books) q.off = 0; k.tell('raise', { x: 80, y: 74 }); }
      if (h.held && (h.t -= dt) <= 0) { const b = h.held; h.held = null; b.held = false; h.wait = 1.2; b.vx = 45 + k.r() * 45; b.vy = -80 - k.r() * 30; k.tell('alarm', h); }
    },
    each(m, k, b) {
      if (b.lane) return; const D = m.disc, dx = b.x - D.x, dy = b.y - D.y, d = Math.hypot(dx, dy), h = m.bed;
      if (d < D.r) { b.vx += (-dy * D.v - b.vx) * 2.6 * STEP; b.vy += (dx * D.v - b.vy) * 2.6 * STEP; const a = Math.atan2(dy, dx); if (b.was !== undefined) { let s = a - b.was; s -= Math.round(s / TAU) * TAU; b.turn = (b.turn || 0) + s; if (Math.abs(b.turn) > TAU) { b.turn = 0; k.pay(500, D.x, D.y - 6); k.tell('spun', D); } } b.was = a; } else { b.was = undefined; b.turn = 0; }
      if (!h.held && h.wait <= 0 && Math.hypot(b.x - h.x, b.y - h.y) < 3.6 && b.vy > -20) { h.held = b; b.held = true; b.x = h.x; b.y = h.y; b.vx = b.vy = 0; h.n = h.n % 3 + 1; h.t = 0.8 + h.n * 0.7; k.pay(300 * h.n, h.x, h.y); k.tell('nap', h); }
    },
  },
  drift: {
    name: 'NO RETURN SPRING', lanes: 'GAS', at: [[9.5, 58], [46, 22], [82.5, 60]], say: ["three laps complete on a single tank of quarters", "there's a convoy", 'took the corner too wide', 'out of gas'],
    build(m, k) {
      k.top([[4, 160], ...bend([4, 42], [4, 5], [46, 5]), ...bend([54, 5], [97, 5], [97, 42]), [97, 160]]); k.lane(42);
      k.shape([[15, 76], [15, 42], ...bend([15, 42], [15, 17], [36, 16]).slice(1)], false, { bounce: 0.2 }); k.shape([...bend([57, 16], [77, 17], [77, 42]), [77, 68]], false, { bounce: 0.2 });
      k.wall(4, 85, 11.6, 94.5); k.wall(88, 77, 80.6, 87);
      for (const [i, x, y] of [[0, 26, 62], [1, 65, 60], [2, 46, 80]]) k.bump(x, y, 5.4, 50, 'tire' + i, true);
      const C = m.car = { x: 60, y: 42, a: 0, v: 1.1, tires: 4, hit: 0, away: 0, spin: 0 }; C.round = k.round(60, 42, 5, { bounce: 0.6, hit(b) { k.kick(b, C.round, 44); if (C.hit > 0.4) return; C.hit = 1; if (C.away > 0) { k.pay(50, C.x, C.y); return; } C.tires--; C.spin = 1; k.pay(120, C.x, C.y); k.tell('tire', C); if (C.tires) return; C.away = 7; k.pay(1500, C.x, C.y, true); k.tell('blocks', C); } });
      m.laps = 0; m.time = 0; m.quickest = 0; m.boost = [0, 0]; m.pit = { x: 27, y: 84, held: null, t: 0, wait: 0, took: 0 };
    },
    tick(m, k, dt) {
      const C = m.car, h = m.pit; C.hit = Math.max(0, C.hit - dt * 3); C.spin = Math.max(0, C.spin - dt * 1.4); m.boost = m.boost.map(v => Math.max(0, v - dt * 2)); h.wait = Math.max(0, h.wait - dt);
      if (C.away > 0) { if ((C.away -= dt) <= 0) { C.tires = 4; k.tell('fixed', C); } } else C.a += C.v * (1 + (4 - C.tires) * 0.25) * dt;
      const x = 46 + Math.cos(C.a) * 14, y = 42 + Math.sin(C.a) * 9; if (dt) { C.round.vx = C.away > 0 ? 0 : (x - C.x) / dt; C.round.vy = C.away > 0 ? 0 : (y - C.y) / dt; } C.x = C.round.x = x; C.y = C.round.y = y;
      for (const b of m.balls) if (b.lap) b.lap.t += dt;
      if (h.held && (h.t -= dt) <= 0) { const b = h.held; h.held = null; b.held = false; h.wait = 1.5; b.vx = 60 + k.r() * 40; b.vy = -95 - k.r() * 25; k.tell('green', h); }
    },
    each(m, k, b) {
      if (b.lane) return; const h = m.pit, e = b.x < 15 ? 0 : b.x > 77 && b.x < 88 ? 2 : b.y < 16.5 ? 1 : -1;
      if (e !== 1 && e >= 0 && b.y > 44 && b.y < 80 && b.vy < -28 && b.vy > -150) { b.vy = -172; m.boost[e >> 1] = 1; k.pay(50, b.x, b.y); k.tell('boost', { x: b.x, y: b.y }); }
      if (e >= 0 && (e === 1 ? Math.abs(b.x - 46) < 5 : b.y > 46 && b.y < 54)) { const l = b.lap; if (!l || l.last !== e) { if (l && e === 1 && l.n === 1) { l.n = 2; l.last = 1; } else if (l && l.n === 2 && e === 2 - l.from) { m.laps++; m.time = l.t; const first = !m.quickest, best = first || l.t < m.quickest; if (best) m.quickest = l.t; k.pay(best && !first ? 1200 : 800, b.x, b.y, true); b.lap = null; k.tell('lapped', { x: b.x, y: b.y, t: m.time, best: best && !first, n: m.laps }); if (m.laps % 3 === 0) { k.pay(2500, 46, 12, true); k.tell('big', { x: 46, y: 12 }); if (m.balls.length < 2) k.more(1, 46, 30); } } else if (e !== 1 && b.vy < 0) b.lap = { from: e, last: e, n: 1, t: 0 }; else b.lap = null; } }
      if (!h.held && h.wait <= 0 && Math.hypot(b.x - h.x, b.y - h.y) < 3.2) { h.held = b; b.held = true; b.x = h.x; b.y = h.y; b.vx = b.vy = 0; h.took = h.t = 0.9 + k.r() * 1.8; k.pay(250, h.x, h.y); k.tell('pits', h); }
    },
  },
  rave: {
    name: 'WAIT FOR IT', lanes: '3AM', at: [[30, 24], [42, 24], [54, 24]], say: ['there it is', 'they brought friends', "lost one at coat check", "lights on. please claim your left shoe"],
    build(m, k) {
      k.top([[4, 160], [4, 20], [18, 7], [26, 12], [26, 6], [46, 12], [46, 6], [66, 12], [66, 6], [86, 6], [97, 24], [97, 160]]); k.lane(42); for (const x of [36, 48]) k.wall(x, 20, x, 28, { bounce: 0.3 });
      for (const [i, x, y] of [[0, 25, 38], [1, 42, 38], [2, 57, 46]]) k.bump(x, y, 5.4, 40, 'smile' + i);
      m.beat = 0; m.thump = 0; m.cones = [[4, 15, 48, 72, 1], [77, 88, 52, 76, -1]].map(([x0, x1, y0, y1, d], i) => { k.shape(d > 0 ? [[x0, y0 - 5], [x1, y0], [x1, y1], [x0, y1 + 8]] : [[x1, y0 - 5], [x0, y0], [x0, y1], [x1, y1 + 8]], false, { bounce: 0.6, hit: (b, hard) => { if (hard > 25) m.more(1); } }); return { i, d, x: d > 0 ? x1 : x0, y: (y0 + y1) / 2, hit: 0 }; });
      m.tiles = Array.from({ length: 16 }, (_, i) => ({ i, x: 34.6 + i % 4 * 7.6, y: 60.6 + (i >> 2) * 7.6, on: 0, t: 0 })); m.floors = 0;
      const F = m.door = { x: 71, y: 25, held: null, t: 0, wait: 0 }; k.shape([[64.5, 33], [64.5, 21], [71, 16], [77.5, 21], [77.5, 33]], false, { bounce: 0.3 });
      const B = m.guard = { x: 71, y: 35, n: 0, aside: 0, slide: 0, hit: 0 }; B.round = k.round(71, 35, 5.4, { bounce: 0.6, gone: () => B.aside > 0, hit(b) { k.kick(b, B.round, 58); if (B.hit > 0.4) return; B.hit = 1; B.n++; k.pay(150, B.x, B.y); if (B.n >= 3) { B.n = 0; B.aside = 9; } k.tell('bounced', B); } });
      m.build = 0; m.full = 26; m.wait = 0; m.fake = false; m.hype = 0; m.drops = 0; m.more = n => { if (m.wait > 0 || m.hype > 0) return; m.build += n; if (m.build < m.full) return; m.build = m.full; m.wait = 3; m.fake = m.drops % 2 === 0; k.tell('rise', {}); };
    },
    tick(m, k, dt) {
      const B = m.guard, F = m.door; B.hit = Math.max(0, B.hit - dt * 3); F.wait = Math.max(0, F.wait - dt); if (B.aside > 0 && !F.held && (B.aside -= dt) <= 0) k.tell('shut', B); B.slide += ((B.aside > 0 ? 1 : 0) - B.slide) * Math.min(1, dt * 7);
      for (const q of m.tiles) q.t = Math.max(0, q.t - dt * 3); for (const c of m.cones) c.hit = Math.max(0, c.hit - dt * 4); m.thump = Math.max(0, m.thump - dt * 5); m.hype = Math.max(0, m.hype - dt); m.twice = m.hype > 0 ? 2 : 1;
      m.beat += dt * (m.wait > 0 ? 3 : 1); if (m.beat > 0.94) { m.beat -= 0.94; m.thump = 1; for (const c of m.cones) for (const b of m.balls) { if (b.lane || b.ride || b.held) continue; const d = (b.x - c.x) * c.d; if (d > 0 && d < 13 && Math.abs(b.y - c.y) < 13) { b.vx += c.d * 62; b.vy -= 22; c.hit = 1; k.pay(80, c.x, c.y); m.more(1); k.tell('thump', c); } } }
      if (m.wait > 0 && (m.wait -= dt) <= 0) {
        if (m.fake) { m.fake = false; m.wait = 2.6; k.tell('notyet', {}); return; }
        m.drops++; m.build = 0; m.full = Math.min(50, m.full + 6); m.hype = 9; for (const b of m.balls) if (!b.lane && !b.ride && !b.held) { b.vy = -150 - k.r() * 30; b.vx += (k.r() - 0.5) * 60; } k.pay(2500, 46, 70, true); k.tell('big', { x: 46, y: 70 }); if (m.balls.length < 2) k.more(1, 46, 52);
      }
      if (F.held && (F.t -= dt) <= 0) { const b = F.held; F.held = null; b.held = false; F.wait = 1; B.aside = Math.max(B.aside, 0.8); b.vx = -20 + k.r() * 30; b.vy = 60; k.tell('out', F); }
    },
    each(m, k, b) {
      if (b.lane) return; const F = m.door, u = Math.floor((b.x - 30.8) / 7.6), v = Math.floor((b.y - 56.8) / 7.6);
      if (u >= 0 && u < 4 && v >= 0 && v < 4) { const q = m.tiles[v * 4 + u]; if (!q.on) { q.on = 1; q.t = 1; k.pay(20, q.x, q.y); m.more(1); k.tell('tile', q); if (m.tiles.every(z => z.on)) { m.floors++; for (const z of m.tiles) { z.on = 0; z.t = 1; } k.pay(1200, 46, 72, true); k.tell('floor', { x: 46, y: 72, n: m.floors }); } } }
      if (!F.held && F.wait <= 0 && Math.hypot(b.x - F.x, b.y - F.y) < 3.4) { F.held = b; b.held = true; b.x = F.x; b.y = F.y; b.vx = b.vy = 0; F.t = 1.4; k.pay(1500, F.x, F.y, true); k.tell('vip', F); }
    },
  },
};
const DIP = Math.atan2(19, 16), DRY = 19;
function aimBrush(q) {
  q.a = q.side * DIP * Math.cos(Math.PI * q.swing);
  const dx = -Math.sin(q.a), dy = Math.cos(q.a);
  Object.assign(q.handle, { x0: q.x + dx * 6, y0: q.y + dy * 6, x1: q.x + dx * 23, y1: q.y + dy * 23 });
}
const CAT = [[60, 87], [73, 48], [30, 90], [46, 34]];                // where it likes to be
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
    pay(n, x, y, big) { n *= m.bonus * (m.twice || 1); m.score += n; tell('hit', { n, x, y, big }); },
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
    for (const w of m.walls) { if (w.gate && b.lane || w.gone?.(b)) continue; const [x, y] = near(b, w.x0, w.y0, w.x1, w.y1), hard = bat(b, x, y, R + (w.radius || 0), w.bounce); if (hard >= 0) w.hit?.(b, hard, x, y); }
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
const RGB = { dino: '255,188,74', mini: '255,220,126', bit: '255,205,117', biz: '255,255,170', art: '255,232,170', old: '255,220,140', synth: '255,80,220', fish: '190,245,255', study: '255,214,140', drift: '255,160,70', rave: '255,90,200' }, HOT = { dino: '#ffce57', mini: '#ffcb55', bit: '#ffcd75', biz: '#ffff00', art: '#d8352a', old: '#ffb52e', synth: '#5ff4ff', fish: '#ffd23f', study: '#ffcf6b', drift: '#ffb52e', rave: '#7dff3a' }, CHIP = ['#b13e53', '#ef7d57', '#ffcd75'];
const tableArt = kind => kind === 'dino' && look.museum ? 'pin_dino_museum' : 'pin_' + kind;
export const ready = kind => !!PART[kind] && [tableArt(kind), tableArt(kind) + '_s'].map(n => want(n)).every(Boolean);
const HEART = ['.xx.xx.', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...'];
// v: k is how many pixels a table unit is, and x, y where the table's corner goes. line: what the display at the bottom says when it has something to say.
export function drawMachine(g, m, v) {
  const { kind } = m, { x: ox, y: oy, k, now } = v, S = pics[tableArt(kind) + '_s'], hot = HOT[kind], blink = Math.sin(now / 130) > 0;
  const part = (n, x, y, a = 1, only = 0) => { const [sx, sy, w, h, dx, dy] = PART[kind][n], q = only ? Math.min(h, only * 10) : h; if (a < 1) g.globalAlpha = a; g.drawImage(S, sx, sy, w, q, x + dx, y + dy, w / 10, q / 10); g.globalAlpha = 1; };
  const flash = (n, x, y, a) => { if (a <= 0) return; g.globalCompositeOperation = 'lighter'; part(n, x, y, Math.min(0.75, a)); g.globalCompositeOperation = 'source-over'; };
  const words = (t, x, y, z, c, edge) => { g.font = type(z); g.textAlign = 'center'; g.textBaseline = 'middle'; if (edge) { g.lineJoin = 'round'; g.lineWidth = z * 0.22; g.strokeStyle = edge; g.strokeText(t, x, y); } g.fillStyle = c; g.fillText(t, x, y); };
  const lamp = (x, y, r, a = 1) => { g.globalCompositeOperation = kind === 'art' ? 'source-over' : 'lighter'; glow(g, x, y, r, RGB[kind], a); g.globalCompositeOperation = 'source-over'; };
  g.save(); g.translate(ox, oy); g.scale(k, k); g.drawImage(pics[tableArt(kind)], -0.5, -1, 102, 152);
  for (const l of m.lanes) if (l.on || m.quick && blink) { if (kind === 'art') { g.fillStyle = '#1d1d1f'; g.beginPath(); g.arc(l.x, l.y, 2.7, 0, TAU); g.fill(); words(l.c, l.x, l.y + 0.2, 3.6, '#fff'); } else { lamp(l.x, l.y, 9, 0.8); words(l.c, l.x, l.y + 0.2, 4.6, '#fff', '#0008'); } }
  for (const e of [0, 1]) { const x = e ? 84.5 : 7.5, on = m.kick[e] && !m.tilt; g.fillStyle = on ? hot : 'rgba(0,0,0,.35)'; if (on && kind !== 'art') lamp(x, 131, 6, 0.4); if (on && kind === 'mini') g.fillStyle = hot; g.beginPath(); g.moveTo(x, 125); g.lineTo(x + 2.4, 130); g.lineTo(x - 2.4, 130); g.fill(); g.fillRect(x - 0.9, 130, 1.8, 5); }
  const tall = [], stand = (y, f) => tall.push([y, f]), paid = y => { for (let i = 2; i <= 5; i++) if (m.bonus >= i) { lamp(34 + (i - 2) * 8, y, 6.5, 0.9); words('×' + i, 34 + (i - 2) * 8, y + 0.2, 2.9, '#fff', '#0006'); } };
  ({
    dino() { drawBath(g, m, now, part, lamp, words, stand, paid); },
    mini() {
      paid(121);
      const q = m.brush, h = m.rack, pulse = 0.5 + 0.5 * Math.sin(now / 180);
      for (const p of m.town) {
        const active = !p.paint && !q.swing && (p.i === 1 || p.i === 1 + q.side);
        if (active) lamp(p.x, p.y + 6.7, 6, 0.35 + pulse * 0.4);
        stand(p.y + 4, () => {
          const y = p.y - p.hit * 0.95;
          if (p.paint < 2) part(p.name, p.x, y);
          if (p.paint) {
            g.save();
            if (p.paint < 2) {
              // A ragged front of wet color runs from the threshold up to the roof.
              g.beginPath(); g.moveTo(p.x - 11, y + 9);
              for (let i = -11; i <= 11; i++) g.lineTo(p.x + i, y + 9 - 27 * (p.paint - 1) + 0.84 * Math.sin(i * 2));
              g.lineTo(p.x + 11, y + 9); g.clip();
            }
            part(p.name + 'Color', p.x, y); g.restore();
          }
          flash(p.name, p.x, y, p.hit * 0.47);
          if (active) {
            g.strokeStyle = '#ffe493'; g.lineWidth = 0.5 + pulse * 0.4;
            g.beginPath(); g.arc(p.x, p.y, 7.8, 0.87, 2.27); g.stroke();
          }
        });
      }
      const angle = q.a * 0.92 - Math.PI / 2, col = q.a < 0 ? 'brushR' : 'brushB';
      stand(70, () => {
        g.save(); g.translate(q.x, q.y - 2.3); g.rotate(angle);
        g.lineCap = 'round'; g.lineWidth = 4.6; g.strokeStyle = '#00191055'; g.beginPath(); g.moveTo(-22, 1.1); g.lineTo(22, 1.1); g.stroke();
        part(col, 0, 0); g.restore();
      });
      if (h.down) lamp(h.x, h.y, 15, h.down * (0.4 + pulse * 0.5));
      stand(h.y + 2, () => {
        const tip = h.held ? Math.max(0, 1 - h.time / 0.42) : Math.max(0, 1 - (DRY - h.dry) / 0.36);
        g.save(); g.translate(h.x, h.y - 4.2 * (1 - h.down)); g.rotate(-tip * 0.27);
        g.scale(1, 0.46 + h.down * 0.54); part('rack', 0, 0);
        if (h.held) {
          head(g, 0, -1 + tip * 6, R, '');
          if (want('pinball')) for (const e of [-1, 1]) if (h.time < (e < 0 ? 0.9 : 0.65)) g.drawImage(pics.pb_ball, e * 6 - 3, -3.7 + tip * 5, 6, 6);
        }
        g.restore();
        if (h.down === 1 && !h.held) words('▼', h.x, h.y - 8 + pulse, 4, hot, '#122e2a');
      });
    },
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
    fish() {
      paid(120); const P = m.pool, B = m.bass, h = m.hook; g.lineCap = 'round';
      for (let j = 0; j < 4; j++) { g.beginPath(); for (let i = 0; i <= 26; i++) { const r = 15 - i * 0.5, a = P.a + j * TAU / 4 + i * 0.17; g.lineTo(P.x + Math.cos(a) * r, P.y + Math.sin(a) * r); } g.strokeStyle = `rgba(216,255,250,${P.held ? 0.85 : 0.5})`; g.lineWidth = j % 2 ? 0.45 : 0.9; g.stroke(); }
      if (P.held) for (let i = 0; i < 4; i++) { const u = (now / 700 + i / 4) % 1; g.strokeStyle = `rgba(230,255,255,${1 - u})`; g.lineWidth = 0.35; g.beginPath(); g.arc(P.x + Math.sin(i * 2.1) * 2.4, P.y - u * 9, 0.6 + u, 0, TAU); g.stroke(); }
      for (const d of m.ducks) if (!d.off) stand(d.y + 2, () => part('duck', d.x, d.y + Math.sin(now / 260 + d.i * 2) * 0.35, Math.max(0.01, Math.min(1, (d.x - 21) / 4, (71 - d.x) / 4))));
      const u = (1 - B.gape) * 5.2, x = 80 - B.hit * 1.4; if (B.open > 0 && !B.held) lamp(80, 72, 9, 0.35 + 0.2 * Math.sin(now / 140)); stand(67, () => { part('jawu', x, 62 + u); flash('jawu', x, 62 + u, B.hit * 0.5); }); stand(88, () => { part('jawl', x, 82 - u); flash('jawl', x, 82 - u, B.hit * 0.5); });
      for (let i = 0; i < 3; i++) { g.fillStyle = i < B.n ? '#ffd23f' : 'rgba(255,255,255,.28)'; g.beginPath(); g.arc(72.2, 68.6 + i * 3.4, 0.9, 0, TAU); g.fill(); }
      v.over = () => { const b = m.balls.find(q => q.ride), [hx, hy] = b ? [b.x, b.y - (b.z || 0) * 0.51 - 5] : [h.x, h.y - 6 - Math.min(1, h.wait / 2) * 52]; g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 0.22; g.beginPath(); g.moveTo(20.6, 2.8); g.quadraticCurveTo(hx + 1.6, (hy + 2.8) / 2, hx, hy - 3.6); g.stroke(); part('hook', hx, hy + 5); };
    },
    study() {
      paid(122); const D = m.disc, C = m.cat, h = m.bed; g.save(); g.translate(D.x, D.y); g.rotate(D.a); part('disc', 0, 0); g.restore();
      for (const a of [-0.7, 2.44]) { g.fillStyle = 'rgba(255,235,200,.1)'; g.beginPath(); g.moveTo(D.x, D.y); g.arc(D.x, D.y, 16.2, a - 0.22, a + 0.22); g.fill(); } if (D.hit) lamp(D.x, D.y, 18, D.hit * 0.5); words([33, 45, 78][D.n], 55.8, 67.8, 2.7, '#ffcf6b'); stand(D.y + 1, () => part('spin', D.x, D.y));
      for (const q of m.books) { const f = q.lean > 0.5; stand(f ? q.y - 20 : q.y + 2.6, () => part((f ? 'flat' : 'book') + q.i, f ? 83.4 : 84 + q.lean, q.y + q.d * q.lean * 1.6)); }
      stand(C.y + 3, () => { const hop = C.walk > 0 ? Math.abs(Math.sin(now / 90)) * 1.4 : 0, back = C.walk > 0 && CAT[C.at][0] < C.fx, w = 1 + Math.sin(now / 900) * 0.015 + C.hit * 0.08; g.save(); g.translate(C.x, C.y - hop); g.scale(back ? -w : w, 2 - w); part('cat', 0, 0); flash('cat', 0, 0, C.hit * 0.5); g.restore(); if (C.walk <= 0 && !C.n) for (let i = 0; i < 2; i++) { const u = (now / 2600 + i / 2) % 1; g.globalAlpha = 1 - u; words('z', C.x + 5 + Math.sin(u * 6) + u * 2, C.y - 6 - u * 7, 2 + u * 2, '#fff6e6', '#3a1e22'); g.globalAlpha = 1; } });
      if (h.held) stand(75, () => { head(g, h.x, 56, R * 1.04, ''); g.fillStyle = '#d4564a'; g.beginPath(); g.roundRect(4.6, 58.4, 11.8, 15.4, 1.4); g.fill(); g.fillStyle = '#fff1d8'; g.fillRect(4.6, 59.4, 11.8, 1.5); for (let i = 0; i < 3; i++) { const u = (now / 1500 + i / 3) % 1; g.globalAlpha = 1 - u; words('z', 13 + u * 4, 52 - u * 9, 2.4 + u * 2.4, '#fff6e6', '#3a1e22'); g.globalAlpha = 1; } });
      v.over = () => { g.save(); g.translate(55.6, 47.6); g.rotate(-1.2 + D.n * 0.13 + Math.sin(D.a) * 0.012 + D.hit * 0.08); part('arm', -14, 0); g.restore(); };
    },
    drift() {
      paid(120.5); const C = m.car, h = m.pit, on = m.balls.find(b => b.lap), t = n => n ? n.toFixed(2) : '-.--';
      for (const e of [0, 1]) for (let i = 0; i < 4; i++) { const y = 80 - ((now / (m.boost[e] ? 60 : 260) + i * 7) % 28), x = e ? 82.5 : 9.5; g.strokeStyle = `rgba(255,181,46,${(0.25 + m.boost[e] * 0.75) * Math.min(1, (y - 52) / 5, (80 - y) / 5)})`; g.lineWidth = 1; g.lineJoin = 'miter'; g.beginPath(); g.moveTo(x - 2.8, y + 2); g.lineTo(x, y); g.lineTo(x + 2.8, y + 2); g.stroke(); }
      words(t(on ? on.lap.t : m.time), 49.6, 63, 5, on ? '#ffb52e' : '#ff5a1f'); words(t(m.quickest), 49.6, 68.4, 4, '#7dff9a'); for (let i = 0; i < 3; i++) { g.fillStyle = i < m.laps % 3 ? '#ffb52e' : '#2a2e38'; g.beginPath(); g.arc(58.6, 62.4 + i * 3, 0.9, 0, TAU); g.fill(); }
      if (C.away <= 0) for (let i = 9; i > 0; i--) { const a = C.a - i * 0.13 - 0.25; g.fillStyle = `rgba(205,210,222,${0.2 * (1 - i / 10)})`; g.beginPath(); g.arc(46 + Math.cos(a) * 14, 42 + Math.sin(a) * 9 - i * 0.12, 1.8 + i * 0.32, 0, TAU); g.fill(); }
      stand(C.y + 3, () => { const s = C.a, d = Math.atan2(-Math.cos(s) * 9, -Math.sin(s) * 14) - (C.away > 0 ? 0 : 0.5) + C.spin * TAU, q = d / TAU * 8, i = Math.round(q); if (C.away > 0) { g.fillStyle = '#a04a34'; for (const [x, y] of [[-3.6, 1.8], [2.4, 1.8], [-3.6, -1.6], [2.4, -1.6]]) g.fillRect(C.x + x, C.y + y, 2, 1.4); } g.save(); g.translate(C.x, C.y - (C.away > 0 ? 1.2 : 0)); g.rotate(-(q - i) * TAU / 8); const n = 'car' + ((i % 8) + 8) % 8; part(n, 0, 0); flash(n, 0, 0, C.hit * 0.6); g.restore(); for (let j = 0; j < 4; j++) { g.strokeStyle = j < C.tires ? '#fff' : 'rgba(255,255,255,.2)'; g.lineWidth = 0.7; g.beginPath(); g.arc(C.x - 4.2 + j * 2.8, C.y - 8, 0.8, 0, TAU); g.stroke(); } });
      if (h.held) { lamp(h.x, h.y, 9, 0.8); stand(200, () => { words((h.took - h.t).toFixed(1), h.x, h.y, 4.6, '#fff', '#0b0c0f'); }); }
    },
    rave() {
      paid(121); const B = m.guard, full = m.build / m.full;
      for (const q of m.tiles) if (q.on || q.t) { const c = NEON[(q.i % 4 + (q.i >> 2) * 3) % 4], x = 31 + q.i % 4 * 7.6, y = 57 + (q.i >> 2) * 7.6; g.globalAlpha = q.on ? 0.72 + m.thump * 0.2 : q.t; g.fillStyle = c; g.beginPath(); g.roundRect(x, y, 7.2, 7.2, 0.5); g.fill(); g.globalAlpha = 0.4 + q.t * 0.5; g.fillStyle = '#fff'; g.beginPath(); g.roundRect(x + 1.6, y + 1.4, 4, 3.4, 0.6); g.fill(); g.globalAlpha = 1; }
      for (let i = 0; i < 16; i++) { g.fillStyle = i / 16 < full && (m.wait <= 0 || blink) || m.hype > 0 ? NEON[m.hype > 0 ? (i + Math.floor(now / 160)) % 4 : i < 6 ? 3 : i < 12 ? 2 : 0] : '#2a1a3e'; g.fillRect(30.2 + i * 2, 91.1, 1.6, 2.2); }
      for (const c of m.cones) { const x = c.i ? 82.5 : 9.5, z = 1 + Math.max(m.thump * 0.12, c.hit * 0.3); if (c.hit) lamp(c.x + c.d * 3, c.y, 15, c.hit * 0.7); for (let i = 0; i < 3; i++) stand(c.y - 8 + i * 8, () => { g.save(); g.translate(x, c.y - 8 + i * 8 - 2.6); g.scale(z, z); part('woof', 0, 2.6); g.restore(); }); }
      stand(31, () => { if (B.aside > 0) return; g.strokeStyle = '#c4122a'; g.lineWidth = 1; g.beginPath(); g.moveTo(64.5, 31.4); g.quadraticCurveTo(71, 35, 77.5, 31.4); g.stroke(); });
      stand(B.y + 3, () => { const x = B.x - B.slide * 11 + (B.hit ? Math.sin(now / 22) * B.hit : 0); part('guard', x, B.y + B.slide * 2); flash('guard', x, B.y + B.slide * 2, B.hit * 0.5); }); if (B.aside > 0) { lamp(71, 26, 10, 0.5 + 0.3 * Math.sin(now / 200)); }
      v.over = () => { if (m.hype > 0) { g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { const a = Math.PI / 2 + Math.sin(now / 900 + i * 1.05) * 0.85, x = 46 + Math.cos(a) * 150, y = 6 + Math.sin(a) * 150; g.strokeStyle = NEON[i % 4]; for (const [w, o] of [[2.2, 0.13], [0.5, 0.6]]) { g.lineWidth = w; g.globalAlpha = o * Math.min(1, m.hype); g.beginPath(); g.moveTo(46, 6); g.lineTo(x, y); g.stroke(); } } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
        if (m.wait > 0) { const z = 1 + 0.06 * Math.sin(now / 110); g.save(); g.translate(46, 48); g.scale(z, z); words(m.fake || m.wait > 2.7 ? 'wait for it' : 'WAIT FOR IT', 0, 0, 9, '#fff', '#c4127a'); g.restore(); } };
    },
  })[kind]();
  for (const p of m.bumps) stand(p.y + 3, () => { const s = 1 + p.hit * 0.1; g.save(); g.translate(p.x + p.dx, p.y + p.dy); g.scale(s, s); part(p.name, 0, 0); flash(p.name, 0, 0, p.hit); g.restore(); if (p.hit) lamp(p.x, p.y, 16, p.hit * 0.7); });
  for (const s of m.slings) if (s.hit > 0.05) { const f = x => s.e < 0 ? x : MID * 2 - x; g.strokeStyle = kind === 'art' ? '#e0405c' : '#fff'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(f(18.6), 98); g.quadraticCurveTo(f(23.5 + s.hit * 3), 108 - s.hit, f(27.4), 118); g.stroke(); lamp(f(22), 109, 11, s.hit * 0.8); }
  m.fl.forEach((f, i) => stand(f.y + 1, () => { const e = f.e ? -1 : 1, n = f.long / PART_LONG[kind][f.pic]; g.save(); g.translate(f.x, f.y); g.scale(e, 1); g.rotate(f.a); g.scale(n, 1); if (m.tilt) g.globalAlpha = 0.6; part(f.pic, 0, 0); g.restore(); }));
  const balls = up => m.balls.forEach((b, i) => { if (!!b.ride !== up || b.held) return; const z = b.z || 0, f = () => { if (!up) { g.fillStyle = 'rgba(0,0,0,.38)'; g.beginPath(); g.ellipse(b.x + 0.9, b.y + 1.3, R, R * 0.85, 0, 0, TAU); g.fill(); } if (i && kind === 'dino') return part('pearl', b.x, b.y - z*.51); if (i && want('pinball')) { const q = R * 2.3; g.drawImage(pics.pb_ball, b.x - q / 2, b.y - q / 2 - 0.5 - z * 0.51, q, q); return; } g.save(); g.translate(b.x, b.y - 0.5 - z * 0.51); g.rotate(Math.sin(b.spin) * 0.5); head(g, 0, 0, R * 1.04, m.tilt ? 'sad' : ''); if (!i) stickers(g, R); g.restore(); }; up ? f() : stand(b.y, f); });
  balls(false); tall.sort((a, b) => a[0] - b[0]); for (const [, f] of tall) f(); balls(true); v.over?.(); if (kind === 'biz') part('tube', 46, 55);
  if (m.bits) for (const p of m.bits) { g.globalAlpha = 1 - p.t / 0.6; g.fillStyle = CHIP[p.c]; g.fillRect(p.x - 0.8, p.y - 0.8, 1.6, 1.6); g.globalAlpha = 1; }
  for (const p of v.pops) { g.globalAlpha = (1 - p.t) * 0.9; g.strokeStyle = hot; g.lineWidth = 1.3 * (1 - p.t); g.beginPath(); g.arc(p.x, p.y, (p.r || 6) + 1 + p.t * 8, 0, TAU); g.stroke(); g.globalAlpha = 1; }
  if (m.waiting()) { g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(90.9, 104, 3.2, 30); g.fillStyle = hot; g.fillRect(90.9, 134 - 30 * m.pull, 3.2, 30 * m.pull); }
  // the display
  g.save(); g.beginPath(); g.rect(22.4, 145.4, 47.2, 5); g.clip(); const c = { dino: '#fff3af', mini: '#ffdf81', bit: '#73eff7', biz: '#7dff7a', art: '#ffb52e', old: '#ffb52e', synth: '#ff6fe0', fish: '#8ff0ff', study: '#ffcf6b', drift: '#ff8a3a', rave: '#7dff3a' }[kind], z = 3.4; g.font = `400 ${z * 1.35}px "VT323", monospace`; g.textBaseline = 'middle'; g.fillStyle = c; g.shadowColor = c; g.shadowBlur = 4 * Math.min(2, devicePixelRatio || 1);
  const t = m.tilt ? 'TILT' : v.line; if (t) { const w = g.measureText(t).width; g.textAlign = 'left'; g.fillText(t, w > 46 ? 23 - Math.max(0, Math.min(w - 45, (now - v.since) / 1000 * 14 - 8)) : 46 - w / 2, 148); } else if (kind === 'old') {      // little wheels with numbers on
    g.shadowBlur = 0; const s = String(m.score).padStart(6, '0'); [...s].forEach((d, i) => { const x = 23.2 + i * 3.7; g.fillStyle = '#f7ecd2'; g.fillRect(x, 145.8, 3.4, 4.3); g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x, 145.8, 3.4, 0.8); g.fillRect(x, 149.4, 3.4, 0.7); words(d, x + 1.7, 148.1, 3.4, '#1d1a16'); }); g.font = `400 ${z * 1.25}px "VT323", monospace`; g.fillStyle = c; g.textAlign = 'right'; g.fillText((m.bonus > 1 ? `×${m.bonus} ` : '') + (m.left === 1 ? 'last ball' : `${m.left} balls`), 68.8, 148);
  } else { g.textAlign = 'left'; g.fillText(m.score.toLocaleString('en-US'), 23.4, 148); g.textAlign = 'right'; g.fillText((m.bonus > 1 ? `×${m.bonus}  ` : '') + (m.left === 1 ? 'last ball' : `${m.left} balls`), 68.8, 148); }
  g.restore(); g.restore();
}
const PART_LONG = { dino: { fl: 14.7 }, mini: { fl: 14.7, fr: 14.7 }, bit: { fl: 14.7 }, biz: { fl: 14.7, fr: 14.7 }, art: { fl: 19, fr: 10.5 }, old: { fl: 14.7 }, synth: { fl: 14.7, fr: 14.7 }, fish: { fl: 14.7 }, study: { fl: 14.7, fr: 14.7 }, drift: { fl: 14.7 }, rave: { fl: 14.7, fr: 14.7 } }, NEON = ['#ff2fb3', '#22e3ff', '#ffe600', '#7dff3a'];
