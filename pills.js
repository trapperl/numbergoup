import { bottles, culture } from './fields.js';
// Pills: two-colour capsules fall into a bottle of minuses. Four of a colour in a line clears.
import { worth, owned, extra } from './core.js';
import { digit } from './games.js';
import { scene, look } from './look.js';
import { hat } from './wear.js';
import * as LOUD from './skins.js';
import { LOCAL } from './words.js';

export const PW = 8, PH = 12;
const TAU = Math.PI * 2, rnd = Math.random;
// The three colors here are the matching rule, including the next pair.
const COURT = ['#f29bd3', '#fff', '#66cbff'];
const QUIET = ['#ff2e4d', '#ffe600', '#2eb8ff'], CART = ['#e8213c', '#f8c81c', '#2c5cf0'];

// A bottle is PW * PH cells, null or { c: colour, germ, mate: index of the other half }.
export function fours(b) {
  const hit = new Set();
  const run = (start, step, n) => {
    for (let i = 0, from = 0; i <= n; i++) {
      const same = i < n && b[start + i * step] && b[start + from * step] && b[start + i * step].c === b[start + from * step].c;
      if (same) continue;
      if (i - from >= 4 && b[start + from * step]) for (let k = from; k < i; k++) hit.add(start + k * step);
      from = i;
    }
  };
  for (let y = 0; y < PH; y++) run(y * PW, 1, PW);
  for (let x = 0; x < PW; x++) run(x, PW, PH);
  return hit;
}
export function wipe(b, hit) {
  for (const i of hit) { const m = b[i].mate; if (m !== undefined && b[m]) delete b[m].mate; b[i] = null; }
}
// Everything loose drops one row. Germs hang where they are; joined halves fall together.
export function settle(b) {
  let moved = false;
  for (let i = b.length - PW - 1; i >= 0; i--) {
    const p = b[i];
    if (!p || p.germ) continue;
    const m = p.mate, flat = m !== undefined && Math.abs(m - i) === 1;
    if (b[i + PW] || (flat && b[m + PW])) continue;
    const down = j => { b[j + PW] = b[j]; b[j] = null; };
    if (m === undefined) down(i);
    else if (flat) { const q = b[m]; down(i); down(m); p.mate = m + PW; q.mate = i + PW; }
    else if (m < i) { const q = b[m]; down(i); down(m); p.mate = m + PW; q.mate = i + PW; }
    else continue;                       // upper half: moved with the lower one
    moved = true;
  }
  return moved;
}
export function germs(level) {
  const b = Array(PW * PH).fill(null), want = Math.min(23, 3 + level * 2);
  const top = level <= 3 ? 7 : 5;
  const shape = bottles[level - 2];
  if (shape && rnd() < .65) return culture(b, shape, Math.floor(rnd() * 3));
  for (let n = 0, tries = 0; n < want && tries < 2000; tries++) {
    const i = PW * top + Math.floor(rnd() * PW * (PH - top));
    if (b[i]) continue;
    b[i] = { c: Math.floor(rnd() * 3), germ: true };
    if (fours(b).size) b[i] = null; else n++;
  }
  return b;
}

// A visit opens gently however far you've been, then climbs two levels at a time until it's back at your best.
export const opener = best => Math.min(best + 1, 3);
export const after = (level, best) => level < best ? Math.min(best, level + 2) : level + 1;

// Keep the prescription's halfway checkpoint, even when half is still
// well above the fastest bottle. Give the retry a few slower boards.
export const retry = (level, prescription) => prescription ? Math.ceil(level / 2) : Math.min(4, Math.ceil(level / 3));
export const pace = (rank, slow) => Math.max(0.32, 0.7 - rank * 0.035) * (1 + 0.15 * slow);

