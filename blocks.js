import { footing, footings } from './fields.js';
// Blocks: they fall, you make rows, the rows go away. The long one is always on its way.
import { shelf } from './quarry.js';
import { worth, owned, extra } from './core.js';
import { digit } from './games.js';
import { look, mix, ACCENT, plainInk, WARNING } from './look.js';
import * as on from './guise.js';
import { hat } from './wear.js';
import { pixels, glow } from './art.js';

export const COLS = 10, ROWS = 18;
const rnd = Math.random, HOT = ['#22d3ee', '#ffd21f', '#b45cff', '#4ade4a', '#ff4d4d', '#4d7dff', '#ff9a2e'];
const SHAPES = ['....XXXX........', 'XXXX', '.X.XXX...', '.XXXX....', 'XX..XX...', 'X..XXX...', '..XXXX...'].map((t, k) => { const n = Math.sqrt(t.length); return { k, n, at: [...t].flatMap((c, i) => c === 'X' ? [[i % n, Math.floor(i / n)]] : []) }; });
const spun = p => ({ ...p, at: p.at.map(([x, y]) => [p.n - 1 - y, x]) });

// ---- the well. Squares hold 0 for nothing, or the piece they came from plus one ----
export function makeWell(tell = () => {}, r = rnd, kit = {}) {       // kit: { long, slow, trap }, from the shop
  let trap = kit.trap;
  const w = { b: new Uint8Array(COLS * ROWS), cur: null, next: null, rows: [], lines: 0, end: false, since: 0, clock: 0, wait: 0 };
  let bag = [];
  const deal = () => {
    if (!bag.length) { bag = [0, 1, 2, 3, 4, 5, 6]; if (kit.long) { if (r() < 0.45 * kit.long) bag.push(0); } else if (r() < 0.15) bag.shift(); for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } }     // now and then the long one misses its bus
    return SHAPES[bag.pop()];
  };
  w.fits = p => p.at.every(([a, c]) => { const x = p.x + a, y = p.y + c; return x >= 0 && x < COLS && y < ROWS && (y < 0 || !w.b[y * COLS + x]); });
  w.level = () => 1 + Math.floor(w.lines / 10);
  // A resumed well keeps every row and its score. Ease the fall back in.
  let resume = 0;
  w.resume = () => { resume = w.lines; w.clock = 0; };
  w.pace = () => Math.max(0.14, 0.75 * 0.86 ** Math.min(w.level() - 1, 1 + Math.floor((w.lines - resume) / 4))) * (1 + 0.15 * (kit.slow || 0));
  const spawn = () => {
    w.since = w.next?.k === 0 ? 0 : w.since + 1; if (w.since && w.since % 12 === 0) tell('late');
    w.cur = { ...w.next, x: Math.floor((COLS - w.next.n) / 2), y: w.next.k ? 0 : -1 }; w.next = deal(); w.clock = 0;
    if (!w.fits(w.cur) && trap) { trap = 0; w.b.copyWithin(COLS * 8, 0, COLS * (ROWS - 8)); w.b.fill(0, 0, COLS * 8); tell('trap'); }
    if (!w.fits(w.cur)) { w.end = true; tell('end'); }
  };
  const put = p => { if (!w.cur || w.end || !w.fits(p)) return false; w.cur = p; return true; };
  w.shift = dx => !!w.cur && put({ ...w.cur, x: w.cur.x + dx });
  w.spin = () => { if (!w.cur) return false; const p = spun(w.cur); return [[0, 0], [-1, 0], [1, 0], [0, -1], [-2, 0], [2, 0]].some(([x, y]) => put({ ...p, x: p.x + x, y: p.y + y })); };
  w.floor = (p = w.cur) => { let q = p; while (w.fits({ ...q, y: q.y + 1 })) q = { ...q, y: q.y + 1 }; return q; };
  const land = () => {
    const p = w.cur; w.cur = null; for (const [a, c] of p.at) if (p.y + c >= 0) w.b[(p.y + c) * COLS + p.x + a] = p.k + 1;
    w.rows = []; for (let y = 0; y < ROWS; y++) if (w.b.subarray(y * COLS, (y + 1) * COLS).every(Boolean)) w.rows.push(y);
    tell('land', p); if (w.rows.length) { w.wait = 0.3; w.lines += w.rows.length; tell('rows', w.rows); } else spawn();
  };
  w.drop = () => { if (!w.cur || w.end) return; w.cur = w.floor(); land(); };
  w.down = () => { if (w.cur && put({ ...w.cur, y: w.cur.y + 1 })) w.clock = 0; };
  w.step = dt => {
    if (w.end) return;
    if (w.rows.length) { if ((w.wait -= dt) > 0) return; for (const y of w.rows) { w.b.copyWithin(COLS, 0, y * COLS); w.b.fill(0, 0, COLS); } w.rows = []; spawn(); return; }
    w.clock += dt; const low = !w.fits({ ...w.cur, y: w.cur.y + 1 });
    if (w.clock < (low ? Math.max(0.4, w.pace()) : w.pace())) return; w.clock = 0;
    if (low) land(); else w.cur = { ...w.cur, y: w.cur.y + 1 };
  };
  footing(w.b, kit.shape);
  w.next = deal(); spawn(); return w;
}
// The best place for the piece in hand: low, flat, and without holes.
export function best(w) {
  let top = -Infinity, plan = null, p = w.cur; const b = new Uint8Array(w.b.length);
  for (let t = 0; t < 4; t++, p = spun(p)) for (let x = -2; x < COLS; x++) {
    let q = { ...p, x }; if (!w.fits(q)) continue; q = w.floor(q); b.set(w.b); let over = 0; for (const [a, c] of q.at) if (q.y + c >= 0) b[(q.y + c) * COLS + q.x + a] = 1; else over++;
    let full = 0, holes = 0, high = 0, rough = 0, was = -1; for (let y = 0; y < ROWS; y++) if (b.subarray(y * COLS, (y + 1) * COLS).every(Boolean)) full++;
    for (let i = 0; i < COLS; i++) { let h = 0; for (let y = 0; y < ROWS; y++) if (b[y * COLS + i]) { if (!h) h = ROWS - y; } else if (h) holes++; high += h; if (was >= 0) rough += Math.abs(h - was); was = h; }
    const score = full * 0.76 - high * 0.51 - holes * 0.8 - rough * 0.18 - over * 50; if (score > top) { top = score; plan = { x, t }; }
  }
  return plan;
}

