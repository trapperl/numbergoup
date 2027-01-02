import { flights, phrase } from './runs.js';
// Three more games, same shape as the ones in games.js:
// flap (one button, many gaps), merge (slide equal tiles together), match (three digits in a row).
import { worth, owned, extra } from './core.js';
import { block, digit } from './games.js';
import { mix, inkOn, look, ACCENT, plainInk } from './look.js';
import { hat, inSkull, worn } from './wear.js';
import * as LOUD from './skins.js';

const TAU = Math.PI * 2, rnd = Math.random;

// ---- merge rules. A board is 16 numbers, 0 for empty ----
export function slide(board, dx, dy) {
  const out = Array(16).fill(0), moves = [], joined = [];
  const at = (line, i) => dx ? line * 4 + (dx > 0 ? 3 - i : i) : (dy > 0 ? 3 - i : i) * 4 + line;
  for (let line = 0; line < 4; line++) {
    let put = 0, open = false;        // open: the last tile placed may still merge
    for (let i = 0; i < 4; i++) {
      const from = at(line, i), v = board[from];
      if (!v) continue;
      if (open && out[at(line, put - 1)] === v) {
        const to = at(line, put - 1);
        out[to] = v * 2; joined.push(to); moves.push({ from, to, v }); open = false;
      } else { const to = at(line, put++); out[to] = v; moves.push({ from, to, v }); open = true; }
    }
  }
  return { board: out, moves, joined, moved: out.some((v, i) => v !== board[i]) };
}
export const stuck = b => ![[1, 0], [0, 1], [-1, 0], [0, -1]].some(([x, y]) => slide(b, x, y).moved);
export function drop(board, fours = 0.1) {
  const free = board.flatMap((v, i) => v ? [] : [i]);
  const i = free[Math.floor(rnd() * free.length)];
  if (i !== undefined) board[i] = rnd() < fours ? 4 : 2;
  return i;
}

// ---- match rules. A grid is ROWS * COLS digits ----
export const COLS = 6, ROWS = 7, KINDS = 5;
export function lines(grid, stripes) {           // with stripes, four in a line takes the whole line
  const hit = new Set();
  const scan = (i, step, room) => {
    if (room < 2 || !grid[i] || grid[i] !== grid[i + step] || grid[i] !== grid[i + 2 * step]) return;
    hit.add(i).add(i + step).add(i + 2 * step);
    if (!stripes || room < 3 || grid[i] !== grid[i + 3 * step]) return;
    const r = Math.floor(i / COLS), c = i % COLS;
    if (step === 1) for (let k = 0; k < COLS; k++) hit.add(r * COLS + k); else for (let k = 0; k < ROWS; k++) hit.add(k * COLS + c);
  };
  for (let i = 0; i < grid.length; i++) { scan(i, 1, COLS - 1 - i % COLS); scan(i, COLS, ROWS - 1 - Math.floor(i / COLS)); }
  return hit;
}
export function findMove(grid) {
  for (let i = 0; i < grid.length; i++) for (const j of [i % COLS < COLS - 1 ? i + 1 : -1, i + COLS]) {
    if (j < 0 || j >= grid.length) continue;
    const g = [...grid]; [g[i], g[j]] = [g[j], g[i]];
    if (lines(g).size) return [i, j];
  }
  return null;
}
export function deal(kinds = KINDS) {
  let g;
  do {
    g = [];
    for (let i = 0; i < COLS * ROWS; i++) do g[i] = 1 + Math.floor(rnd() * kinds);
    while ((i % COLS > 1 && g[i] === g[i - 1] && g[i] === g[i - 2]) || (i >= 2 * COLS && g[i] === g[i - COLS] && g[i] === g[i - 2 * COLS]));
  } while (!findMove(g));
  return g;
}

