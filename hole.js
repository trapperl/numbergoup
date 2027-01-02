import { district, streets, curb, traffic } from './boroughs.js';
import { ground } from './dinoTown.js';
// The hole: it is a hole. Small things fall in, it gets bigger, so bigger things fall in.
import { worth, owned, extra } from './core.js';
import { digit } from './games.js';
import { look, ACCENT, plainInk, WARNING } from './look.js';
import * as on from './guise.js';
import { hat } from './wear.js';
import { decorate, drawLot, drawLocal, paving } from './districts.js';
import { want, put, pic } from './art.js';

const TAU = Math.PI * 2, rnd = Math.random, TILT = 0.84, BLOCK = 7, ROAD = 3.4, N = 4;
export const SIZE = N * (BLOCK + ROAD) + ROAD, ENOUGH = 0.9;
// need: how wide the hole has to be. pay: what it is worth. pic: name, size in units. h: how tall it looks.
export const KIND = {
  man: { need: 0.35, pay: 1, pic: 'man', wide: 0.95, h: 0.8 }, cone: { need: 0.4, pay: 1, pic: 'o_cone', wide: 0.85, h: 0.5 }, hydrant: { need: 0.45, pay: 1, pic: 'o_hydrant', wide: 0.95, h: 0.6 },
  bench: { need: 0.78, pay: 2, pic: 'o_bench', wide: 1.7, h: 0.5 }, tree: { need: 0.85, pay: 2.5, pic: 'tree', wide: 2.5, h: 1.4 }, car: { need: 1.1, pay: 5, pic: 'car', wide: 3.1, h: 0.7 }, bus: { need: 1.6, pay: 9, pic: 'bus', wide: 3.2, h: 1 },
  house: { need: 1.75, pay: 11, pic: 'o_house', wide: 4.6, h: 2 }, shop: { need: 2, pay: 14, pic: 'o_shop', wide: 4.6, h: 2 }, flats: { need: 2.4, pay: 20, pic: 'o_flats', wide: 6.4, h: 3 }, tower: { need: 2.8, pay: 34, pic: 'o_tower', wide: 8, h: 4.6 },
};
const NAMES = ['xX_hole_Xx', 'definitely_real', 'dave', 'player 4471', 'holelotta', 'mom', 'big_kevin', 'not a bot', 'guest'], PAINT = ['red', 'blue', 'gold', 'green'];

