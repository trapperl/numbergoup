import { findRoom, seam, recess } from './underground.js';
// Mine: a thumb stick that is wherever your thumb is. Digits are ore, worth more the deeper they are.
// Drilling uses battery; when it runs out you are back on the grass. Rows above the grass are negative.
import * as quarry from './quarry.js';
import { streak } from './dino.js';
import { worth, owned, cards, tiny } from './core.js';
import { digit } from './games.js';
import { tone, scene, mix, look as style, ACCENT, plainInk, WARNING } from './look.js';
import { hat } from './wear.js';
import { you, head as noggin, face as front } from './you.js';
import * as LOUD from './skins.js';
import { makeSky, drawSky, skyPays, bitColor, backdrop, coin, fan, SKYSECS, CLOUD, MOON } from './sky.js';

const TAU = Math.PI * 2, rnd = Math.random;
export const WIDE = 7, FULL = 20;           // columns; seconds of drilling on a full battery
// The same layers as the general store.
const GROUND = [
  { to: 25, face: '#a35a22', dug: '#3b1f0a' },
  { to: 60, face: '#7c8797', dug: '#262b33' },
  { to: 110, face: '#7a3dff', dug: '#22105a' },
  { to: 180, face: '#f0321a', dug: '#4d0a02' },
  { to: Infinity, face: '#4a3a70', dug: '#0b0714' },
];
const ground = r => GROUND.find(g => r < g.to);

export function makeRow(r, lamp = 0) {
  if (r < 0) return Array(WIDE).fill({ k: 'air' });
  const hard = Math.min(0.36, 0.04 + r * 0.004);
  return Array.from({ length: WIDE }, () => {
    const x = rnd();
    if (r > 2 && x < 0.035) return { k: 'battery' };
    if (r > 6 && x < 0.035 + Math.min(0.08, 0.02 + r * 0.0006)) return { k: 'minus' };
    if (x < 0.32) return { k: 'ore', n: Math.min(9, 1 + lamp + Math.floor(rnd() * 9)) };
    if (x < 0.38 && r > 3) return { k: 'air' };
    return { k: x > 1 - hard ? 'rock' : 'dirt' };
  });
}
const SECS = { air: 0.07, dirt: 0.14, ore: 0.17, battery: 0.14, minus: 0.2, rock: 0.5, ...SKYSECS };

// For the first stretch after a lift, ease into the drain at that depth.
// Even far below the surface, a single rock must fit on a charge.
export function drain(row, shaft = 0) {
  const depth = Math.min(260, row >= shaft ? Math.min(row, (row - shaft) * 5) : Math.abs(row));
  return 1 + depth / 160 + (Math.max(0, depth - 60) / 90) ** 2;
}