export function makeMore(api) {
  const P = () => worth(api.s), own = id => owned(api.s, id), pays = id => extra(api.s, id);
  let W = 360, H = 400;

  // ---- flap ----
  // Heads away from the middle of the bird, in flap radii.
  const perch = { dino: [.61, -.135, .29], synth: [.53, -1.02, .32], rave: [.47, -.69, .54],
    art: [.64, -.55, .42], fish: [.48, -.11, .67], mini: [.43, -.45, .61], bit: [.27, -.30, .7] };
  let flight, y, vy, gates, score, live, rest, wing, prior, cover = 0, safe = 0, far = 0;
  const FX = () => W * 0.28, R = () => Math.min(20, W * 0.065), GW = 50;
  const flap = {
    hint: 'tap to flap',
    back() { if (!live) return; live = false; y = 0.45; vy = 0; gates = gates.filter(g => g.done || g.x > W * 0.6); },      // from the shop: it hovers until you tap
    enter() { flight = phrase(flights, rnd); y = 0.45; vy = 0; gates = []; score = 0; live = false; rest = 0; wing = 0; cover = own('a_life'); safe = 0; prior = api.s.best.flap || 0; },
    tick(dt) {
      wing = Math.max(0, wing - dt * 5); rest = Math.max(0, rest - dt);
      if (!live) { if (!rest) y = 0.45 + Math.sin(performance.now() / 300) * 0.015; return; }
      vy += 2.1 * dt; y += vy * dt;
      const pace = Math.max(120, W * 0.4) * (1 + Math.min(0.5, score * 0.012));
      const last = gates.at(-1); far += pace * dt;
      if (!last || last.x < W - Math.max(190, W * 0.62)) {
        const gap = Math.max(0.26, 0.38 - score * 0.004);
        gates.push({ x: W + 10, top: 0.08 + (score < 3 || (score - 3) % 12 >= 6 ? rnd() : flight()) * (0.84 - gap), gap });
      }
      const r = R(), py = y * H, slim = r * (0.8 - 0.12 * own('a_thin')); safe = Math.max(0, safe - dt);
      let dead = py > H - r;
      if (dead && (cover || safe)) { dead = false; vy = -0.68; y = 1 - r / H; if (cover) { cover = 0; safe = 1.6; api.sound.thud(); api.say('crash covered. policy used up'); } }
      if (py < r) { y = r / H; vy = 0; }
      for (const g of gates) {
        g.x -= pace * dt;
        if (FX() + slim > g.x && FX() - slim < g.x + GW && (py - slim < g.top * H || py + slim > (g.top + g.gap) * H)) dead = true;
        if (dead && (cover || safe)) { dead = false; if (cover) { cover = 0; safe = 1.6; api.sound.thud(); api.say('one crash paid in full'); } }
        if (!g.done && g.x + GW < FX() - r && !dead) {
          g.done = true; score++; api.streak++;
          api.record('flap', score); api.sound.note(score % 15);
          const first = own('a_five') && score % 5 === 0; api.win(P() * (6 + score) * pays('a_pay') * (first ? 5 : 1) * api.mult(), FX(), py - r, score % 5 === 0);
        }
      }
      gates = gates.filter(g => g.x > -GW - 10);
      if (dead) {
        if (!score) api.tally?.('bonk');
        api.say(!score ? 'bonk' : `${score} ${score === 1 ? 'gap' : 'gaps'}${score > prior ? '. your best' : ''}`);
        api.sound.thud(); api.streak = 0; this.enter(); rest = 0.5;
      }
    },
    bot() {
      const next = gates.find(g => g.x + GW > FX() - R());
      if (next) next.asleep ??= rnd() < 0.06;          // dozes off now and then
      if (next?.asleep) return;
      if (rest || live && vy < -0.26) return;                    // lets a flap mostly finish, about five a second at most, like a thumb. Without this it flapped (and clicked) every frame on a climb
      if (y * H > (next ? (next.top + next.gap) * H - R() - 14 : H * 0.44)) this.down();
    },
    down() { if (rest) return; live = true; vy = -0.68; wing = 1; api.sound.click(0.3); },
    draw(g) {
      if (look.n) {
        LOUD.flapWorld(g, W, H, gates, GW, far);
        g.save(); g.translate(FX(), y * H); g.rotate(Math.max(-0.4, Math.min(1.2, vy * 0.8)));
        const dino = look.theme === 'dino';
        if (!inSkull(g, 'flap', 0, 0, R() * (dino ? 3.38 : 2.75), () => LOUD.bird(g, R(), wing))) {
          const [dx, dy, size] = perch[look.theme] || [0, 0, 1.02];
          const lift = worn.hat === 'helm' ? size * .38 : 0;
          hat(g, R() * dx, R() * (dy - lift) * (dino ? 1 : 1 + wing * .08), R() * size);
        }
        g.restore();
        if (look.theme === 'dino' && safe > 1.25) {
          g.strokeStyle = '#fff1ca'; g.lineWidth = 3; g.beginPath(); g.arc(FX(), y * H, R() * (2.9-safe), 0, TAU); g.stroke();
        }
        if (score) LOUD.flapScore(g, score, W / 2, 58, 50); else if (!live && !rest) LOUD.flapScore(g, 'tap', W / 2, H * 0.28, 36);
        return;
      }
      if (look.plain) {
        g.fillStyle = '#777';
        for (let x = -far % 22; x < W; x += 22) g.fillRect(x, H - 12, 12, 2);
      }
      for (const t of gates) {
        const a = t.top * H, b = (t.top + t.gap) * H;
        g.fillStyle = mix('#7cff3a', 58); g.fillRect(t.x, 0, GW, a); g.fillRect(t.x, b, GW, H - b);
        g.fillStyle = t.done ? plainInk(mix('#7cff3a', 58), '#888') : plainInk(ACCENT.flap, '#eee');
        g.fillRect(t.x, a - 20, GW, 20); g.fillRect(t.x, b, GW, 20);
        if (look.plain) {
          g.fillStyle = '#383838';
          g.fillRect(t.x + 8, a - 11, GW - 16, 2); g.fillRect(t.x + 8, b + 9, GW - 16, 2);
        }
        if (!t.done) digit(g, '+', t.x + GW / 2, (a + b) / 2, 26, 'rgba(255,255,255,.75)');
      }
      const r = R(), x = FX(), py = y * H;
      g.save(); g.translate(x, py); g.rotate(Math.max(-0.4, Math.min(0.9, vy * 0.7)));
      if (!inSkull(g, look.plain && 'side', 0, r * .12, r * 3.42, () => {
        g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -r * 0.7); g.lineTo(-r * 1.9, -r * 0.9 + wing * r * 1.8); g.lineTo(-r * 0.3, r * 0.6); g.fill();     // a wing, technically
        g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
        if (look.plain) {
          g.beginPath(); g.moveTo(r * .8, -r * .16); g.lineTo(r * 1.36, r * .08); g.lineTo(r * .8, r * .26); g.fill();
          g.fillStyle = '#111'; g.beginPath(); g.arc(r * .44, -r * .24, r * .15, 0, TAU); g.fill();
        }
      })) hat(g, 0, 0, r);
      g.restore();
      if (score) digit(g, score, W / 2, 54, 46, look.plain ? '#fff' : 'rgba(255,255,255,.6)');
      else if (!live && !rest) digit(g, 'tap', W / 2, H * 0.28, 30, '#fff');
    },
  };

  // ---- merge ----
  let moves = [], joined = [], fresh = -1, slideT = 1, sx, sy, used;
  const TILE = ['#ffe9b8', '#ffd166', '#ffa62b', '#ff6b1a', '#ff2e4d', '#ff2ea6', '#b14dff', '#4d6bff', '#00c2ff', '#00e08a', '#d4ff00'];
  const CORNER = [0, 0, 0, 0, 1, 1, 1, 1, 5, 4, 3, 2, 6, 8, 11, 16];
  let botWait = 0, popT = 1;
  const board = () => api.s.board, fours = () => 0.1 + 0.2 * own('j_four');
  const isStuck = () => {                             // a bin gets you out of it once a board
    if (!stuck(board())) return false;
    if (api.s.binned || !own('j_bin')) return true;
    api.s.binned = true; for (const i of board().map((v, i) => i).sort((a, b) => board()[a] - board()[b]).slice(0, 4)) board()[i] = 0;
    api.say('tossed 4 smallest tiles'); api.sound.thud(); return false;
  };
  const newBoard = () => { api.s.board = Array(16).fill(0); api.s.binned = false; if (own('j_start')) board()[drop(board())] = 32; else drop(board()); fresh = drop(board(), fours()); moves = []; joined = []; slideT = 1; };
  const merge = {
    hint: 'swipe. equal tiles join up',
    bot(dt) {                                          // big tiles into a corner, keep space open
      if ((botWait -= dt) > 0) return;
      botWait = 0.4;
      const best = [[-1, 0], [0, 1], [1, 0], [0, -1]].map(d => {
        const r = slide(board(), ...d);
        if (!r.moved) return { d, v: -1 };
        return { d, v: r.board.reduce((n, t, i) => n + (t ? t * CORNER[i] : 40), 0) + r.joined.length * 60 };
      }).sort((a, b) => b.v - a.v)[0];
      this.turn(...best.d);
    },
    enter() { if (!board() || stuck(board())) newBoard(); moves = []; joined = []; slideT = 1; fresh = -1; used = true; },
    tick(dt) { if (slideT >= 1) popT = Math.min(1, popT + dt * 7); slideT = Math.min(1, slideT + dt * 8); },
    turn(dx, dy) {
      const r = slide(board(), dx, dy);
      if (!r.moved) return;
      api.s.board = r.board; moves = r.moves; joined = r.joined; slideT = 0; popT = 0;
      const made = r.joined.reduce((n, i) => n + r.board[i], 0), top = Math.max(0, ...r.joined.map(i => r.board[i]));
      if (made) {
        api.streak++;
        api.record('merge', Math.log2(top) - 5);
        api.sound.note(Math.log2(top));
        const c = cellAt(r.joined[0]);
        api.win(P() * made * 2 * pays('j_pay') * api.mult(), c.x + c.k / 2, c.y, top >= 64);
      } else { api.streak = 0; api.sound.click(0.15); }
      fresh = drop(board(), fours());
      if (isStuck()) { api.tally?.('stuck'); api.say(`board full. top tile ${Math.max(...board())}`); api.sound.thud(); api.streak = 0; newBoard(); }
    },
    down(x, y) { sx = x; sy = y; used = false; },
    move(x, y) {
      const dx = x - sx, dy = y - sy;
      if (used || Math.hypot(dx, dy) < 24) return;
      used = true;
      if (Math.abs(dx) > Math.abs(dy)) this.turn(Math.sign(dx), 0); else this.turn(0, Math.sign(dy));
    },
    draw(g) {
            if (look.n) LOUD.mergeBoard(g, Array.from({ length: 16 }, (_, i) => cellAt(i)));
      else for (let i = 0; i < 16; i++) { const c = cellAt(i); g.fillStyle = look.plain ? '#292929' : 'rgba(255,255,255,.07)'; g.fillRect(c.x, c.y, c.k, c.k); }
      const tile = (v, x, y, k, grow = 1) => {
        if (look.n) return LOUD.mergeTile(g, v, x, y, k, grow);
        const s = k * grow, off = (k - s) / 2, t = String(v), up = Math.min(TILE.length - 1, Math.log2(v) - 1), color = mix(TILE[up], look.plain ? (up < 4 ? 56 + up * 11 : 170 + (up - 4) * 14) : 44 + up * 21);     // the bigger, the brighter
        block(g, x + off, y + off, s, s, 0, color);
        digit(g, t, x + k / 2, y + k / 2, s * (t.length < 3 ? 0.46 : 1.25 / t.length), inkOn(color));
      };
      if (slideT < 1) for (const m of moves) {
        const a = cellAt(m.from), b = cellAt(m.to), e = 1 - (1 - slideT) ** 2;
        tile(m.v, a.x + (b.x - a.x) * e, a.y + (b.y - a.y) * e, a.k);
      } else board().forEach((v, i) => { if (v) { const c = cellAt(i); tile(v, c.x, c.y, c.k, !look.n ? 1 : i === fresh ? 0.2 + 0.8 * popT : joined.includes(i) ? 1 + Math.sin(popT * Math.PI) * 0.16 : 1); } });
      const i = board().indexOf(Math.max(...board())), c = cellAt(i);
      if (board()[i] > 4) {
        // Follow the leading tile during slides. Leave room for the tallest digits and the merge pop.
        const from = slideT < 1 && moves.reduce((a, m) => m.to === i && (!a || m.from < a.from) ? m : a, null);
        const a = from ? cellAt(from.from) : c, t = (1 - slideT) ** 2;
        const tall = look.scale > 1.2, skull = worn.hat === 'rex';
        const up = skull ? (tall ? .03 : .115) : (tall ? .145 : .22);
        const size = skull ? (tall ? .08 : .096) : (tall ? .12 : .16);
        hat(g, c.x + (a.x - c.x) * t + c.k * .15, c.y + (a.y - c.y) * t + c.k * up, c.k * size, skull ? -.16 : -.22);
      }
    },
  };
  function cellAt(i) {
    const k = Math.floor((Math.min(W - 20, H - 52) - 24) / 4), size = k * 4 + 18;
    return { x: (W - size) / 2 + (i % 4) * (k + 6), y: (H - size) / 2 + 10 + Math.floor(i / 4) * (k + 6), k };
  }

  // ---- match ----
  const INK = ['', '#383838', '#d0d0d0', '#666', '#fff', '#191919'];
  const GEM = ['', '#ff2e4d', '#ffe600', '#2ee66b', '#2eb8ff', '#ffffff'];
  const CHEER = ['', '', 'double dip', 'triple scoop', 'four deep', 'NUMBER GO UP'];
  let grid, off, phase, clock, pair, chain, hits, pick, idle, hint;
  const cell = () => {
    const k = Math.floor(Math.min((W - 16) / COLS, (H - 46) / ROWS));
    return { k, x: (W - k * COLS) / 2, y: (H - k * ROWS) / 2 + 10 };
  };
  const kinds = () => KINDS - own('y_less');
  const settle = () => {
    hits = lines(grid, own('y_wrap'));
    if (!hits.size) { phase = 'idle'; idle = 0; hint = null; if (!findMove(grid)) { grid = deal(kinds()); api.say('out of moves. dealing again'); } return; }
    chain++; phase = 'clear'; clock = 0;
    const sum = [...hits].reduce((n, i) => n + grid[i], 0), c = cell(), [first] = hits;
    api.sound.note(chain * 2 + 2);
    if (chain > 1) api.tally?.('chain', chain, true);
    if (chain > 1) api.say(CHEER[Math.min(chain, CHEER.length - 1)]);
    api.win(P() * sum * 4 * chain * (1 + 0.35 * own('y_fizz') * (chain - 1)) * pays('y_pay') * api.mult(), c.x + (first % COLS + 1) * c.k, c.y + Math.floor(first / COLS) * c.k + 20, chain > 1 || hits.size > 3);
  };
  const swap = (i, j) => {
    if (phase !== 'idle') return;
    const side = Math.abs(i - j) === 1 && Math.floor(i / COLS) === Math.floor(j / COLS);
    if (j < 0 || j >= grid.length || (!side && Math.abs(i - j) !== COLS)) return;
    pair = [i, j]; phase = 'swap'; clock = 0; pick = -1; hint = null;
  };
  const match = {
    hint: 'swap two to line up three',
    get busy() { return phase !== 'idle'; },
    bot() { if (phase === 'idle' && idle > 1.6) { const m = findMove(grid); if (m) swap(...m); } },
    enter() { if (!grid) { grid = deal(kinds()); off = grid.map(() => 0); phase = 'idle'; clock = chain = 0; } pick = -1; idle = 0; hint = null; used = true; },
    tick(dt) {
      clock += dt;
      if (phase === 'idle') { idle += dt; if (idle > 5 && !hint) hint = findMove(grid); }
      else if (phase === 'swap' && clock > 0.14) {
        const [i, j] = pair;
        [grid[i], grid[j]] = [grid[j], grid[i]];
        chain = 0;
        if (lines(grid).size) { api.streak++; api.record('match', api.streak); settle(); }
        else { [grid[i], grid[j]] = [grid[j], grid[i]]; phase = 'back'; clock = 0; api.streak = 0; api.sound.click(0.2); }
      } else if (phase === 'back' && clock > 0.14) { phase = 'idle'; idle = 0; }
      else if (phase === 'clear' && clock > 0.2) {
        for (let c = 0; c < COLS; c++) {
          let to = ROWS - 1;
          for (let r = ROWS - 1; r >= 0; r--) if (!hits.has(r * COLS + c)) { grid[to * COLS + c] = grid[r * COLS + c]; off[to * COLS + c] = r - to; to--; }
          const n = to + 1;
          for (; to >= 0; to--) { grid[to * COLS + c] = 1 + Math.floor(rnd() * kinds()); off[to * COLS + c] = -n; }
        }
        phase = 'fall';
      } else if (phase === 'fall') {
        off = off.map(o => Math.min(0, o + dt * 11));
        if (off.every(o => o === 0)) settle();
      }
    },
    down(x, y) {
      const c = cell(), cx = Math.floor((x - c.x) / c.k), cy = Math.floor((y - c.y) / c.k);
      sx = x; sy = y; used = true;
      if (cx < 0 || cy < 0 || cx >= COLS || cy >= ROWS || phase !== 'idle') return;
      const i = cy * COLS + cx, near = pick >= 0 && (Math.abs(pick - i) === COLS || (Math.abs(pick - i) === 1 && Math.floor(pick / COLS) === cy));
      if (near) return swap(pick, i);
      pick = i; used = false;
    },
    move(x, y) {
      const dx = x - sx, dy = y - sy, c = cell();
      if (used || pick < 0 || Math.hypot(dx, dy) < c.k * 0.4) return;
      used = true;
      swap(pick, Math.abs(dx) > Math.abs(dy) ? pick + Math.sign(dx) : pick + Math.sign(dy) * COLS);
    },
    draw(g) {
      const c = cell(), t = Math.min(1, clock / 0.14);
      if (look.n) LOUD.matchBoard(g, c, COLS, ROWS); else g.fillStyle = 'rgba(0,0,0,.45)', g.fillRect(c.x - 5, c.y - 5, c.k * COLS + 10, c.k * ROWS + 10);
      g.save(); g.beginPath(); g.rect(c.x - 5, c.y - 5, c.k * COLS + 10, c.k * ROWS + 10); g.clip();
      grid.forEach((n, i) => {
        let x = c.x + (i % COLS + 0.5) * c.k, y = c.y + (Math.floor(i / COLS) + off[i] + 0.5) * c.k, r = c.k * 0.42;
        const p = phase === 'swap' || phase === 'back' ? pair.indexOf(i) : -1;
        if (p >= 0) {
          const o = pair[1 - p], e = phase === 'swap' ? t : 1 - t;
          x += (o % COLS - i % COLS) * c.k * e; y += (Math.floor(o / COLS) - Math.floor(i / COLS)) * c.k * e;
        }
        if (phase === 'clear' && hits.has(i)) { const q = Math.min(1, clock / 0.2); r *= look.n ? 1 + q * 0.25 - q * q * 1.25 : 1 - q; if (look.n) LOUD.sweet(g, n, x, y, r); if (look.n) return LOUD.pop(g, n, x, y, c.k, q); }
        if (hint && hint.includes(i)) r *= 1 + Math.sin(performance.now() / 120) * 0.09;
        if (look.n && look.theme === 'dino' && n === 1 && i === grid.indexOf(1)) {
          LOUD.sweet(g, n, x, y, r, i === pick);
          return hat(g, x, y - r * (i === pick ? .94 : .68), r * .255);
        }
        if (look.n) return LOUD.sweet(g, n, x, y, r, i === pick);
        if (look.plain) {
          // Keep each family distinct even when the numbers are too small to read.
          g.save(); g.translate(x, y); g.fillStyle = INK[n];
          g.lineWidth = 2; g.strokeStyle = '#bbb';
          g.beginPath();
          if (n === 3) { g.moveTo(0, -r); g.lineTo(r, 0); g.lineTo(0, r); g.lineTo(-r, 0); g.closePath(); }
          else if (n === 1 || n === 4) g.roundRect(-r * .9, -r * .9, 1.8 * r, 1.8 * r, r * .2);
          else g.arc(0, 0, r, 0, TAU);
          g.fill(); if (n % 2) g.stroke();
          if (i === pick) {
            g.strokeStyle = '#000'; g.lineWidth = 6; g.stroke();
            g.strokeStyle = '#fff'; g.lineWidth = 3; g.strokeRect(-r, -r, 2 * r, 2 * r);
          }
          digit(g, n, 0, 1, r * 1.12, n % 2 ? '#fff' : '#000');
          g.restore(); return;
        }
        g.fillStyle = GEM[n]; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
        if (i === pick) { g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, r + 1, 0, TAU); g.stroke(); }
        digit(g, n, x, y + 1, r * 1.15, '#000');
      });
      g.restore();
    },
  };

  return { games: { flap, merge, match }, resize(w, h) { W = w; H = h; } };
}
