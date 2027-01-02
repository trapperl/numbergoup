import { tour } from './ramp.js';
import { herd, ground } from './dinoTown.js';
import { lots } from './levels.js';
// Parking: everybody wants to leave and somebody is always in the way. Tap a car and it goes where it is pointing.
import { worth, owned, extra } from './core.js';
import { LOCAL } from './words.js';
import { look, ACCENT, face, plainInk, WARNING } from './look.js';
import * as on from './guise.js';
import { hat, inSkull } from './wear.js';
import { head } from './you.js';
import { want, put } from './art.js';

const TAU = Math.PI * 2, rnd = Math.random, WAY = [[1, 0], [0, 1], [-1, 0], [0, -1]], FAST = 13, TILT = 0.84;       // right, down, left, up
const PAINT = ['red', 'blue', 'gold', 'green'], FLAT = { red: '#f0322b', blue: '#1f7bf0', gold: '#ffc21a', green: '#2fb84c', bus: '#ff8a1f' };
const RUDE = ['hey', 'excuse me', 'i\'m parked here', 'my good bumper', 'i have a dashcam', 'do you mind', 'it\'s a rental', 'i was here first'];

// A lot is filled backwards: every car put in could drive straight out past the ones before it. So there is always a way.
export function makeLot(level, r = rnd, rank = level) {
  const rows = lots[level - 1]?.[1].split(' ');
  if (!rows) level = Math.min(rank, 12);
  const C = rows?.[0].length ?? Math.min(7, 4 + Math.floor(level / 2)), R = rows?.length ?? Math.min(9, 5 + Math.floor((level + 1) / 2)), room = new Array(C * R).fill(null), cars = [], cones = [];
  const in_ = (x, y) => x >= 0 && y >= 0 && x < C && y < R, at = (x, y) => room[y * C + x];
  const cells = c => Array.from({ length: c.len }, (_, i) => [c.x + (c.d % 2 ? 0 : i), c.y + (c.d % 2 ? i : 0)]);
  // How many squares there are in front of it, and what is there.
  const ahead = c => { const [dx, dy] = WAY[c.d]; let x = c.x + (c.d === 0 ? c.len : c.d === 2 ? -1 : 0), y = c.y + (c.d === 1 ? c.len : c.d === 3 ? -1 : 0), n = 0; while (in_(x, y)) { if (at(x, y)) return { n, by: at(x, y) }; x += dx; y += dy; n++; } return { n, by: null }; };
  const fill = (c, v) => { for (const [x, y] of cells(c)) room[y * C + x] = v; };
  if (rows) {
    rows.forEach((row, y) => [...row].forEach((letter, x) => {
      if (letter === '#') { const cone = { cone: true, x, y }; cones.push(cone); room[y * C + x] = cone; }
      const d = 'rvlu'.indexOf(letter.toLowerCase());
      if (d < 0) return;
      const len = letter === letter.toUpperCase() ? 3 : 2;
      const c = { x, y, d, len, c: len === 3 ? 'bus' : PAINT[(cars.length + y + d) % 4] };
      cars.push(c); fill(c, c);
    }));
  } else {
    for (let i = 0; i < Math.min(4, Math.floor((level - 2) / 2)); i++) { const k = { cone: true, x: Math.floor(r() * C), y: Math.floor(r() * R) }; if (!at(k.x, k.y)) { room[k.y * C + k.x] = k; cones.push(k); } }
    const most = Math.min(26, 5 + level * 2);
    const make = () => { const len = level > 2 && r() < 0.2 ? 3 : 2; return { len, d: Math.floor(r() * 4), x: Math.floor(r() * C), y: Math.floor(r() * R), c: len > 2 ? 'bus' : PAINT[Math.floor(r() * 4)] }; };
    // Of a few places it could go, the one that annoys the most people.
    while (cars.length < most) {
      let pick = null, top = -1; for (let i = 0, good = 0; i < 400 && good < 6 + level * 3; i++) { const c = make(); if (!cells(c).every(([x, y]) => in_(x, y) && !at(x, y)) || ahead(c).by) continue; good++; const was = cars.filter(o => !ahead(o).by).length; fill(c, c); const v = was - cars.filter(o => !ahead(o).by).length + ahead(c).n * 0.35; fill(c, null); if (v > top) { top = v; pick = c; } }
      if (!pick) break; fill(pick, pick); cars.push(pick);
    }
  }
  return { C, R, cars, cones, ahead, cells, leave(c) { fill(c, null); c.out = true; }, left: () => cars.filter(c => !c.out), free: () => cars.filter(c => !c.out && !ahead(c).by) };
}

