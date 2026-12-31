// Pinball. Left thumb, right thumb, and somebody else's idea of a good time. A different table for every skin.
// The table is 100 wide and 150 tall. Nothing in makeTable touches the page, so it can be played in a test.
import { worth, owned, extra, short } from './core.js';
import { digit } from './games.js';
import { look, ACCENT, face as type, plainInk } from './look.js';
import * as on from './guise.js';
import { head } from './you.js';
import { want, put, glow, pic, decal, stickers } from './art.js';
import { bath } from './dinoBath.js';
import { MACHINES, makeMachine, drawMachine, ready } from './machines.js';

const TAU = Math.PI * 2, rnd = Math.random, G = 92, R = 2.7, FAST = 215, STEP = 1 / 480;
export const TW = 100, TH = 150, MID = 46;
const PIVOT = [[29, 130], [63, 130]], REST = 0.5, UP = -0.52, SWING = 17, HOLE = 4.4, KNOCK = 6.6;

// name: what it says on the machine. lanes: three letters along the top. drop: four targets to knock down. side: which wall they are on (1 is right).
// bumps: where the round ones are. say: [all the targets are down, extra balls, one is lost, that was the last one]
export const TABLES = {
  dino: bath,
  mini: { name: 'WET PAINT', lanes: 'DIP', drop: 'COAT', side: -1, bumps: [[32, 49], [59, 56], [41, 76]], say: ["first COAT's on. aim for the hole", 'mind the wet ones', 'check the carpet', 'we can still use that bit for gravel'] },
  '': { name: 'NUMBER GO UP: THE MACHINE', lanes: 'SUM', drop: 'MORE', side: 1, bumps: [[33, 54], [59, 54], [46, 72]], say: ["that's MORE. the hole's open", 'more balls. good luck watching all of them', 'right down the middle', "game over. check coin return for change"] },
  fish: { name: 'BASS EFFECT', lanes: 'COD', drop: 'BAIT', side: -1, bumps: [[40, 50], [62, 58], [45, 74], [66, 78]], say: ["they've taken the BAIT. the hole's open", 'they come in schools', 'it got away', 'it was this big'] },
  study: { name: 'OVERDUE', lanes: 'NAP', drop: 'QUIZ', side: 1, bumps: [[29, 58], [50, 50], [57, 72]], say: ["that's the QUIZ done. the hole's open", 'group project. one of these does all the work', 'it went under the bed', 'ok, bed'] },
  bit: { name: 'CONTINUE? 9', lanes: 'LAG', drop: 'BOSS', side: -1, bumps: [[37, 52], [55, 52], [37, 72], [55, 72]], say: ["BOSS is down. the hole's a warp zone", 'players 2 and 3 sharing a controller', 'life lost between flippers', 'game over. blow on it and try again'] },
  biz: { name: 'THE QUARTERLY', lanes: 'FAX', drop: 'MEMO', side: 1, bumps: [[30, 50], [46, 62], [62, 74]], say: ["everyone's read the MEMO. the hole's open", 'we hired two more balls', 'that ball is pursuing other opportunities', "let's circle back to this table"] },
  synth: { name: 'MIAMI, LATE', lanes: 'VHS', drop: 'HAIR', side: -1, bumps: [[46, 49], [33, 66], [60, 66]], say: ["the HAIR is down. the hole's open", 'triple feature', 'be kind, rewind', 'the credits are rolling and they all have mustaches'] },
  drift: { name: 'NO RETURN SPRING', lanes: 'GAS', drop: 'TIRE', side: 1, bumps: [[56, 50], [32, 60], [54, 72]], say: ["that's all four TIREs. the hole's open", "there's a convoy", 'took the corner too wide', 'out of gas'] },
  rave: { name: 'WAIT FOR IT', lanes: '3AM', drop: 'BASS', side: -1, bumps: [[34, 50], [58, 50], [46, 63], [62, 76]], say: ["the BASS dropped. the hole's open", 'they brought friends', "last seen by the speakers", "lights on. line up for the waffle truck"] },
  art: { name: 'UNTITLED (FLIPPERS)', lanes: 'WHY', drop: 'SOLD', side: 1, bumps: [[37, 60], [62, 51], [50, 78]], say: ["SOLD. the hole's open to the public", "it's a series now", 'untitled (missing)', 'the museum is closing'] },
};