export function makeTown(tell = () => {}, r = rnd, town = 1, kit = {}) {       // kit: { wide, fast, long }, from the shop
  const plots = [], list = [], add = (k, x, y, o = {}) => list.push({ k, x, y, fall: 0, a: r() * 9, ...o }), step = BLOCK + ROAD, pick = a => a[Math.floor(r() * a.length)];
  const map = kit.plan ? streets(kit.plan, BLOCK, ROAD) : null;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const lot = map?.lots[i * N + j];
    const cx = lot ? lot.x + lot.w/2 : ROAD + i * step + BLOCK / 2, cy = lot ? lot.y + lot.h/2 : ROAD + j * step + BLOCK / 2;
    const centre = lot ? lot.kind === 'city' : (i === 1 || i === 2) && (j === 1 || j === 2), kind = lot ? lot.kind : centre ? 'city' : r() < 0.24 ? 'park' : r() < 0.35 ? 'shops' : 'homes';
    const first = list.length;
    for (const a of [-1, 1]) for (const b of [-1, 1]) { const x = cx + a * (lot ? lot.w / 4 : 1.72), y = cy + b * (lot ? lot.h / 4 : 1.72); if (kind === 'city') add(r() < 0.45 ? 'tower' : 'flats', x, y); else if (kind === 'shops') add(r() < 0.6 ? 'shop' : 'flats', x, y); else if (kind === 'homes') add(r() < 0.8 ? 'house' : 'tree', x, y); else { add('tree', x - 0.7, y + (r() - 0.5), { v: r() < 0.5 ? 0 : 1 }); add('tree', x + 0.8, y + (r() - 0.5), { v: r() < 0.5 ? 0 : 1 }); add('bench', x, y + 1.2); } }
    if (lot) curb(add, lot, pick, r);
    else for (let n = 0; n < 11; n++) { const s = pick([0, 1, 2, 3]), t = (r() - 0.5) * 6.2, e = 3.22; add(pick(['man', 'man', 'man', 'cone', 'hydrant', 'man', 'bench'].slice(0, s % 2 ? 6 : 7)), cx + (s === 0 ? -e : s === 2 ? e : t), cy + (s === 1 ? -e : s === 3 ? e : t)); }
    plots.push({ first, end: list.length, city: centre, packed: kind === 'park' });
  }
  if (map) traffic(add, kit.plan, map, SIZE, PAINT, pick, r);
  else {
    for (let i = 0; i <= N; i++) for (const flat of [0, 1]) for (let n = 0; n < 4; n++) { const way = r() < 0.5 ? 0 : 1, line = i * step + ROAD / 2 + (way ? 0.72 : -0.72) * (flat ? 1 : -1), t = (n + r() * 0.7) * SIZE / 4, d = flat ? (way ? 0 : 2) : (way ? 1 : 3); add(r() < 0.18 ? 'bus' : 'car', flat ? t : line, flat ? line : t, { d, c: pick(PAINT) }); }
    for (let n = 0; n < 34; n++) { const i = Math.floor(r() * (N + 1)) * step + ROAD / 2 + (r() - 0.5) * 2.4, t = r() * SIZE; add(r() < 0.6 ? 'cone' : 'man', n % 2 ? i : t, n % 2 ? t : i); }
  }
  const names = [...NAMES].sort(() => r() - 0.5), spots = [[0.1, 0.1], [0.9, 0.12], [0.88, 0.9]];
  const hole = (x, y, o) => ({ x, y, R: 0.62, vx: 0, vy: 0, n: 0, ...o }), you = hole(SIZE * 0.5, SIZE * 0.5 + 0.01, { you: true, R: 0.62 + 0.1 * (kit.wide || 0) });
  const m = { list, map, blocks: decorate(list, plots), holes: [you, ...spots.map(([x, y], i) => hole(x * SIZE, y * SIZE, { name: names[i], R: 0.62 + Math.min(5, town) * 0.06 }))], you, all: list.length, gone: 0, left: Math.max(30, 75 - town * 15) + 10 * (kit.long || 0), end: '', town };
  const speed = h => ((h.you ? 5.4 : 3.1) + h.R * 0.95) * (h.you ? 1 + 0.12 * (kit.fast || 0) : 1), grow = (h, v) => { h.R = Math.min(5.2, Math.sqrt(h.R * h.R + v * (h.you ? 0.0145 : 0.011))); };
  m.step = dt => {
    if (m.end) return; m.left -= dt; if (m.left <= 0) { m.end = 'time'; tell('time'); return; }
    for (const h of m.holes) {
      if (!h.you) { h.think = (h.think || 0) - dt; if (h.think <= 0 || !h.to || h.to.fall) { h.think = 1.2 + r(); h.to = seek(m, h); } const o = h.to || { x: SIZE / 2, y: SIZE / 2 }, d = Math.hypot(o.x - h.x, o.y - h.y) || 1; h.vx = (o.x - h.x) / d * Math.min(1, d * 2); h.vy = (o.y - h.y) / d * Math.min(1, d * 2); }
      const s = speed(h) * dt; h.x = Math.max(0.3, Math.min(SIZE - 0.3, h.x + h.vx * s)); h.y = Math.max(0.3, Math.min(SIZE - 0.3, h.y + h.vy * s));
    }
    for (const o of m.list) {
      if (o.fall) { o.fall += dt * 2.6; const h = o.by, q = Math.min(1, dt * 7); o.x += (h.x - o.x) * q; o.y += (h.y - o.y) * q; continue; }
      if (o.d !== undefined) { const v = 1.5 * dt * [1, 1, -1, -1][o.d]; if (o.d % 2) o.y = (o.y + v + SIZE) % SIZE; else o.x = (o.x + v + SIZE) % SIZE; } else if (o.k === 'man') { o.x += Math.cos(o.a + m.left * 0.4) * dt * 0.4; o.y += Math.sin(o.a + m.left * 0.4) * dt * 0.4; }
      o.lean = 0; for (const h of m.holes) { const d = Math.hypot(o.x - h.x, o.y - h.y), k = KIND[o.k]; if (d > h.R + 0.4) continue; if (h.R >= k.need && d < Math.max(h.R * 0.45, h.R - k.need * 0.55)) { o.fall = 0.001; o.by = h; m.gone++; h.n++; grow(h, k.pay); if (h.you) tell('eat', o); break; } o.lean = Math.sign(h.x - o.x) * 0.07; }
    }
    m.list = m.list.filter(o => o.fall < 1);
    for (const a of m.holes) for (const b of m.holes) if (a !== b && !a.dead && !b.dead && a.R > b.R * 1.12 && Math.hypot(a.x - b.x, a.y - b.y) < a.R - b.R * 0.25) { b.dead = true; grow(a, b.R * b.R * 14); if (b.you) { m.end = 'eaten'; tell('eaten', a); return; } if (a.you) { tell('rival', b); } }
    if (m.holes.some(h => h.dead)) m.holes = m.holes.filter(h => !h.dead);
    if (m.gone >= m.all * ENOUGH) { m.end = 'clear'; tell('clear'); }
  };
  return m;
}
// What a hole wants: the most food for the least walking.
export function seek(m, h) {
  let top = 0, to = null; for (const o of m.list) { const k = KIND[o.k]; if (o.fall || h.R < k.need * 1.02) continue; const v = k.pay / (Math.hypot(o.x - h.x, o.y - h.y) + 1.2) ** 1.4; if (v > top) { top = v; to = o; } }
  if (h.you) for (const b of m.holes) if (b !== h) { const d = Math.hypot(b.x - h.x, b.y - h.y); if (h.R > b.R * 1.2 && d < 12) { const v = 30 / (d + 1.2) ** 1.4; if (v > top) { top = v; to = b; } } }
  return to;
}

