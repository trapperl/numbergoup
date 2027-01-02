import { ground } from './dinoTown.js';
// Cash of clans: a village that makes number, and strangers to raid. Every one of them is made up.
// Nobody can take anything from you. They can only find that out for themselves.
import { worth, pay, wallet, tiny, spendZero, owned, extra } from './core.js';
import { digit } from './games.js';
import { mix, tone, look, face, plainInk, WARNING } from './look.js';
import * as on from './guise.js';
import { hat } from './wear.js';
import { want, pic } from './art.js';
import * as V from './clan.js';

// Pictures of the village, rendered from models. Until they have loaded, and while the game is quiet, it draws its own.
const PIX = {}, NAMES = ['hall', 'pump0', 'pump1', 'camp', 'rock', 'rubble', 'tree0', 'tree1', 'grass', 't1', 't7', 't9', 'f1', 'f7', 'f9', ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => 'cannon' + i), ...[0, 1, 2, 3].flatMap(i => ['wall_stone' + i, 'wall_gold' + i])];
let ready = 0;
const loadPix = () => { if (ready || typeof Image === 'undefined') return; ready = 1; for (const n of NAMES) { const im = new Image(); im.onload = () => { PIX[n] = im; }; im.src = `art/${n}.webp`; } };
const rich = () => look.n && (look.theme ? on.dressed() && [want('clans'), want('town')].every(Boolean) : Object.keys(PIX).length === NAMES.length), of = n => look.theme ? pic(n) : PIX[n];
const LEAN = 0.783;                                      // the camera looks down at a slant, so squares are wider than tall
const stamp = (g, name, x, y, k, size = 1, flip) => { const s = k * 2 * size * (look.theme === 'dino' && name.startsWith('tree') ? .55 : 1); if (flip) { g.save(); g.translate(x, 0); g.scale(-1, 1); g.drawImage(of(name), -s / 2, y - s * 0.5995, s, s); g.restore(); } else g.drawImage(of(name), x - s / 2, y - s * 0.5995, s, s); };

const TAU = Math.PI * 2, rnd = Math.random, pick = a => a[Math.floor(rnd() * a.length)];
const PLAINFACE = '"Archivo", "Helvetica Neue", Arial, sans-serif', PANEL = 56, LINE = 17, RAID = 45;