export function makeTable(kind = '', tell = () => {}, r = rnd, o = {}) {
  const T = TABLES[kind] || TABLES[''], long = 14.7 + 0.9 * (o.long || 0), walls = [], S = (x0, y0, x1, y1, k = {}) => { const w = { x0, y0, x1, y1, bounce: 0.42, ...k }; walls.push(w); return w; };
  const arch = []; for (let i = 0; i <= 28; i++) { const a = Math.PI + i / 28 * Math.PI; arch.push([50.5 + Math.cos(a) * 46.5, 44 + Math.sin(a) * 40]); }
  arch.slice(1).forEach((p, i) => S(...arch[i], ...p, { bounce: 0.12 }));
  S(4, 44, 4, 160); S(97, 44, 97, 160); S(88, 42, 88, 160); S(88, 42, 95.5, 32, { gate: true });
  for (const x of [31, 41, 51, 61]) S(x, 24, x, 32, { bounce: 0.3, post: true });
  for (const [x, d] of [[4, 1], [88, -1]]) { S(x, d > 0 ? 45 : 47, x + d * 7.5, 55, { rail: true, bounce: 0.3 }); S(x + d * 7.5, 55, x, 61, { rail: true, bounce: 0.3 }); }       // or everything runs straight down the edge and out
  const flip = e => x => e < 0 ? x : MID * 2 - x, slings = [];
  for (const e of [-1, 1]) {
    const f = flip(e); S(f(11), 104, f(11), 118, { rail: true, bounce: 0.2 }); S(f(11), 118, f(28.5), 129, { rail: true, bounce: 0.15 });
    slings.push({ e, hit: 0 }); S(f(18), 98, f(18), 113); S(f(18), 113, f(27), 119); S(f(18), 98, f(27), 119, { sling: slings.at(-1), bounce: 0.6 });
  }
  const wall = T.side > 0 ? 88 : 4, drops = [...T.drop].map((c, i) => ({ c, y: 67 + i * 7.9, down: false })); for (const d of drops) d.wall = S(wall - T.side * 2.6, d.y - 3.6, wall - T.side * 2.6, d.y + 3.6, { drop: d, bounce: 0.55 });
  const m = {
    T, walls, slings, drops, wall, long, arch, balls: [], bumps: T.bumps.map(([x, y]) => ({ x, y, hit: 0 })), lanes: [...T.lanes].map((c, i) => ({ c, x: 36 + i * 10, on: false })), fl: [{ a: REST, v: 0, on: false }, { a: REST, v: 0, on: false }],
    hole: { x: T.side > 0 ? 10.5 : 81.5, y: 73, open: false, held: null, t: 0 }, left: 3, score: 0, bonus: 1, pull: 0, tilt: 0, shoves: [], saved: !!o.save, end: false, age: 0, quick: 0, kick: [true, true],
  };
  const pay = (n, x, y, big) => { n *= m.bonus; m.score += n; tell('hit', { n, x, y, big }); };
  const serve = () => { m.balls.push({ x: 92.5, y: 141, vx: 0, vy: 0, lane: true, slow: 0, spin: 0 }); m.tilt = 0; m.age = 0; m.pull = 0; m.kick = [true, true]; }; serve();
  const tip = (e, a = m.fl[e].a) => { const [x, y] = PIVOT[e], d = e ? -1 : 1; return [x + d * Math.cos(a) * long, y + Math.sin(a) * long]; };
  const bat = (b, x, y, rr, bounce, vx = 0, vy = 0) => {         // pushed out of a round thing at x, y, which may be moving
    const dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy) || 1e-6; if (d >= rr) return -1; const nx = dx / d, ny = dy / d; b.x = x + nx * rr; b.y = y + ny * rr;
    const into = (b.vx - vx) * nx + (b.vy - vy) * ny; if (into < 0) { b.vx -= (1 + bounce) * into * nx; b.vy -= (1 + bounce) * into * ny; } return -into;
  };
  const near = (b, x0, y0, x1, y1) => { const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((b.x - x0) * dx + (b.y - y0) * dy) / (dx * dx + dy * dy))); return [x0 + dx * t, y0 + dy * t, t]; };
  function one(b, dt) {
    b.vy += G * dt; const v = Math.hypot(b.vx, b.vy); if (v > FAST) { b.vx *= FAST / v; b.vy *= FAST / v; } b.x += b.vx * dt; b.y += b.vy * dt; b.spin += b.vx * dt / R;
    if (b.lane && b.x < 84) b.lane = false;
    if (b.lane && b.y > 141 && b.x > 88) { b.y = 141; b.vy = Math.min(0, b.vy); if (Math.abs(b.vy) < 1) b.vx = 0; }
    for (const w of walls) {
      if (w.gate && b.lane || w.drop?.down) continue; const [x, y] = near(b, w.x0, w.y0, w.x1, w.y1), hard = bat(b, x, y, R, w.bounce); if (hard < 0) continue;
      if (w.drop && hard > 14) { w.drop.down = true; pay(250, x, y); if (drops.every(d => d.down)) { m.hole.open = true; pay(1000, x, y, true); tell('open', { x, y }); } }
      if (w.sling && hard > 16) { w.sling.hit = 1; const e = w.sling.e; b.vx += -e * (50 + r() * 24); b.vy -= 18 + r() * 36; pay(50, x, y); tell('sling', { x, y }); }
    }
    for (const p of m.bumps) if (bat(b, p.x, p.y, KNOCK + R, 0.6) > 0) { const d = Math.hypot(b.x - p.x, b.y - p.y); const k = 50 + r() * 16, j = (r() - 0.5) * 16; b.vx += ((b.x - p.x) * k - (b.y - p.y) * j) / d; b.vy += ((b.y - p.y) * k + (b.x - p.x) * j) / d;       // never the same way twice, or it can go round for good
      p.hit = 1; pay(100, p.x, p.y); tell('bump', p); }
    m.fl.forEach((f, e) => { const [px, py] = PIVOT[e], [x, y, t] = near(b, px, py, ...tip(e)), d = e ? -1 : 1; bat(b, x, y, R + 2.1 - t * 0.7, 0.28, -(y - py) * f.v * d, (x - px) * f.v * d); });
    if (!b.lane && b.y > 23 && b.y < 32) for (const l of m.lanes) if (!l.on && Math.abs(b.x - l.x) < 3.2) {
      l.on = true; pay(100, l.x, 28); tell('lane', l); if (m.lanes.every(q => q.on)) { m.bonus = Math.min(5, m.bonus + 1); m.quick = 1; for (const q of m.lanes) q.on = false; tell('bonus', { x: MID, y: 28 }); }
    }
    const e = b.x < 11 ? 0 : b.x > 81 && b.x < 88 ? 1 : -1; if (e >= 0 && b.y > 137 && m.kick[e] && !m.tilt) { m.kick[e] = false; b.vy = -165; b.vx = 0; b.x = e ? 84.5 : 7.5; tell('kick', b); }       // each side saves one a ball
    const h = m.hole; if (!h.held && h.t <= 0 && Math.hypot(b.x - h.x, b.y - h.y) < 3.4 && v < 150) { h.held = b; h.t = 1; b.vx = b.vy = 0; b.x = h.x; b.y = h.y; tell('in', h); }
    b.slow = v < 5 && !b.lane ? b.slow + dt : 0; if (b.slow > 2.5) { b.slow = 0; b.vx = (r() - 0.5) * 70; b.vy = -60 - r() * 50; tell('stuck', b); }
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
    shove(d = 0) {                          // one is fine. Four in a row and it notices
      if (m.tilt) return; m.shoves = [...m.shoves.filter(t => t < 4), 0]; if (m.shoves.length > 3) { m.tilt = 1; tell('tilt', {}); return; }
      for (const b of m.balls) if (!b.lane) { b.vx += d * 26 + (r() - 0.5) * 22; b.vy -= 32; } tell('shove', {});
    },
    step(dt) {
      if (m.end) return; m.age += m.balls.some(b => !b.lane) ? dt : 0; m.shoves = m.shoves.map(t => t + dt).filter(t => t < 4); for (const p of [...m.bumps, ...slings]) p.hit = Math.max(0, p.hit - dt * 6); m.quick = Math.max(0, m.quick - dt);
      const h = m.hole; if (h.t > 0 && (h.t -= dt) <= 0 && h.held) {
        const b = h.held; h.held = null; h.t = 0.5; b.vx = T.side * (45 + r() * 30); b.vy = -25 - r() * 40; pay(h.open ? 5000 : 500, h.x, h.y, h.open);
        if (h.open) { h.open = false; for (const d of drops) d.down = false; for (let i = 0; i < 1 + (o.many || 0); i++) m.balls.push({ x: MID + (i * 2 - 1) * 5, y: 14, vx: (r() - 0.5) * 60, vy: 0, lane: false, slow: 0, spin: 0 }); tell('many', h); } else tell('out', h);
      }
      for (rest += dt; rest >= STEP; rest -= STEP) {
        m.fl.forEach(f => { const to = f.on && !m.tilt ? UP : REST, was = f.a; f.a += Math.max(-SWING * STEP, Math.min(SWING * STEP * 0.7, to - f.a)); f.v = (f.a - was) / STEP; });
        for (const b of m.balls) if (b !== h.held) one(b, STEP);
        for (let i = 0; i < m.balls.length; i++) for (let j = i + 1; j < m.balls.length; j++) { const a = m.balls[i], b = m.balls[j]; if (a === h.held || b === h.held) continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d >= R * 2 || !d) continue; const nx = dx / d, ny = dy / d, k = (R * 2 - d) / 2; a.x -= nx * k; a.y -= ny * k; b.x += nx * k; b.y += ny * k; const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v < 0) { a.vx += v * nx * 0.95; a.vy += v * ny * 0.95; b.vx -= v * nx * 0.95; b.vy -= v * ny * 0.95; } }
        for (const b of [...m.balls]) if (b.y > TH + 6) { out(b); if (m.end) return; }
      }
    },
  });
}