export function makeHole(api) {
  let W = 360, H = 400, m = null, over = 0, ate = 0, town = 1, grab = null, hold = 0, due = 0, dueIn = 0, view = 11, words = [], think = 0, to = null, pop = 0, shut = '';
  const own = id => owned(api.s, id), P = () => worth(api.s) * extra(api.s, 'o_pay');
  function collect() { if (!due) return; api.win(Math.ceil(P() * due * 0.75 * api.mult()), W / 2 + (rnd() - 0.5) * 30, H * 0.52 - m.you.R * K() * TILT - 16, due > 15); due = 0; }
  function tell(what, o) {
    if (what === 'eat') { ate++; api.streak++; due += KIND[o.k].pay; pop = 1; if (KIND[o.k].pay > 8) { api.sound.thud(); navigator.vibrate?.(20); } else api.sound.click(0.35); }
    else if (what === 'rival') { api.tally?.('rival'); ate++; api.win(P() * 60 * api.mult(), W / 2, H * 0.4, true); api.sound.fanfare(); api.say(`you ate ${o.name}. they were probably real`); }
    else { collect(); over = 2.2; shut = what; api.record('hole', ate);
      if (what === 'clear') { api.win(P() * 160 * api.mult(), W / 2, H * 0.45, true); api.sound.fanfare(); api.say('nothing left. on to the next town', 2600); }
      else if (what === 'eaten') { api.tally?.('eaten'); api.streak = 0; api.sound.boom(); api.say(`eaten by ${o.name}`, 3000); } else { api.streak = 0; api.sound.thud(); api.say(`time. ${Math.round(m.gone / m.all * 100)}% of the town is in a hole`, 3000); } }
  }
  const fresh = on => { if (on) town++; else { town = 1; ate = 0; } m = makeTown(tell, rnd, town, { plan: (town > 1 || api.s.best.hole >= 30) && district(rnd), wide: own('o_wide'), fast: own('o_fast'), long: own('o_long') }); over = 0; to = null; due = 0; if (grab) steer(grab.px, grab.py); };
  const steer = (x, y) => { grab.px = x; grab.py = y; let dx = x - grab.x, dy = y - grab.y; const d = Math.hypot(dx, dy); if (d > 44) { grab.x = x - dx / d * 44; grab.y = y - dy / d * 44; } if (d < 5) { m.you.vx = m.you.vy = 0; return; } const q = Math.min(1, d / 30) / d; m.you.vx = dx * q; m.you.vy = dy * q; };
  const game = {
    hint: 'drag anywhere. small things first',
    get busy() { return over > 0; },
    enter() { if (!m || m.end) fresh(shut === 'clear'); grab = null; m.you.vx = m.you.vy = 0; },
    down(x, y) { grab = { x, y, px: x, py: y }; if (m) m.you.vx = m.you.vy = 0; },
    move(x, y) { if (!grab) grab = { x, y, px: x, py: y }; if (!over) steer(x, y); },
    up() { grab = null; m.you.vx = m.you.vy = 0; },
    turn(dx, dy) { m.you.vx = dx; m.you.vy = dy; hold = 0.6; },
    tick(dt) {
      pop = Math.max(0, pop - dt * 5); if (hold && (hold = Math.max(0, hold - dt)) === 0 && !grab) m.you.vx = m.you.vy = 0;
      if (over) { over -= dt; if (over <= 0) fresh(shut === 'clear'); } else m.step(dt);
      if ((dueIn -= dt) <= 0 && due && (due > 2 || dueIn < -0.7)) { dueIn = 0.18; api.record('hole', ate); collect(); }
      view += (9.5 + m.you.R * 4.6 - view) * Math.min(1, dt * 2.5);
    },
    bot(dt) {
      if (over) return; const y = m.you; if ((think -= dt) <= 0 || !to || to.fall || to.dead) { think = 0.5; to = seek(m, y); }
      const threat = m.holes.find(h => !h.you && h.R > y.R * 1.1 && Math.hypot(h.x - y.x, h.y - y.y) < h.R + 2.2); let dx = 0, dy = 0;
      if (threat) { dx = y.x - threat.x; dy = y.y - threat.y; } else if (to) { dx = to.x - y.x; dy = to.y - y.y; } const d = Math.hypot(dx, dy) || 1, q = Math.min(1, d * 1.5) / d; y.vx = dx * q; y.vy = dy * q;
    },
    draw(g) { if (m) scene(g); },
  };
  const K = () => Math.max(W, H * 0.72) / view;
  let sheet, local;
  function scene(g) {
    const k = K(), loud = look.n, nice = loud && want('hole'), you = m.you, X = x => W / 2 + (x - you.x) * k, Y = y => H * 0.52 + (y - you.y) * k * TILT, r = (x, y, w, h, c, rad = 0) => { g.fillStyle = c; g.beginPath(); g.roundRect(X(x), Y(y), w * k, h * k * TILT, rad * k); g.fill(); }, step = BLOCK + ROAD;
    local = nice && look.theme && want('o_lot0');
    sheet = nice && !look.theme && want('districts') && pic('districts');
    const dino = look.theme === 'dino', kit = on.dressed(), P = kit && on.pal();
    const flat = local && kit && (dino ? ['#766858', '#a6aa75'] : paving[look.theme] || [P.board, P.cell]);
    const lay = (n, size) => (look.theme === 'dino' ? ground : on.pave)(g, n, X(0), Y(0), size * k, TILT);
    if (loud) {
      g.fillStyle = kit ? P.sea[1] : '#7ec8e8'; g.fillRect(0, 0, W, H);
      r(-1.2, -1.2, SIZE + 2.4, SIZE + 2.4, kit ? P.kerb : '#f3dfa6', 1);
      r(0, 0, SIZE, SIZE, flat ? flat[0] : '#6e7688');
      if (kit && !flat) lay('k_road', 4);
    }
    else { g.strokeStyle = '#444'; g.lineWidth = 2; g.strokeRect(X(0), Y(0), SIZE * k, SIZE * k * TILT); }
    if (loud) { g.strokeStyle = kit ? P.line : 'rgba(255,255,255,.55)'; g.lineWidth = Math.max(1, k * 0.08); g.setLineDash([k * 0.6, k * 0.55]); g.lineDashOffset = 0; g.beginPath(); for (let i = 0; i <= N; i++) { const t = i * step + ROAD / 2; const y = Y(m.map?.down[i] ?? t), x = X(m.map?.across[i] ?? t); g.moveTo(X(0), y); g.lineTo(X(SIZE), y); g.moveTo(x, Y(0)); g.lineTo(x, Y(SIZE)); } g.stroke(); g.setLineDash([]); }
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const lot = m.map?.lots[i * N + j];
      const { x, y, w, h } = lot || { x: ROAD + i * step, y: ROAD + j * step, w: BLOCK, h: BLOCK };
      if (X(x + w) < -5 || X(x) > W + 5 || Y(y + h) < -5 || Y(y) > H + 5) continue;
      if (!loud) { r(x, y, w, h, '#141414', 0.4); continue; }
      r(x - 0.12, y - 0.05, w + 0.24, h + 0.24, kit ? P.edge : '#565d6d', 0.5);
      r(x - 0.12, y - 0.12, w + 0.24, h + 0.2, kit ? P.kerb : '#efe6d6', 0.5);
      const center = lot ? lot.kind === 'city' : (i === 1 || i === 2) && (j === 1 || j === 2);
      const fill = flat ? flat[1] : sheet ? m.blocks[i * N + j] : center ? '#d9cfbd' : '#97d56b';
      r(x + 0.62, y + 0.62, w - 1.24, h - 1.24, fill, 0.35);
      if (kit && !flat) lay(center ? 'k_road' : 'k_floor', 3);
    }
    const now = performance.now();
    for (const h of [...m.holes].sort((a, b) => a.R - b.R)) {
      const x = X(h.x), y = Y(h.y), R = h.R * k * (h.you ? 1 + pop * 0.04 : 1), c = h.you ? (loud ? dino ? '#fff1bd' : '#2f7bff' : '#fff') : loud ? ['#ff4b6e', '#ff9f1c', '#9b5cff'][NAMES.indexOf(h.name) % 3] : '#8a8a8a'; if (x < -R || x > W + R || y < -R || y > H + R) continue;
      const s = g.createLinearGradient(0, y - R * TILT, 0, y + R * TILT); s.addColorStop(0, loud ? dino ? '#533427' : '#3a3f55' : '#000'); s.addColorStop(0.45, '#07080d'); s.addColorStop(1, '#000'); g.fillStyle = s; g.beginPath(); g.ellipse(x, y, R, R * TILT, 0, 0, TAU); g.fill();
      g.save(); g.beginPath(); g.ellipse(x, y, R, R * TILT, 0, 0, Math.PI); g.lineTo(x - R, y - R * 6 - 400); g.lineTo(x + R, y - R * 6 - 400); g.closePath(); g.clip(); for (const o of m.list) if (o.fall && o.by === h) thing(g, o, k, X(o.x), Y(o.y) + o.fall * o.fall * KIND[o.k].h * k * 2.1 + o.fall * k * 0.4, nice, now, 1 - o.fall * 0.25); g.restore();
      g.strokeStyle = c; g.lineWidth = Math.max(2, k * 0.09); g.beginPath(); g.ellipse(x, y, R, R * TILT, 0, 0, TAU); g.stroke();
    }
    const near = m.list.filter(o => { if (o.fall) return false; const x = X(o.x), y = Y(o.y), q = KIND[o.k].wide * k; return x > -q && x < W + q && y > -q && y < H + q; }).sort((a, b) => a.y - b.y);
    for (const o of near) { const behind = o.y > you.y && Math.abs(o.x - you.x) < 1.6 + you.R * 0.6 && o.y - you.y < KIND[o.k].h * 0.95 + you.R; g.globalAlpha = behind && KIND[o.k].h > 1.5 ? 0.45 : 1; thing(g, o, k, X(o.x), Y(o.y), nice, now, 1); } g.globalAlpha = 1;
    for (const h of m.holes) { const x = X(h.x), y = Y(h.y) - h.R * k * TILT; if (x < -60 || x > W + 60 || y < -10 || y > H + 20) continue; if (h.you) { hat(g, x, y + k * 0.45, k * 0.5); continue; } if (dino && loud && (y < 75 || y > H || x < 0 || x > W)) continue; const size = 14, bad = h.R > you.R * 1.12; g.font = `${loud ? look.weight : 600} ${size}px ${look.font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = '#000'; const half = dino && loud ? g.measureText(h.name).width / 2 + 5 : 0, label = half ? Math.max(half, Math.min(W - half, x)) : x; g.strokeText(h.name, label, y - 12); g.fillStyle = bad ? (loud ? '#ff9a8a' : plainInk(ACCENT.hole, WARNING)) : '#fff'; g.fillText(h.name, label, y - 12); }
    if (grab && !over) { g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 2; g.beginPath(); g.arc(grab.x, grab.y, 34, 0, TAU); g.stroke(); g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.arc(grab.px, grab.py, 13, 0, TAU); g.fill(); }
    const tag = (t, x, w = 84, c = '#fff') => { if (loud) { g.fillStyle = 'rgba(24,30,48,.82)'; g.beginPath(); g.roundRect(x - w / 2, 27, w, 28, 14); g.fill(); } digit(g, t, x, 41.5, 17, c); }; const s = Math.max(0, Math.ceil(m.left)); tag(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, W / 2, 66, s < 11 ? (loud ? '#ff8a7a' : plainInk(ACCENT.hole, WARNING)) : '#fff'); if (W > 280) { tag(`${ate} eaten`, 54, 92); tag(`${Math.min(100, Math.floor(m.gone / m.all / ENOUGH * 100))}%`, W - 42, 66); }
    if (over) { g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(0, 0, W, H); const t = shut === 'clear' ? 'ALL GONE' : shut === 'eaten' ? 'EATEN' : 'TIME'; g.font = `${loud ? look.weight : 800} 50px ${look.font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = '#000'; g.strokeText(t, W / 2, H * 0.42); g.fillStyle = loud ? '#ffe14d' : '#fff'; g.fillText(t, W / 2, H * 0.42); digit(g, `${ate} ${ate === 1 ? 'thing' : 'things'} eaten`, W / 2, H * 0.42 + 46, 20, '#fff'); }
  }
  function thing(g, o, k, x, y, nice, now, q) {
    const t = KIND[o.k], z = t.wide * k * q; g.save(); g.translate(x, y); if (o.lean) g.rotate(o.lean * (1 + 0.4 * Math.sin(now / 60)));
    if (nice && look.theme === 'dino' && !o.fall && t.h < 1.5 && !o.local) {
      const w = (o.k === 'man' ? .46 : o.k === 'tree' ? .85 : t.wide*.5)*k;
      g.fillStyle = '#2b1c153d'; g.beginPath();
      g.ellipse(.065*k, o.k === 'man' ? 0 : .095*k, w*.47, w*.18, o.d % 2 ? Math.PI/2 : 0, 0, TAU); g.fill();
    }
    if (nice && look.theme === 'dino' && o.k === 'man') {
      const hop = Math.abs(Math.sin(now / 160 + o.a)) * k * .06;
      put(g, o.a < 4.5 ? 'walker' : 'walker2', 0, -k*.32 - hop, z*1.68);
      if (!o.fall) hat(g, k*.015, -k*.58 - hop, k*.21);
      g.restore(); return;
    }
    if (sheet && o.cell !== undefined) drawLot(g, sheet, o, k * q);
    else if (local && (o.local || t.h > 1.5)) drawLocal(g, pic(o.local || t.pic), o, k * q * (look.theme === 'dino' ? .88 : 1), look.theme === 'mini' || look.theme === 'dino');
    else if (nice) { const n = o.k === 'tree' ? 'tree' + (o.v || 0) : o.k === 'car' ? `car_${o.c}${o.d}` : o.k === 'bus' ? 'bus' + o.d : t.pic; if (o.k === 'man') { const hop = Math.abs(Math.sin(now / 160 + o.a)) * k * 0.06; g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(0, 0, k * 0.26, k * 0.1, 0, 0, TAU); g.fill(); put(g, n, 0, -k * 0.4 - hop, z); } else put(g, n, 0, 0, z); }
    else { const v = { man: 255, cone: 170, hydrant: 200, bench: 150, tree: 110, car: 220, bus: 190, house: 130, shop: 150, flats: 95, tower: 75 }[o.k], c = `rgb(${v},${v},${v})`; g.fillStyle = c; if (/^(man|cone|hydrant|tree)$/.test(o.k)) { g.beginPath(); g.arc(0, 0, k * (o.k === 'tree' ? 0.6 : 0.24) * q, 0, TAU); g.fill(); } else { const [a, b] = { bench: [1.4, 0.4], car: o.d % 2 ? [0.75, 1.6] : [1.6, 0.75], bus: o.d % 2 ? [0.8, 2.6] : [2.6, 0.8], house: [1.9, 1.7], shop: [2.3, 1.8], flats: [2.3, 2.1], tower: [2.4, 2.4] }[o.k]; g.fillRect(-a / 2 * k * q, -b / 2 * k * TILT * q, a * k * q, b * k * TILT * q); if (t.h > 1.5) { g.strokeStyle = '#000'; g.lineWidth = 2; g.strokeRect(-a / 2 * k * q + 4, -b / 2 * k * TILT * q + 4, a * k * q - 8, b * k * TILT * q - 8); } } }
    if (o.k === 'man' && !o.fall && !(sheet && o.cell !== undefined)) hat(g, 0, -k * 0.4, k * 0.23); g.restore();
  }
  return { games: { hole: game }, resize(a, b) { W = a; H = b; } };
}