export function makePills(api) {
  let rank;
  let W = 360, H = 400;
  const told = (i, plain) => LOCAL[look.theme]?.pills[i].replace('N', level) || plain;      // what a full or a finished one is called here
  let b, cur, next, level, phase, clock, hit, chain, fast, sx, sy, pressed, moved, plan, think, second = 0, wob = 0;
  const own = id => owned(api.s, id), P = () => worth(api.s) * extra(api.s, 'q_pay');

  const pill = () => ({ a: Math.floor(rnd() * 3), b: Math.floor(rnd() * 3) });
  // Where the two halves are: flat is (x, y) and (x+1, y); upright is (x, y) and (x, y-1).
  const halves = p => p.up ? [[p.x, p.y, p.a], [p.x, p.y - 1, p.b]] : [[p.x, p.y, p.a], [p.x + 1, p.y, p.b]];
  const fits = p => halves(p).every(([x, y]) => x >= 0 && x < PW && y < PH && (y < 0 || !b[y * PW + x]));
  const attempt = p => { if (phase !== 'play' || !fits(p)) return false; cur = p; return true; };
  const shift = dx => attempt({ ...cur, x: cur.x + dx });
  const turned = p => p.up ? { ...p, up: false, a: p.b, b: p.a } : { ...p, up: true };
  const rotate = () => {
    const p = turned(cur);
    if (attempt(p) || attempt({ ...p, x: p.x - 1 }) || attempt({ ...p, x: p.x + 1 })) api.sound.click(0.2);
  };
  const left = () => b.filter(c => c?.germ).length;
  const spawn = () => {
    cur = { ...next, x: PW / 2 - 1, y: 0, up: false }; next = pill();
    phase = 'play'; clock = 0; fast = false; chain = 0; plan = null; think = 0.25;
    if (!fits(cur)) over();
  };
  const begin = (n, difficulty = n) => { level = n; rank = difficulty; second = own('q_two'); b = germs(rank); next = pill(); spawn(); };
  const over = () => {
    if (second) { second = 0; for (let i = 0; i < PW * 6; i++) if (b[i] && !b[i].germ) { const m = b[i].mate; if (m !== undefined && b[m]) delete b[m].mate; b[i] = null; } if (fits(cur)) { api.say('second opinion: room at the top'); api.sound.coin(); return; } }
    api.tally?.('pill0'); api.say(told(0, `bottle full on level ${level}`)); api.sound.thud(); api.streak = 0;
    const back = retry(level, own('q_again'));
    begin(back, Math.min(4, back));
  };
  const check = () => {
    hit = fours(b);
    if (hit.size) {
      phase = 'clear'; clock = 0; chain++;
      const sick = [...hit].filter(i => b[i].germ).length, k = cell(), [i] = hit;
      api.streak++; api.sound.note(chain * 2 + sick);
      api.win(P() * (10 * hit.size + 30 * sick) * chain * api.mult(), k.x + (i % PW + 1) * k.k, k.y + Math.floor(i / PW) * k.k, chain > 1 || sick > 1);
      if (chain > 1) api.say(look.theme ? `${chain} in one go` : `${chain} doses in one`);
    } else if (!left()) {
      const on = after(level, api.s.best.pills || 0); api.record('pills', level);
      api.win(P() * 150 * level * api.mult(), W / 2, H / 2, true);
      api.say(told(1, `level ${level} cured`)); api.sound.coin();
      begin(on, Math.min(on, rank + 2));
    } else spawn();
  };
  const lock = () => {
    const [[x1, y1, c1], [x2, y2, c2]] = halves(cur), i = y1 * PW + x1, j = y2 * PW + x2;
    b[i] = { c: c1 };
    if (y2 >= 0) { b[j] = { c: c2, mate: i }; b[i].mate = j; }
    cur = null; chain = 0; api.sound.click(0.25); check();
  };
  const cell = () => {
    // A sideways swipe steps by k. Leave room for the bottle on short screens, and never step by zero.
    const room = W >= 400 && H < 170 ? 40 : 74;
    const k = Math.max(1, Math.floor(Math.min((W - 28) / PW, (H - room) / PH)));
    return { k, x: (W - k * PW) / 2, y: H - 14 - k * PH };
  };

  const pills = {
    hint: 'drag, tap to turn. line up 4 of one color',
    // A bottle you left halfway is still here, and falls gently for a while.
    enter() { if (!b) begin(opener(api.s.best.pills || 0)); rank = Math.min(rank, 4); pressed = false; },
    get busy() { return phase !== 'play'; },
    tick(dt) {
      clock += dt; wob += dt;
      if (phase === 'play') {
        if (clock < (fast ? 0.025 : pace(rank, own('q_slow')))) return;
        clock = 0;
        const p = { ...cur, y: cur.y + 1 };
        if (fits(p)) cur = p; else lock();
      } else if (phase === 'clear' && clock > 0.22) { wipe(b, hit); phase = 'fall'; clock = 0; }
      else if (phase === 'fall' && clock > 0.05) { clock = 0; if (!settle(b)) check(); }
    },
    down(x, y) { sx = x; sy = y; pressed = true; moved = false; },
    move(x, y) {
      if (!pressed || phase !== 'play') return;
      const k = cell().k;
      while (Math.abs(x - sx) >= k * 0.8) { const d = Math.sign(x - sx); sx += d * k * 0.8; sy = y; moved = true; shift(d); }
      if (y - sy > 44) { moved = true; pressed = false; if (phase === 'play') fast = true; }
    },
    cancel() { pressed = false; },
    up() { if (pressed && !moved && phase === 'play') rotate(); pressed = false; },
    turn(dx, dy) { if (phase !== 'play') return; if (dx) shift(dx); else if (dy > 0) fast = true; else rotate(); },
    // The doctor: try every landing spot, take the best one.
    bot(dt) {
      if (phase !== 'play' || (think -= dt) > 0) return;
      think = 0.09;
      if (!plan) {
        let best = -1e9, p = { ...cur };
        for (let t = 0; t < 4; t++, p = turned(p)) for (let x = 0; x < PW; x++) {
          let q = { ...p, x, y: cur.y };
          if (!fits(q)) continue;
          while (fits({ ...q, y: q.y + 1 })) q.y++;
          const put = halves(q).filter(h => h[1] >= 0);
          for (const [hx, hy, c] of put) b[hy * PW + hx] = { c };
          const got = fours(b);
          let score = q.y * 2 - (q.up && q.y < 2 ? 40 : 0);
          for (const i of got) score += b[i].germ ? 60 : 12;
          for (const [hx, hy, c] of put) for (const [ox, oy] of [[0, 1], [0, 1], [1, 0], [-1, 0]]) {
            const n = hx + ox >= 0 && hx + ox < PW && hy + oy < PH ? b[(hy + oy) * PW + hx + ox] : null;
            if (n) score += n.c === c ? (n.germ ? 9 : 5) : oy ? -7 : 0;
          }
          for (const [hx, hy] of put) b[hy * PW + hx] = null;
          if (score > best) { best = score; plan = { x, up: q.up, a: q.a, b: q.b }; }
        }
        if (!plan) return;
      }
      if (cur.up !== plan.up || cur.a !== plan.a || cur.b !== plan.b) { const was = cur; rotate(); if (cur === was) fast = true; }
      else if (cur.x !== plan.x) { if (!shift(Math.sign(plan.x - cur.x))) fast = true; }
      else fast = true;
    },
    draw(g) {
      const { k, x: ox, y: oy } = cell(), w = k * PW, h = k * PH, COLOR = look.n ? CART : look.plain ? COURT : QUIET;
      const half = (x, y, c, dx, dy, grow = 1) => {        // dx, dy: which way its other half lies
        if (look.n) return LOUD.capsule(g, ox + x * k, oy + y * k, k, COLOR[c], dx, dy, grow);
        const px = ox + x * k, py = oy + y * k, r = k * 0.46 * grow, mx = px + k / 2, my = py + k / 2;
        g.fillStyle = COLOR[c]; g.beginPath();
        g.roundRect(mx - r, my - r, r * 2, r * 2, [dx < 0 || dy < 0 ? 0 : r, dx > 0 || dy < 0 ? 0 : r, dx > 0 || dy > 0 ? 0 : r, dx < 0 || dy > 0 ? 0 : r]); g.fill();
      };
      if (look.n) LOUD.bottle(g, ox, oy, w, h);
      else {
      const n0 = ox + w * 0.3, n1 = ox + w * 0.7;            // the bottle, drawn as one line
      g.fillStyle = scene('#1a0838'); g.fillRect(ox - 5, oy - 5, w + 10, h + 10);
      g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath();
      g.moveTo(n0, oy - 22); g.lineTo(n0, oy - 5); g.lineTo(ox - 5, oy - 5); g.lineTo(ox - 5, oy + h + 5); g.lineTo(ox + w + 5, oy + h + 5); g.lineTo(ox + w + 5, oy - 5); g.lineTo(n1, oy - 5); g.lineTo(n1, oy - 22); g.stroke();
      }
      b.forEach((p, i) => {
        if (!p) return;
        const x = i % PW, y = Math.floor(i / PW), gone = phase === 'clear' && hit.has(i) ? Math.max(0, 1 - clock / 0.22) : 1;
        if (!p.germ) { half(x, y, p.c, p.mate === i + 1 ? 1 : p.mate === i - 1 ? -1 : 0, p.mate === i + PW ? 1 : p.mate === i - PW ? -1 : 0, gone); return; }
        const mx = ox + (x + 0.5) * k + Math.sin(wob * 5 + i) * k * 0.04, my = oy + (y + 0.5) * k, r = k * 0.4 * gone;     // a germ: a minus in a ring
        if (look.n) { LOUD.germ(g, ox + (x + 0.5) * k, my, k * gone, COLOR[p.c], Math.floor(wob * 3 + i) % 2); return hat(g, ox + (x + 0.5) * k, my, k * 0.4 * gone); }
        g.strokeStyle = g.fillStyle = COLOR[p.c]; g.lineWidth = k * 0.09;
        g.beginPath(); g.arc(mx, my, r * 0.88, 0, TAU); g.stroke();
        g.fillRect(mx - r * 0.45, my - r * 0.13, r * 0.9, r * 0.26); hat(g, mx, my, r);
      });
      if (cur) for (const [n, [x, y, c]] of halves(cur).entries()) if (y >= 0) half(x, y, c, cur.up ? 0 : n ? -1 : 1, cur.up ? (n ? 1 : -1) : 0);
      if (look.n && look.theme === 'dino') digit(g, b.filter(v => v?.germ).length, ox+w/2, oy-25, 13, '#fff6d1');
      // On a narrow board the goal needs the first line to itself.
      g.save(); if (W < 400) g.translate(0, 13);
      const mini = (x, c) => { g.fillStyle = COLOR[c]; g.fillRect(x, 14, 14, 14); };
      digit(g, `level ${level}`, 48, 22, 16, '#fff');
      if (look.n) { LOUD.capsule(g, W - 54, 11, 22, COLOR[next.a], 1, 0, 1); LOUD.capsule(g, W - 32, 11, 22, COLOR[next.b], -1, 0, 1); } else { mini(W - 44, next.a); mini(W - 30, next.b); }
      digit(g, 'next', W - (look.n ? 88 : 68), 22, 16, '#fff');
      g.restore();
    },
  };
  return { games: { pills }, resize(w, h) { W = w; H = h; } };
}
