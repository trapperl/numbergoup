// Bridge: the other game from the advert. Steer, let them shoot, pick the better gate, and try not to run out of troops.
import { worth, short, owned, extra } from './core.js';
import { digit } from './games.js';
import { look, mix, ACCENT, plainInk, WARNING } from './look.js';
import * as on from './guise.js';
import { hat } from './wear.js';
import { you, head, drawYou, face } from './you.js';
import { want, put, pic, glow } from './art.js';

const TAU = Math.PI * 2, rnd = Math.random, SPEED = 0.15, GAP = 0.98;
export const GROW = 1.9;                 // how much more there is to shoot, wave after wave
// ---- the run itself. x goes from -1 to 1 across the bridge, z from 0 (you) to 1 (far away) ----
export function makeMarch(tell = () => {}, r = rnd, kit = {}) {       // kit: { men, gun, last }, from the shop
  let spare = kit.last ? 12 : 0;
  const m = { n: 6 + 4 * (kit.men || 0), x: 0, gun: 1 + 0.2 * (kit.gun || 0), wave: 0, things: [], end: false, next: 0.35, shots: [], clock: 0, best: 6 };
  const add = o => m.things.push(o);
  const wide = () => Math.min(0.42, 0.12 + Math.sqrt(Math.min(m.n, 60)) * 0.036);
  function gates(z) {
    const some = f => Math.max(2, Math.round(m.n * f)), good = r() < 0.22 ? { op: '×', v: 2 } : { op: '+', v: some(0.3 + r() * 0.3) }, bad = r() < 0.55 ? { op: '+', v: -some(0.2 + r() * 0.4) } : { op: '+', v: some(0.08 + r() * 0.12) };
    const flip = r() < 0.5 ? 1 : -1, pair = {}; for (const [e, g] of [[flip, good], [-flip, bad]]) add({ k: 'gate', x: e * 0.5, z, pair, ...g, bump: 0 });
  }
  function wave(z) {
    m.wave++; const w = m.wave; gates(z);
    const all = 13 * GROW ** (w - 1), boss = w % 5 === 0, many = boss ? 1 : Math.min(38, 9 + w * 2), side = (r() - 0.5) * 0.9;
    for (let i = 0; i < many; i++) { const hp = all / many * (boss ? 1.1 : 1); add({ k: 'mob', boss, x: boss ? side : Math.max(-0.88, Math.min(0.88, side + (r() - 0.5) * 0.95)), z: z + 0.4 + (boss ? 0.1 : r() * 0.28), hp, full: hp, bite: hp / (all * 0.9) , wob: r() * 9, hurt: 0 }); }
    if (w % 3 === 2) add({ k: 'crate', x: side > 0 ? -0.62 : 0.62, z: z + 0.36, hp: all * 0.3, full: all * 0.3, hurt: 0 });
    add({ k: 'line', x: 0, z: z + 0.8, w });
  }
  function lose(n) { m.n = Math.max(0, m.n - n); tell('lost'); if (!m.n && spare) { m.n = spare; spare = 0; tell('spare'); } if (!m.n) { m.end = true; tell('end'); } }
  function step(dt) {
    if (m.end) return; m.clock += dt; const d = SPEED * dt; m.next -= d;
    if (m.next <= 0) { m.next += GAP; wave(1.12); }
    for (const o of m.things) {
      const chase = o.k === 'mob'; o.z -= d * (chase && o.z < 0.75 ? 1.25 : 1); o.bump = Math.max(0, (o.bump || 0) - dt * 6); o.hurt = Math.max(0, (o.hurt || 0) - dt * 6);
      if (chase && o.z < 0.6) o.x += Math.sign(m.x - o.x) * Math.min(Math.abs(m.x - o.x), dt * 0.22);
    }
    // Everybody shoots straight ahead, at whatever is nearest.
    let left = m.n * m.gun * dt * 1.3; const mine = wide();
    for (const o of m.things.filter(o => o.z > 0.03 && o.z < (o.k === 'gate' ? 0.9 : 0.52) && o.k !== 'line' && Math.abs(o.x - m.x) < mine + (o.k === 'gate' ? 0.4 : o.boss ? 0.34 : 0.14)).sort((a, b) => a.z - b.z)) {
      if (left <= 0) break; if (o.k !== 'gate') m.aim = o.z;
      if (o.k === 'gate') { if (o.op === '+') { o.v += m.n * dt * 0.05; o.bump = 1; } continue; }          // the shots go on through a gate
      const hit = Math.min(left, o.hp); o.hp -= hit; left -= hit; o.hurt = 1;
      if (o.hp <= 1e-6) { o.gone = true; if (o.k === 'crate') { m.gun *= 1.3; tell('gun', o); } else tell('kill', o); }
    }
    for (const o of m.things) {
      if (o.gone || o.z > 0.02) continue; o.gone = true;
      if (o.k === 'gate') { if (o.pair.done || Math.sign(m.x || 0.01) !== Math.sign(o.x)) continue; o.pair.done = true; const v = Math.trunc(o.v), was = m.n; m.n = o.op === '×' ? m.n * v : Math.max(1, m.n + v); m.best = Math.max(m.best, m.n); tell(m.n >= was ? 'more' : 'less', o); }
      else if (o.k === 'mob') lose(Math.max(1, Math.ceil(m.n * 0.02 + o.hp / m.gun * 0.45)));
      else if (o.k === 'line') tell('wave', o);
      if (m.end) return;
    }
    if (m.things.some(o => o.gone)) m.things = m.things.filter(o => !o.gone);
  }
  return Object.assign(m, { step, wide });
}
// Where the doctor would go: the better gate when one is close, otherwise whatever is nearest.
export function choose(m) {
  const g = m.things.filter(o => o.k === 'gate' && o.z < 0.42 && !o.pair.done), near = m.things.filter(o => o.k === 'mob').sort((a, b) => a.z - b.z)[0];
  if (g.length > 1 && !(near && near.z < 0.12)) { const worth = o => o.op === '×' ? m.n * (o.v - 1) : o.v + (o.z / SPEED) * m.n * m.gun * 0.1; return g.sort((a, b) => worth(b) - worth(a))[0].x; }
  if (near && near.z < 0.8) return near.x; return m.things.find(o => o.k === 'crate')?.x ?? 0;
}

