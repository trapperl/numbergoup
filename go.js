import { tour } from './ramp.js';
import { gigs } from './levels.js';
// First capture race. The graphics and vocabulary follow the current look.
import { worth, owned, extra } from './core.js';
import { look, plainInk } from './look.js';
import { boardWords } from './goWords.js';
import { kind, surface, scores, burst } from './goBoard.js';
import { hat } from './wear.js';
import { want, put } from './art.js';

const TAU = Math.PI * 2, YOU = 1, THEM = 2;
export const SIZE = l => l < 3 ? 5 : l < 7 ? 6 : 7, NEED = l => Math.min(8, 2 + Math.ceil(l / 2));

// The board. `play` puts a stone down and gives back what was carried off, or null if you may not.
export function makeBoard(n) {
  const b = { n, at: new Uint8Array(n * n), ko: -1 };
  const near = Array.from({ length: n * n }, (_, i) => { const x = i % n, y = Math.floor(i / n), o = []; if (x) o.push(i - 1); if (x < n - 1) o.push(i + 1); if (y) o.push(i - n); if (y < n - 1) o.push(i + n); return o; });
  b.near = i => near[i];
  // The stones that stand together with this one, and the gaps they have left.
  b.group = i => { const who = b.at[i], seen = new Set([i]), gaps = new Set(), todo = [i]; while (todo.length) for (const j of near[todo.pop()]) { if (!b.at[j]) gaps.add(j); else if (b.at[j] === who && !seen.has(j)) { seen.add(j); todo.push(j); } } return { stones: [...seen], gaps: [...gaps] }; };
  b.play = (i, who, dry) => {
    if (b.at[i] || i === b.ko) return null;
    b.at[i] = who; const gone = new Set();
    for (const j of near[i]) if (b.at[j] && b.at[j] !== who && !gone.has(j)) { const q = b.group(j); if (!q.gaps.length) for (const k of q.stones) gone.add(k); }
    if (!gone.size && !b.group(i).gaps.length) { b.at[i] = 0; return null; }              // you may not jump off the stage
    if (dry) { const left = gone.size ? null : b.group(i).gaps.length; b.at[i] = 0; return { gone: [...gone], gaps: left }; }
    for (const k of gone) b.at[k] = 0;
    const own = b.group(i); b.ko = gone.size === 1 && own.stones.length === 1 && own.gaps.length === 1 ? own.gaps[0] : -1;
    return [...gone];
  };
  b.moves = who => { const o = []; for (let i = 0; i < n * n; i++) if (!b.at[i] && b.play(i, who, true)) o.push(i); return o; };
  return b;
}
// How good a move looks. `wit` is 0 (there for the music) to 1 (has read a book about it).
export function think(b, who, wit, r = Math.random) {
  let best = -1, top = -1e9; const foe = 3 - who, mid = (b.n - 1) / 2;
  for (const i of b.moves(who)) {
    const { gone, gaps } = b.play(i, who, true), x = i % b.n, y = Math.floor(i / b.n); let v = r() * (3 + (1 - wit) * 12) - (Math.abs(x - mid) + Math.abs(y - mid)) * 0.4;
    v += gone.length * 40; if (gaps === 1) v -= 30 * wit + 6; if (gaps === 2) v -= 4 * wit;
    const seen = new Set();
    for (const j of b.near(i)) {
      if (!b.at[j]) { v += 0.6; continue; } if (seen.has(j)) continue; const q = b.group(j); for (const k of q.stones) seen.add(k);
      if (b.at[j] === foe) v += q.gaps.length === 2 ? 9 * wit + 3 : 3 / q.gaps.length;
      else if (q.gaps.length === 1) v += (gaps === null || gaps > 1 ? 24 + q.stones.length * 4 : -20) * wit;
      else v += q.gaps.length === 2 ? 5 * wit : -1.5;
    }
    if (v > top) { top = v; best = i; }
  }
  return best;
}