export function makeMine(api) {
  let shaft = 0;
  let W = 360, H = 400;
  let place, rows, sky, c, r, step, face, battery, cam, bits, rest, prior, priorUp, spare, flash = 0, spin = 0;
  // The thumb is the stick. It lands anywhere, usually low on the screen and nowhere near the drill, and that spot is the middle, which does nothing.
  // Pushed one of four ways it keeps going that way until it comes back or lets go. The middle comes along when pushed past the rim, so turning back is always
  // a short way. `owed` is one square still to do, so a flick always counts. `dir` is only for the doctor.
  let dir = null, finger = null, owed = null, think = false;
  const DEAD = 26, BACK = 15, RIM = 50, TAP = 0.25, AGAIN = 0.36;      // pixels to push, to come back, and to the edge; seconds a tap lasts, and before a second square
  const PACE = 0.62, STROLL = 0.12;                      // how fast it all goes, battery too, so a run gets as deep, and pays as well by the minute; the least time a square along takes, even an empty one

  const own = id => owned(api.s, 'm_' + id);
  const full = () => FULL * (1 + 0.25 * own('battery'));
  const AIR = { k: 'air' };
  const up = rr => -1 - rr;                             // how far above the grass a row is
  const cellAt = (cc, rr) => {
    if (cc < 0 || cc >= WIDE) return AIR;
    if (rr >= 0) { while (rows.length <= rr) rows.push(seam(place, rows.length, own('lamp')) || makeRow(rows.length, own('lamp'))); return rows[rr][cc]; }
    if (rr === -1 || !own('up')) return AIR;
    const h = up(rr);
    while (sky.length <= h) sky.push(makeSky(sky.length, WIDE, own('moon')));
    return sky[h][cc];
  };
  const clear = (cc, rr) => { cellAt(cc, rr); if (rr >= 0) rows[rr][cc] = AIR; else if (rr < -1) sky[up(rr)][cc] = AIR; };
  const K = () => W / WIDE;
  const spot = () => {
    const t = step ? Math.min(1, step.t / step.secs) : 0;
    return { x: (c + (step ? step.dx * t : 0) + 0.5) * K(), y: r + (step ? step.dy * t : 0) };
  };
  const go = (dx, dy) => {
    if (step || rest > 0 || c + dx < 0 || c + dx >= WIDE) return false;
    if (dy < 0 ? r >= 0 || !own('up') : dy > 0 && r < -1) return false;      // down below the grass, up above it
    if (dx || dy) face = dx ? (dx > 0 ? 0 : Math.PI) : dy * Math.PI / 2;
    const lift = r === -1 && dy > 0 && own('lift') ? Math.floor((api.s.best.mine || 0) / 3) : 0;
    if (lift > 1) {                                       // straight down an open shaft
      shaft = lift;
      for (let i = 0; i <= lift; i++) clear(c, i);
      step = { dx, dy: lift + 1, t: 0, secs: 0.5, k: 'air' };
      return true;
    }
    const cell = cellAt(c + dx, r + dy);
    const secs = SECS[cell.k] / (cell.k === 'air' ? 1 : 1 + 0.2 * own('drill'));
    step = { dx, dy, t: 0, secs: dx ? Math.max(STROLL, secs) : secs, k: cell.k };
    return true;
  };
  const rise = () => r < -1 || (r === -1 && own('up'));      // can it go up from here?
  const usual = () => [0, r + (step ? step.dy : 0) < -1 ? -1 : 1];               // what a tap digs: further the way you were going
  function push(x, y) {
    const f = finger, dx = x - f.bx, dy = y - f.by, far = Math.hypot(dx, dy), was = f.way; f.x = x; f.y = y;
    let way = null;
    if (far > (was ? BACK : DEAD)) {
      const lean = !was ? 1 : was[0] ? 1.35 : 1 / 1.35;                             // it takes a clear push to change between along and down
      way = Math.abs(dx) * lean > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)];
    }
    if (far > RIM) { f.bx = x - dx / far * RIM; f.by = y - dy / far * RIM; }
    if (way && was && way[0] === was[0] && way[1] === was[1]) return;
    f.way = way; if (way) { f.pushed = true; f.t = 0; owed = way; }
  }
  // The next square to go to, or nothing.
  const can = ([dx, dy]) => dx ? c + dx >= 0 && c + dx < WIDE : dy < 0 ? rise() : r >= -1;
  function want() {
    if (dir) return dir;
    if (owed && !can(owed)) owed = null;
    if (owed) return owed;
    const way = finger?.way; return way && can(way) && finger.t > AGAIN ? way : null;
  }
  const fossil = () => style.n && style.theme === 'dino';
  const crumbs = (cc, rr, color, n = 7) => {
    for (let i = 0; i < (fossil() ? 3 : n); i++) bits.push({ x: (cc + 0.5) * K(), y: rr + 0.5, vx: (rnd() - 0.5) * 260, vy: -3 - rnd() * 4, t: 0, color });
    if (bits.length > 90) bits.splice(0, bits.length - 90);
  };
  // Takes what is in a square. `loose` things came along by scoop, dynamite or lightning, and only their numbers count.
  const take = (cc, rr, loose) => {
    const cell = cellAt(cc, rr), x = (cc + 0.5) * K(), y = (rr - cam + 0.5 - (fossil() ? 1 : 0)) * K();
    if (cell.k === 'air') return cell;
    if (loose && cell.k === 'minus') return cell;
    clear(cc, rr);
    if (rr < 0) {
      const pays = skyPays(cell, up(rr));
      crumbs(cc, rr, plainInk(bitColor(cell.k)), loose ? 3 : 7);
      if (cell.k === 'chip') { api.streak++; api.sound.note(cell.n); }
      if (pays) api.win(worth(api.s) / PACE * pays * (cell.k === 'chip' || cell.k === 'moon' ? api.mult() : 1), x, y, cell.n > 6);
      if (cell.k === 'coin') { api.s.coin.n += 1 + Math.floor(up(rr) / 100); api.sound.coin(); api.say(`numbercoin. you have ${tiny(api.s.coin.n)}. cash in at the hardware store`, 3000); }
      if (cell.k === 'fan') { battery = Math.min(full(), battery + 4); api.sound.coin(); }
      return cell;
    }
    crumbs(cc, rr, cell.k === 'ore' ? plainInk(ACCENT.mine) : mix(ground(rr).face, 70), loose ? 4 : 7);
    if (cell.k === 'ore') {
      api.streak++; api.sound.note(cell.n);
      api.win(worth(api.s) / PACE * cell.n * (1 + Math.min(rr, 100) / 20 + Math.max(0, rr - 100) / 60) * api.mult(), x, y, cell.n > 6);
    } else if (cell.k === 'battery') { battery = Math.min(full(), battery + 5); api.sound.coin(); }
    return cell;
  };
  const arrive = () => {
    const across = step.dx !== 0;
    c += step.dx; r += step.dy; step = null;
    const cell = take(c, r);
    if (own('scoop')) for (const side of [-1, 1]) if (['ore', 'chip', 'coin'].includes(cellAt(c + side, r).k)) take(c + side, r, true);
    if (r < -1 && up(r) >= CLOUD && priorUp < CLOUD) { priorUp = CLOUD; api.say('oh, that\'s the cloud', 4000); }
    if (cell.k === 'air') return;
    if (r < -1) {
      api.record('sky', up(r));
      if (cell.k === 'bolt') { flash = 1; api.sound.thud(); for (let i = 0; i < WIDE; i++) take(i, r, true); }
      else if (['cloud', 'storm', 'board', 'cable', 'moon'].includes(cell.k)) api.sound.click(cell.k === 'cloud' ? 0.05 : 0.15);
      return;
    }
    api.record('mine', r);
    if (cell.k === 'minus') {
      if (own('plus')) { battery = Math.min(full(), battery + 2.5); api.sound.coin(); }
      else { api.tally?.('batt'); battery -= 2.5; api.streak = 0; api.sound.thud(); api.say('battery hit, no points lost'); }
    } else if (cell.k === 'rock' && own('boom')) {
      flash = 0.6; api.sound.thud();
      for (let i = -1; i < 2; i++) for (let j = 0; j < 2; j++) take(c + i, r + (across ? -j : j), true);   // going sideways, leave the floor in
    } else if (cell.k === 'dirt' || cell.k === 'rock') api.sound.click(cell.k === 'rock' ? 0.3 : 0.12);
  };

  // Where on the screen the drill sits: high up when there is only down, in the middle when there is a choice.
  const middle = () => H * (r < -1 ? 0.64 : r === -1 && own('up') ? 0.46 : 0.36);

  const mine = {
    get goal() { return r < -1 ? 'sky' : 'mine'; },
    hint: 'tap to dig once or drag down to keep digging',
    enter() {
      rows = []; sky = []; c = 3; r = -1; step = null; dir = finger = owed = null; face = Math.PI / 2;
      shaft = 0; battery = full(); cam = r - middle() / K(); bits = []; rest = 0.4; spare = own('spare');
      prior = api.s.best.mine || 0; priorUp = api.s.best.sky || 0;
      place = findRoom(prior, own('lift') ? Math.floor(prior / 3) : 0, rnd);
    },
    tick(dt) {
      rest = Math.max(0, rest - dt); flash = Math.max(0, flash - dt * 4);
      if (step) {
        step.t += dt * PACE;
        if (step.k !== 'air') { battery -= dt * PACE * drain(r, shaft); spin += dt * 30; }
        if (step.t >= step.secs) { arrive(); if (dir) { dir = null; think = true; } }      // the doctor looks again at every square
      }
      if (battery <= 0) {
        if (spare) { spare = 0; battery = full() / 2; api.say('spare battery in'); api.sound.coin(); return; }
        const high = r < -1, far = high ? up(r) : Math.max(0, r);
        api.say(`${far} ${high ? 'up' : 'down'}${far > (high ? priorUp : prior) ? '. your best' : ''}. battery empty`, 3000);
        api.sound.thud(); api.streak = 0;
        this.enter();
        if (fossil()) for (const off of [-1, 0, 1]) crumbs(c + off * .38, r, '#daa56b');
        return;
      }
      if (finger) finger.t += dt;
      const to = want(), free = !step && !think; think = false;
      // Nothing underneath: it falls, but never while you are sending it sideways or have the stick in the middle.
      if (free && r >= 0 && !to?.[0] && !(finger && !finger.way?.[1]) && cellAt(c, r + 1).k === 'air') go(0, 1);
      if (free && to && rest <= 0 && go(...to)) owed = null;
      cam += (spot().y - middle() / K() - cam) * Math.min(1, dt * 8);
      for (const b of bits) { b.t += dt * 2; b.vy += 24 * dt; b.x += b.vx * dt; b.y += b.vy * dt; }
      bits = bits.filter(b => b.t < 1);
    },
    down(x, y) { dir = owed = null; finger = { x, y, bx: x, by: y, t: 0, way: null, pushed: false }; },
    move(x, y) { if (finger) push(x, y); },
    up() { if (finger && !finger.pushed && finger.t < TAP) owed = usual(); finger = dir = null; },
    bot() {                                            // follow the best ore close by, step around minuses
      if (step) return;
      finger = owed = null;
      if (r < 0) { dir = [0, r < -1 ? -1 : 1]; return; }
      const minus = (a, b) => a >= 0 && a < WIDE && cellAt(a, b).k === 'minus';
      let best = 0.5, to = c;
      for (let col = 0; col < WIDE; col++) for (let row = r; row < r + 4; row++) {
        if (row > r && minus(col, r + 1)) continue;          // what is under a minus is not worth it, or it would step aside and come back for ever
        const it = cellAt(col, row), far = Math.abs(col - c) + (row - r) * 0.6 + 0.5;
        const v = (it.k === 'ore' ? it.n : it.k === 'battery' ? 14 : 0) / far;
        if (v > best) { best = v; to = col; }
      }
      if (to === c && minus(c, r + 1)) { let near = WIDE; for (let col = 0; col < WIDE; col++) if (!minus(col, r + 1) && Math.abs(col - c) < near) { near = Math.abs(col - c); to = col; } }
      const way = Math.sign(to - c);
      dir = way && !minus(c + way, r) ? [way, 0] : [0, 1];
    },
    turn(dx, dy) { if (r === -1) go(dx, dx ? 0 : dy < 0 && own('up') ? -1 : 1); else if (r < 0) go(dx, dx ? 0 : -1); else go(dx, Math.max(0, dy)); },
    draw(g) {
      const dino = fossil();
      const k = K(), top = Math.floor(cam), Y = row => (row - cam) * k;
      for (let row = top; row <= cam + H / k + 1; row++) {
        if (row < 0) {
          const h = up(row);
          g.fillStyle = dino ? h >= CLOUD ? '#253a34' : h >= 15 ? '#586c70' : '#96ada4' : own('up') ? backdrop(h) : scene('#7ec0ff'); g.fillRect(0, Y(row) - 1, W, k + 2);
          if (own('up')) for (let col = 0; col < WIDE; col++) { const cell = cellAt(col, row); if (cell.k !== 'air' && !(dino && quarry.canopy(g, cell, col*k, Y(row), k, performance.now()/190))) drawSky(g, cell, col * k, Y(row), k, col, h, performance.now() / 150); }
          else if (style.n) LOUD.sky(g, W, Y(row), k, row);
          if (own('moon') && h === MOON - 1) { g.fillStyle = tone('#e33b3b'); g.fillRect(k * 1.3, Y(row) + k * 0.2, k * 0.5, k * 0.32); g.fillStyle = '#fff'; g.fillRect(k * 1.24, Y(row) + k * 0.2, 2, k * 0.8); }
          if (row === -1) { if (dino) quarry.surface(g, W, Y(row), k); yard(g, Y(row), k); }
          continue;
        }
        const look = ground(row);
        g.fillStyle = dino ? '#242625' : mix(look.dug, 6); g.fillRect(0, Y(row) - 1, W, k + 2);
        const solid = (a, b) => b >= 0 && a >= 0 && a < WIDE && cellAt(a, b).k !== 'air';
        for (let col = 0; col < WIDE; col++) {
          const cell = cellAt(col, row), x = col * k, y = Y(row);
          if (cell.k === 'air') { if (style.n) LOUD.dug(g, col, row, x, y, k, look, solid); if (place) recess(g, place, row, col, x, y, k, style.n); continue; }
          if (style.n) LOUD.dirt(g, col, row, x, y, k, look, cell.k === 'rock');
          else g.fillStyle = mix(look.face, cell.k === 'rock' ? 92 : 38), g.fillRect(x + 0.5, y + 0.5, k - 1, k - 1);
          if (cell.k === 'ore' && style.n) LOUD.ore(g, cell.n, x + k / 2, y + k * 0.5, k);
          else if (cell.k === 'ore') digit(g, cell.n, x + k / 2, y + k * 0.48, k * (0.5 + cell.n * 0.03), cell.n > 6 ? plainInk(ACCENT.mine) : plainInk('#fff', '#dedede'));
          if (cell.k === 'rock' && !style.n) {
            g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 2; g.beginPath();      // hatched: slow going
            for (const a of [0.25, 0.5, 0.75]) { g.moveTo(x + k * a, y + 1); g.lineTo(x + 1, y + k * a); g.moveTo(x + k - 1, y + k * a); g.lineTo(x + k * a, y + k - 1); }
            g.stroke();
          }
          if (dino && (cell.k === 'battery' || cell.k === 'minus')) { quarry.power(g, x, y, k, cell.k === 'battery' || own('plus')); continue; }
          if (cell.k === 'minus') { g.fillStyle = own('plus') ? plainInk('#5ff07f') : plainInk('#ff3b3b', WARNING); g.fillRect(x + k * 0.22, y + k * 0.42, k * 0.56, k * 0.16); if (own('plus')) g.fillRect(x + k * 0.42, y + k * 0.22, k * 0.16, k * 0.56); }
          if (cell.k === 'battery') {
            g.strokeStyle = plainInk('#5ff07f'); g.lineWidth = 2; g.strokeRect(x + k * 0.33, y + k * 0.25, k * 0.34, k * 0.54);
            g.fillStyle = plainInk('#5ff07f'); g.fillRect(x + k * 0.42, y + k * 0.15, k * 0.16, k * 0.07); g.fillRect(x + k * 0.41, y + k * 0.45, k * 0.18, k * 0.26);
          }
        }
        if (row === 0) { if (style.n) LOUD.turf(g, W, Y(0), k); else { g.fillStyle = tone('#5fae3a'); g.fillRect(0, Y(0) - 2, W, 3); } }
      }
      if (dino && Y(0) > 40) streak(g, W * .49, 31, style.seconds);
      for (const b of bits) { g.globalAlpha = 1 - b.t; g.fillStyle = b.color; g.fillRect(b.x - 4, Y(b.y) - 4, 8, 8); }
      g.globalAlpha = 1;

      if (flash > 0) { g.globalAlpha = flash * 0.5; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }

      const p = spot(), R = k * 0.38, tip = 1.6 + own('drill') * 0.11, shake = step && step.k !== 'air' ? Math.sin(spin * 3) * 1.5 : 0;
      if (style.n && r >= 0) LOUD.dark(g, W, H, p.x, Y(p.y) + k / 2, k, p.y);
      g.save(); g.translate(p.x + shake, Y(p.y) + k / 2);
      if (dino) {
        const angle = finger?.way ? Math.atan2(finger.way[1], finger.way[0]) : face;
        quarry.fieldGear(g, R, angle, tip, spin, own);
      } else {
      for (let i = own('bag'); i > 0; i--) {                       // the bags, and the bags they are in
        const s = R * (0.42 + i * 0.09), x = -Math.cos(face) * R * (0.9 + i * 0.32), y = -Math.sin(face) * R * (0.9 + i * 0.32) + (face % Math.PI ? 0 : R - s);
        g.fillStyle = mix('#8a5a2b', 90 + i * 14); g.strokeStyle = '#000'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); g.stroke();
      }
      if (own('scoop')) { g.strokeStyle = '#fff'; g.lineWidth = 3; for (const a of [-1, 1]) { g.beginPath(); g.arc(a * R * 1.05, 0, R * 0.42, a > 0 ? -1.2 : Math.PI - 1.2, a > 0 ? 1.2 : Math.PI + 1.2); g.stroke(); } }
      if (style.n) LOUD.drill(g, R, tip, face, spin); else {
      g.save(); g.rotate(face);
      g.fillStyle = plainInk(ACCENT.mine); g.strokeStyle = '#000'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(R * 0.7, -R * 0.62); g.lineTo(R * tip, 0); g.lineTo(R * 0.7, R * 0.62); g.closePath(); g.fill(); g.stroke();
      for (let i = 0; i < 3; i++) { const a = 0.78 + ((i / 3 + spin * 0.15) % 1) * 0.75, h = R * 0.62 * (1.6 - a) / 0.9; g.beginPath(); g.moveTo(R * a, -h); g.lineTo(R * (a + 0.08), h); g.stroke(); }
      g.restore();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
      }
      if (own('hat')) { g.fillStyle = plainInk('#ffd400', '#aaa'); g.strokeStyle = '#000'; g.lineWidth = 1.5; g.beginPath(); g.arc(0, -R * 0.45, R * 0.72, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); g.fillRect(-R, -R * 0.5, R * 2, R * 0.17); }
      }
      if (style.n || you.body) noggin(g, 0, -R * 0.62, R * 0.66); else { front(g, 0, 0, R * 0.9); hat(g, 0, own('hat') ? -R * 0.3 : 0, R); }             // over the hard hat, if there is one. safety first
      g.restore();

      if (finger) {                                         // the stick: a ring big enough to see round a thumb, and a mark on the side it is pushed to
        const f = finger, a = f.way ? Math.atan2(f.way[1], f.way[0]) : 0;
        g.save(); g.translate(f.bx, f.by); g.lineCap = 'round';
        for (const [color, w] of [['rgba(0,0,0,.5)', 5], ['rgba(255,255,255,.6)', 2.5]]) { g.strokeStyle = color; g.lineWidth = w; g.beginPath(); g.arc(0, 0, 60, 0, TAU); g.stroke(); }
        if (f.way) { g.rotate(a); g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = 2; g.beginPath(); g.moveTo(84, 0); g.lineTo(67, -13); g.lineTo(67, 13); g.closePath(); g.fill(); g.stroke(); }
        g.restore();
      }

      const left = Math.max(0, battery / full()), bw = Math.min(150, W * 0.3 * (1 + 0.1 * own('battery')));
      if (dino) quarry.charge(g, W, bw, left, spare);
      else {
      g.fillStyle = '#000'; g.fillRect(8, 8, bw + 4, 16); g.fillRect(W - 84, 6, 74, 32);
      g.fillStyle = left > 0.3 ? '#fff' : plainInk('#ff3b3b', WARNING); g.fillRect(12, 12, Math.max(0, (bw - 4) * left), 8);
      if (spare) { g.fillStyle = '#000'; g.fillRect(bw + 16, 8, 16, 16); g.fillStyle = plainInk('#5ff07f'); g.fillRect(bw + 20, 12, 8, 8); }
      }
      digit(g, r > 0 ? '−' + r : r < -1 ? '+' + up(r) : 0, W - 47, 23, 20, '#fff');
      const cn = api.s.coin;
      if (cn.n > 0 || cards(api.s)) {                      // the coins, and what they are doing
        g.fillStyle = '#000'; g.fillRect(W - 84, 42, 74, 26); coin(g, W - 70, 55, 9);
        digit(g, tiny(cn.n), W - 37, 56, style.n ? 12 : 15, cn.off ? '#ff7a5c' : '#fff');
      }
    },
  };
  // What you have standing about on the grass.
  const yard = (g, y, k) => {
    const n = cards(api.s), hot = api.s.coin.heat, off = api.s.coin.off, now = performance.now() / 1000;
    for (let i = 0; i < n; i++) {
      const x = W - k * 0.12 - (Math.floor(i / 3) + 1) * k * 0.52, yy = y + k - ((i % 3) + 1) * k * 0.3;
      g.fillStyle = own('farm') ? tone('#d8b26a') : '#111'; g.fillRect(x - 1, yy - 1, k * 0.5 + 2, k * 0.27 + 2);
      g.fillStyle = hot > 0.6 ? plainInk('#ff5a3c', WARNING) : mix('#1f8f4d', 90); g.fillRect(x, yy, k * 0.5, k * 0.26);
      fan(g, x + k * 0.14, yy + k * 0.13, k * 0.09, off ? 0 : now * 9 + i, '#fff');
      if (!off && Math.sin(now * 7 + i * 2) > 0) { g.fillStyle = plainInk('#5ff07f'); g.fillRect(x + k * 0.36, yy + k * 0.09, k * 0.07, k * 0.07); }
    }
    if (off) for (let i = 0; i < 4; i++) { const t = (now * 0.5 + i / 4) % 1; g.globalAlpha = 0.6 * (1 - t); g.fillStyle = '#bbb'; g.beginPath(); g.arc(W - k * 0.7 + Math.sin(t * 6 + i) * k * 0.2, y + k * 0.1 - t * k * 1.4, k * (0.1 + t * 0.2), 0, TAU); g.fill(); }
    g.globalAlpha = 1;
    if (own('paper')) { g.fillStyle = '#fff'; g.fillRect(k * 1.55, y + k * 0.52, k * 0.36, k * 0.48); g.fillStyle = '#777'; for (let i = 0; i < 4; i++) g.fillRect(k * 1.61, y + k * (0.6 + i * 0.09), k * (i === 3 ? 0.12 : 0.24), 1.5); }
    if (own('more')) {
      g.fillStyle = mix('#7a4a1e', 110); g.fillRect(k * 0.68, y + k * 0.5, k * 0.1, k * 0.5); g.fillRect(k * 0.16, y + k * 0.08, k * 1.14, k * 0.5);
      digit(g, own('more') > 3 ? own('more') + '×' : 'DIG', k * 0.73, y + k * 0.34, k * 0.36, '#fff');
    }
  };
  return { games: { mine }, resize(w, h) { W = w; H = h; } };
}