export function makeBridge(api) {
  let W = 360, H = 400, m = null, over = 0, bits = [], shots = [], shootAt = 0, sway = 0, to = 0, grab = null, words = [], roll = 0, shake = 0;
  const S = z => 1 / (1 + Math.max(-0.2, z) * 3.6), HY = () => H * 0.17, FY = () => H - 104, Y = z => HY() + (FY() - HY()) * (S(z) - 0.12) / 0.88, HALF = () => Math.min(W * 0.44, 210), X = (x, z) => W / 2 + x * HALF() * S(z);
  const own = id => owned(api.s, id), P = () => worth(api.s) * extra(api.s, 'r_pay');
  function tell(what, o) {
    if (what === 'kill') { api.streak++; const x = X(o.x, o.z), y = Y(o.z); api.win(P() * (o.boss ? 70 : 3) * api.mult(), x, y - 20, o.boss); for (let i = 0; i < (o.boss ? 30 : 7); i++) bits.push({ x, y: y - 10 * S(o.z), vx: (rnd() - 0.5) * 220, vy: -60 - rnd() * 190, t: 0, c: o.boss ? '#a04dff' : '#7ed957' }); if (bits.length > 140) bits = bits.slice(-140); if (o.boss) { api.sound.boom(); shake = 1; } else api.sound.click(0.3); }
    else if (what === 'gun') { api.sound.fanfare(); api.say('bigger guns'); words.push({ t: 0, text: 'UPGRADE', c: '#ffe14d' }); }
    else if (what === 'more') { api.sound.coin(); navigator.vibrate?.(15); words.push({ t: 0, text: o.op + short(Math.trunc(o.v)), c: '#7dffb0' }); }
    else if (what === 'less') { api.tally?.('gate'); api.sound.thud(); api.say('99% pick that one'); words.push({ t: 0, text: '−' + short(Math.abs(Math.trunc(o.v))), c: '#ff7a6b' }); }
    else if (what === 'lost') { if (shake < 0.4) api.sound.click(0.4); shake = Math.max(shake, 0.5); api.streak = 0; }
    else if (what === 'spare') { api.sound.fanfare(); api.say('here come the last 12'); words.push({ t: 0, text: '+12', c: '#7dffb0' }); }
    else if (what === 'wave') { api.record('bridge', o.w); api.win(P() * 70, W / 2, H * 0.4, true); api.say(`wave ${o.w}. ${short(m.n)} troops`, 1800); }
    else if (what === 'end') { over = 2; api.sound.boom(); api.say(`wave ${m.wave}. you were so close`, 3000); }
  }
  const fresh = () => { m = makeMarch(tell, rnd, { men: own('r_men'), gun: own('r_gun'), last: own('r_last') }); over = 0; to = 0; bits = []; shots = []; words = []; };
  const game = {
    hint: 'slide to steer. they shoot by themselves',
    get busy() { return over > 0; },
    enter() { if (!m || m.end) fresh(); grab = null; },
    down(x) { grab = { x, to }; },
    move(x) { if (!grab) { grab = { x, to }; return; } to = Math.max(-0.66, Math.min(0.66, grab.to + (x - grab.x) / HALF() * 1.25)); if (Math.abs(to) === 0.66) grab = { x, to }; },
    up() { grab = null; },
    turn(dx) { to = Math.max(-0.66, Math.min(0.66, to + dx * 0.32)); },
    tick(dt) {
      if (over) { over -= dt; if (over <= 0) fresh(); } else { sway = to - m.x; m.x += (to - m.x) * Math.min(1, dt * 14); m.step(dt); roll += dt * SPEED; }
      shake = Math.max(0, shake - dt * 3);
      if (!m.end && (shootAt -= dt) <= 0) { shootAt = 0.055; const w = m.wide(); if (m.things.some(o => o.z < 0.95 && o.k !== 'line')) shots.push({ x: m.x + (rnd() - 0.5) * 1.6 * w, z: -0.01, far: m.aim || 0.55 }); }
      for (const s of shots) s.z += dt * 1.9; shots = shots.filter(s => s.z < Math.min(0.95, s.far)); m.aim = 0;
      for (const b of bits) { b.t += dt * 1.7; b.vy += 700 * dt; b.x += b.vx * dt; b.y += b.vy * dt; } bits = bits.filter(b => b.t < 1);
      for (const o of words) o.t += dt * 1.1; words = words.filter(o => o.t < 1);
    },
    bot(dt) { if (over) return; const t = choose(m); to += Math.max(-dt * 1.7, Math.min(dt * 1.7, t - to)); },
    draw(g) { if (!m) return; g.save(); if (shake) g.translate((rnd() - 0.5) * 9 * shake, (rnd() - 0.5) * 6 * shake); scene(g); g.restore(); },
  };
  // A tower every two lengths, a cable slung between them, and something to look at on the water.
  const towerAt = () => ((0.62 - roll) % 2 + 2) % 2 - 0.13;
  function cables(g) {
    const z0 = towerAt(), c = RAIL(), up = z => { const d = Math.abs((((z - z0) % 2) + 2) % 2 - 1); return 0.42 + 1.66 * d * d; }, y = z => Y(z) - S(z) * HALF() * up(z);
    for (const e of [-1.22, 1.22]) {
      g.strokeStyle = c[0]; for (let i = 0; i < 20; i++) { const z = ((i * 0.1 - roll) % 2 + 2) % 2 - 0.13; if (z > 1.8) continue; g.lineWidth = Math.max(0.7, 4 * S(z)); g.beginPath(); g.moveTo(X(e, z), Y(z)); g.lineTo(X(e, z), y(z)); g.stroke(); }
      for (const [w, color] of [[9, '#8c1f1a'], [6, c[0]]]) { g.strokeStyle = on.dressed() ? c[0] : color; g.lineCap = 'round'; for (let z = -0.13; z < 1.8; z += 0.04) { g.lineWidth = Math.max(1, w * S(z)); g.beginPath(); g.moveTo(X(e, z), y(z)); g.lineTo(X(e, z + 0.04), y(z + 0.04)); g.stroke(); } g.lineCap = 'butt'; }
    }
  }
  function tower(g, z, nice) {
    const s = S(z) * HALF(), x = W / 2, y = Y(z); g.globalAlpha = Math.max(0, Math.min(1, (1.9 - z) * 6, (z + 0.13) * 9));
    if (nice && !on.dressed()) g.drawImage(pic('br_tower'), x - 1.6 * s, y - 2.4 * s, 3.2 * s, 2.4 * s);
    else { const [a, b] = RAIL(); g.fillStyle = a; for (const e of [-1, 1]) g.fillRect(x + (e * 1.32 - 0.15) * s, y - 2.1 * s, 0.3 * s, 2.1 * s); g.fillRect(x - 1.32 * s, y - 1.94 * s, 2.64 * s, 0.2 * s); g.fillStyle = b; for (const e of [-1, 1]) { g.fillRect(x + (e * 1.32 - 0.2) * s, y - 2.2 * s, 0.4 * s, 0.12 * s); g.fillRect(x + (e * 1.32 - 0.2) * s, y - 0.2 * s, 0.4 * s, 0.2 * s); } }
    g.globalAlpha = 1;
  }
  function shore(g, top, now) {
    const k = Math.min(130, W * 0.26); for (const [x, q] of [[0.09, 1], [0.93, 0.86]]) { g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(W * x, top + k * q * 0.09, k * q * 0.5, k * q * 0.05, 0, 0, TAU); g.fill(); put(g, 'br_isle', W * x, top - k * q * 0.32, k * q); }
    for (const [at, x] of [[1.7, 1.75], [1.2, -1.65], [0.6, 2.1], [0.1, -2]]) { const z = ((at - roll) % 1.85 + 1.85) % 1.85, s = S(z) * HALF() * 0.5, X0 = X(x, z), Y0 = Y(z) + Math.sin(now / 500 + at * 9) * s * 0.03; g.globalAlpha = Math.min(1, (1.85 - z) * 6); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(X0, Y0 + s * 0.02, s * 0.42, s * 0.1, 0, 0, TAU); g.fill(); put(g, 'br_buoy', X0, Y0 - s * 0.34, s); } g.globalAlpha = 1;
  }
  const RAIL = () => on.dressed() ? on.pal().rail : ['#e8483a', '#ffffff'];
  function scene(g) {
    const loud = look.n, nice = loud && want('bridge'), now = performance.now(), hy = HY(), quad = (a, b, z0, z1, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(X(a, z0), Y(z0)); g.lineTo(X(b, z0), Y(z0)); g.lineTo(X(b, z1), Y(z1)); g.lineTo(X(a, z1), Y(z1)); g.fill(); };
    const FAR = 1.9, NEAR = -0.13;
    if (loud) {
      const kit = on.dressed(), P = kit && on.pal(); if (kit) { on.sky(g, W, hy + 20); on.sunAt(g, W * 0.76, hy * 0.42, W * 0.05); on.strip(g, 'k_hills', W, Y(FAR) + 4, Math.max(90, hy * 0.75), now / 300); } else {
      const sky = g.createLinearGradient(0, 0, 0, hy + 20); sky.addColorStop(0, '#4aa8ee'); sky.addColorStop(1, '#d6f3ff'); g.fillStyle = sky; g.fillRect(-10, -10, W + 20, hy + 40); }
      const top = Y(FAR), sea = g.createLinearGradient(0, top, 0, H); sea.addColorStop(0, kit ? P.sea[0] : '#8fdcf2'); if (!kit) sea.addColorStop(0.25, '#2fa9dc'); sea.addColorStop(1, kit ? P.sea[1] : '#0c63ad'); g.fillStyle = sea; g.fillRect(-10, top, W + 20, H);
      g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1.5; for (let i = 0; i < 26; i++) { const z = ((i * 0.071 - roll) % 1.85 + 1.85) % 1.85, x = (i % 2 ? 1 : -1) * (1.3 + ((i * 37) % 10) / 9), l = 12 * S(z); g.globalAlpha = Math.min(1, S(z) * 1.4); g.beginPath(); g.moveTo(X(x, z) - l, Y(z)); g.quadraticCurveTo(X(x, z), Y(z) - l * 0.4, X(x, z) + l, Y(z)); g.stroke(); } g.globalAlpha = 1;
      if (nice && !kit) shore(g, top, now); quad(-1.2, 1.2, FAR, NEAR, kit ? P.metal[0] : '#8c2a25'); quad(-1.06, 1.06, FAR, NEAR, kit ? P.deck[0] : '#98a4b5');
      for (let i = 0; i < 20; i++) { const z = ((i * 0.1 - roll) % 2 + 2) % 2 - 0.13; if (z > FAR) continue; if (kit) quad(-1.06, 1.06, z + 0.05, z, P.deck[i % 2]); else { if (i % 2) quad(-1.06, 1.06, z + 0.1, z, '#9da9ba'); else { quad(-1.06, 1.06, z + 0.005, z, '#65738a'); quad(-1.06, 1.06, z, z - 0.004, '#b9c4d2'); } for (const e of [-1, 1]) { quad(e * 1.06, e * 1.17, z + 0.05, z, '#fff1dc'); quad(e * 1.06, e * 1.17, z + 0.1, z + 0.05, '#e8432a'); quad(e * 0.985, e * 1.015, z + 0.1, z, '#e6b13c'); } } if (kit && i % 2) quad(-1.06, 1.06, z + 0.006, z, 'rgba(0,0,0,.3)'); quad(-0.03, 0.03, z + 0.05, z, kit ? P.line : 'rgba(255,255,255,.75)'); }
    } else { g.strokeStyle = plainInk('#444', '#888'); g.lineWidth = look.plain ? 2 : 1.5; for (const e of [-1.06, 1.06]) { g.beginPath(); g.moveTo(X(e, FAR), Y(FAR)); g.lineTo(X(e, NEAR), Y(NEAR)); g.stroke(); } for (let i = 0; i < 10; i++) { const z = ((i * 0.2 - roll) % 2 + 2) % 2 - 0.13; if (z < FAR) quad(-0.015, 0.015, z + 0.06, z, '#333'); } }
    const rail = () => { cables(g); for (let i = 19; i >= 0; i--) { const z = ((i * 0.1 - roll) % 2 + 2) % 2 - 0.13; if (z > FAR) continue; const s = S(z) * HALF(); for (const e of [-1.11, 1.11]) { if (nice && !on.dressed()) { put(g, 'br_post', X(e, z), Y(z) - s * 0.13, s * 0.28); continue; } g.fillStyle = RAIL()[i % 2 ? 0 : 1]; g.fillRect(X(e, z) - s * 0.03, Y(z) - s * 0.2, s * 0.06, s * 0.2); } } g.lineWidth = 5; for (const e of [-1.11, 1.11]) { g.strokeStyle = RAIL()[0]; g.beginPath(); g.moveTo(X(e, FAR), Y(FAR) - S(FAR) * HALF() * 0.2); g.lineTo(X(e, NEAR), Y(NEAR) - S(NEAR) * HALF() * 0.2); g.stroke(); } }; if (loud) rail();
    const hatty = () => nice && document.body.dataset.hat; const troops = () => {
      const show = Math.min(60, m.n), h = HALF(), size = h * (nice ? 0.27 : 0.052) * (m.n > 30 ? 0.86 : 1), w = m.wide(), list = []; for (let i = 0; i < show; i++) { const d = Math.sqrt((i + 0.4) / Math.max(4, show)), a = i * 2.399; list.push([m.x + Math.cos(a) * d * w, -0.025 + Math.sin(a) * d * Math.min(0.075, 0.02 + show * 0.0012), i]); }
      list.sort((a, b) => b[1] - a[1]); const crown = list.length ? Y(list[0][1]) - size * S(list[0][1]) * (nice ? 0.86 : 2) : 0; for (const [x, z, i] of list) { const px = X(x, z), hop = m.end ? 0 : Math.abs(Math.sin(now / 95 + i * 1.7)) * size * 0.07, py = Y(z) - hop, s = size * S(z); if (nice) { g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(px, Y(z), s * 0.24, s * 0.08, 0, 0, TAU); g.fill(); if (!i) { drawYou(g, px, Y(z) + s * 0.04, s * 1.12, '', m.end ? 0 : now / 190); continue; } put(g, 'troop', px, py - s * 0.38, s); hat(g, px, py - s * 0.36, s * 0.25, sway * 0.4, 0.95); } else { g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = 1.5; g.beginPath(); g.arc(px, py - s, s, 0, TAU); g.fill(); g.stroke(); if (!i && you.body) { head(g, px, py - s, s); continue; } if (!i) face(g, px, py - s, s); hat(g, px, py - s, s); } }
      if (m.n) { const t = short(m.n), px = X(m.x, 0), py = crown - (hatty() ? 32 : 18), bw = 26 + t.length * 11; g.fillStyle = loud ? '#1f6fe0' : '#fff'; g.beginPath(); g.roundRect(px - bw / 2, py - 14, bw, 28, 14); g.fill(); if (loud) { g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); } digit(g, t, px, py + 1, 19, loud ? '#fff' : '#000'); }
    };
    const paint = o => {
      if (o.k === 'tower') return tower(g, o.z, nice);
      const s = S(o.z) * HALF(), x = X(o.x, o.z), y = Y(o.z); g.globalAlpha = Math.min(1, Math.max(0, (1.12 - o.z) * 8));
      if (o.k === 'gate') {
        const bad = o.op === '+' && o.v < 0, w = s * 0.94, h = s * 0.62, c = bad ? '255,60,50' : '40,140,255', v = Math.trunc(o.v), t = o.op === '×' ? '×' + o.v : (v < 0 ? '−' : '+') + short(Math.abs(v));
        const shiny = nice && !on.dressed(); if (shiny) { const f = g.createLinearGradient(0, y - h, 0, y); f.addColorStop(0, bad ? 'rgba(255,150,120,.85)' : 'rgba(110,226,255,.85)'); f.addColorStop(1, bad ? 'rgba(206,20,24,.85)' : 'rgba(6,92,222,.85)'); g.fillStyle = f; } else g.fillStyle = loud ? `rgba(${c},.5)` : bad ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.2)'; g.fillRect(x - w / 2, y - h, w, h); g.strokeStyle = loud ? `rgb(${c})` : bad ? plainInk('#777', WARNING) : '#fff'; g.lineWidth = Math.max(1.5, s * 0.035); g.strokeRect(x - w / 2, y - h, w, h);
        if (loud) { g.fillStyle = '#f2f5fa'; for (const e of [-1, 1]) g.fillRect(x + e * w / 2 - s * 0.03, y - h * 1.08, s * 0.06, h * 1.08); if (shiny) { g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.moveTo(x - w * 0.46, y - h * 0.97); g.lineTo(x - w * 0.1, y - h * 0.97); g.lineTo(x - w * 0.34, y - h * 0.03); g.lineTo(x - w * 0.46, y - h * 0.03); g.fill(); g.fillStyle = '#ffb02e'; for (const e of [-1, 1]) { g.beginPath(); g.roundRect(x + e * w / 2 - s * 0.045, y - h * 1.17, s * 0.09, h * 0.12, s * 0.02); g.fill(); } } }
        const size = Math.min(s * 0.42, w * 1.4 / t.length) * (1 + o.bump * 0.06); if (loud) { g.font = `${look.weight} ${size}px ${look.font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = size * 0.16; g.strokeStyle = bad ? '#6b0a06' : '#063a7a'; g.strokeText(t, x, y - h / 2); } digit(g, t, x, y - h / 2, size / look.scale, '#fff');
      } else if (o.k === 'mob') {
        const z = s * (o.boss ? 0.95 : 0.34), hop = Math.abs(Math.sin(now / 130 + o.wob)) * z * 0.06, tilt = Math.sin(now / 130 + o.wob) * 0.09; if (loud) { g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(x, y, z * 0.3, z * 0.09, 0, 0, TAU); g.fill(); }
        g.save(); g.translate(x, y - z * 0.4 - hop); g.rotate(tilt); const q = 1 + o.hurt * 0.07; g.scale(q, 2 - q); if (nice) put(g, o.boss ? 'beast' : 'ghoul', 0, 0, z); else { g.fillStyle = o.boss ? plainInk(ACCENT.bridge, WARNING) : mix('#7ed957', 150); g.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, d = z * (i % 2 ? 0.27 : 0.36); g.lineTo(Math.cos(a) * d, Math.sin(a) * d); } g.fill(); } hat(g, 0, 0, z * 0.29); g.restore();
        if (o.boss) { const bw = s * 0.7; g.fillStyle = '#000'; g.fillRect(x - bw / 2 - 2, y - z * 1.02 - 2, bw + 4, 10); g.fillStyle = loud ? '#ff3b30' : '#fff'; g.fillRect(x - bw / 2, y - z * 1.02, bw * o.hp / o.full, 6); digit(g, short(Math.ceil(o.hp)), x, y - z * 1.02 - 16, 19, '#fff'); }
      } else if (o.k === 'crate') { const z = s * 0.42; if (nice) { put(g, 'gunbox', x, y - z * 0.42, z); } else { g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(x - z * 0.36, y - z * 0.72, z * 0.72, z * 0.72); } const t = short(Math.ceil(o.hp)); if (loud) { g.font = `${look.weight} ${s * 0.17}px ${look.font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = s * 0.03; g.strokeStyle = '#3a1c00'; g.strokeText(t, x, y - z * 0.98); } digit(g, t, x, y - z * 0.98, s * 0.17 / look.scale, '#fff'); }
      g.globalAlpha = 1;
    };
    const order = [...m.things, ...(loud ? [{ k: 'tower', z: towerAt() }] : [])].filter(o => o.k === 'tower' ? o.z < FAR : o.z < 1.12 && o.k !== 'line').sort((a, b) => b.z - a.z);
    for (const o of order) paint(o);
    g.lineCap = 'round'; for (const s of shots) { const x = X(s.x, s.z), y = Y(s.z) - HALF() * 0.13 * S(s.z), l = 20 * S(s.z); g.strokeStyle = loud ? '#fff27a' : '#fff'; g.lineWidth = Math.max(1.6, 5 * S(s.z)); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (W / 2 - x) * 0.03, y - l); g.stroke(); } g.lineCap = 'butt';
    if (loud && !m.end && shots.length && shootAt > 0.02) { const s = shots.at(-1); glow(g, X(s.x, 0.01), Y(0.01) - HALF() * 0.14, 17, '255,230,120', 0.9); }
    troops();
    for (const b of bits) { g.globalAlpha = 1 - b.t; g.fillStyle = mix(b.c, 190); g.fillRect(b.x - 3, b.y - 3, 6, 6); } g.globalAlpha = 1;
    for (const o of words) { const size = 34 * (1 + Math.max(0, 0.2 - o.t) * 3); g.globalAlpha = 1 - o.t * o.t; g.font = `${loud ? look.weight : 800} ${size}px ${look.font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = '#000'; const x = Math.max(70, Math.min(W - 70, X(m.x, 0))), y = Y(0.1) - HALF() * 0.4 - o.t * 40; g.strokeText(o.text, x, y); g.fillStyle = loud ? o.c : '#fff'; g.fillText(o.text, x, y); } g.globalAlpha = 1;
    if (m.end) { g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(-10, -10, W + 20, H + 20); g.font = `${loud ? look.weight : 800} 50px ${look.font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 9; g.lineJoin = 'round'; g.strokeStyle = '#000'; g.strokeText('SO CLOSE', W / 2, H * 0.42); g.fillStyle = loud ? '#ff4a38' : '#fff'; g.fillText('SO CLOSE', W / 2, H * 0.42); }
    digit(g, `wave ${Math.max(1, m.wave)}`, 46, 40, 19, '#fff');
  }
  return { games: { bridge: game }, resize(w, h) { W = w; H = h; } };
}