// What the plain one is painted with; the skins bring their own.
const PAINT = { sky: ['#1c1f6b', '#7a1f8a'], board: '#2a1a6e', kerb: '#ffd23f', line: '#5ff4ff', hot: '#ffe14d', rail: ['#ff3b5c', '#ffffff'], metal: ['#39406a', '#a9b4d8', '#ffffff'], ink: '#ffffff', edge: '#140a3a', glow: '255,225,120' };
const CAPS = ['k_germr', 'k_germy', 'k_germb', 'k_mine'], RUDE = ['do not lean on the glass', 'who shook it', 'bolted down'];

export function makePinball(api) {
  let W = 360, H = 400, m = null, worn = null, over = 0, held = new Map(), keys = [0, 0], charge = 0, pulling = null, pops = [], shake = 0, think = [0, 0, 0], wait = 0, best = 0, bed = null, bedKey = '', lit = 0, line = '', since = 0;
  const show = t => { line = t; since = performance.now(); };
  const own = id => owned(api.s, id), P = () => worth(api.s) * extra(api.s, 'pb_pay') * api.mult(), K = () => Math.min(W / (TW + 2), (H - 26) / (TH + 2.6)), at = (x, y) => [W / 2 + (x - TW / 2 - 0.5) * K(), 20 + (H - 20 - TH * K()) / 2 + y * K()];
  function tell(what, o) {
    const [x, y] = o.x === undefined ? [W / 2, H / 2] : at(o.x, o.y);
    if (what === 'hit') { api.streak++; api.win(P() * (o.n / m.bonus) / 10 * (1 + (m.bonus - 1) * 0.5), x, y - 8, o.big); if (m.score > best) api.record('pinball', m.score); }
    else if (what === 'bump') { api.sound.note(4 + (o.i ?? m.bumps.indexOf(o)) * 2); navigator.vibrate?.(8); pops.push({ x: o.x, y: o.y, r: o.r, t: 0 }); }
    else if (NEWS[what]) NEWS[what](o);
    else if (what === 'sling') api.sound.crack();
    else if (what === 'lane') api.sound.note(9);
    else if (what === 'bonus') { api.sound.coin(); m.kind ? show(`${m.T.lanes}. everything pays ×${m.bonus}`) : api.say(`${m.T.lanes}. everything pays ×${m.bonus}`, 2200); }
    else if (what === 'open') { api.sound.fanfare(); api.say(m.T.say[0], 3000); }
    else if (what === 'in') { api.sound.thud(); if (m.copier) show('copying...'); if (m.motel) show(['', 'checked in. ice is down the hall', 'second guest. no refunds', 'no vacancy'][o.guests]); }
    else if (what === 'out') api.sound.woosh();
    else if (what === 'many') { api.sound.fanfare(); lit = 1; m.kind ? show(m.T.say[1]) : api.say(m.T.say[1], 2800); }
    else if (what === 'kick') { api.sound.boom(); shake = 0.6; pops.push({ x: o.x, y: 140, t: 0 }); }
    else if (what === 'launch') { api.tally?.('table.' + (look.theme || (look.n ? 'loud' : 'plain'))); api.sound.twang(); }
    else if (what === 'stuck') { shake = 0.5; api.sound.thud(); }
    else if (what === 'shove') { shake = 1; api.sound.thud(); navigator.vibrate?.(20); }
    else if (what === 'tilt') { api.tally?.('tilt'); shake = 1; api.sound.boom(); api.say('tilt. easy on the glass', 2600); }
    else if (what === 'again') api.say(!m.used && (m.used = m.free) ? "that one didn't count" : m.kind === 'dino' ? 'one more dip' : 'the string pulled it back', 1800);
    else if (what === 'drop') { api.sound.thud(); if (!o.more) { api.streak = Math.floor(api.streak / 2); api.say(m.T.say[2], 2200); } }
    else if (what === 'end') { api.s.ball.out = true; over = 3; api.streak = 0; api.sound.boom(); api.say(m.T.say[3], 3000); }
  }
  const NEWS = {
    fern() { api.sound.coin(); show('both ferns lit. one free dip'); },
    neck() { api.sound.woosh(); show('long way round'); },
    tooth() { api.sound.crack(); },
    soak() { api.sound.note(9); show('aim for the whirlpool'); },
    dip(q) { api.sound.twang(); if (!m.rack.down && m.rack.dry <= 0) show(q.side < 0 ? 'red for the cottage' : 'blue for the tower'); },
    paint(p) { api.sound.pop(); show(['a red roof for the cottage', 'the mill takes either color', 'blue on the battlements'][p.i]); },
    lower() { api.sound.woosh(); show('drying rack on the right'); },
    dry() { api.sound.click(0.5); show('dry to the touch'); },
    plastic() { api.sound.crack(); show('another kit. this one was on sale'); },
    wind(o) { api.sound.thud(); if (o.n && o.n % 6 === 0) show(['third largest, if you ask them', "it's getting a bit of a lean"][o.n / 6 - 1]); }, gas() { api.sound.crack(); }, pump(o) { api.sound.click(0.3); if (o.n % 4 === 0) show(`${o.n} gallons`); }, sign() { api.sound.crack(); }, signs() { api.sound.fanfare(); show("SLOW DOWN STRING AHEAD · NEXT EXIT 12 FEET"); }, raise() { api.sound.thud(); },
    reel() { api.sound.pop(); }, flip(o) { api.sound.fanfare(); lit = 1; show(o.side ? 'side B. the weird ones' : 'side A again. the hits'); }, lap(o) { api.sound.woosh(); if (o.n < 2) return show(['55. well under the limit', '70. the hair is moving'][o.n]); api.sound.fanfare(); lit = 1; shake = 0.7; api.say(m.T.say[0], 3200); },
    gape() { api.sound.thud(); show("he's open"); }, drain() { api.sound.woosh(); show('down the drain'); }, spit() { api.sound.pop(); }, gulp(o) { api.sound.thud(); show(["he's eaten it", "he's eaten another one", "all you can eat for 25¢"][Math.min(2, o.n - 1)]); },
    bite(o) { api.sound.twang(); show(['got one', 'a keeper', 'bigger than the last guy said', 'they want a photo with it', "that's the same ball again"][Math.min(4, o.n - 1)]); }, duck() { api.sound.pop(); }, ducks() { api.sound.fanfare(); show("ducks cleared. reload the pond"); },
    speed(o) { api.sound.woosh(); show(o.n < 2 ? '45 rpm. nice falsetto' : '78. this is mostly bees'); }, spun() { api.sound.coin(); if (!line) show('once round the record'); }, book() { api.sound.click(0.4); }, shelf(o) { api.sound.fanfare(); show(`you owe the library $${(o.fine / 100).toFixed(2)}`); },
    cat(o) { api.sound.thud(); show(o.n < 2 ? 'he noticed' : "he's decided to let it go"); }, walk() { api.sound.pop(); show('he was leaving anyway'); }, nap(o) { api.sound.thud(); show(['five more minutes', 'ten more minutes', 'calling in sick'][o.n - 1]); }, alarm() { api.sound.crack(); shake = 0.4; },
    tire(o) { api.sound.crack(); if (o.tires) show(['one tire left', 'now legally a bicycle', 'needs a spare'][o.tires - 1]); }, blocks() { api.sound.boom(); show("it's on bricks now"); }, fixed() { api.sound.click(0.4); show('four new tires, same driver'); }, boost() { api.sound.woosh(); }, green() { api.sound.twang(); },
    lapped(o) { api.sound.coin(); show(`${o.t.toFixed(2)} seconds${o.best ? ', a new lap record' : ''}`); }, pits(o) { api.sound.click(0.4); show(o.took < 1.5 ? 'just the windshield, thanks' : o.took < 2.2 ? "he's dropped the nut" : "he's looking for the other nut"); },
    bounced(o) { api.sound.thud(); shake = 0.4; show(o.aside > 0 ? "oh, you're with Dave. go in" : o.n < 2 ? 'not in those shoes' : "he's checking the list"); }, shut() { show('one in, one out'); }, vip() { api.sound.coin(); show('the VIP room is a hallway'); }, tile() { api.sound.click(0.2); }, floor() { api.sound.fanfare(); lit = 1; show('you lit the whole floor and Dave missed it'); }, thump() { api.sound.thud(); }, rise() { api.sound.woosh(); }, notyet() { api.sound.click(0.4); show('no, not yet'); },
    brick() { api.sound.crack(); }, door() { api.sound.woosh(); show('same place, other side'); }, back(o) { api.sound.boom(); show(`it's back. ${o.max} hits this time`); },
    boss(o) { api.sound.thud(); shake = 0.7; navigator.vibrate?.(20); if (o.hp <= 0) { api.sound.fanfare(); shake = 1; api.say(m.T.say[0], 3000); } else show(o.hp === 1 ? 'one more ought to do it' : `it's got ${o.hp} left in it`); },
    bar(o) { api.sound.note(3 + Math.round(o.to / 2)); show(o.to >= 20 ? 'maxed out. order taller chart' : ['up', 'also up', 'up, year on year', 'up, pending review'][Math.floor(rnd() * 4)]); }, big() { api.sound.fanfare(); lit = 1; api.say(m.T.say[0], 3200); },
    tube() { api.sound.woosh(); show("it's in the mail"); }, jam() { api.sound.thud(); show('out of paper. spell FAX'); },
    ate() { api.sound.crack(); show(['banana missing', 'edible installation', 'they keep a spare in the fridge'][Math.floor(rnd() * 3)]); }, tour() { api.sound.woosh(); show('the tour starts here'); }, shop() { api.sound.coin(); show('exit through the gift shop'); },
    sold(o) { api.sound.coin(); show(m.price[o.i] >= 2000 ? 'sold, to the same man' : 'sold. it doubled while you read this'); },
  };
  const selected = () => look.n ? look.theme || 'old' : '';
  const fresh = () => { worn = selected(); line = ''; m = (MACHINES[worn] ? makeMachine : makeTable)(worn, tell, rnd, { long: own('pb_long'), save: own('pb_save'), many: own('pb_many') }); over = 0; pops = []; charge = 0; pulling = null; best = api.s.best.pinball || 0; };
  const game = {
    hint: 'left side, left flipper. right side, right flipper',
    get busy() { return over > 0; },
    enter() { if (!m || m.end || worn !== selected()) fresh(); held.clear(); pulling = null; },
    down(x, y, now, id = 0) { if (over) return; if (m.waiting() && !pulling) { pulling = { id }; charge = 0; } held.set(id, { side: x < W / 2 ? 0 : 1, x, y }); },
    get table() { return m; },
    move(x, y, now, id = 0) { const h = held.get(id); if (h && !h.up && h.y - y > 70) { h.up = true; m.shove(Math.sign(Math.round((x - h.x) / 40))); } },
    cancel(id) { if (pulling?.id === id) { pulling = null; charge = 0; } held.delete(id); },
    up(id) { if (pulling && (id === undefined || pulling.id === id)) { if (id !== undefined || charge) m.launch(charge); pulling = null; charge = 0; } if (id === undefined) held.clear(); else held.delete(id); },
    turn(dx, dy) { if (dx) keys[dx > 0 ? 1 : 0] = 0.16; else if (dy > 0) m.launch(0.8 + rnd() * 0.2); else m.shove(); },
    fire() { if (!m.launch(0.8 + rnd() * 0.2)) keys = [0.16, 0.16]; },
    tick(dt) {
      if (worn !== selected()) fresh();
      if (over) { over -= dt; if (over <= 0) fresh(); }
      if (pulling) charge = Math.min(1, charge + dt * 1.1); m.pull = charge;
      const press = [false, false]; if (!pulling) for (const h of held.values()) press[h.side] = true; keys = keys.map((k, i) => { if (k > 0) press[i] = true; return Math.max(0, k - dt); });
      m.fl.forEach((f, i) => { const p = press[f.side ?? i]; if (p && !f.on && !m.tilt && i < 2) api.sound.click(0.25); f.on = p; }); if (line && performance.now() - since > 1600 + line.length * 45) line = '';
      m.step(Math.min(dt, 0.05)); shake = Math.max(0, shake - dt * 4); lit = Math.max(0, lit - dt * 0.4); for (const p of pops) p.t += dt * 3; pops = pops.filter(p => p.t < 1);
    },
    // It waits until the ball is on the flipper, like anybody. It is late about as often as anybody.
    bot(dt) {
      if (over) return; if (m.waiting()) { if ((wait += dt) > 0.7) { wait = 0; m.launch(0.6 + rnd() * 0.4); } return; }
      think = think.map((t, e) => {
        if (!m.fl[e]) return 0; if (t > 0) { keys[m.fl[e].side ?? e] = 0.05; return t - dt; } if (t < 0) return Math.min(0, t + dt); const F = m.fl[e], [px, py] = m.kind ? [F.x, F.y] : PIVOT[e], [tx, ty] = m.kind ? m.tip(F, F.rest) : m.tip(e, REST);
        for (const b of m.balls) { const u = (b.x - px) / (tx - px); if (u > 0.35 && u < 1.12 && b.vy > -5 && b.y > py + (ty - py) * u - 5.5 - b.vy * 0.03 && b.y < py + (ty - py) * u + 3) return rnd() < 0.13 ? -0.25 : 0.13; } return 0;
      });
    },
    draw(g) {
      if (worn !== selected()) fresh();           // the skin can change from the shop, with the game standing still behind it
      decal.n = api.s.ball.out ? 0 : api.s.ball.n;
      if (m) { g.save(); if (shake) g.translate((rnd() - 0.5) * 7 * shake, (rnd() - 0.5) * 5 * shake); scene(g); g.restore(); } },
  };
  const words = (g, t, x, y, size, c, edge) => { g.font = type(size); g.textAlign = 'center'; g.textBaseline = 'middle'; if (edge) { g.lineJoin = 'round'; g.lineWidth = size * 0.22; g.strokeStyle = edge; g.strokeText(t, x, y); } g.fillStyle = c; g.fillText(t, x, y); };
  // The part that never moves is painted once and kept.
  function board(kit, P, k) {
    const q = Math.min(3, devicePixelRatio || 1), key = [worn, kit, k.toFixed(2), look.n, q].join(); if (bedKey === key) return bed; bedKey = key; bed = document.createElement('canvas'); bed.width = Math.ceil((TW + 2) * k * q); bed.height = Math.ceil((TH + 2) * k * q); const g = bed.getContext('2d'); g.setTransform(k * q, 0, 0, k * q, k * q, 0);
    const shape = () => { g.beginPath(); for (const p of m.arch) g.lineTo(...p); g.lineTo(97, TH + 2); g.lineTo(4, TH + 2); g.closePath(); }, line = (c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (const v of p) g.lineTo(...v); g.stroke(); };
    if (!look.n) { shape(); g.fillStyle = '#0b0b0b'; g.fill(); line('#fff', 0.9, [4, TH + 2], ...m.arch, [97, TH + 2]); }
    else {
      const s = g.createLinearGradient(0, 0, 0, TH); s.addColorStop(0, P.sky[0]); s.addColorStop(1, P.sky[1]); g.fillStyle = s; shape(); g.fill(); g.save(); shape(); g.clip();
      g.globalAlpha = 0.16; for (let i = 0; i < 20; i++) { g.fillStyle = i % 2 ? P.hot : P.line; g.beginPath(); g.moveTo(MID, 92); const a = i / 20 * TAU; g.arc(MID, 92, 150, a, a + TAU / 40); g.fill(); } g.globalAlpha = 1;
      if (kit) { g.save(); g.globalAlpha = 0.55; on.strip(g, 'k_hills', TW, 104, 36, 30); g.restore(); }
      const f = g.createLinearGradient(0, 96, 0, TH); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = f; g.fillRect(0, 96, TW, 60); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(88, 0, 9, TH + 2);
      g.restore(); line(P.edge, 4.6, [4, TH + 2], ...m.arch, [97, TH + 2]); line(P.kerb, 3, [4, TH + 2], ...m.arch, [97, TH + 2]); line('rgba(255,255,255,.55)', 0.6, [3.5, TH + 2], ...m.arch.map(([x, y]) => [x, y - 0.6]), [96.5, TH + 2]);
    }
    line(look.n ? P.edge : '#fff', look.n ? 2.6 : 0.8, [88, 42], [88, TH + 2]); if (look.n) line(P.metal[1], 1.5, [88, 42], [88, TH + 2]);
    for (const w of m.walls) if (w.rail || w.post) { if (look.n) { line(P.edge, 2.8, [w.x0, w.y0 + 0.5], [w.x1, w.y1 + 0.5]); line(w.post ? P.rail[0] : P.metal[1], 1.8, [w.x0, w.y0], [w.x1, w.y1]); line(P.metal[2], 0.5, [w.x0 - 0.3, w.y0], [w.x1 - 0.3, w.y1]); } else line('#fff', 1, [w.x0, w.y0], [w.x1, w.y1]); }
    if (look.n) { g.save(); g.translate(MID, 97); const t = m.T.name, two = t.length > 14 ? t.lastIndexOf(' ', Math.ceil(t.length * 0.62)) : -1, l = two > 0 ? [t.slice(0, two), t.slice(two + 1)] : [t]; g.globalAlpha = 0.95; l.forEach((u, i) => { g.font = type(6); const z = Math.min(6.2, 6 * 46 / g.measureText(u).width); words(g, u, 0, i * 6.6 - (l.length - 1) * 3.3, z, P.hot, P.edge); }); g.restore(); }
    return bed;
  }
  function scene(g) {
    if (m.kind && !ready(m.kind)) {                              // the pictures are still on their way
      const k = K(), [x, y] = at(0, 0); g.save(); g.translate(x, y); g.scale(k, k); g.strokeStyle = '#fff'; g.lineWidth = 0.7; g.lineCap = 'round'; g.beginPath(); for (const w of m.walls) if (!w.gone?.() && !w.gate) { g.moveTo(w.x0, w.y0); g.lineTo(w.x1, w.y1); } for (const c of m.rounds) if (!c.gone?.()) { g.moveTo(c.x + c.r, c.y); g.arc(c.x, c.y, c.r, 0, TAU); } g.stroke();
      g.lineWidth = 3.4; g.beginPath(); for (const f of m.fl) { g.moveTo(f.x, f.y); g.lineTo(...m.tip(f)); } g.stroke(); for (const b of m.balls) head(g, b.x, b.y, R, ''); g.restore(); after(g, x, y, k, PAINT, false); return;
    }
    if (m.kind) { const k = K(), [x, y] = at(0, 0); if (m.kind === 'mini') { g.fillStyle = on.PAL.mini.edge; g.fillRect(-10, -10, W + 20, H + 20); } else if (m.kind === 'old') { const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, '#1f5f5a'); s.addColorStop(1, '#3a1c10'); g.fillStyle = s; g.fillRect(-10, -10, W + 20, H + 20); } else on.wall(g, W, H, 0.45); drawMachine(g, m, { x, y, k, now: performance.now(), pops, line, since }); after(g, x, y, k, m.kind === 'old' ? PAINT : on.PAL[m.kind], true); return; }
    const kit = on.dressed(), P = kit ? on.pal() : PAINT, k = K(), loud = look.n, nice = loud && want('pinball'), now = performance.now(), [ox, oy] = at(0, 0);
    if (loud) { if (kit) on.wall(g, W, H, 0.45); else { const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, '#0d0a2e'); s.addColorStop(1, '#3a0f4e'); g.fillStyle = s; g.fillRect(-10, -10, W + 20, H + 20); } }
    const b = board(kit, P, k); g.drawImage(b, ox - k, oy, (TW + 2) * k, (TH + 2) * k); g.save(); g.translate(ox, oy); g.scale(k, k);
    const on_ = loud ? P.hot : plainInk(ACCENT.pinball), dim = loud ? 'rgba(0,0,0,.4)' : '#2b2b2b', blink = Math.sin(now / 130) > 0;
    // lamps set into the wood
    for (const l of m.lanes) { const y = l.on || m.quick && blink; if (y && loud) glow(g, l.x, 28, 8, P.glow, 0.8); g.fillStyle = y ? on_ : dim; g.beginPath(); g.arc(l.x, 28, 3.2, 0, TAU); g.fill(); words(g, l.c, l.x, 28.2, 4.4, y ? '#1a1030' : '#fff'); }
    for (let i = 2; i <= 5; i++) { const x = MID + (i - 3.5) * 8, y = m.bonus >= i; g.fillStyle = y ? on_ : dim; g.beginPath(); g.roundRect(x - 3.4, 107, 6.8, 4.6, 2); g.fill(); words(g, '×' + i, x, 109.5, 3.4, y ? '#1a1030' : '#fff'); }
    const h = m.hole; if (h.open) { if (loud) glow(g, h.x, h.y, 13 + Math.sin(now / 120) * 2, P.glow, 0.9); g.strokeStyle = on_; g.lineWidth = 0.9; g.beginPath(); g.arc(h.x, h.y, HOLE + 1.6 + Math.sin(now / 160) * 0.7, 0, TAU); g.stroke(); const d = m.T.side, u = (now / 500) % 1; g.globalAlpha = 1 - u; g.fillStyle = on_; g.beginPath(); g.moveTo(h.x + d * (9 + 5 * (1 - u)), h.y); g.lineTo(h.x + d * (13 + 5 * (1 - u)), h.y - 3); g.lineTo(h.x + d * (13 + 5 * (1 - u)), h.y + 3); g.fill(); g.globalAlpha = 1; }
    g.fillStyle = loud ? P.metal[1] : '#fff'; g.beginPath(); g.arc(h.x, h.y, HOLE + 0.7, 0, TAU); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(h.x, h.y, HOLE, 0, TAU); g.fill();
    for (const d of m.drops) { const w = d.wall, s = m.T.side, x = w.x0 + s * 0.2; if (d.down) { g.fillStyle = dim; g.fillRect(x - 0.6, d.y - 3.3, 1.2, 6.6); words(g, d.c, x - s * 5, d.y, 5, on_); continue; } g.fillStyle = loud ? P.edge : '#000'; g.fillRect(x - 1.6, d.y - 3.9, 3.2, 8.2); g.fillStyle = loud ? P.rail[0] : '#fff'; g.fillRect(x - 1.2, d.y - 3.6, 2.4, 7.2); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(x - 1.2, d.y - 3.6, 2.4, 0.9); words(g, d.c, x - s * 5, d.y, 5, 'rgba(255,255,255,.55)'); }
    for (const s of m.slings) { const f = x => s.e < 0 ? x : MID * 2 - x, q = s.hit * 2.4; g.beginPath(); g.moveTo(f(18), 98); g.quadraticCurveTo(f(22.5 + q), 108.5 - q * 0.5, f(27), 119); g.lineTo(f(18), 113); g.closePath(); g.fillStyle = loud ? (s.hit > 0.1 ? P.hot : P.rail[0]) : s.hit > 0.1 ? on_ : '#000'; g.fill(); g.strokeStyle = loud ? P.rail[1] : '#fff'; g.lineWidth = 1.3; g.lineJoin = 'round'; g.stroke(); for (const [a, c] of [[18, 98], [18, 113], [27, 119]]) { g.fillStyle = loud ? P.metal[2] : '#fff'; g.beginPath(); g.arc(f(a), c, 1.3, 0, TAU); g.fill(); } }
    for (const e of [0, 1]) { const x = e ? 84.5 : 7.5, y = m.kick[e] && !m.tilt; g.fillStyle = y ? on_ : dim; g.beginPath(); g.moveTo(x, 126); g.lineTo(x + 2.4, 131); g.lineTo(x - 2.4, 131); g.fill(); g.fillRect(x - 0.9, 131, 1.8, 5); }
    // the round ones
    m.bumps.forEach((p, i) => {
      const q = 1 + p.hit * 0.16; if (loud) { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(p.x + 1, p.y + 2, KNOCK * 1.12, KNOCK * 1.05, 0, 0, TAU); g.fill(); if (p.hit) glow(g, p.x, p.y, 17, P.glow, p.hit); }
      if (kit) { g.fillStyle = P.edge; g.beginPath(); g.arc(p.x, p.y, KNOCK * 1.08 * q, 0, TAU); g.fill(); g.fillStyle = p.hit > 0.2 ? P.hot : P.metal[1]; g.beginPath(); g.arc(p.x, p.y, KNOCK * q, 0, TAU); g.fill(); g.fillStyle = p.hit > 0.2 ? '#fff' : P.sky[i % 2]; g.beginPath(); g.arc(p.x, p.y, KNOCK * 0.84 * q, 0, TAU); g.fill(); put(g, CAPS[i % 4], p.x, p.y - 0.4, KNOCK * 1.75 * q); }
      else if (nice) put(g, 'pb_bump' + i % 3, p.x, p.y, KNOCK * 2.5 * q);
      else { g.fillStyle = p.hit ? on_ : loud ? P.rail[0] : '#000'; g.strokeStyle = '#fff'; g.lineWidth = 1; g.beginPath(); g.arc(p.x, p.y, KNOCK * q - 0.5, 0, TAU); g.fill(); g.stroke(); words(g, '1', p.x, p.y + 0.3, 7, p.hit ? '#000' : '#fff'); }
    });
    for (const p of pops) { g.globalAlpha = 1 - p.t; g.strokeStyle = on_; g.lineWidth = 1.4 * (1 - p.t); g.beginPath(); g.arc(p.x, p.y, KNOCK + 1 + p.t * 8, 0, TAU); g.stroke(); g.globalAlpha = 1; }
    // the spring
    { const y = 144.5 + m.pull * 4, b0 = m.waiting(); g.strokeStyle = loud ? P.metal[2] : '#fff'; g.lineWidth = 0.9; g.beginPath(); for (let i = 0; i <= 8; i++) g.lineTo(92.5 + (i % 2 ? 2.4 : -2.4), y + i * (TH + 1 - y) / 8); g.stroke(); g.fillStyle = loud ? P.rail[0] : '#fff'; g.fillRect(89.8, y - 0.8, 5.4, 1.6); if (b0) { g.fillStyle = dim; g.fillRect(90.9, 104, 3.2, 30); g.fillStyle = on_; g.fillRect(90.9, 134 - 30 * m.pull, 3.2, 30 * m.pull); } }
    m.fl.forEach((f, e) => {
      const [x, y] = PIVOT[e]; g.save(); g.translate(x, y); if (e) g.scale(-1, 1); g.rotate(f.a);
      for (const [c, w, dy] of loud ? [['rgba(0,0,0,.35)', 0.4, 1.4], [P.edge, 0.6, 0], [m.tilt ? '#777' : P.rail[0], 0, 0], ['rgba(255,255,255,.45)', -1.5, -0.7]] : [['#fff', 0, 0]]) { g.fillStyle = c; g.beginPath(); g.arc(0, dy, 2.2 + w, Math.PI / 2, -Math.PI / 2); g.arc(m.long, dy, 1.45 + w * 0.7, -Math.PI / 2, Math.PI / 2); g.closePath(); g.fill(); }
      g.fillStyle = loud ? P.metal[2] : '#000'; g.beginPath(); g.arc(0, 0, 0.9, 0, TAU); g.fill(); g.restore();
    });
    for (const q of m.balls) {
      const small = q === h.held ? 0.7 : 1; if (loud) { g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(q.x + 0.9, q.y + 1.5, R, R * 0.9, 0, 0, TAU); g.fill(); }
      if (q === m.balls[0] || !nice) { g.save(); g.translate(q.x, q.y); g.rotate(Math.sin(q.spin) * 0.5); head(g, 0, 0, R * small * 1.02, m.tilt ? 'sad' : ''); if (q === m.balls[0]) stickers(g, R * small); g.restore(); } else put(g, 'pb_ball', q.x, q.y, R * 2.3 * small);
    }
    g.restore();
    after(g, ox, oy, k, P, loud);
  }
  function after(g, ox, oy, k, P, loud) {
    const on_ = loud ? P.hot : plainInk(ACCENT.pinball);
    const tag = (t, x, y, right) => { const z = Math.max(12, Math.min(16, k * 5)); g.font = type(z); const w = g.measureText(t).width + 16; x = right ? x - w / 2 : x + w / 2; if (loud) { g.fillStyle = 'rgba(10,8,30,.82)'; g.beginPath(); g.roundRect(x - w / 2, y - 12, w, 24, 12); g.fill(); } digit(g, t, x, y + 1, z, '#fff'); };
    if (!m.kind || !loud) { tag(m.score.toLocaleString('en-US'), 4, 38); tag(m.left === 1 ? 'last ball' : `${m.left} balls`, W - 4, 38, true); }
    if (m.waiting() && !over) words(g, pulling ? 'let go' : 'hold, then let go', ox + MID * k, oy + 84 * k, Math.max(14, k * 5.4), '#fff', loud ? P.edge : '#000');
    if (m.tilt) words(g, 'TILT', ox + MID * k, oy + 60 * k, k * 17, loud ? P.rail[0] : on_, loud ? '#fff' : '#000');
    if (over) { g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(-10, -10, W + 20, H + 20); words(g, m.score.toLocaleString('en-US'), W / 2, H * 0.4, Math.min(46, W / 8), on_, '#000'); words(g, m.score > best && best ? "that's your best one" : 'it goes again in a second', W / 2, H * 0.4 + 40, 17, '#fff', '#000'); }
  }
  return { games: { pinball: game }, resize(a, b) { W = a; H = b; } };
}