export function makeClash(api) {
  let W = 360, H = 400;
  let scene = 'home', sel = null, them = null, f = null, left = 0, troop = 1, sent = false, over = null, clock = 0, hold = null, lift = null, drops = 0;
  let chat = [], chatIn = 2, beg = false, plotIn = 4, sparks = [], buttons = [], wait = 0, shake = 0, seenAt = 0;
  const c = () => api.s.clan;

  // ---- where things are ----
  const lines = () => scene === 'home' ? H > 500 ? 5 : H > 400 ? 4 : H > 340 ? 2 : 1 : 0;
  const plan = () => {
    const top = scene === 'home' ? 26 : 46, foot = PANEL + (scene === 'raid' ? 24 : 8) + (lines() ? lines() * LINE + 10 : 0), lean = look.n ? LEAN : 1, head = look.n ? 0.45 : 0, k = Math.max(20, Math.min((W - 16) / V.N, (H - top - foot) / (V.N * lean + head))), ky = k * lean;
    return { k, ky, ox: (W - k * V.N) / 2, oy: top + head * k + Math.max(0, H - top - foot - ky * V.N - head * k) / 2, chat: H - PANEL - 8 - lines() * LINE - 4 };
  };
  const cell = (x, y) => { const p = plan(); return [(x - p.ox) / p.k, (y - p.oy) / p.ky]; };
  const spark = (x, y, text, color = '#fff', n = 0) => {
    sparks.push({ x, y, text, color, t: 0, vx: 0, vy: -0.9 });
    for (let i = 0; i < n; i++) sparks.push({ x, y, color, t: 0, vx: (rnd() - 0.5) * 4, vy: -1 - rnd() * 3 });
    if (sparks.length > 90) sparks.splice(0, sparks.length - 90);
  };
  const tell = (who, text) => { chat.push({ who, text, t: 0 }); if (chat.length > 6) chat.shift(); };
  const win = (taps, x, y, big) => { const p = plan(); api.win(worth(api.s) * taps, p.ox + x * p.k, p.oy + y * p.ky, big); };

  // ---- what you can do ----
  const collect = b => {
    if (b.p < 3 || !b.l) return false;
    const taps = V.pumps(b) * extra(api.s, 'k_pump'); b.p = 0; win(taps, b.x + 0.5, b.y + 0.3, true); api.sound.coin(); return true;
  };
  const buy = (price, go) => {
    if (wallet(api.s) < price) { api.sound.thud(); api.say(`${tiny(price - wallet(api.s))} to go`); return; }
    if (go()) { pay(api.s, price); api.sound.buySound(); }
  };
  function find() {
    them = V.stranger(c().lvl); f = V.battle(them.b, V.might(V.hall(c())));
    scene = 'raid'; left = V.army(c(), owned(api.s, 'k_bunk')); troop = 1; sent = false; over = null; clock = RAID; sel = null; sparks = []; hold = null;
  }
  function go(home) { scene = home ? 'home' : scene; f = null; over = null; sel = null; sparks = []; hold = null; }
  const send = (x, y) => {
    if (over || left < troop) { if (!over && left > 0) troop = left >= 7 ? 7 : 1; return; }
    f.send(troop, ...cell(x, y).map(v => Math.max(0, Math.min(V.N, v))));
    left -= troop; sent = true; api.sound.note(troop); if (left < troop) troop = left >= 7 ? 7 : 1;
  };
  function finish() {
    const stars = f.stars;
    over = { stars, part: f.part };
    if (stars) win(V.loot(them.lvl) * extra(api.s, 'k_cart') * stars / 9, V.N / 2, V.N / 2, true);
    api.record('clans', (api.s.best.clans || 0) + stars);
    c().lvl = Math.max(1, Math.min(40, c().lvl + (stars > 1 ? 1 : stars ? 0 : -1)));
    if (stars) tell(them.name, pick(V.LOST)); else tell('dave (47)', 'what happened out there');
    if (stars === 3) { tell('Sir Digits', 'we did it'); api.sound.fanfare(); } else stars ? api.sound.coin() : api.sound.thud();
  }
  // Somebody comes to you. It uses the same fight, the other way round.
  function visit() {
    const h = V.hall(c()); let n = 5 + 4 * h;
    them = { name: pick(V.NAMES) }; f = V.battle(c().b, V.might(h) * 0.85); scene = 'raided'; clock = 30; sel = null; over = null; hold = null; lift = null;
    const side = rnd() * V.N;
    while (n > 0) { const t = n >= 14 && rnd() < 0.4 ? 9 : n >= 9 && rnd() < 0.4 ? 7 : 1; n -= t; const far = rnd() < 0.5; f.send(t, far ? side : 0, far ? 0 : rnd() * V.N); }
    api.say(`${them.name} is raiding you. tap them now`, 4000); api.sound.thud();
  }
  function visited(beaten) {
    c().raided = 80 + rnd() * 60;
    if (beaten) { tell(them.name, pick(V.LOST)); win(400 * V.hall(c()), V.N / 2, V.N / 2, true); api.say(`you saw off ${them.name}`, 3000); api.sound.fanfare(); }
    else { api.tally?.('raid'); tell(them.name, pick(V.REVIEW)); api.say('raiders left empty-handed', 4000); }
    go(true);
  }
  function talk(dt) {
    for (const l of chat) l.t += dt;
    if ((chatIn -= dt) > 0) return;
    chatIn = 5 + rnd() * 5;
    if (--plotIn <= 0 && c().plot < V.PLOT.length) { plotIn = 7; tell(V.WAKES, V.PLOT[c().plot++]); return; }
    if (!beg && rnd() < 0.22) { tell(...pick(V.BEG)); beg = true; return; }
    const fresh = V.CHAT.filter(([, t]) => !chat.some(l => l.text === t)); tell(...pick(fresh));
  }
  function donate() {
    if (!beg) return;
    beg = false; const who = chat.findLast(l => V.BEG.some(([, t]) => t === l.text))?.who || 'dave (47)';
    tell('you', 'here'); tell(who, pick(V.THANKS)); api.sound.coin(); win(60, V.N / 2, V.N - 0.5);
  }
  // The buttons along the bottom, made afresh each frame: { label, sub, on, do, w }.
  function menu() {
    if (scene === 'raided') return [];
    if (scene === 'raid') {
      if (over) return [{ label: 'home', do: () => go(true) }, { label: 'raid again', hot: true, w: 2, do: find }];
      const out = [1, 7, 9].map(n => ({ digit: n, sub: { 1: 'many', 7: 'jumps', 9: 'giant' }[n], on: left >= n, hot: troop === n, do: () => { troop = n; api.sound.click(0.2); } }));
      out.push(sent ? { label: 'stop', do: finish } : { label: 'next', do: find });
      return out;
    }
    if (!sel) return [{ label: 'raid someone', hot: true, do: () => { api.sound.click(0.3); find(); } }];
    const b = V.at(c(), sel.x, sel.y);
    if (!b) return ['pump', 'cannon', 'wall', 'camp'].map(k => { const no = V.whyNot(c(), k), price = V.newPrice(c(), k); return { kind: k, sub: tiny(price), on: !no && wallet(api.s) >= price, do: () => { if (no) { api.sound.thud(); return api.say(no); } const { x, y } = sel; buy(price, () => V.build(c(), k, x, y)); api.say(`${V.KIND[k].name}: ${V.KIND[k].does}`, 3000); if (V.at(c(), x, y)) sel = null; } }; });
    const x = { label: '×', w: 0.4, do: () => { sel = null; } };
    if (b.t > 0) return [{ label: 'finish now', sub: api.s.zeros ? 'costs 1 zero' : 'you have no zeros', on: api.s.zeros > 0, hot: true, do: () => { if (b.t > 0.01 && spendZero(api.s)) b.t = 0.01; } }, x];
    const no = V.whyNotUp(c(), b), price = V.upPrice(b);
    return [{ label: no || `level ${b.l + 1}`, sub: no ? '' : tiny(price), on: !no && wallet(api.s) >= price, hot: !no, do: () => { if (no) return api.sound.thud(); buy(price, () => V.upgrade(c(), b)); } }, x];
  }
  function press(x, y) {                                 // a button, if there is one there
    const b = buttons.find(b => x >= b.x && x < b.x + b.wide && y >= b.y);
    if (b) { buttons = []; b.do(); }  // the next paint supplies the new actions
    return !!b;
  }

  const clans = {
    get hint() { return scene === 'home' ? 'tap the pump. tap an empty square to build' : scene === 'raid' && !over ? 'take down the hall for a star' : ''; },
    get busy() { return scene === 'raid' && !!sent && left < 1 && !over; },      // everyone is in: all you can do is watch
    enter() {
      go(true); buttons = [];
      if (!chat.length) { for (const l of [...V.CHAT].sort(() => rnd() - 0.5).slice(0, 4)) tell(...l); tell('dave (47)', 'oh hey. welcome to the clan'); }
      if (seenAt && performance.now() - seenAt > 90000) tell(pick(V.NAMES), pick(V.REVIEW));      // they came while you were out
    },
    tick(dt) {
      seenAt = performance.now(); shake = Math.max(0, shake - dt * 4);
      for (const p of sparks) { p.t += dt * 1.6; p.x += p.vx * dt; p.y += p.vy * dt; if (!p.text) p.vy += 9 * dt; }
      sparks = sparks.filter(p => p.t < 1);
      talk(dt);
      if (scene === 'home') {
        if (!sel && !lift && (c().raided -= dt) <= 0) visit();
        return;
      }
      if (over) return;
      if (scene === 'raid' && hold && (drops -= dt) <= 0) { drops = 0.14; send(hold.x, hold.y); }
      if (scene === 'raid' && !sent) return;              // the clock starts with the first one in
      clock -= dt; f.step(dt); wait -= dt;
      for (const e of f.log) {
        if (e.what === 'hit') { e.h.jolt = 1; if (wait <= 0) { wait = 0.08; api.sound.click(0.12); } }
        if (e.what === 'shot') { e.h.aim = Math.atan2(e.m.x - e.h.x, e.m.y - e.h.y); sparks.push({ x: e.h.x, y: e.h.y, to: [e.m.x, e.m.y], color: '#fff', t: 0.75, vx: 0, vy: 0 }); }
        if (e.what === 'died') spark(e.m.x, e.m.y, '', scene === 'raid' ? '#8a8a8a' : plainInk('#ff6a5c', WARNING), 5);
        if (e.what === 'fell') {
          spark(e.h.x, e.h.y, '', '#ffd400', 9); shake = 1; api.sound.thud();
          if (scene === 'raid' && e.h.k !== 'wall') { const all = V.loot(them.lvl) * extra(api.s, 'k_cart') * 2 / 3, n = f.homes.filter(h => h.k !== 'wall').length; win(e.h.k === 'hall' ? all * 0.4 : all * 0.6 / (n - 1), e.h.x, e.h.y, e.h.k === 'hall'); }
        }
      }
      for (const h of f.homes) h.jolt = Math.max(0, (h.jolt || 0) - dt * 6);
      if (scene === 'raid') { if (!f.left || clock <= 0 || (left < 1 && !f.men.length)) finish(); }
      else if (!f.men.length) visited(true);
      else if (clock <= 0 || f.homes.find(h => h.k === 'hall').hp <= 0) visited(false);
    },
    down(x, y) {
      const p = plan();
      if (y >= H - PANEL - 4) { press(x, y); return; }
      buttons = [];
      if (scene === 'raid') { if (over) return; hold = { x, y }; drops = 0.25; send(x, y); return; }
      if (scene === 'raided') {
        const [a, b] = cell(x, y), m = f.men.reduce((o, m) => { const d = Math.hypot(m.x - a, m.y - b); return d < 0.8 && (!o || d < o.d) ? { m, d } : o; }, null)?.m;
        if (m) { m.hp -= 45 * V.might(V.hall(c())); spark(m.x, m.y, 'bonk', '#ffd400', 4); api.sound.click(0.4); f.bury(); }
        return;
      }
      if (lines() && y >= p.chat - 4) return donate();
      const [a, b] = cell(x, y).map(Math.floor);
      if (a < 0 || b < 0 || a >= V.N || b >= V.N) { sel = null; return; }
      const it = V.at(c(), a, b);
      if (it) lift = { it, x, y, x0: x, y0: y, moved: false };
      else { sel = sel && sel.x === a && sel.y === b ? null : { x: a, y: b }; api.sound.click(0.15); }
    },
    move(x, y) {
      if (hold) hold = { x, y };
      if (lift) { lift.x = x; lift.y = y; lift.moved ||= Math.hypot(x - lift.x0, y - lift.y0) > 10; if (lift.moved) sel = null; }
    },
    cancel() { hold = lift = null; },
    up() {
      hold = null; const l = lift; lift = null;
      if (!l || scene !== 'home') return;
      buttons = [];
      if (l.moved) {                                     // carried somewhere else; onto another building they swap
        const [a, b] = cell(l.x, l.y).map(Math.floor);
        if (a < 0 || b < 0 || a >= V.N || b >= V.N) return;
        const other = V.at(c(), a, b); if (other) { other.x = l.it.x; other.y = l.it.y; }
        l.it.x = a; l.it.y = b; api.sound.click(0.3); return;
      }
      if (l.it.k === 'pump' && collect(l.it)) return;
      const same = sel && sel.x === l.it.x && sel.y === l.it.y; sel = same ? null : { x: l.it.x, y: l.it.y };
      api.sound.click(0.15); if (!same) api.say(l.it.k === 'pump' ? `pump: ${tiny(2 * l.it.l * worth(api.s) * extra(api.s, 'k_pump'))} a second` : `${V.KIND[l.it.k].name}: ${V.KIND[l.it.k].does}`, 3000);
    },
    // The doctor collects, raids and defends, but never spends your number.
    bot(dt) {
      if ((clans.t = (clans.t || 0) - dt) > 0) return;
      clans.t = 0.35; const p = plan(), mid = (x, y) => [p.ox + x * p.k, p.oy + y * p.ky];
      sel = null; hold = null;
      if (scene === 'home') { const b = c().b.find(b => b.k === 'pump' && b.l && b.p > 60); if (b) collect(b); else { clans.t = 1.5; find(); } }
      else if (scene === 'raided') { const m = f.men[0]; if (m) clans.down(...mid(m.x, m.y)); }
      else if (over) { clans.t = 1.2; go(true); }
      else if (left > 0) { troop = left >= 23 ? 9 : left >= 14 ? 7 : 1; const h = f.homes.find(h => h.k === 'hall'); clans.down(...mid(h.x + (rnd() - 0.5) * 3, 0.1)); hold = null; clans.t = troop === 1 ? 0.2 : 0.8; }
    },
    draw(g) {
      if (look.n && !look.theme) loadPix();
      const p = plan(), { k, ky, ox, oy } = p, art = rich(), now = performance.now() / 1000, X = v => ox + v * k, Y = v => oy + v * ky, loud = look.n;
      const rock = shake > 0 ? Math.sin(now * 60) * shake * 3 : 0;
      g.save(); g.translate(rock, 0);
      for (let y = 0; y < V.N; y++) for (let x = 0; x < V.N; x++) { g.fillStyle = (x + y) % 2 ? mix('#8fce48', 22) : mix('#84c23f', 15); g.fillRect(X(x), Y(y), k + 0.5, ky + 0.5); }
      if (art) lawn(g, p);
      if (sel && scene === 'home') { g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(X(sel.x) + 1, Y(sel.y) + 1, k - 2, ky - 2); }
      const items = scene === 'home' ? c().b.map(b => ({ b, x: b.x + 0.5, y: b.y + 0.5, hp: 1 })) : f.homes.map(h => ({ b: h, x: h.x, y: h.y, hp: h.hp / h.full, jolt: h.jolt }));
      const joined = (x, y) => items.some(i => i.b.k === 'wall' && i.hp > 0 && i.x === x && i.y === y);
      items.sort((a, b) => a.y - b.y);
      for (const i of items) {
        const held = lift?.moved && lift.it === i.b, x = held ? lift.x : X(i.x) + (i.jolt ? Math.sin(now * 90) * 2 : 0), y = held ? lift.y : Y(i.y);
        if (i.hp <= 0 && art) { stamp(g, 'rubble', x, y, k, i.b.k === 'wall' ? 0.7 : 1.1); continue; }
        if (i.hp <= 0) { g.fillStyle = mix('#5b4a33', 45); for (const [a, b] of [[-0.2, 0.1], [0.08, 0.18], [0.2, -0.02], [-0.03, -0.08]]) g.fillRect(x + a * k, y + b * k, k * 0.16, k * 0.12); continue; }
        if (!held) house(g, i.b, x, y, k, now, i.b.k === 'wall' && [joined(i.x + 1, i.y), joined(i.x, i.y + 1)]);
        if (scene === 'home') {
          if (i.b.t > 0) { bar(g, x, y + k * 0.32, k * 0.8, 1 - i.b.t / Math.max(i.b.t, V.KIND[i.b.k].secs * (i.b.l ? 1 + 0.35 * i.b.l : 0.5)), '#58c4f6'); label(g, V.clock(i.b.t), x, y - k * 0.36, Math.max(11, k * 0.22)); }
          else if (i.b.k === 'pump' && i.b.p > 20 && !held) { const up = Math.sin(now * 3 + i.x) * k * 0.05; g.fillStyle = plainInk('#ffd400'); g.strokeStyle = '#000'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y - k * 0.4 + up, k * 0.2, 0, TAU); g.fill(); g.stroke(); digit(g, i.b.p >= V.FULL ? '!' : '+', x, y - k * 0.39 + up, k * 0.3, '#000'); }
        } else if (i.hp < 1) bar(g, x, y - k * 0.42, k * 0.7, i.hp, i.hp > 0.4 ? plainInk('#5ff07f') : plainInk('#ff5a3c', WARNING));
      }
      if (scene !== 'home') for (const m of [...f.men].sort((a, b) => a.y - b.y)) {
        if (art) {
          const s = { 1: 0.72, 7: 0.85, 9: 1.15 }[m.n]; stamp(g, (scene === 'raid' ? 't' : 'f') + m.n, X(m.x), Y(m.y) - Math.abs(Math.sin(m.bob)) * k * 0.09, k, s, m.aim && m.aim.x < m.x - 0.2);
          if (look.theme === 'dino') hat(g, X(m.x), Y(m.y) - (Math.abs(Math.sin(m.bob)) * .09 + s * .59) * k, s * k * .16);
          if (m.hp < m.full) bar(g, X(m.x), Y(m.y) - k * s * 0.85, k * 0.42, m.hp / m.full, plainInk('#5ff07f')); continue;
        }
        const hop = Math.abs(Math.sin(m.bob)) * k * 0.1, size = k * { 1: 0.42, 7: 0.56, 9: 0.82 }[m.n];
        g.lineWidth = k * 0.09; g.lineJoin = 'round'; g.strokeStyle = '#000'; g.font = face(size); g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeText(m.n, X(m.x), Y(m.y) - hop);
        digit(g, m.n, X(m.x), Y(m.y) - hop, size, scene === 'raid' ? m.n === 9 ? plainInk('#ffd400') : '#fff' : plainInk('#ff6a5c', WARNING));
        if (m.hp < m.full) bar(g, X(m.x), Y(m.y) - size * 0.7, k * 0.4, m.hp / m.full, plainInk('#5ff07f'));
      }
      if (lift?.moved) house(g, lift.it, lift.x, lift.y - k * 0.2, k * 1.15, now);
      for (const q of sparks) {
        g.globalAlpha = 1 - q.t;
        if (q.to && art) { const t = (q.t - 0.75) * 4, x = X(q.x + (q.to[0] - q.x) * t), y = Y(q.y + (q.to[1] - q.y) * t) - k * 0.35 - Math.sin(t * Math.PI) * k * 0.25; g.globalAlpha = 1; glow(g, X(q.x), Y(q.y) - k * 0.4, k * 0.45 * (1 - t), '255,190,60'); g.fillStyle = look.theme === 'dino' ? '#793316' : '#1b1d22'; g.beginPath(); if (look.theme === 'dino') g.ellipse(x, y, k * .1, k * .144, .4, 0, TAU); else g.arc(x, y, k * 0.1, 0, TAU); g.fill(); g.fillStyle = '#ffffff88'; g.beginPath(); g.arc(x - k * 0.03, y - k * 0.03, k * 0.03, 0, TAU); g.fill(); }
        else if (q.to) { g.strokeStyle = loud ? '#ffb02e' : '#fff'; g.lineWidth = 3; g.globalAlpha = 1; g.beginPath(); g.moveTo(X(q.x), Y(q.y)); g.lineTo(X(q.to[0]), Y(q.to[1])); g.stroke(); }
        else if (q.text) digit(g, q.text, X(q.x), Y(q.y), Math.max(14, k * 0.36), plainInk(q.color));
        else if (art) { glow(g, X(q.x), Y(q.y) - k * 0.2, k * (0.14 + q.t * 0.3), q.color === '#ffd400' ? '222,196,150' : '235,235,225'); if (q.color === '#ffd400') { g.fillStyle = '#e8a80e'; g.beginPath(); g.ellipse(X(q.x), Y(q.y) - k * 0.2, k * 0.07, k * 0.07 * Math.abs(Math.cos(q.t * 14 + q.x)), 0, 0, TAU); g.fill(); g.strokeStyle = '#fff0a0'; g.lineWidth = 1; g.stroke(); } }
        else { g.fillStyle = plainInk(q.color); g.fillRect(X(q.x) - 3, Y(q.y) - 3, 6, 6); }
      }
      g.globalAlpha = 1; g.restore();

      if (scene !== 'home') {
        const secs = Math.max(0, Math.ceil(clock));
        words(g, scene === 'raid' ? over ? `${them.name}'s village` : `${them.name} · ${Math.round(f.part * 100)}%` : `${them.name} is here`, 10, 34, W - 60, 15, 'left', 600);
        words(g, over ? '' : `${secs}s`, W - 10, 34, 50, 15, 'right', 600);
      }
      if (over) {
        g.fillStyle = 'rgba(10,20,4,.74)'; g.fillRect(0, oy + k * 1.7, W, k * 2.6);
        for (let i = 0; i < 3; i++) star(g, W / 2 + (i - 1) * k * 1.15, oy + k * 2.65, k * (i === 1 ? 0.55 : 0.46), i < over.stars);
        words(g, over.stars === 3 ? 'flattened' : over.stars ? `${Math.round(over.part * 100)}% gone` : 'they are fine', W / 2, oy + k * 3.75, W - 20, 17, 'center', 600);
      }
      if (lines()) talkBox(g, p);
      foot(g);
    },
  };

  // ---- drawing ----
  const bar = (g, x, y, w, part, color) => { g.fillStyle = '#000'; g.fillRect(x - w / 2 - 1, y - 3, w + 2, 6); g.fillStyle = color; g.fillRect(x - w / 2, y - 2, w * Math.max(0, Math.min(1, part)), 4); };
  const words = (g, text, x, y, room, size, align, weight = 400, color = '#fff') => {      // always the plain face, and always fits
    g.font = `${weight} ${size}px ${PLAINFACE}`; g.textAlign = align; g.textBaseline = 'middle';
    const w = g.measureText(text).width; if (w > room) g.font = `${weight} ${Math.max(9, size * room / w).toFixed(1)}px ${PLAINFACE}`;
    if (look.n) { g.strokeStyle = '#1d3009'; g.lineWidth = 3; g.lineJoin = 'round'; g.strokeText(text, x, y); }
    g.fillStyle = color; g.fillText(text, x, y);
  };
  const label = (g, text, x, y, size) => { g.font = `600 ${size}px ${PLAINFACE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeStyle = '#000'; g.lineWidth = 3; g.lineJoin = 'round'; g.strokeText(text, x, y); g.fillStyle = '#fff'; g.fillText(text, x, y); };
  const star = (g, x, y, r, on) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fillStyle = on ? plainInk('#ffd400') : '#3a3a3a'; g.fill(); };
  const glow = (g, x, y, r, rgb) => { if (r <= 0) return; const s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, `rgba(${rgb},.95)`); s.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = s; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  function lawn(g, p) {                                   // the grass goes on past the village, with trees along the far side
    const { k, ky, ox, oy } = p, w = k * 10, h = ky * 10;
    if (look.theme) { g.beginPath(); g.rect(0, 0, W, H); (look.theme === 'dino' ? ground : on.pave)(g, 'k_floor', ox, oy, k * 4, ky / k); } else
    for (let y = oy - 2 * ky - h; y < H; y += h) { if (y + h < 0) continue; g.drawImage(PIX.grass, ox - 2 * k, y, w + 0.5, h + 0.5); }
    for (let y = 0; y < V.N; y++) for (let x = 0; x < V.N; x++) { g.fillStyle = (x + y) % 2 ? 'rgba(240,255,170,.15)' : 'rgba(20,60,0,.1)'; g.fillRect(ox + x * k, oy + y * ky, k + 0.5, ky + 0.5); }
    [[-0.2, -0.35, 0, 1], [0.75, -0.55, 1, 0.8], [5.2, -0.5, 0, 0.9], [6.15, -0.3, 1, 1.05]].forEach(([x, y, n, s]) => stamp(g, 'tree' + n, ox + x * k, oy + y * ky, k, s));
    stamp(g, 'rock', ox + 4.3 * k, oy - 0.35 * ky, k, 0.8);
    if (scene !== 'home') { stamp(g, 'tree0', ox + 0.1 * k, oy + 6.7 * ky, k, 0.8); stamp(g, 'rock', ox + 5.6 * k, oy + 6.4 * ky, k, 0.9); }
  }
  function house(g, b, x, y, k, now, joins) {
    if (rich()) {
      g.save(); if (b.l === 0) g.globalAlpha *= 0.55;
      const [r, d] = joins || [], a = b.aim ?? 0.6;
      const dino = look.theme === 'dino';
      if (dino) {
        g.fillStyle = '#281c1544'; g.beginPath();
        g.ellipse(x + k*.03, y + k*.235, k*(b.k === 'wall' ? .22 : .45), k*.155, 0, 0, TAU); g.fill();
      }
      if (dino && b.l > 1) {
        g.save();
        const rise = (b.l - 1) * .044;
        g.translate(x, y + k*.31); g.scale(1 + rise*.32, 1 + rise); g.translate(-x, -y - k*.31);
      }
      stamp(g, { hall: 'hall', camp: 'camp', pump: (b.p || 0) > 60 ? 'pump1' : 'pump0', cannon: 'cannon' + (Math.round(a / (Math.PI / 4)) & 7), wall: `${dino && b.l <= 1 ? 'wall_wood' : 'wall_' + (b.l > (dino ? 2 : 1) ? 'gold' : 'stone')}${(r ? 1 : 0) + (d ? 2 : 0)}` }[b.k], x, y + k * 0.12, k, { hall: 1.12, wall: 1, camp: 0.95, pump: 1.02, cannon: 1.12 }[b.k]);
      if (dino && b.l > 1) g.restore();
      if (b.l > 1 && k > 24 && (dino || b.k !== 'wall')) { g.fillStyle = '#20390b'; g.beginPath(); g.arc(x + k * 0.36, y + k * 0.3, k * 0.15, 0, TAU); g.fill(); g.strokeStyle = '#ffe28a'; g.lineWidth = 1.5; g.stroke(); digit(g, b.l, x + k * 0.36, y + k * 0.315, k * 0.2, '#fff'); }
      g.restore(); return;
    }
    const shape = (color, pts) => { g.fillStyle = color; g.beginPath(); pts.forEach(([a, c], i) => g[i ? 'lineTo' : 'moveTo'](x + a * k, y + c * k)); g.closePath(); g.fill(); g.stroke(); };
    g.save(); g.lineJoin = 'round'; g.lineWidth = Math.max(1.5, k * 0.045); g.strokeStyle = look.n ? '#2b1a08' : '#000';
    if (b.l === 0) g.globalAlpha *= 0.55;
    if (b.k === 'wall') {
      const c = b.l > 3 ? mix('#b98cff', 215) : b.l > 1 ? mix('#ffd23f', 185) : mix('#b9b3a8', 150), [r, d] = joins || [];
      if (r) { g.fillStyle = c; g.fillRect(x, y - k * 0.12, k, k * 0.3); } if (d) { g.fillStyle = c; g.fillRect(x - k * 0.15, y, k * 0.3, k); }
      shape(c, [[-0.27, -0.27], [0.27, -0.27], [0.27, 0.3], [-0.27, 0.3]]); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - k * 0.27, y + k * 0.14, k * 0.54, k * 0.16);
    } else if (b.k === 'hall') {
      shape(mix('#e2c190', 205), [[-0.34, -0.05], [0.34, -0.05], [0.34, 0.4], [-0.34, 0.4]]); shape(mix('#f0821c', 255), [[-0.44, -0.02], [0, -0.42], [0.44, -0.02]]);
      shape('#1a1208', [[-0.1, 0.12], [0.1, 0.12], [0.1, 0.4], [-0.1, 0.4]]);
      g.beginPath(); g.moveTo(x, y - k * 0.4); g.lineTo(x, y - k * 0.52); g.stroke(); shape(tone('#e33b3b'), [[0, -0.54], [0.2, -0.48], [0, -0.42]]);
    } else if (b.k === 'pump') {
      shape(mix('#8d5a2b', 95), [[-0.34, 0.1], [0.34, 0.1], [0.28, 0.38], [-0.28, 0.38]]);
      const full = Math.min(1, (b.p || 0) / 120); g.fillStyle = plainInk('#ffd400'); if (full) for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(x + (i - 1) * k * 0.17, y + k * 0.1 - full * k * 0.06, k * 0.12 * full, 0, TAU); g.fill(); g.stroke(); }
      const s = Math.sin(now * 3 + b.x * 2) * 0.05; shape(mix('#c9ced6', 225), [[-0.09, -0.34 + s], [0.09, -0.34 + s], [0.09, 0.02 + s], [-0.09, 0.02 + s]]); shape(mix('#e33b3b', 160), [[-0.24, -0.4 + s], [0.24, -0.4 + s], [0.24, -0.27 + s], [-0.24, -0.27 + s]]);
    } else if (b.k === 'cannon') {
      shape(mix('#8d5a2b', 95), [[-0.3, 0.12], [0.3, 0.12], [0.36, 0.38], [-0.36, 0.38]]); shape(mix('#4a4f5c', 200), [[-0.24, 0.02], [0.2, -0.36], [0.4, -0.14], [-0.02, 0.24]]);
      g.fillStyle = '#000'; g.beginPath(); g.arc(x + k * 0.3, y - k * 0.25, k * 0.09, 0, TAU); g.fill();
    } else {
      shape(mix('#d14b3a', 175), [[-0.4, 0.36], [0, -0.34], [0.4, 0.36]]); shape('#1a1208', [[-0.12, 0.36], [0, 0.02], [0.12, 0.36]]);
    }
    if (b.l > 1 && k > 24 && b.k !== 'wall') label(g, b.l, x + k * 0.34, y + k * 0.32, Math.max(10, k * 0.22));
    g.restore();
  }
  function talkBox(g, p) {
    const n = lines(), y = p.chat;
    g.fillStyle = look.n ? 'rgba(20,34,8,.72)' : '#0d0d0d'; g.fillRect(8, y - 2, W - 16, n * LINE + 6);
    chat.slice(-n).forEach((l, i, all) => {
      const yy = y + 10 + (n - all.length + i) * LINE, ask = beg && l === chat.findLast(q => V.BEG.some(([, t]) => t === q.text));
      g.font = `600 13px ${PLAINFACE}`; g.textAlign = 'left'; g.textBaseline = 'middle';
      const who = l.who + ' '; g.fillStyle = look.plain ? '#ccc' : l.who === 'you' ? '#ffd400' : l.who === V.WAKES ? '#8fe3ff' : '#c6ff3d'; g.fillText(who, 14, yy); const x = 14 + g.measureText(who).width;
      const room = W - 22 - x - (ask ? 56 : 0); g.font = `400 13px ${PLAINFACE}`; const w = g.measureText(l.text).width; if (w > room) g.font = `400 ${Math.max(9, 13 * room / w).toFixed(1)}px ${PLAINFACE}`;
      g.fillStyle = '#fff'; g.fillText(l.text, x, yy);
      if (ask) { g.fillStyle = plainInk('#ffd400'); g.fillRect(W - 68, yy - 8, 56, 16); g.fillStyle = '#000'; g.font = `600 12px ${PLAINFACE}`; g.textAlign = 'center'; g.fillText('donate', W - 40, yy); }
    });
  }
  function foot(g) {
    const list = menu(), y = H - PANEL, all = list.reduce((n, b) => n + (b.w || 1), 0), gap = 6, unit = (W - 16 - gap * (list.length - 1)) / (all || 1);
    let x = 8; buttons = [];
    if (scene === 'raided') return words(g, 'tap them', W / 2, y + PANEL / 2, W - 20, 20, 'center', 700, plainInk('#ffd400'));
    for (const b of list) {
      const wide = unit * (b.w || 1), h = PANEL - 6, on = b.on !== false, ink = !on ? look.n ? '#d5dccb' : '#a3a3a3' : b.hot ? '#000' : '#fff', mid = x + wide / 2;
      if (look.n) {
        const [a, c, e] = !on ? ['#66705a', '#4b5442', '#333b2b'] : b.hot ? ['#ffe98a', '#f7b51c', '#a8660a'] : ['#c98a4e', '#8f5426', '#5a3012'], s = g.createLinearGradient(0, y, 0, y + h - 5), pill = (c, i, top, bottom) => { g.fillStyle = c; g.beginPath(); g.roundRect(x + i, y + top, wide - i * 2, h - top - bottom, 11 - i); g.fill(); };
        s.addColorStop(0, a); s.addColorStop(0.5, c); s.addColorStop(1, c); pill('#1b1206', 0, 0, 0); pill(e, 2, 2, 2); pill(s, 2, 2, 7);
        g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.roundRect(x + 5, y + 4, wide - 10, h * 0.3, 7); g.fill();
      }
      else { g.fillStyle = b.hot && on ? '#fff' : '#000'; g.fillRect(x, y, wide, h); g.strokeStyle = on ? '#fff' : '#5c5c5c'; g.lineWidth = 1; g.strokeRect(x + 0.5, y + 0.5, wide - 1, h - 1); }
      if (b.kind) { g.save(); if (!on) g.globalAlpha = 0.5; house(g, { k: b.kind, l: 1, x: 0, p: 200 }, mid, y + (rich() ? 24 : 19), rich() ? 42 : 32, 0); g.restore(); }
      if (b.digit && rich()) { g.save(); if (!on) g.globalAlpha = 0.45; stamp(g, 't' + b.digit, mid, y + 30, 36, { 1: 1, 7: 1, 9: 0.9 }[b.digit]); g.restore(); }
      else if (b.digit) digit(g, b.digit, mid, y + 18, 25, ink);
      const put = (t, yy, size, w) => { g.font = `${w} ${size}px ${PLAINFACE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; const m = g.measureText(t).width; if (m > wide - 8) g.font = `${w} ${Math.max(9, size * (wide - 8) / m).toFixed(1)}px ${PLAINFACE}`; g.fillStyle = ink; g.fillText(t, mid, yy); };
      if (b.label) put(b.label, y + (b.sub ? 17 : h / 2 - 1), 16, 600);
      if (b.sub) put(b.sub, y + h - 13, 13, 400);
      buttons.push({ x: x - gap / 2, wide: wide + gap, y, do: b.do }); x += wide + gap;
    }
    if (scene === 'raid' && !over) words(g, left ? `army ${left}${sent ? '' : ' · tap the edge to send them in'}` : 'that was everyone', W / 2, y - 12, W - 20, 14, 'center', 600);
  }
  return { games: { clans }, resize(w, h) { W = w; H = h; } };
}