export function makePark(api) {
  const visit = tour(lots, [4, 7, 8, 10]);
  let W = 360, H = 400, lot = null, level = 0, over = 0, age = 0, picked = null, words = [], think = 0, wait = 0, last = null, tow = 0;
  const P = () => worth(api.s), K = () => Math.min((W - 8) / (lot.C + 2.9), (H - 64) / (lot.R + 2.7) / TILT), at = (x, y) => [W / 2 + (x - lot.C / 2) * K(), H / 2 + 24 + (y - lot.R / 2) * K() * TILT];
  const mid = c => [c.x + (c.d % 2 ? 0.5 : c.len / 2), c.y + (c.d % 2 ? c.len / 2 : 0.5)];
  const build = () => { lot = makeLot(level, rnd, visit.rank); over = 0; age = 0; picked = null; words = []; tow = owned(api.s, 'p_tow'); };
  function go(c) {
    if (!c || c.out || c.bump !== undefined || over) return; let { n, by } = lot.ahead(c); wait = 0; if (by && tow) { tow = 0; by = null; api.say('towed at owner\'s expense'); }
    if (!by) { lot.leave(c); c.gone = 0; api.streak++; const [x, y] = at(...mid(c)); api.win(P() * (c.len > 2 ? 16 * (owned(api.s, 'p_bus') ? 3 : 1) : 10) * extra(api.s, 'p_pay') * api.mult(), x, y - 12); api.sound.slash(); navigator.vibrate?.(10); if (!lot.left().length) { over = 1.5; api.record('park', level); api.win(P() * (50 + lot.cars.length * 3) * api.mult(), W / 2, H * 0.45, true); api.sound.fanfare(); api.say(level % 5 ? `level ${level}. lot's empty` : 'nobody even said thank you', 2600); } }
    else { api.tally?.('bump'); c.bump = 0; c.far = n; c.hit = by; }
  }
  const nearest = (x, y) => { let top = 0.75, pick = null; for (const c of lot.left()) for (const [a, b] of lot.cells(c)) { const [px, py] = at(a + 0.5, b + 0.45), d = Math.hypot(x - px, (y - py) / TILT) / K(); if (d < top) { top = d; pick = c; } } return pick; };
  const game = {
    hint: 'tap a car to send it straight ahead',
    get busy() { return over > 0; },
    enter() {
      const best = api.s.best.park || 0;
      if (!lot || best >= lots.length) { level = visit.open(best); build(); }
    },
    down(x, y) { go(nearest(x, y)); },
    turn(dx, dy) { const list = lot.left(); if (!list.length) return; const i = list.indexOf(picked); picked = list[((i < 0 ? 0 : i + (dx + dy > 0 ? 1 : -1)) + list.length) % list.length]; },
    fire() { if (picked && !picked.out) go(picked); picked = lot.left().find(c => c !== picked) || null; },
    tick(dt) {
      age += dt; wait += dt;
      for (const c of lot.cars) {
        if (c.out) c.gone += dt * FAST * Math.min(1, 0.35 + c.gone * 0.25); c.jolt = Math.max(0, (c.jolt || 0) - dt * 3.5);
        if (c.bump === undefined) continue; const reach = c.far + 0.12, was = c.bump; c.bump += dt * (4 + reach) / (reach + 0.25);
        if (was < 0.5 && c.bump >= 0.5) { c.hit.jolt = 1; api.streak = owned(api.s, 'p_soft') ? Math.floor(api.streak / 2) : 0; api.sound.thud(); navigator.vibrate?.(25); if (!c.hit.cone) { const list = RUDE.filter(t => t !== last); last = list[Math.floor(rnd() * list.length)]; const [x, y] = at(...mid(c.hit)); words = [...words.slice(-1), { x, y: y - K() * 0.75, t: 0, text: last }]; } }
        if (c.bump >= 1) c.bump = undefined;
      }
      for (const o of words) o.t += dt * 0.7; words = words.filter(o => o.t < 1);
      if (over) { over -= dt; if (over <= 0) { level = visit.won(level); build(); } }
    },
    bot(dt) { if (over || age < 0.6 || (think -= dt) > 0) return; think = 0.75; const list = lot.free(); if (list.length) go(list[Math.floor(rnd() * list.length)]); },
    draw(g) { if (lot) scene(g); },
  };
  // Where a car that has left is by now: straight out to the road, then along it.
  function spot(c) {
    const [mx, my] = mid(c), [dx, dy] = WAY[c.d];
    if (c.out) { const line = 0.95, edge = [lot.C + line - mx, lot.R + line - my, mx + line, my + line][c.d], u = c.gone; if (u < edge) return [mx + dx * u, my + dy * u, c.d]; const n = (c.d + 1) % 4, [ex, ey] = WAY[n]; return [mx + dx * edge + ex * (u - edge), my + dy * edge + ey * (u - edge), n]; }
    if (c.bump !== undefined) { const f = (c.far + 0.12) * (1 - Math.abs(c.bump * 2 - 1)); return [mx + dx * f, my + dy * f, c.d]; }
    return [mx, my, c.d];
  }
  function scene(g) {
    const k = K(), loud = look.n, nice = loud && want('park'), { C, R } = lot, r = (x0, y0, x1, y1, c, rad = 0) => { const [a, b] = at(x0, y0), [p, q] = at(x1, y1); g.fillStyle = c; g.beginPath(); g.roundRect(a, b, p - a, q - b, rad); g.fill(); };
    const far = 30, pave = look.theme === 'dino' ? ground : on.pave;
    if (loud) {
      const kit = on.dressed(), P = kit && on.pal(); g.fillStyle = '#8ccf5a'; g.fillRect(0, 0, W, H); if (kit) { g.beginPath(); g.rect(0, 0, W, H); pave(g, 'k_floor', ...at(0, 0), k * 3); } else for (let i = 0; i < 60; i++) { const u = Math.abs(Math.sin(i * 12.9) * 4375.5) % 1, v = Math.abs(Math.sin(i * 78.2) * 4375.5) % 1; g.fillStyle = i % 3 ? '#7dc04c' : '#9bdb69'; g.beginPath(); g.ellipse(u * W, v * H, 9, 5, 0, 0, TAU); g.fill(); }
      for (const [a, b, c, d] of [[-far, -1.55, C + far, -0.35], [-far, R + 0.35, C + far, R + 1.55], [-1.55, -far, -0.35, R + far], [C + 0.35, -far, C + 1.55, R + far]]) r(a, b, c, d, kit ? P.kerb : '#f0eee6');
      for (const [a, b, c, d] of [[-far, -1.45, C + far, -0.45], [-far, R + 0.45, C + far, R + 1.45], [-1.45, -far, -0.45, R + far], [C + 0.45, -far, C + 1.45, R + far]]) { r(a, b, c, d, '#565d6e'); if (kit) pave(g, 'k_road', ...at(0, 0), k * 2.4, 1, 0.25); }
      g.strokeStyle = kit ? P.line : 'rgba(255,255,255,.75)'; g.lineWidth = Math.max(1.5, k * 0.05); g.setLineDash([k * 0.32, k * 0.3]); g.beginPath(); for (const y of [-0.95, R + 0.95]) { const [a, b] = at(-far, y); g.moveTo(a, b); g.lineTo(at(C + far, y)[0], b); } for (const x of [-0.95, C + 0.95]) { const [a, b] = at(x, -far); g.moveTo(a, b); g.lineTo(a, at(x, R + far)[1]); } g.stroke(); g.setLineDash([]);
      r(-0.36, -0.36, C + 0.36, R + 0.36, kit ? P.kerb : '#f0eee6', k * 0.12); r(-0.24, -0.24, C + 0.24, R + 0.24, '#7c8496', k * 0.1); if (kit) pave(g, 'k_road', ...at(0, 0), k * 2);
      g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = Math.max(1, k * 0.035); g.beginPath(); for (let i = 0; i <= C; i++) for (let j = 0; j <= R; j++) { const [a, b] = at(i, j), l = k * 0.1; g.moveTo(a - l, b); g.lineTo(a + l, b); g.moveTo(a, b - l); g.lineTo(a, b + l); } g.stroke();
    } else { const [a, b] = at(-0.2, -0.2), [p, q] = at(C + 0.2, R + 0.2); g.strokeStyle = '#555'; g.lineWidth = 2; g.setLineDash([8, 7]); g.strokeRect(a, b, p - a, q - b); g.setLineDash([]); }
    const all = [...lot.cones.map(c => ({ c, x: c.x + 0.5, y: c.y + 0.5 })), ...lot.cars.filter(c => !c.out || c.gone < 26).map((c, i) => { const [x, y, d] = spot(c); return { c, x, y, d, i }; })].sort((a, b) => a.y - b.y);
    for (const { c, x, y, d, i } of all) {
      const [px, py] = at(x, y), shake = c.jolt ? Math.sin(c.jolt * 26) * c.jolt * k * 0.07 : 0, born = c.cone ? 1 : Math.min(1, Math.max(0, age * 3.4 - i * 0.07)), drop = (1 - born) ** 2 * -60; if (!born) continue; g.globalAlpha = born;
      if (c.cone) { if (nice) put(g, 'o_cone', px + shake, py, k * 1.35); else { g.strokeStyle = '#999'; g.lineWidth = 2; g.beginPath(); g.moveTo(px + shake, py - k * 0.3); g.lineTo(px + shake + k * 0.25, py + k * 0.22); g.lineTo(px + shake - k * 0.25, py + k * 0.22); g.closePath(); g.stroke(); } g.globalAlpha = 1; continue; }
      const mine = c === picked && !c.out; g.save(); g.translate(px + shake, py + drop);
      if (mine) { g.strokeStyle = '#fff'; g.lineWidth = 3; const [a, b] = d % 2 ? [k * 0.5, c.len / 2 * k * TILT] : [c.len / 2 * k, k * 0.45]; g.beginPath(); g.roundRect(-a, -b - k * 0.1, a * 2, b * 2 + k * 0.1, 8); g.stroke(); }
      const free = !c.out && c.bump === undefined;
      if (nice && look.theme === 'dino') {
        herd(g, c, d, k, free); g.restore(); g.globalAlpha = 1; continue;
      }
      let skull = false;
      if (nice) {
        const bus = c.c === 'bus', side = free && !(d % 2) && (bus ? look.theme === 'rave' : look.theme === 'art');
        // The balloon dog and the duck bus have heads at the leading end.
        skull = inSkull(g, side && 'side', WAY[d][0] * k * (bus ? .88 : .37), -k * .45, k * (bus ? 1.08 : .88),
          () => put(g, bus ? 'bus' + d : `car_${c.c}${d}`, 0, 0, k * 3.2), 0, WAY[d][0]);
      }
      else { const [a, b] = d % 2 ? [k * 0.36, (c.len / 2 - 0.1) * k * TILT] : [(c.len / 2 - 0.1) * k, k * 0.33]; g.fillStyle = loud ? FLAT[c.c] : c.out ? '#fff' : c.bump !== undefined ? plainInk(ACCENT.park, WARNING) : c.c === 'bus' ? '#8d8d8d' : '#d6d6d6'; g.beginPath(); g.roundRect(-a, -b, a * 2, b * 2, k * 0.14); g.fill(); }
      if (free || !nice) { const u = k * (nice ? 0.15 : 0.2), lift = nice ? (c.len > 2 ? -k * 0.47 : -k * 0.37) : 0; g.save(); g.translate(0, lift); if (d % 2) g.translate(0, nice ? k * 0.02 : 0); g.rotate(d * Math.PI / 2); g.fillStyle = nice ? '#fff' : '#000'; if (nice) { g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 2.5; } g.beginPath(); for (const [a, b] of [[1.25, 0], [0.1, -1], [0.1, -0.4], [-1.2, -0.4], [-1.2, 0.4], [0.1, 0.4], [0.1, 1]]) g.lineTo(a * u, b * u); g.closePath(); if (nice) g.stroke(); g.fill(); g.restore(); }
      g.restore(); g.globalAlpha = 1; const [fx, fy] = WAY[d]; if (c.out || c.bump !== undefined) head(g, px + shake - fx * k * 0.42, py + drop - fy * k * 0.42 - (nice ? k * 0.2 : 0), k * 0.27, c.bump !== undefined ? 'sad' : ''); else if (!skull) {
        // Keep the hat on the back half of a vertical car, clear of its arrow.
        const rear = fy && free, dy = rear ? (nice ? .29 : .48) : -fy * .42 - (nice ? .16 : 0);
        hat(g, px + shake - fx * k * .42, py + drop + k * dy, k * (rear ? .21 : .3), 0, .95);
      }
    }
    for (const o of words) { const size = 16; g.font = `${loud ? look.weight : 600} ${size}px ${look.font}`; const bw = g.measureText(o.text).width + 22, x = Math.max(bw / 2 + 4, Math.min(W - bw / 2 - 4, o.x)), y = Math.max(20, o.y - 12); g.globalAlpha = Math.min(1, (1 - o.t) * 4); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(x - bw / 2, y - 15, bw, 30, 15); g.fill(); g.beginPath(); g.moveTo(o.x - 6, y + 13); g.lineTo(o.x + 6, y + 13); g.lineTo(o.x, y + 23); g.fill(); g.fillStyle = '#111'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(o.text, x, y + 1); g.globalAlpha = 1; }
    const name = lots[level - 1]?.[0];
    if (name && W >= 340) {
      if (loud) {
        g.fillStyle = 'rgba(30,36,52,.85)'; g.beginPath(); g.roundRect(W / 2 - 74, 27, 148, 27, 14); g.fill();
      }
      g.font = `600 14px ${look.font}`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = '#fff'; g.fillText(name, W / 2, 41.5, 132);
    }
    const tag = (t, x) => { if (loud) { g.fillStyle = 'rgba(30,36,52,.85)'; g.beginPath(); g.roundRect(x - 40, 27, 80, 27, 14); g.fill(); } g.fillStyle = '#fff'; g.font = face(loud ? 17 : 16); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, 41.5, 72); }; tag(`level ${level}`, 48); const n = lot.left().length; tag(`${n} ${LOCAL[look.theme]?.car || (look.theme === 'dino' ? 'ride' : 'car')}${n === 1 ? '' : 's'}`, W - 48);
  }
  return { games: { park: game }, resize(a, b) { W = a; H = b; } };
}
