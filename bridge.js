import { formation, advance } from './procession.js';
// Bridge: the other game from the advert, played the way the advert plays it. Little gates come down the left, barrels wait
// behind a door on the right, and a very large crowd comes down the middle. You can only stand in one place at a time.
import { streak } from './dino.js';
import { worth, short, owned, extra } from './core.js';
import { digit } from './games.js';
import { look, mix, ACCENT, plainInk, WARNING } from './look.js';
import * as on from './guise.js';
import { hat, herdHat } from './wear.js';
import { you, head, drawYou, face } from './you.js';
import { want, put, pic, glow } from './art.js';

const TAU = Math.PI * 2, rnd = Math.random;
export const GROW = 1.6, WORSE = 0.12;   // how much bigger the crowd is, wave after wave, and how much worse that gets
// ---- the run itself. x goes across the bridge, y away from you, in the units the bridge was modeled in ----
export const LANE = 1.15, EDGE = 1.5, NECK = 0.8, DOOR = 3.6, FAR = 22, BACK = 4.3, WIDE = 1.5;
const GATES = 1.5, APART = 0.62, ROLL = 2.6;                // how fast gates come, how far apart, and how fast a barrel rolls
const same = v => { let best = 1; for (let d = 1; d < 13; d++) for (let k = 1; k < 10; k++) { const n = k * (10 ** d - 1) / 9; if (Math.abs(n - v) < Math.abs(best - v)) best = n; } return best; };   // 33, 999: the only numbers an advert knows
export function makeMarch(tell = () => {}, r = rnd, kit = {}) {       // kit: { men, gun, last }, from the shop
  let march, beat;
  let spare = kit.last ? 12 : 0, gate = 0, red = 6, bite = 0, doors = 0;
  const m = { n: 6 + 4 * (kit.men || 0), x: 0, gun: 1 + 0.2 * (kit.gun || 0), wave: 0, things: [], end: false, clock: 0, best: 6, front: BACK, foes: 0, all: 0, boss: null, door: null, aim: 0 };
  const some = f => Math.max(1, Math.round(m.n * f));
  function wave() {
    // Limit the jump between waves. Once the counts stop growing, scale
    // the carryover too, or a full army can win forever standing still.
    const crowd = m.wave ? m.all * Math.min(2.8, GROW + WORSE * m.wave) : 12;
    m.all = m.foes = Math.min(1e14, crowd);
    if (crowd > m.all) m.n = Math.max(1, Math.round(m.n * m.all / crowd));
    m.wave++; m.lump = m.all / Math.min(22, 7 + m.wave); m.owed = 0; m.boss = null;
    march = formation(m.wave, kit.rare); beat = 0;
  }
  function shut() { doors++; const hp = same(m.all * 11) / 10; m.door = { hp, full: hp, hurt: 0, v: Math.max(3, same(m.all * 0.025)), gun: doors % 4 === 0 }; }
  function lose(n) { m.n = Math.max(0, m.n - n); tell('lost'); if (!m.n && spare) { m.n = spare; spare = 0; m.front = Math.max(m.front, 2.4); if (m.boss) m.boss.y = Math.max(m.boss.y, 2.4); tell('spare'); } if (!m.n) { m.end = true; tell('end'); } }
  const gain = (n, o) => { const was = m.n; m.n = Math.max(1, Math.min(1e13, n)); m.best = Math.max(m.best, m.n); tell(m.n >= was ? 'more' : 'less', o); };
  // +1, +1, +1. Now and then one of them is red, with room to step around it.
  function drop(y) {
    if (march) {
      const pattern = march[1], mark = pattern[beat++ % pattern.length];
      if (mark !== '.') m.things.push({ k: 'gate', op: '+', y,
        v: mark === '-' ? -some(.22) : Number(mark) * Math.max(1, Math.round(m.all * .018)) });
      return;
    }
    red--; const bad = red === 0; if (red <= 0) { if (red === -1) red = 7 + Math.floor(r() * 6); if (!bad) return; }
    m.things.push(bad ? { k: 'gate', op: '+', v: -some(0.15 + r() * 0.2), y } : r() < 0.012 ? { k: 'gate', op: '×', v: 2, y } : { k: 'gate', op: '+', v: Math.max(1, Math.round(m.all * 0.018)), y });
  }
  wave(); shut(); for (gate = 2.4; gate < FAR; gate += APART) drop(gate); gate -= FAR;
  function step(dt) {
    if (m.end) return; m.clock += dt; m.aim = 0;
    if ((gate -= dt * GATES) <= 0) { gate += APART; drop(FAR); }
    m.front -= dt * (0.62 + Math.min(0.3, m.wave * 0.012)); if (m.boss) { const b = m.boss; b.y -= dt * 0.55 * advance(b, march, m.clock - b.t); b.x += Math.sign(m.x - b.x) * Math.min(Math.abs(m.x - b.x), dt * 0.12); b.x = Math.max(-0.3, Math.min(0.3, b.x)); b.hurt = Math.max(0, b.hurt - dt * 6); }
    for (const o of m.things) { o.y -= dt * (o.k === 'gate' ? GATES : ROLL); if (o.bump) o.bump = Math.max(0, o.bump - dt * 6); }
    const d = m.door; d.hurt = Math.max(0, d.hurt - dt * 6);
    if (d.out) { if (d.out.left && (d.out.t -= dt) <= 0) { d.out.t = 0.36; d.out.left--; m.things.push({ k: d.gun && !d.out.left ? 'gun' : 'barrel', v: d.v, y: DOOR }); } if (!d.out.left && (d.out.t -= dt) < -1) shut(); }
    // Everybody shoots straight ahead.
    const hit = m.n * m.gun * dt * 1.35;
    if (m.x < -NECK) { const g = m.things.filter(o => o.k === 'gate' && o.y > 0.2 && o.y < 5).sort((a, b) => a.y - b.y)[0]; if (g) { m.aim = g.y; if (g.op === '+') { const was = Math.trunc(g.v); g.v += hit * (g.v < 0 ? 0.05 : 0.02); if (Math.trunc(g.v) !== was) g.bump = 1; } } }
    else if (m.x > NECK) { m.aim = d.out ? 0 : DOOR; if (!d.out) { d.hurt = 1; if ((d.hp -= hit) <= 0) { d.hp = 0; d.out = { left: 5, t: 0 }; tell('door', d); } } }
    else {
      const b = m.boss; m.aim = b ? Math.min(b.y, 6) : Math.max(0.2, m.front);
      if (b) { b.hp -= hit; b.hurt = 1; m.front += Math.min(dt * 2, hit / m.all * 1.2); if (b.hp <= 0) { tell('kill', b); m.front = BACK; tell('wave', { w: m.wave }); wave(); } }
      else { const took = Math.min(hit, m.foes); m.foes -= hit; m.front += took / m.all * 5.2; m.owed += took; while (m.owed >= m.lump) { m.owed -= m.lump; tell('kill', { x: Math.max(-0.7, Math.min(0.7, m.x + (r() - 0.5) * 0.7)), y: Math.max(0.3, m.front) + r() * 0.3 }); } }
      if (!m.boss && m.foes <= 0) { const hp = m.all * (m.wave % 5 ? 0.45 : 0.9); m.boss = { boss: true, big: m.wave % 5 === 0, x: 0, y: Math.min(BACK, m.front + 1.2), hp, full: hp, hurt: 0, t: m.clock }; tell('boss', m.boss); }
    }
    m.front = Math.min(BACK, m.front);
    if ((bite -= dt) <= 0) {
      const big = m.boss && m.boss.y < 0.45;
      if (m.front < 0.3 || big) { bite = 0.4; lose(Math.max(1, Math.ceil(m.n * 0.07 + m.all / m.gun * (big ? 0.06 : 0.03)))); m.front = Math.max(m.front, 0.3) + 0.12; if (big) m.boss.y = 0.7; if (m.end) return; }
    }
    for (const o of m.things) {
      if (o.y > 0) continue; o.gone = true; if (o.k === 'gate' ? m.x > -NECK + 0.05 : m.x < NECK - 0.05) continue;
      if (o.k === 'gun') { m.gun += 0.35; tell('gun', o); } else gain(o.op === '×' ? m.n * o.v : m.n + Math.trunc(o.v), o);
      if (m.end) return;
    }
    if (m.things.some(o => o.gone)) m.things = m.things.filter(o => !o.gone);
  }
  return Object.assign(m, { step, wide: () => Math.min(0.42, 0.13 + Math.sqrt(Math.min(m.n, 60)) * 0.034) });
}
// Where the doctor would go: the middle when it is getting crowded, the barrels if the door will open in time, otherwise the +1s.
export function choose(m) {
  const near = Math.min(m.front, m.boss ? m.boss.y : 9), power = m.n * m.gun * 1.35, busy = m.things.some(o => o.k !== 'gate' && o.y > 0) || m.door.out?.left;
  if (near < (m.mid ? 2.8 : 1.5)) { m.mid = true; return m.boss ? m.boss.x : 0; } m.mid = false;
  if (busy && near > 1.2 || m.door.hp / power < (near - 0.8) / 0.8) return LANE;
  const g = m.things.find(o => o.k === 'gate' && o.v < 0 && o.y > -0.1 && o.y < 1.1); return g ? -0.4 : -LANE;
}