function captureSound(sound) {
  switch (kind()) {
    case 'plain': case 'biz': return sound.click(.8);
    case 'fish': case 'rave': return sound.pop();
    case 'bit': return sound.twang();
    case 'art': return sound.slash();
    case 'study': return sound.crumb();
    case 'drift': return sound.woosh();
    default: return sound.crack(1);
  }
}
const pick = l => l[Math.floor(Math.random() * l.length)];

export function makeGo(api) {
  const visit = tour(gigs, [1, 2, 3]);
  let W = 360, H = 400, level = 0, b = null, turn = YOU, wait = 0, got = 0, lost = 0, over = 0, won = false, born = [], look_ = [], gone = [], words = [], amp = 0, mosh = 0, cur = -1, think_ = 0, age = 0, last = -1, beat = 0, rings = [], passed = 0;
  const P = () => worth(api.s) * (gigs[level - 1] ? .85 : 1), need = () => NEED(level), full = 4;
  const lay = () => { const n = b.n, side = Math.max(40, Math.min(W - 40, H - 118)), k = side / (n - 0.1), x = (W - k * (n - 1)) / 2, y = 66 + (H - 118 - k * (n - 1) * 0.94) / 2 + k * 0.14; return { k, x, y, ky: k * 0.94 }; };
  const spot = i => { const p = lay(); return [p.x + (i % b.n) * p.k, p.y + Math.floor(i / b.n) * p.ky]; };
  function shout(text, i, c) {
    const [x, cy] = spot(i), { k, y: top } = lay();
    // Keep the top row's words below the opening name as they float up.
    const y = Math.max(cy - k * .6, top - k * .56 + 25);
    // A power play can put two captions on the same row. Keep the latest one there.
    words = words.filter(o => Math.abs(o.y - o.t * 22 - y) > 23 || Math.abs(o.x - x) > 170);
    words.push({ text, x, y, c, t: 0 });
    if (words.length > 3) words.shift();
  }
  function build() { b = makeBoard(SIZE(level)); turn = YOU; got = lost = over = passed = 0; amp = owned(api.s, 'v_amp') ? 2 : 0; born = []; look_ = Array.from({ length: b.n * b.n }, () => 0); gone = []; words = []; cur = -1; last = -1; age = 0; rings = []; wait = 0;
    const opening = gigs[level - 1];
    if (opening) [...opening[1].replaceAll(' ', '')].forEach((c, i) => { b.at[i] = '.xo'.indexOf(c); look_[i] = (i + level) % 4; });
    if (owned(api.s, 'v_early')) for (const i of [b.n + 1, b.n * b.n - b.n - 2]) { b.at[i] = YOU; look_[i] = Math.floor(Math.random() * 4); } }
  function take(list, who) {
    for (const i of list) { const [x, y] = spot(i); gone.push({ i, who, spray: Math.ceil(10 / Math.sqrt(list.length)), h: look_[i], x, y, vx: (Math.random() - 0.5) * 220, vy: -330 - Math.random() * 160, r: 0, t: 0 }); }
    if (!list.length) return; mosh = Math.min(1, 0.5 + list.length * 0.2);
    if (who === THEM) {
      got += list.length; api.streak++; amp = Math.min(full, amp + list.length); const [x, y] = spot(list[0]);
      api.win(P() * 36 * list.length * extra(api.s, 'v_pay') * api.mult(), x, y, list.length > 1); captureSound(api.sound); navigator.vibrate?.([20, 30, 20]); shout(pick(boardWords().take), list[0], '#ff5fc8');
    } else { lost += list.length; api.streak = Math.floor(api.streak / 2); api.sound.thud(); navigator.vibrate?.(40); shout(pick(boardWords().drop), list[0], '#ff5fc8'); }
  }
  function finish(good) {
    won = good; over = 2.6; const [x, y] = [W / 2, H * 0.4];
    if (good) { api.record('go', level); api.win(P() * (90 + 14 * Math.min(level, 20)) * extra(api.s, 'v_pay') * api.mult(), x, y, true); api.sound.fanfare(); mosh = 1; api.say(pick(boardWords().won), 3000); }
    else { api.tally?.('go0'); api.streak = 0; api.sound.thud(); api.say(pick(boardWords().lost) + (kind() === 'synth' ? '. again' : ''), 3000); }
  }
  // After every stone: has somebody won, and can anybody still move?
  function settle(who) {
    if (got >= need()) return finish(true); if (lost >= need()) return finish(false);
    turn = 3 - who; wait = turn === THEM ? 0.55 : 0;
    if (!b.moves(turn).length) { b.ko = -1; if (!b.moves(turn).length) { if (++passed > 1 || !b.moves(who).length) return finish(got >= lost); turn = who; wait = who === THEM ? 0.5 : 0; return; } }
    passed = 0;
  }
  function place(i, who) {
    const list = b.play(i, who); if (!list) return false;
    born[i] = 0; look_[i] = Math.floor(Math.random() * 4); last = i; rings.push({ i, t: 0, big: false }); take(list, 3 - who); api.sound.click(0.45);
    if (who === YOU && !list.length) { const [x, y] = spot(i); api.win(P() * 8 * extra(api.s, 'v_pay') * api.mult(), x, y - lay().k * 0.3); }
    // The amp: when it is full the next stone plays a power chord, and everybody next to it falls off the stage.
    if (who === YOU && amp >= full && !list.length) {
      const hit = b.near(i).filter(j => b.at[j] === THEM); if (hit.length) { for (const j of hit) b.at[j] = 0; amp = 0; b.ko = -1; rings.push({ i, t: 0, big: true }); take(hit, THEM); amp = 0; api.sound.boom(); shout(boardWords().full, i, '#fff23a'); }
    }
    settle(who); return true;
  }
  const nearest = (x, y) => { const p = lay(), i = Math.round((x - p.x) / p.k), j = Math.round((y - p.y) / p.ky); return i < 0 || j < 0 || i >= b.n || j >= b.n || Math.hypot(x - p.x - i * p.k, y - p.y - j * p.ky) > p.k * 0.62 ? -1 : j * b.n + i; };
  function mine(i) {
    if (i < 0 || over || turn !== YOU) return;
    if (place(i, YOU)) { cur = -1; return; }
    if (!b.at[i]) { api.sound.click(0.15); api.say(i === b.ko ? 'can\'t take it right back. house rules' : kind() === 'synth' ? 'no gaps there. it would fall off the stage' : 'no gaps left there. try another crossing', 2500); }
  }
  const game = {
    get hint() { return boardWords().hint; },
    get busy() { return over > 0; },
    enter() {
      const best = api.s.best.go || 0;
      if (!b || best >= gigs.length) { level = visit.open(best); build(); }
    },
    down(x, y) { mine(nearest(x, y)); },
    turn(dx, dy) { const n = b.n; if (cur < 0) { cur = Math.floor(n * n / 2); return; } const x = Math.max(0, Math.min(n - 1, cur % n + dx)), y = Math.max(0, Math.min(n - 1, Math.floor(cur / n) + dy)); cur = y * n + x; },
    fire() { if (cur < 0) cur = Math.floor(b.n * b.n / 2); else { const c = cur; mine(cur); cur = c; } },
    tick(dt) {
      age += dt; beat += dt; mosh = Math.max(0, mosh - dt * 0.9);
      for (let i = 0; i < b.at.length; i++) if (b.at[i]) born[i] = Math.min(1, (born[i] || 0) + dt * 5);
      for (const q of gone) { q.t += dt; q.vy += 900 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vx * dt * 0.02; } gone = gone.filter(q => q.t < 1.6);
      for (const o of words) o.t += dt * 0.75; words = words.filter(o => o.t < 1); for (const o of rings) o.t += dt * 2.2; rings = rings.filter(o => o.t < 1);
      if (over) { over -= dt; if (over <= 0) { if (won) level = visit.won(level); else visit.retry(); build(); } return; }
      if (turn === THEM && (wait -= dt) <= 0) { const wit = Math.min(.9, .15 + Math.min(level, visit.rank) * .07) * (owned(api.s, 'v_beer') ? 0.6 : 1), i = think(b, THEM, wit); if (i < 0) settle(THEM); else place(i, THEM); }
    },
    bot(dt) { if (over || turn !== YOU || age < 0.6 || (think_ -= dt) > 0) return; think_ = 0.7; const i = think(b, YOU, 1); if (i >= 0) place(i, YOU); },
    draw(g) { if (b && W > 80 && H > 80) scene(g); },
  };
  // ---- the venue ----
  function venue(g, p) {
    const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, '#12022e'); s.addColorStop(0.55, '#4a0f7a'); s.addColorStop(1, '#1a0436'); g.fillStyle = s; g.fillRect(0, 0, W, H);
    const pulse = 0.5 + 0.5 * Math.cos(beat * TAU * 1.7);
    g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const a = Math.PI / 2 + Math.sin(beat * 0.5 + i * 1.7) * 0.6, x = W * (i + 0.5) / 5, l = H * 1.2, c = ['255,47,208', '95,244,255', '255,225,77', '122,43,255', '255,63,148'][i], q = g.createLinearGradient(x, 0, x + Math.cos(a) * l, Math.sin(a) * l); q.addColorStop(0, `rgba(${c},${0.2 + mosh * 0.25})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.beginPath(); g.moveTo(x - 4, 0); g.lineTo(x + 4, 0); g.lineTo(x + Math.cos(a - 0.09) * l, Math.sin(a - 0.09) * l); g.lineTo(x + Math.cos(a + 0.09) * l, Math.sin(a + 0.09) * l); g.fill(); } g.restore();
    // the board is the stage
    const m = p.k * 0.62, x = p.x - m, y = p.y - m, w = p.k * (b.n - 1) + m * 2, h = p.ky * (b.n - 1) + m * 2; g.fillStyle = '#0a0118'; g.beginPath(); g.roundRect(x - 5, y + 7, w + 10, h + 8, 10); g.fill();
    const f = g.createLinearGradient(0, y, 0, y + h); f.addColorStop(0, '#2b0a55'); f.addColorStop(1, '#1b0640'); g.fillStyle = f; g.beginPath(); g.roundRect(x, y, w, h, 8); g.fill(); g.strokeStyle = '#5ff4ff'; g.lineWidth = 2.5; g.stroke(); g.strokeStyle = `rgba(95,244,255,${0.12 + pulse * 0.16 + mosh * 0.3})`; g.lineWidth = 9; g.stroke();
    // the front row, seen from behind
    const base = H + 3 - mosh * 5; for (let i = 0; i < 15; i++) { const cx = (i + 0.5) * W / 15, hop = Math.abs(Math.sin(beat * 5.3 + i * 1.3)) * (3 + mosh * 13), r = 9 + (i * 7 % 5), cy = base - 6 - hop; g.fillStyle = i % 2 ? '#0c0220' : '#150433'; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill(); if (i % 3 === 0) for (let j = -2; j < 3; j++) { g.beginPath(); g.moveTo(cx + j * 3 - 2.5, cy - r + 3); g.lineTo(cx + j * 5, cy - r - 10); g.lineTo(cx + j * 3 + 2.5, cy - r + 3); g.fill(); } if (i % 3 === 1 || mosh > 0.3) { g.lineWidth = 5; g.lineCap = 'round'; g.strokeStyle = g.fillStyle; g.beginPath(); g.moveTo(cx + r, cy + 8); g.lineTo(cx + r + 2, cy - r - 9 - mosh * 8); g.stroke(); } }
  }
  function lines(g, p) {
    const n = b.n, go = () => { g.beginPath(); for (let i = 0; i < n; i++) { g.moveTo(p.x + i * p.k, p.y); g.lineTo(p.x + i * p.k, p.y + (n - 1) * p.ky); g.moveTo(p.x, p.y + i * p.ky); g.lineTo(p.x + (n - 1) * p.k, p.y + i * p.ky); } g.stroke(); };
    if (look.n) { g.strokeStyle = 'rgba(255,47,208,.25)'; g.lineWidth = 6; go(); g.strokeStyle = '#ff7ae0'; g.lineWidth = 1.6; go(); } else { g.strokeStyle = plainInk('#6a6a6a', '#999'); g.lineWidth = look.plain ? 2 : 1.5; go(); }
  }
  // Height above center in stone widths. Sit on the cup, clear of the steam.
  const hatHeight = { study: .035, art: .135 };
  const rivalHeight = { plain: .15, biz: .16, drift: .14, rave: .125 };
  const hair = [.27, .19, -.015, .12];
  function stone(g, who, h, x, y, k, o = {}) {
    const synth = kind() === 'synth', plain = kind() === 'plain';
    const { pop = 1, danger = 0, mad = false, tilt = 0, hop = 0, nice } = o;
    const sc = pop < 1 ? 0.6 + 0.4 * pop + Math.sin(pop * Math.PI) * 0.25 : 1;
    g.save();
    if (!tilt && look.n) {
      g.fillStyle = 'rgba(0,0,0,.31)'; g.beginPath();
      if (plain) g.ellipse(x + k*.02, y + k*.055, k*.45, k*(who === YOU ? .42 : .37), 0, 0, TAU);
      else g.ellipse(x, y + k*.32, k*.35, k*.11, 0, 0, TAU);
      g.fill();
      if (synth && who === YOU) {
        g.strokeStyle = '#fff'; g.lineWidth = Math.max(2, k*.05);
        g.beginPath(); g.ellipse(x, y+k*.32, k*.46, k*.14, 0, 0, TAU); g.stroke();
      }
    }
    g.translate(x + (danger ? Math.sin(age * 38 + x) * k * 0.025 : 0), y - hop); g.rotate(tilt); if (synth) g.scale(sc, 2 - sc); else g.scale(sc, sc);
    if (nice) {
      const name = `go_${who === YOU ? 'p' : 'c'}${h}${tilt || kind() === 'dino' && passed && who !== turn || synth && mad ? '_x' : ''}`;
      put(g, name, 0, synth ? -k*.045 : 0, k*(synth ? 1.19 : 1));
    } else {
      g.lineWidth = 2; g.strokeStyle = '#fff'; g.fillStyle = who === YOU ? '#fff' : '#000';
      g.beginPath(); g.arc(0, 0, k*.36, 0, TAU); g.fill(); g.stroke();
    }
    // Keep the hat on the stone through the landing squash and the hop.
    if (look.n && !tilt) {
      const t = kind();
      const up = synth ? hair[h] : t === 'dino' ? .236 : who === YOU ? hatHeight[t]
        : t === 'bit' ? (h < 2 ? .01 : .07) : rivalHeight[t];
      hat(g, 0, -k * (up ?? .2), k * (synth ? .3 : t === 'dino' ? .19 : .22), 0, .9);
    }
    g.restore();
    if (danger && !tilt) { g.fillStyle = look.n ? '#3adfff' : '#fff'; const u = (age * 1.4) % 1; g.globalAlpha = 1 - u; g.beginPath(); g.arc(x + k * 0.34, y - k * 0.12 + u * k * 0.25, k * 0.055, 0, TAU); g.fill(); g.globalAlpha = 1; }
  }
  function scene(g) {
    const p = lay(), loud = look.n, synth = kind() === 'synth', nice = loud && want('go');
    g.save();
    if (synth) venue(g, p);
    if (!loud || synth) lines(g, p);
    else surface(g, W, H, p, b.n);
    const seen = new Map(); for (let i = 0; i < b.at.length; i++) if (b.at[i] && !seen.has(i)) { const q = b.group(i); for (const j of q.stones) seen.set(j, q.gaps.length); }
    // where a rival group is down to one gap, the gap is lit
    if (turn === YOU && !over) for (const [i, n] of seen) if (n === 1 && b.at[i] === THEM) { const [x, y] = spot(b.group(i).gaps[0]); g.beginPath(); g.arc(x, y, p.k * 0.2, 0, TAU); g.strokeStyle = loud ? '#15121c' : '#000'; g.lineWidth = 5; g.stroke();
      g.strokeStyle = loud ? '#fff23a' : '#fff'; g.lineWidth = 3; g.globalAlpha = (look.plain ? 0.8 : 0.55) + (look.plain ? 0.2 : 0.45) * Math.sin(age * 7); g.beginPath(); g.arc(x, y, p.k * 0.2, 0, TAU); g.stroke(); g.globalAlpha = 1; }
    for (const o of rings) { const [x, y] = spot(o.i); g.strokeStyle = o.big && loud ? '#fff23a' : loud ? '#fff' : '#999'; g.globalAlpha = 1 - o.t; g.lineWidth = o.big ? 7 : 2.5; g.beginPath(); g.arc(x, y, p.k * (o.big ? 0.4 + o.t * 1.6 : 0.36 + o.t * 0.4), 0, TAU); g.stroke(); g.globalAlpha = 1; }
    for (let i = 0; i < b.at.length; i++) if (b.at[i]) { const [x, y] = spot(i); stone(g, b.at[i], look_[i], x, y, p.k, { nice, pop: born[i] ?? 1, danger: seen.get(i) === 1, mad: seen.get(i) === 1 || mosh > 0.25 || (i === last && born[i] < 1), hop: synth || kind() === 'rave' ? Math.abs(Math.sin(beat * 5.3 + i)) * p.k * (0.02 + mosh * 0.16) : 0 }); }
    if (kind() === 'dino' && last >= 0 && b.at[last]) {
      const [x,y] = spot(last);
      g.beginPath(); g.arc(x,y,p.k*.448,0,TAU);
      g.strokeStyle = '#432515'; g.lineWidth = 4; g.stroke();
      g.strokeStyle = '#ffda50'; g.lineWidth = 2; g.stroke();
    }
    if (cur >= 0 && turn === YOU && !over) { const [x, y] = spot(cur); g.strokeStyle = '#000'; g.lineWidth = 4.5; g.beginPath(); g.arc(x, y, p.k * 0.46, 0, TAU); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.setLineDash([5, 4]); g.beginPath(); g.arc(x, y, p.k * 0.46, 0, TAU); g.stroke(); g.setLineDash([]); }
    for (const q of gone) { g.globalAlpha = Math.min(1, (1.6 - q.t) * 2.5); stone(g, q.who, q.h, q.x, q.y, p.k, { nice, mad: true, tilt: q.r || 0.01 }); } g.globalAlpha = 1;
    if (loud) {
      for (const q of gone) if (q.t < .65) burst(g, ...spot(q.i), p.k, q.t / .65, q.spray);
      if (over && won) burst(g, W/2, 0, W/2, 1-over/2.6, 24, true);
    }
    scores(g,W,H,p,b.n,level,need(),got,lost,amp,full,over,won,nice,turn);
    for (const o of words) {
      g.font = `${loud ? look.weight : 600} 17px ${look.font}`;
      const half = g.measureText(o.text).width / 2 + 6;
      const x = Math.max(half, Math.min(W - half, o.x)), y = o.y - o.t * 22;
      g.globalAlpha = Math.min(1, (1 - o.t) * 3);
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      g.lineWidth = 5; g.strokeStyle = loud ? '#0a0118' : '#000'; g.strokeText(o.text, x, y);
      g.fillStyle = synth ? o.c : '#fff'; g.fillText(o.text, x, y);
    }
    g.restore();
  }
  return { games: { go: game }, resize(a, c) { W = a; H = c; } };
}