export function makeBlocks(api) {
  let W = 360, H = 400, w = null, over = 0, grab = null, plan = null, forWhom = null, think = 0, shake = 0, thump = 0, big = 0, rested = 0;
  const P = () => worth(api.s), small = () => W < 300;
  const box = () => { const k = Math.floor(small() ? Math.min((W - 16) / COLS, (H - 84) / ROWS) : Math.min((W - 128) / COLS, (H - 22) / ROWS)); return { k, x: Math.round((W - k * COLS) / 2), y: H - 10 - k * ROWS }; };
  function tell(what, o) {
    if (what === 'land') { thump = 1; api.sound.click(0.35); api.win(P() * 3 * api.mult(), ...middle(o)); }
    else if (what === 'rows') { if (o.length > 3) api.tally?.('four'); const n = o.length, { k, y } = box(); api.streak++; api.record('blocks', w ? w.lines : n); api.win(P() * [0, 32, 85, 160, 340][n] * extra(api.s, 'w_pay') * api.mult(), W / 2, y + o[0] * k, n > 1); api.sound.note(n * 3); navigator.vibrate?.(n * 10); if (n === 4) { big = 1; shake = 1; api.sound.fanfare(); api.say('four rows, right down the chute'); } else if (w.lines % 10 < n) api.say(`level ${w.level()}. they fall faster now`); }
    else if (what === 'trap') { api.tally?.('trap'); shake = 1; api.sound.boom(); api.say('the bottom fell out of the market'); }
    else if (what === 'late') api.say('the long one is on its way');
    else if (what === 'end') { over = 1.8; api.streak = 0; api.sound.thud(); shake = 0.6; api.say(w?.lines ? `${w.lines} ${w.lines === 1 ? 'row' : 'rows'}. then the long one came` : 'full', 3000); }
  }
  const middle = p => { const { k, x, y } = box(); return [x + (p.x + p.n / 2) * k, y + (p.y + p.n / 2) * k]; };
  const fresh = () => { w = null; w = makeWell(tell, rnd, { long: owned(api.s, 'w_long'), slow: owned(api.s, 'w_slow'), trap: owned(api.s, 'w_trap'),
    shape: api.s.best.blocks >= 4 && rnd() < .65 && footings[Math.floor(rnd() * footings.length)] }); over = 0; plan = null; };
  const game = {
    hint: 'drag to move, tap to turn, swipe down',
    get busy() { return over > 0 || !!w?.rows.length; },
    enter() { if (!w || w.end) fresh(); else w.resume(); grab = null; },
    down(x, y) { grab = { x, y, y0: y, t: rested, moved: false }; },
    move(x, y) {
      if (!grab || !w || over) return; const k = Math.max(16, box().k) * 0.95;
      while (Math.abs(x - grab.x) >= k) { const d = Math.sign(x - grab.x); grab.x += d * k; grab.y = y; grab.moved = true; if (w.shift(d)) api.sound.click(0.12); }
      if (y - grab.y > 46) { w.drop(); grab = null; }
    },
    cancel() { grab = null; },
    up() { if (grab && !grab.moved && w && !over && w.spin()) api.sound.click(0.2); grab = null; },
    turn(dx, dy) { if (!w || over) return; if (dx) w.shift(dx); else if (dy > 0) w.down(); else w.spin(); },
    fire() { if (w && !over) w.drop(); },
    tick(dt) { rested += dt; shake = Math.max(0, shake - dt * 2.5); thump = Math.max(0, thump - dt * 6); big = Math.max(0, big - dt * 0.8); if (over) { over -= dt; if (over <= 0) fresh(); } else w.step(dt); },
    bot(dt) {
      if (over || !w?.cur || (think -= dt) > 0) return; think = 0.09;
      if (forWhom !== w.next || !plan) { plan = best(w); forWhom = w.next; think = 0.3; if (!plan) return w.drop(); return; }
      const was = w.cur; if (plan.t > 0) { plan.t--; if (!w.spin()) w.drop(); } else if (w.cur.x !== plan.x) { if (!w.shift(Math.sign(plan.x - w.cur.x))) w.drop(); } else w.drop(); if (w.cur === was) w.drop();
    },
    draw(g) { if (!w) return; g.save(); if (look.n) sky(g); if (shake) g.translate((rnd() - 0.5) * 8 * shake, (rnd() - 0.5) * 6 * shake); scene(g); g.restore(); },
  };
  // Somewhere cold, with domes.
  function sky(g) {
    if (on.dressed()) return on.hushed(g, W, H, 0.3);
    g.drawImage(pixels(`domes${W}x${H}`, Math.max(1, Math.ceil(W)), Math.max(1, Math.ceil(H)), (c, a, b) => {
      const s = c.createLinearGradient(0, 0, 0, b); s.addColorStop(0, '#1b1147'); s.addColorStop(0.55, '#7a2468'); s.addColorStop(1, '#ff7a45'); c.fillStyle = s; c.fillRect(0, 0, a, b);
      for (let i = 0; i < 50; i++) { const v = Math.abs(Math.sin(i * 91.7) * 9999) % 1, u = Math.abs(Math.sin(i * 37.3) * 9999) % 1; c.fillStyle = `rgba(255,255,255,${0.2 + v * 0.6})`; c.fillRect(u * a, v * b * 0.5, 2, 2); }
      const dome = (x, r, h, col, gold) => { const y = b - h; c.fillStyle = '#35103f'; c.fillRect(x - r * 0.72, y, r * 1.44, h); c.fillStyle = '#ffd27a'; for (let j = 0; j < h / 34; j++) c.fillRect(x - r * 0.14, y + 14 + j * 34, r * 0.28, 14); c.fillStyle = '#f2e2d0'; c.fillRect(x - r * 0.82, y - 3, r * 1.64, 7); c.save(); c.beginPath(); c.moveTo(x - r * 0.6, y - 3); c.bezierCurveTo(x - r * 1.7, y - r * 1.1, x - r * 0.3, y - r * 1.5, x, y - r * 2.5); c.bezierCurveTo(x + r * 0.3, y - r * 1.5, x + r * 1.7, y - r * 1.1, x + r * 0.6, y - 3); c.closePath(); c.fillStyle = col; c.fill(); c.clip(); c.strokeStyle = gold; c.lineWidth = r * 0.16; for (let j = -6; j < 7; j++) { c.beginPath(); c.moveTo(x + j * r * 0.36 - r, y); c.quadraticCurveTo(x + j * r * 0.36 + r * 0.2, y - r, x + r * 0.1, y - r * 2.6); c.stroke(); } c.restore(); c.fillStyle = '#ffd23f'; c.fillRect(x - 1.5, y - r * 2.5 - 13, 3, 15); c.beginPath(); c.arc(x, y - r * 2.5 - 1, 3.5, 0, 7); c.fill(); };
      const u = Math.min(a, 520) / 390; for (const [x, r, h, col, gold] of [[0.5, 34, 210, '#d8372c', '#ffe08a'], [0.25, 24, 150, '#1f8f6a', '#e9ffd0'], [0.75, 24, 160, '#2a62d8', '#cfe4ff'], [0.06, 27, 105, '#e08a1e', '#fff0b8'], [0.94, 27, 112, '#8d3bd0', '#ffd0f4']]) dome(x * a, r * u, h * u, col, gold);
    }), 0, 0, W, H);
  }
  function tile(g, x, y, k, c, a = 1) {
    g.globalAlpha = a;
    if (!look.n) { g.fillStyle = c < 0 ? '#fff' : `rgb(${[245, 130, 175, 215, 110, 155, 195].map(v => [v, v, v].join())[c]})`; g.fillRect(x + 1, y + 1, k - 2, k - 2); g.globalAlpha = 1; return; }
    if (on.dressed()) { on.brick(g, x, y, k, c); g.globalAlpha = 1; return; }
    const e = k * 0.16, q = (col, ...pts) => { g.fillStyle = col; g.beginPath(); for (const [px, py] of pts) g.lineTo(x + px, y + py); g.fill(); };
    g.fillStyle = HOT[c]; g.fillRect(x, y, k, k); q('rgba(255,255,255,.62)', [0, 0], [k, 0], [k - e, e], [e, e]); q('rgba(255,255,255,.28)', [0, 0], [e, e], [e, k - e], [0, k]); q('rgba(0,0,0,.22)', [k, 0], [k, k], [k - e, k - e], [k - e, e]); q('rgba(0,0,0,.42)', [0, k], [e, k - e], [k - e, k - e], [k, k]); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + e * 1.5, y + e * 1.5, k * 0.22, k * 0.1); g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 1; g.strokeRect(x + 0.5, y + 0.5, k - 1, k - 1); g.globalAlpha = 1;
  }
  function scene(g) {
    const { k, x: ox, y } = box(), oy = y + thump * 2, w0 = k * COLS, h0 = k * ROWS, loud = look.n;
    if (on.dressed()) on.well(g, ox, oy, w0, h0, k); else if (loud) { g.fillStyle = '#e9ecf5'; g.beginPath(); g.roundRect(ox - 7, oy - 7, w0 + 14, h0 + 14, 6); g.fill(); g.fillStyle = '#7b83a3'; g.fillRect(ox - 3, oy - 3, w0 + 6, h0 + 6); g.fillStyle = '#0d0a24'; g.fillRect(ox, oy, w0, h0); g.strokeStyle = 'rgba(255,255,255,.055)'; g.lineWidth = 1; g.beginPath(); for (let i = 1; i < COLS; i++) { g.moveTo(ox + i * k + 0.5, oy); g.lineTo(ox + i * k + 0.5, oy + h0); } for (let i = 1; i < ROWS; i++) { g.moveTo(ox, oy + i * k + 0.5); g.lineTo(ox + w0, oy + i * k + 0.5); } g.stroke(); }
    else { g.strokeStyle = plainInk('#555', '#999'); g.lineWidth = 2; g.beginPath(); g.moveTo(ox - 3, oy); g.lineTo(ox - 3, oy + h0 + 3); g.lineTo(ox + w0 + 3, oy + h0 + 3); g.lineTo(ox + w0 + 3, oy); g.stroke(); }
    g.save(); g.beginPath(); g.rect(ox - 2, oy - k, w0 + 4, h0 + k + 2); g.clip();
    const q = w.rows.length ? 1 - Math.max(0, w.wait) / 0.3 : 0;
    for (let i = 0; i < w.b.length; i++) if (w.b[i]) { const cx = i % COLS, cy = Math.floor(i / COLS), hot = w.rows.includes(cy); if (hot && Math.abs(cx - 4.5) < q * 5.2) continue; tile(g, ox + cx * k, oy + cy * k, k, w.b[i] - 1); if (hot) { g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(ox + cx * k, oy + cy * k, k, k); } }
    if (w.cur) {
      const f = w.floor(); for (const [a, c] of f.at) { const x = ox + (f.x + a) * k, yy = oy + (f.y + c) * k; g.strokeStyle = loud && look.theme === 'dino' ? '#c9f475' : loud ? HOT[f.k] : plainInk('#777', '#ccc'); g.globalAlpha = 0.75; g.lineWidth = 1.5; g.strokeRect(x + 2, yy + 2, k - 4, k - 4); g.globalAlpha = 1; }
      for (const [a, c] of w.cur.at) if (w.cur.y + c >= 0) tile(g, ox + (w.cur.x + a) * k, oy + (w.cur.y + c) * k, k, loud ? w.cur.k : -1);
    }
    g.restore(); if (w.cur) { const [a, c] = [...w.cur.at].filter(p => !loud || look.theme !== 'dino' || w.cur.y + p[1] >= 0).sort((p, q) => p[1] - q[1] || Math.abs(p[0] - w.cur.n / 2 + 0.5) - Math.abs(q[0] - w.cur.n / 2 + 0.5))[0] || w.cur.at[0]; hat(g, ox + (w.cur.x + a + 0.5) * k, oy + (w.cur.y + c + 0.5) * k, k * 0.52); }
    if (big && loud) glow(g, W / 2, oy + h0 * 0.7, W * 0.6, '255,240,150', big * 0.6);
    // what is next, and how it is going
    const n = w.next, s = small() ? 11 : Math.min(17, k * 0.72, n.k ? 99 : 11.5), nx = small() ? W - 34 : ox + w0 + (W - ox - w0) / 2 + 3, ny = small() ? 46 : oy + 54, xs = n.at.map(p => p[0]), ys = n.at.map(p => p[1]), mx = (Math.min(...xs) + Math.max(...xs) + 1) / 2, my = (Math.min(...ys) + Math.max(...ys) + 1) / 2;
    if (!small()) { if (loud && look.theme === 'dino') { shelf(g, nx, oy); shelf(g, ox / 2 - 3, oy); } else if (loud) { g.fillStyle = 'rgba(13,10,36,.82)'; for (const [cx, hh] of [[nx, 84], [ox / 2 - 3, 84]]) { g.beginPath(); g.roundRect(cx - 27, oy, 54, hh, 8); g.fill(); } } digit(g, 'next', nx, oy + 16, 13, '#fff'); digit(g, 'rows', ox / 2 - 3, oy + 16, 13, '#fff'); digit(g, String(w.lines), ox / 2 - 3, oy + 52, 22, loud ? '#ffe14d' : '#fff'); }
    else digit(g, `${w.lines} ${w.lines === 1 ? 'row' : 'rows'}`, 40, 46, 15, '#fff');
    for (const [a, c] of n.at) tile(g, nx + (a - mx) * s, ny + (c - my) * s, s, loud ? n.k : -1);
    if (over) { g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(ox, oy, w0, h0); digit(g, 'full', W / 2, oy + h0 * 0.42, 44, loud ? '#ff5a4d' : plainInk(ACCENT.blocks, WARNING)); }
    if (big) { g.save(); g.globalAlpha = Math.min(1, big * 2); g.translate(W / 2, oy + h0 * 0.4); g.rotate(-0.08); const z = 1 + (1 - big) * 0.3; g.scale(z, z); g.font = `${loud ? look.weight : 800} 58px ${look.font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 10; g.strokeStyle = '#000'; g.strokeText('FOUR', 0, 0); g.fillStyle = mix('#ffe14d', 255); g.fillText('FOUR', 0, 0); g.restore(); }
  }
  return { games: { blocks: game }, resize(a, b) { W = a; H = b; } };
}