// What an advert says when you lose. It isn't even your phone.
const LOST = ['you were so close', 'many failed before. now it is one more', 'my nephew got further', '99% stop here'];
export function makeBridge(api) {
  let W = 360, H = 400, m = null, over = 0, bits = [], shots = [], shootAt = 0, sway = 0, to = 0, grab = null, words = [], shake = 0, dents = [], kick = 0;
  // The camera march.py rendered the bridge with: 6.2 up, 5 behind, looking at the road 3 ahead. at() gives x, y and how many pixels a unit is there.
  const K = () => Math.max(Math.min(W / 1080, H / 1420), W / 1600, H / 1950), FOOT = () => H - Math.max(86, H * 0.17), PY = () => FOOT() - 528 * K();
  const at = (x, y, z = 0) => { const dy = y + 5, dz = z - 6.2, deep = 0.79041 * dy - 0.61257 * dz, s = K() * 2232 / deep; return [W / 2 + x * s, PY() - (0.61257 * dy + 0.79041 * dz) * s, s]; };
  const off = y => { const d = Math.max(0, y - DOOR); return 0.045 * Math.min(8, d) ** 2 + 0.72 * Math.max(0, d - 8); };
  const own = id => owned(api.s, id), P = () => worth(api.s) * extra(api.s, 'r_pay');
  const burst = (x, y, n, colors, far = 1) => { for (let i = 0; i < n; i++) bits.push({ x, y, vx: (rnd() - 0.5) * 240 * far, vy: -60 - rnd() * 200 * far, t: 0, c: colors[i % colors.length] }); if (bits.length > 140) bits = bits.slice(-140); };
  const FOE = () => on.dressed() ? [on.pal().hot, on.pal().rail[0]] : ['#e3222b', '#8d0f18'], WOOD = ['#b06c30', '#7a4a24', '#5b6068'];
  let steered = false; const chat = line => { if (steered || m.wave > 1) api.say(line); };       // the how-to stays up until they've had a go at steering
  function tell(what, o) {
    if (what === 'kill') { api.streak++; const [x, y] = at(o.x, o.y); api.win(P() * (o.boss ? o.big ? 90 : 25 : 4) * api.mult(), x, y - 20, o.big); burst(x, y - 12, o.boss ? 36 : 8, FOE(), o.boss ? 1.6 : 1); if (o.boss) { api.sound.boom(); shake = 1; kick = 1; dents.fill(0); } else api.sound.click(0.3); }
    else if (what === 'door') { const [x, y] = at(LANE, DOOR, 0.2); burst(x, y, 26, WOOD, 1.2); api.sound.thud(); shake = Math.max(shake, 0.4); }
    else if (what === 'boss') api.sound.thud();
    else if (what === 'gun') { api.sound.fanfare(); chat('bigger guns'); words.push({ t: 0, text: 'UPGRADE', c: '#ffe14d' }); }
    else if (what === 'more') { if (o.k === 'gate' && o.op === '+') api.sound.click(0.5); else api.sound.coin(); navigator.vibrate?.(o.k === 'gate' ? 6 : 15); words.push({ t: 0, small: o.op !== '×', text: (o.op || '+') + short(Math.trunc(o.v)), c: '#7dffb0' }); if (words.length > 5) words.shift(); }
    else if (what === 'less') { api.tally?.('gate'); api.sound.thud(); chat('99% pick that one'); words.push({ t: 0, text: '−' + short(Math.abs(Math.trunc(o.v))), c: '#ff7a6b' }); }
    else if (what === 'lost') { if (shake < 0.4) api.sound.click(0.4); shake = Math.max(shake, 0.5); api.streak = 0; }
    else if (what === 'spare') { api.sound.fanfare(); chat('here come the last 12'); words.push({ t: 0, text: '+12', c: '#7dffb0' }); }
    else if (what === 'wave') { api.record('bridge', o.w); api.win(P() * 90, W / 2, H * 0.4, true); if (steered || o.w > 1) api.say(`wave ${o.w}. ${short(m.n)} troops`, 1800); }
    else if (what === 'end') { over = 2; api.sound.boom(); api.say(`wave ${m.wave}. ${LOST[Math.floor(rnd() * LOST.length)]}`, 3000); }
  }
  const fresh = () => { m = makeMarch(tell, rnd, { rare: api.s.best.bridge >= 2 && rnd() < 1/48, men: own('r_men'), gun: own('r_gun'), last: own('r_last') }); over = 0; to = 0; bits = []; shots = []; words = []; dents = Array(9).fill(0); kick = 0; };
  const steer = x => { api.s.seen.bridge = true; to = Math.max(-1.2, Math.min(1.2, x)); };
  const game = {
    hint: 'drag left for troops, right for barrels',
    get busy() { return over > 0; },
    enter() {
      if (!m || m.end) fresh();
      else { m.front = BACK; if (m.boss) m.boss.y = BACK; }
      grab = null;
    },
    down(x) { grab = { x, to }; steered = true; },
    move(x) { if (!grab) { grab = { x, to }; return; } steer(grab.to + (x - grab.x) / at(0, 0)[2] * 1.3); if (Math.abs(to) === 1.2) grab = { x, to }; },
    up() { grab = null; },
    turn(dx) { steer(to + dx * 0.6); },
    tick(dt) {
      if (over) { over -= dt; if (over <= 0) fresh(); } else { sway = to - m.x; m.x += (to - m.x) * Math.min(1, dt * 14); m.step(dt); }
      shake = Math.max(0, shake - dt * 3); kick = Math.max(0, kick - dt * 1.6);
      if (!m.end && m.aim && (shootAt -= dt) <= 0) { shootAt = 0.05; shots.push({ x: m.x + (rnd() - 0.5) * 1.5 * m.wide(), y: 0.15, far: m.aim }); if (Math.abs(m.x) < NECK && !m.boss) { const i = Math.round((m.x / NECK + 1) * 4 + rnd() - 0.5); if (i >= 0 && i < 9) dents[i] = Math.min(0.5, dents[i] + 0.12); } }
      for (const s of shots) s.y += dt * 13; shots = shots.filter(s => s.y < s.far); dents = dents.map(d => Math.max(0, d - dt * 0.7));
      for (const b of bits) { b.t += dt * 1.7; b.vy += 700 * dt; b.x += b.vx * dt; b.y += b.vy * dt; } bits = bits.filter(b => b.t < 1);
      for (const o of words) o.t += dt * (o.small ? 1.9 : 1.1); words = words.filter(o => o.t < 1);
    },
    bot(dt) { if (over) return; const t = choose(m); to += Math.max(-dt * 2.8, Math.min(dt * 2.8, t - to)); },
    draw(g) { if (!m) return; g.save(); if (shake) g.translate((rnd() - 0.5) * 9 * shake, (rnd() - 0.5) * 6 * shake); scene(g); g.restore(); },
  };
  // The crowd. Close up everybody is drawn one at a time; further back a whole row comes off a strip of 80, painted once.
  const CELL = 80, STEP = 40, MANY = 80; let strips = [], stripFor = null, inkFor = '';
  const herd = foes => foes.length === 4 && look.theme === 'dino';      // two coats, two steps each. the plain ones are one coat, four steps
  function line(foes, ink, scale) {
    if (stripFor === foes[0] && inkFor === ink) return; stripFor = foes[0]; inkFor = ink;
    // The plain ranks in the distance only need half-size cells. Filter once here so the blades don't sparkle.
    strips = [0, 1, 2, 3].map(k => {
      const c = document.createElement('canvas'); c.width = (MANY * STEP + CELL) * scale; c.height = (CELL + 12) * scale; const g = c.getContext('2d');
      if (scale < 1) { g.scale(scale, scale); g.imageSmoothingQuality = 'high'; }
      for (const back of [1, 0]) for (let i = back; i < MANY; i += 2) one(g, foes, ink, i * STEP + CELL / 2, 6 + CELL / 2 - back * 6 + (i * 7 + k * 3) % 5, CELL, herd(foes) ? i + (k >> 1) * 3 : i + k, k & 1);
      if (scale < 1) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = herd(foes) ? 'rgba(204,177,131,.29)' : 'rgba(157,12,31,.2)'; g.fillRect(0, 0, c.width / scale, c.height / scale); }
      return c;
    });
  }
  const one = (g, foes, ink, x, y, s, i, beat = 0) => { if (foes[0]) {
    // The coat stays with the same animal as its feet change, even on a cached row.
    const frame = foes.length === 4 ? ((i * 7 % 11 < 5) ? 2 : 0) + ((i + beat) & 1) : i % foes.length;
    g.drawImage(foes[frame], x - s / 2, y - s / 2, s, s); return; } g.fillStyle = ink; g.beginPath(); g.arc(x, y, s * 0.27, 0, TAU); g.fill(); };
  function crowd(g, foes, ink, now, between) {
    const dinos = herd(foes), marching = foes.length === 4 && !dinos, scale = marching || dinos ? 0.5 : 1, ROW = dinos ? 0.625 : 0.195, GAP = dinos ? 0.305 : 0.18;
    const beat = Math.floor(now / (marching ? 130 : 260));
    line(foes, ink, scale); const start = m.front + kick * kick * 2.6 + (dinos && m.boss ? 2.68 : 0); let j = Math.ceil((27 - start) / ROW), shown = !m.boss;
    for (; j >= 0; j--) {
      const y = start + j * ROW, half = (y > DOOR ? NECK + off(y) : NECK + Math.min(0.12, (DOOR - y) * 0.1)) - 0.12 + (y < DOOR ? Math.sin(j * 5.3 + 1) * 0.07 : 0), [, Y, s] = at(0, y), size = GAP * 2 * s; if (Y < -size * 0.2) continue;
      if (!shown && y < m.boss.y) { shown = true; between(); }
      const hop = dinos ? 0 : Math.abs(Math.sin(now / 150 + j * 1.3)) * size * 0.08;
      // Draw the raptors from right to left so a tail passes behind the next snout.
      if (j < 7) for (let k = 0, n = Math.round(half * 2 / GAP); k <= n; k++) {
        const i = dinos ? n - k : k, x = -half + (i + (j % 2) * 0.5) * GAP;
        const d = dents[Math.max(0, Math.min(8, Math.round((x / NECK + 1) * 4)))];
        if (j * ROW < d + (x / NECK) ** 2 * 0.4 + ((i * 37) % 7) * 0.02 || x > half) continue;
        const px = W / 2 + x * s - (dinos ? size * 0.06 : 0);
        const py = Y - size * (dinos ? 0.34 : 0.42) - Math.abs(Math.sin(now / 130 + i * 2.1 + j)) * size * 0.1;
        if (dinos && j < 3) {
          herdHat(g, px + size * 0.17, py - size * 0.246, size * 0.086, false, () => one(g, foes, ink, px, py, size, i + j, beat));
          continue;
        }
        one(g, foes, ink, px, py, size, i + j + (dinos ? 0 : beat), beat);
        if (j < 2 && foes[0]) hat(g, px, py - (marching ? size * 0.08 : 0), size * 0.29);
      }
      else { const n = Math.min(MANY - 8, Math.round(Math.min(half * 2, (W + size * 2) / s) / GAP)), from = (j * 5) % 8 * STEP, im = strips[dinos ? (j % 2) * 2 + (j & 1) : (j + beat) % 4], q = GAP * s / STEP, w = (n * STEP + CELL) * q; g.drawImage(im, from * scale, 0, (n * STEP + CELL) * scale, im.height, W / 2 - w / 2, Y - size * (dinos ? 0.84 : 0.92) - hop, w, (CELL + 12) * q); for (const e of [-1, 1]) one(g, foes, ink, W / 2 + e * w / 2 - e * size * 0.4, Y - size * 0.4 - hop, size, dinos ? j : j + beat, beat); }
    }
    if (!shown) between();
  }
  const outline = (g, t, x, y, size, dark, color = '#fff', thick = 0.17) => { g.font = `${look.n ? look.weight : 800} ${size}px ${look.font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = size * thick; g.strokeStyle = dark; g.strokeText(t, x, y); g.fillStyle = color; g.fillText(t, x, y); };
  // Many gates and barrels share one sign. Stroke it once at 64 px.
  const signs = new Map();
  function sign(g, t, x, y, size, dark) {
    const key = [t, dark, look.weight, look.font, look.n].join('/');
    let c = signs.get(key);
    if (!c) {
      if (signs.size >= 32) signs.clear();
      c = document.createElement('canvas'); c.width = 64 * (t.length + 1); c.height = 128;
      outline(c.getContext('2d'), t, c.width / 2, 64, 64, dark);
      if (document.fonts?.status !== 'loading') signs.set(key, c);
    }
    const w = size * (t.length + 1);
    g.drawImage(c, x - w / 2, y - size, w, size * 2);
  }
  function scene(g) {
    const loud = look.n, kit = on.dressed(), dino = kit && look.theme === 'dino', way = kit ? 'br_way_' + look.theme : 'br_way', nice = loud && want('bridge') && want(way) && (!kit || want('march')), now = performance.now(), k = K(), pl = kit && on.pal();
    const edge = (x, y0, y1) => { g.beginPath(); for (let i = 0; i <= 24; i++) { const y = y0 + (y1 - y0) * i / 24, [a, b] = at(Math.sign(x) * (Math.abs(x) + off(y)), y); g.lineTo(a, b); } };
    if (nice) { const im = pic(way); g.fillStyle = pl ? pl.sea[1] : '#2c5a48'; g.fillRect(-10, -10, W + 20, H + 20); g.drawImage(im, W / 2 - 800 * k, PY() - 1222 * k, 1600 * k, 2200 * k); }
    else {
      if (loud) { g.fillStyle = pl ? pl.sea[1] : '#2c5a48'; g.fillRect(-10, -10, W + 20, H + 20); g.beginPath(); for (const e of [-1, 1]) for (let i = 0; i <= 24; i++) { const y = -2 + 16 * (e < 0 ? i : 24 - i) / 24, [a, b] = at(e * (EDGE + off(y)), y); g.lineTo(a, b); } g.fillStyle = pl ? pl.deck[0] : '#7d6446'; g.fill(); }
      g.strokeStyle = loud ? pl ? pl.rail[0] : '#968e83' : plainInk('#555', '#888'); g.lineWidth = loud ? 5 : 2; for (const e of [-1, 1]) { edge(e * EDGE, -2, 14); g.stroke(); edge(e * NECK, DOOR, 14); g.stroke(); }
    }
    // Barrels wait in line and the little gates come down theirs, furthest first.
    const lane = [], d = m.door; for (const o of m.things) lane.push(o); const slide = d.out ? 0.8 * Math.max(0, d.out.t) / 0.36 : 0; for (let i = 0; i < 22; i++) lane.push({ k: 'barrel', v: d.v, y: DOOR + 0.5 + i * 0.8 + (d.out?.left ? slide : 0), wait: true }); if (!d.out) lane.push({ k: 'door', y: DOOR });
    const boss = () => {
      const b = m.boss, [x, y, s] = at(b.x, b.y), rise = Math.min(1, (m.clock - b.t) * 2.5), z = s * (dino ? (b.big ? 1.73 : 1.49) : b.big ? 1.35 : 1.05) * (0.6 + rise * 0.4), q = 1 + b.hurt * 0.05, step = dino ? Math.floor(now / 240) % 2 : Math.floor(now / 120) % 4;
      if (loud) { g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(dino ? x - z * 0.046 : x, y, z * (dino ? 0.273 : 0.4), z * (dino ? 0.063 : 0.15), 0, 0, TAU); g.fill(); }
      g.save(); g.translate(x, y - z * (dino ? 0.281 : 0.4) - Math.abs(Math.sin(now / 240 * Math.PI)) * z * 0.03); g.rotate(Math.sin(now / 480 * Math.PI) * 0.04); g.scale(q, 2 - q);
      if (nice && dino) herdHat(g, z * 0.167, -z * 0.211, z * 0.142, true, () => put(g, step ? 'beast1' : 'beast', 0, 0, z), step);
      else if (nice) put(g, kit ? 'beast' : 'br_big' + step, 0, 0, z);
      else { g.fillStyle = loud ? '#e3222b' : plainInk(ACCENT.bridge, WARNING); g.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = z * (i % 2 ? 0.3 : 0.4); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); }
      if (!nice || !dino) hat(g, 0, -z * (nice && !kit ? 0.2 : 0), z * (nice && !kit ? 0.145 : 0.29));
      g.restore();
      const bw = s * 0.8, by = y - z * (dino && !document.body.dataset.hat ? 0.72 : 0.95); g.fillStyle = '#000'; g.fillRect(x - bw / 2 - 2, by - 2, bw + 4, 9); g.fillStyle = loud ? '#ff3b30' : '#fff'; g.fillRect(x - bw / 2, by, bw * Math.max(0, b.hp / b.full), 5); outline(g, short(Math.ceil(b.hp * 10)), x, by - 13, 19, '#000');
    };
    const paint = o => {
      const right = o.k !== 'gate', [x, y, s] = at((right ? 1 : -1) * (LANE + off(o.y)), o.y); if (y < -40) return;
      if (o.k === 'gate') {
        const bad = o.op === '+' && o.v < 0, w = s * 0.6, h = s * 0.3, v = Math.trunc(o.v), t = o.op === '×' ? '×' + o.v : (v < 0 ? '−' : '+') + short(Math.abs(v)), lean = s * 0.05, box = () => { g.beginPath(); g.moveTo(x - w / 2, y - h); g.lineTo(x + w / 2, y - h + lean); g.lineTo(x + w / 2, y + lean); g.lineTo(x - w / 2, y); g.closePath(); };
        if (loud) { const f = g.createLinearGradient(0, y - h, 0, y); f.addColorStop(0, bad ? '#ff8a6a' : o.op === '×' ? '#ffe27a' : '#7ccbff'); f.addColorStop(1, bad ? '#d31a1e' : o.op === '×' ? '#f29a12' : '#1d78e8'); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x - w / 2, y + lean, w, s * 0.05); g.fillStyle = f; box(); g.fill(); g.strokeStyle = bad ? '#8b0d10' : o.op === '×' ? '#a85a00' : '#0f4fb0'; } else { g.fillStyle = '#111'; box(); g.fill(); g.strokeStyle = bad ? plainInk('#777', WARNING) : '#fff'; } g.lineWidth = Math.max(1, s * 0.018); box(); g.stroke();
        sign(g, t, x, y - h / 2 + lean / 2, Math.min(s * 0.27, w * 1.45 / t.length) * (1 + (o.bump || 0) * 0.15), loud ? bad ? '#6b0a06' : o.op === '×' ? '#7a3c00' : '#0a3c86' : '#000');
      } else if (o.k === 'door') {
        const z = s * 0.76, dy = d.hurt ? (rnd() - 0.5) * 3 : 0; if (nice) g.drawImage(pic('br_door'), x - z / 2, y - z * 0.72 + dy, z, z); else { g.fillStyle = loud ? '#985a24' : '#000'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.fillRect(x - z / 2, y - z * 0.4 + dy, z, z * 0.4); if (!loud) g.strokeRect(x - z / 2, y - z * 0.4 + dy, z, z * 0.4); }
        const t = short(Math.ceil(d.hp * 10)); outline(g, t, x, y - z * 0.22 + dy, Math.min(s * 0.3, z * 1.5 / t.length), loud ? '#2a1406' : '#000');
      } else {
        const z = s * 0.72, gun = o.k === 'gun', roll = ((Math.floor(-o.y / 0.25 / 0.1309) % 4) + 4) % 4; if (loud) { g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x, y + z * 0.02, z * 0.48, z * 0.14, 0, 0, TAU); g.fill(); }
        if (gun) { if (nice) put(g, 'gunbox', x, y - z * 0.35, z); else { g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(x - z * 0.3, y - z * 0.6, z * 0.6, z * 0.6); } return; }
        if (nice) put(g, 'br_roll' + roll, x, y - z * 0.3, z * 1.12); else { g.fillStyle = loud ? '#b06c30' : '#000'; g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.roundRect(x - z * 0.46, y - z * 0.6, z * 0.92, z * 0.6, z * 0.14); g.fill(); if (!loud) g.stroke(); }
        const t = '+' + short(o.v); sign(g, t, x, y - z * 0.3, Math.min(z * 0.42, z * 1.35 / t.length), loud ? '#3a1c00' : '#000');
      }
    };
    crowd(g, nice ? (dino ? ['ghoul', 'ghoul1', 'tuft0', 'tuft1'] : kit ? ['ghoul'] : ['br_red0', 'br_red1', 'br_red2', 'br_red3']).map(n => pic(n)) : [], loud ? '#d3222b' : plainInk('#777', '#999'), now, boss);
    for (const o of lane.sort((a, b) => b.y - a.y)) paint(o);
    if (loud) { const f = g.createLinearGradient(0, 0, 0, H * 0.24); f.addColorStop(0, pl ? 'rgba(0,0,0,.5)' : 'rgba(60,8,12,.6)'); f.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = f; g.fillRect(-10, -10, W + 20, H * 0.24 + 10); }
    if (dino) {
      const haze = g.createLinearGradient(0, 0, 0, H * 0.343);
      haze.addColorStop(0, '#97a9a2'); haze.addColorStop(0.29, '#d7c29bdd'); haze.addColorStop(1, '#f0cc8c00');
      g.fillStyle = haze; g.fillRect(-10, -10, W + 20, H * 0.343 + 10);
      streak(g, W * 0.22, 23, look.seconds);
    }
    g.lineCap = 'round'; for (const s of shots) { const [x, y, q] = at(s.x, s.y, 0.16), [x2, y2] = at(s.x, s.y + 0.3, 0.16); g.strokeStyle = loud ? '#fff27a' : '#fff'; g.lineWidth = Math.max(1.6, q * 0.035); g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); } g.lineCap = 'butt';
    if (loud && !m.end && shots.length && shootAt > 0.02) { const s = shots.at(-1), [x, y] = at(s.x, 0.2, 0.2); glow(g, x, y, 17, '255,230,120', 0.9); if (m.aim) { const [a, b] = at(s.x, m.aim, 0.12); glow(g, a, b, 13, '255,240,190', 0.9); } }
    const walk = nice && !look.theme && !m.end && want('br_troop'), stride = Math.floor(now / 150);
    const show = Math.min(60, m.n), w = m.wide(), list = []; for (let i = 0; i < show; i++) { const q = Math.sqrt((i + 0.4) / Math.max(4, show)), a = i * 2.399; list.push([m.x + Math.cos(a) * q * w, Math.sin(a) * q * w * 1.1, i]); }
    list.sort((a, b) => b[1] - a[1]); let crown = at(0, 0)[1];
    for (const [x, y, i] of list) {
      const [px, py0, s] = at(x, y), z = s * (nice ? 0.44 : 0.1), hop = m.end ? 0 : Math.abs(Math.sin(now / 95 + i * 1.7)) * z * 0.07, py = py0 - hop; crown = Math.min(crown, py - z * (nice ? 0.8 : 2));
      if (nice) { g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(px, py0, z * 0.24, z * 0.08, 0, 0, TAU); g.fill(); if (!i) { drawYou(g, px, py0 + z * 0.04, z * 1.12, '', m.end ? 0 : now / 190); continue; } if (dino) {
        const phase = m.end ? 0 : (stride + i) % 4;
        put(g, phase ? 'club' + phase : 'troop', px, py - z * .42, z);
        hat(g, px, py - z * .764, z * .111, sway * .12);
        continue;
      }
      put(g, walk ? 'br_troop' + ((stride + i) % 4) : 'troop', px, py - z * 0.38, z); hat(g, px, py - z * (kit ? 0.36 : 0.46), z * 0.25, sway * 0.3, 0.95); }
      else { g.fillStyle = loud ? '#3f8cff' : '#fff'; g.strokeStyle = '#000'; g.lineWidth = 1.5; g.beginPath(); g.arc(px, py - z, z, 0, TAU); g.fill(); g.stroke(); if (!i && you.body) { head(g, px, py - z, z); continue; } if (!i) face(g, px, py - z, z); hat(g, px, py - z, z); }
    }
    if (m.n) { const t = short(m.n), px = Math.max(34, Math.min(W - 34, at(m.x, 0)[0])), bw = 26 + t.length * 11, py = crown - (nice && document.body.dataset.hat ? 30 : 16); g.fillStyle = loud ? '#1f6fe0' : '#fff'; g.beginPath(); g.roundRect(px - bw / 2, py - 14, bw, 28, 14); g.fill(); if (loud) { g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); } digit(g, t, px, py + 1, 19, loud ? '#fff' : '#000'); }
    for (const b of bits) { g.globalAlpha = 1 - b.t; g.fillStyle = mix(b.c, 190); g.fillRect(b.x - 3, b.y - 3, 6, 6); } g.globalAlpha = 1;
    for (const o of words) { const size = (o.small ? 22 : 34) * (1 + Math.max(0, 0.2 - o.t) * 3), x = Math.max(70, Math.min(W - 70, at(m.x, 0)[0])); g.globalAlpha = 1 - o.t * o.t; outline(g, o.text, x, crown - 56 - o.t * 40, size, '#000', loud ? o.c : '#fff'); } g.globalAlpha = 1;
    if (m.end) { g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(-10, -10, W + 20, H + 20); outline(g, 'SO CLOSE', W / 2, H * 0.42, 50, '#000', loud ? '#ff4a38' : '#fff', 0.18); }
    outline(g, `wave ${Math.max(1, m.wave)}`, W / 2, 42, 22 * look.scale, '#000');
  }
  return { games: { bridge: game }, resize(w, h) { W = w; H = h; } };
}
