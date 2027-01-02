import { rain, phrase } from './runs.js';
import { drawTables, furniture, tables, setbacks, slideFloor } from './fields.js';
// The games. Each one is { hint, enter, tick, draw, down, move, up, turn }.
// `api` gives them: s (state), win(amount, x, y, big), say(text), record(game, value), streak, sound, pad(), hit().
// Each also has bot(dt, now): one moment of the doctor playing it, through the same moves a person has.
// Whatever happens in here, the only thing a game can do to the number is add to it.
import { shape } from './music.js';
import { worth, judge, tapPays, owned, extra } from './core.js';
import { makeMore } from './more.js';
import { makeMine } from './mine.js';
import { makePills } from './pills.js';
import { makeClash } from './clash.js';
import { makeSlice } from './slice.js';
import { makeFling } from './fling.js';
import { makePins } from './pins.js';
import { makeBridge } from './bridge.js';
import { makeBlocks } from './blocks.js';
import { makePark } from './park.js';
import { makePinball } from './pinball.js';
import { makeWheels } from './wheels.js';
import { makeGo } from './go.js';
import { makeHole } from './hole.js';
import { mix, look, face as type, ACCENT, lift, WARNING } from './look.js';
import { hat } from './wear.js';
import * as LOUD from './skins.js';
import { want, put } from './art.js';

const TAU = Math.PI * 2, rnd = Math.random;

// Flat shapes with hard corners. Only the button itself is round.
export function block(g, x, y, w, h, r = 0, face = '#fff') {
  g.fillStyle = face;
  g.beginPath(); g.roundRect(x, y, w, h, r); g.fill();
}
export function digit(g, text, x, y, size, color) {
  g.fillStyle = color;
  g.font = type(size);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, x, y);
}

export function makeGames(api) {
  const P = () => worth(api.s), own = id => owned(api.s, id), pays = id => extra(api.s, id);

  // Only the active game may finish a pad press or play a delayed note.
  let timer;
  const leave = () => clearTimeout(timer);
  const later = (f, ms) => { leave(); timer = setTimeout(f, ms); };

  // ---- tap: the original ----
  let holding = 0;                     // 1 and up while a finger is down
  const tap = {
    leave, hint: '', usesPad: true,
    enter() { holding = 0; }, draw(g, w, h, now) { if (look.n) LOUD.tap(g, w, h, now, api.pad()); },
    tick(dt) { if (holding && owned(api.s, 't_hold') && (holding += dt) > 1.35) { holding -= 0.125; this.poke(); later(api.release, 60); } },
    poke(bot = false) { const p = api.pad(); if (!bot) api.s.taps++; api.hit(); api.win(tapPays(api.s), p.x, p.y - p.r); },
    down() { this.poke(); holding = 1; }, up() { holding = 0; },
    bot(dt) { if ((since += dt) > 0.17) { since = 0; this.poke(true); later(api.release, 80); } },
  };

  // ---- beat: rings close on the button, tap when they land ----
  let STEP = 60000 / 104 / 2, LEAD = STEP * 4;       // as fast as whatever music you brought
  const BARS = [            // eight half-beats to a bar, harder as the streak grows
    ['x.x.x.x.', 'x...x...'],
    ['x.x.x.x.', 'x.xxx.x.', 'x.x.x.xx'],
    ['x.xxx.xx', 'x..x..x.', 'xxx.x.x.', 'x.xx.xx.'],
  ];
  let notes, step, nextAt, bar, flash, stray;
  const beat = {
    leave, hint: 'tap when the ring lands', usesPad: true,
    enter() { const bpm = api.sound.bpm?.(); STEP = 30000 / (bpm >= 60 && bpm <= 130 ? bpm : 104); LEAD = STEP * 4; api.sound.hush(); notes = []; step = 0; flash = 0; stray = false; nextAt = performance.now() + 700; },
    tick(dt, now) {
      if (now - nextAt > 500) this.enter();     // the tab slept: start a new bar
      while (nextAt < now + LEAD) {
        if (step % 8 === 0) {
          const set = BARS[api.streak < 12 ? 0 : api.streak < 32 ? 1 : 2];
          bar = set[Math.floor(rnd() * set.length)];
        }
        const on = bar[step % 8] === 'x';
        if (on) notes.push({ at: nextAt, step });
        api.sound.play(step, nextAt, Math.max(shape(Math.floor(step / 8)), api.streak < 12 ? 0 : api.streak < 32 ? 1 : 2));      // the song builds by itself. A streak gets you there sooner
        nextAt += STEP; step++;
      }
      while (notes.length && now - notes[0].at > 140 + 12 * own('b_ear')) {
        notes.shift();
        api.streak = Math.floor(api.streak * (own('b_crowd') ? 0.75 : 0.5));
      }
      flash = Math.max(0, flash - dt * 4);
    },
    bot(dt, now) { if (notes.length && notes[0].at - now < 9) { this.down(0, 0, now); later(api.release, 90); } },
    down(x, y, now) {
      api.hit();
      const p = api.pad();
      let i = -1, best = 1e9;
      notes.forEach((n, k) => { const d = Math.abs(now - n.at); if (d < best) { best = d; i = k; } });
      const grade = judge(best, own('b_ear')), solo = own('b_solo') && api.streak % 16 === 15;
      if (!grade) { api.sound.sour(); stray = true; api.streak = 0; api.win(P(), p.x, p.y - p.r); return; }
      const [hit] = notes.splice(i, 1);
      // a stray tap spoils the next note, or mashing would beat playing
      if (stray) { stray = false; api.win(P(), p.x, p.y - p.r); return; }
      api.streak++;
      api.record('beat', api.streak);
      flash = 1;
      if (look.n && look.theme === 'dino') api.sound.logHit?.(hit.step);
      api.sound.lead(hit.step, hit.at, grade === 'perfect');
      if (solo) { api.say('solo'); api.sound.fanfare(); }
      api.win(P() * (grade === 'perfect' ? 6 : 3) * pays('b_loud') * (solo ? 8 : 1) * api.mult(), p.x, p.y - p.r, solo || grade === 'perfect');
    },
    draw(g, w, h, now) {
      const p = api.pad();
      if (look.n) { LOUD.beat(g, w, h, now, p, notes, LEAD, flash, (((now - nextAt) / STEP / 2 + step % 2 / 2) % 1 + 1) % 1); return hat(g, p.x, p.y, p.r, 0.15, 0.7); }
      hat(g, p.x, p.y, p.r, 0.15, 0.7);
      for (const n of notes) {
        const left = (n.at - now) / LEAD;
        if (left > 1) continue;
        const r = p.r + Math.max(0, left) * Math.max(w, h) * 0.42;
        g.strokeStyle = `rgba(255,255,255,${0.15 + 0.85 * (1 - Math.max(0, left)) ** 2})`;
        g.lineWidth = 1.5 + 2 * (1 - Math.max(0, left));
        g.beginPath(); g.arc(p.x, p.y, r + g.lineWidth / 2, 0, TAU); g.stroke();
      }
      if (flash > 0) {
        g.strokeStyle = look.plain ? `rgba(255,255,255,${flash})` : `rgba(255,46,99,${flash})`; g.lineWidth = 16 * flash;
        g.beginPath(); g.arc(p.x, p.y, p.r + 14 + 50 * (1 - flash), 0, TAU); g.stroke();
      }
    },
  };

  // ---- catch: numbers fall, the button is the basket ----
  let shower, drops, px, wait, W = 360, H = 400, bump, caught;
  let PW = 92, grip = null, dry = 0;      // dry: how many have come down since you got here, or since the lost ball did
  const fall = {
    leave, hint: 'drag to catch. dodge the minuses',
    enter() { shower = phrase(rain, rnd); drops = []; wait = 0.3; px = W / 2; bump = 0; grip = null; },
    tick(dt) {
      PW = 92 + 16 * own('g_wide'); const pull = 34 * own('g_mag');
      px = Math.max(PW / 2, Math.min(W - PW / 2, px));    // keep catches under the basket when the field shrinks
      const level = Math.min(1, api.streak / 50), speed = H * (0.38 + 0.4 * level);
      wait -= dt; bump = Math.max(0, bump - dt * 6);
      if (wait <= 0) {
        wait = 0.85 - 0.45 * level;
        const bad = rnd() < 0.14 + 0.14 * level;
        drops.push({ x: 28 + (api.streak < 6 || rnd() < .15 ? rnd() : shower()) * (W - 56), y: -20, n: bad ? 0 : 1 + Math.floor(rnd() * 9), spin: rnd() - 0.5 });
        if (api.s.ball?.out && !bad && ++dry > 7 && rnd() < 0.25) { drops.at(-1).ball = true; dry = 0; }        // the last ball you lost at pinball has to come down somewhere
      }
      const line = H - 54 - lift(H);
      drops = drops.filter(d => {
        const was = d.y;
        d.y += speed * dt;
        if (d.n && pull && d.y > H * 0.35) d.x += Math.sign(px - d.x) * Math.min(Math.abs(px - d.x), pull * dt);
        // The extensions catch numbers only. Even next to the runner,
        // a minus in the middle must be avoidable at either edge.
        const reach = d.n ? PW / 2 + 14 : Math.min(60, (W - PW) / 2 - 2);
        if (was < line && d.y >= line - 10 && Math.abs(d.x - px) < reach) {
          if (look.theme === 'dino') caught = d.ball ? null : d;
          if (!d.n && own('g_shred') && rnd() < 0.5) { bump = 1; api.sound.slash(); api.say('shredded'); api.win(P() * 10 * pays('g_big') * api.mult(), d.x, line - 20); return false; }
          if (!d.n) { api.tally?.('ouch'); api.streak = 0; api.sound.thud(); api.say('ouch. number still go up'); return false; }
          api.streak++; bump = 1;
          api.record('catch', api.streak);
          api.sound.note(d.n); if (d.ball) { const b = api.s.ball; b.out = false; b.n = Math.min(5, b.n + 1); api.sound.coin(); api.sound.note(4); later(() => api.sound.note(8), 110); }
          api.win(P() * d.n * 2 * pays('g_big') * api.mult(), d.x, line - 20, d.n > 6);
          return false;
        }
        if (d.y > H + 30) { if (d.n) api.streak = Math.floor(api.streak / 2); return false; }
        return true;
      });
    },
    // It goes along with the thumb, from wherever that is, and a little further, so there is no need to cover it.
    down(x) { grip = x; },
    move(x) { if (grip !== null) px = Math.max(PW / 2, Math.min(W - PW / 2, px + (x - grip) * 1.3)); grip = x; },
    up() { grip = null; },
    bot(dt) {
      const line = H - 54 - lift(H), low = [...drops].filter(d => d.y < line).sort((a, b) => b.y - a.y);
      const want = low.find(d => d.n), bad = low.find(d => !d.n && d.y > H * 0.6);
      let to = want ? want.x : W / 2;
      if (bad && Math.abs(bad.x - to) < PW / 2 + 20) to = bad.x + (bad.x < W / 2 ? 1 : -1) * (PW / 2 + 26);
      to = Math.max(PW / 2, Math.min(W - PW / 2, to));
      px += Math.max(-dt * 420, Math.min(dt * 420, to - px));
    },
    turn(dx) { px = Math.max(PW / 2, Math.min(W - PW / 2, px + dx * 44)); },
    draw(g) {
      const ball = drops.find(d => d.ball), own_ = () => { if (!ball) return; g.save(); g.translate(ball.x, ball.y); if (look.n && want('pinball')) put(g, 'pb_ball', 0, 0, 56); else { g.fillStyle = '#c9ced8'; g.beginPath(); g.arc(0, 0, 23, 0, 7); g.fill(); g.strokeStyle = '#000'; g.lineWidth = 2; g.stroke(); } g.restore(); g.save(); if (look.n) { g.font = `${look.weight} 27px ${look.font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = '#17171d'; g.strokeText(ball.n, ball.x, ball.y + 1); g.fillStyle = '#fff'; g.fillText(ball.n, ball.x, ball.y + 1); } else digit(g, ball.n, ball.x, ball.y, 26, '#000'); g.restore(); };
      if (look.n) { LOUD.fall(g, W, H, drops.filter(d => !d.ball), Math.max(PW / 2, Math.min(W - PW / 2, px)), bump, PW, api.streak, api.s.best.catch || 0, caught, own('g_mag')); return own_(); }
      const line = H - 54 - lift(H);
      if (look.plain) {
        g.fillStyle = '#646464';
        for (let x = W / 2 % 16; x < W; x += 16) g.fillRect(x - 4, line, 8, 2);
      }
      own_(); for (const d of drops) {
        if (d.ball) continue; g.save(); g.translate(d.x, d.y); g.rotate(d.spin * 0.5);
        if (d.n) digit(g, d.n, 0, 0, 30 + d.n * 3, !look.plain && d.n > 6 ? ACCENT.catch : '#fff');
        else if (look.plain) {
          g.strokeStyle = WARNING; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 20, 0, TAU); g.stroke();
          block(g, -12, -3, 24, 6, 2, WARNING);
        } else block(g, -20, -4, 40, 8, 0, '#ff3b3b');
        g.restore();
      }
      const x = Math.max(PW / 2, Math.min(W - PW / 2, px));
      block(g, x - PW / 2, line + bump * 5, PW, 14, look.plain ? 4 : 7);
      if (look.plain) block(g, x - 14, line + bump * 5 + 6, 28, 2, 1, '#444');
      hat(g, x, H - 34 - lift(H) + bump * 5, 22);
    },
  };

  // ---- stack: drop the button on the tower ----
  const BH = 32;
  let style, shift, tower, cur, cam, scraps, prior, ringAt = -1e9;    // prior: the best before this run
  const floor = () => W * (0.56 + 0.06 * own('h_base'));
  const freshTower = () => {
    style = api.s.best.stack >= 9 && rnd() < .6 && setbacks[Math.floor(rnd() * setbacks.length)];
    shift = 0;
    const wide = floor(); tower = [{ x: (W - wide) / 2, w: wide, full: wide, offset: 0 }];
    cam = 0; prior = api.s.best.stack || 0; nextBlock();
  };
  const nextBlock = () => {
    const w = tower.at(-1).w, left = tower.length % 2;
    cur = { x: left ? 0 : W - w, w, full: w, offset: 0, v: (left ? 1 : -1) * W * Math.min(1.5, 0.55 + tower.length * 0.025) };
  };
  const stack = {
    hint: 'tap to drop',
    bot(dt = 0) {
      cur.miss ??= (rnd() - 0.5) * 44;                 // steady hands, not perfect ones
      // Even a slow frame can cross the entire landing window.
      const target = Math.max(0, Math.min(W - cur.w, tower.at(-1).x + cur.miss));
      const off = cur.x - target;
      if (off * cur.v >= 0 && Math.abs(off) < Math.abs(cur.v) * Math.max(0.04, dt) + 2) this.down();
    },
    fit(k) { if (!tower) return this.enter(); for (const t of [...tower, ...scraps, cur]) { t.x *= k; t.w *= k; t.full *= k; t.offset *= k; } cur.v *= k; shift *= k; },
    enter() { scraps = []; freshTower(); },
    tick(dt) {
      if (shift) {
        const roof = tower.at(-1);
        const dx = Math.sign(shift) * Math.min(Math.abs(shift), W * .26 * dt);
        roof.x = Math.max(0, Math.min(W - roof.w, roof.x + dx));
        shift -= dx;
      }
      cur.x += cur.v * dt;
      if (cur.x < 0) { cur.x = 0; cur.v = Math.abs(cur.v); }
      if (cur.x + cur.w > W) { cur.x = W - cur.w; cur.v = -Math.abs(cur.v); }
      const target = Math.max(0, (tower.length + 1) * BH - H * 0.55);
      cam += (target - cam) * Math.min(1, dt * 6);
      for (const c of scraps) { c.vy += 1500 * dt; c.y += c.vy * dt; }
      scraps = scraps.filter(c => c.y < H + 100);
    },
    down() {
      const top = tower.at(-1), y = H - 30 - (tower.length + 1) * BH + cam;
      const a = Math.max(cur.x, top.x), b = Math.min(cur.x + cur.w, top.x + top.w);
      if (b - a < 4) {
        const high = tower.length - 1; if (high < 2) api.tally?.('flat');
        api.say(high > prior ? `${high} high. your best` : `${high} high`);
        api.sound.thud(); api.streak = 0;
        scraps = tower.map((t, i) => ({ ...t, layer: i, y: H - 30 - (i + 1) * BH + cam, vy: -rnd() * 300 }));
        scraps.push({ ...cur, layer: tower.length, y, vy: 0 });
        api.win(P(), W / 2, y);
        freshTower();
        return;
      }
      const clean = Math.abs(cur.x - top.x) < 6 + 2 * own('h_level');
      if (clean) { const w = Math.max(top.w, Math.min(floor(), top.w + (own('h_glue') ? 8 : 4))); tower.push({ x: Math.max(0, Math.min(W - w, top.x - (w - top.w) / 2)), w, full: w, offset: 0 }); api.streak++; ringAt = performance.now(); }
      else {
        const l = cur.x < a;
        scraps.push({ layer: tower.length, full: cur.w, offset: l ? 0 : b - cur.x, cut: l, x: l ? cur.x : b, w: Math.max(0, cur.w - (b - a)), y, vy: 0 });
        tower.push({ x: a, w: b - a, full: cur.w, offset: a - cur.x, cut: !l }); api.streak = 0;
      }
      const high = tower.length - 1;
      shift = slideFloor(style, high, tower.at(-1).w);
      api.record('stack', high);
      api.sound.note(high % 15);
      api.win(P() * (4 + high) * pays('h_view') * (clean ? 2 : 1) * api.mult(), a + (b - a) / 2, y, clean);
      nextBlock();
    },
    draw(g) {
      const y = i => H - 30 - (i + 1) * BH + cam;
      if (look.n) {
        LOUD.stackAir(g, W, H, performance.now(), cam);
        tower.forEach((t, i) => { if (y(i) < H + 40) LOUD.stackBlock(g, t.x, y(i), t.w, BH, i, 1, i < tower.length - 1 ? 0.16 : 0, t); });
        const ring = (performance.now() - ringAt) / 550; if (ring < 1 && tower.length > 1) { const t = tower.at(-1); LOUD.stackRing(g, t.x, y(tower.length - 1), t.w, BH, ring); LOUD.stackBlock(g, t.x, y(tower.length - 1), t.w, BH, tower.length - 1, 1, 0, t); }
        for (const c of scraps) LOUD.stackBlock(g, c.x, c.y, c.w, BH, c.layer, 0.6, 0, c);
        LOUD.stackBlock(g, cur.x, y(tower.length), cur.w, BH, tower.length, 1, 0, cur); hat(g, cur.x + cur.w / 2 + (LOUD.DEEP || 0) / 4, y(tower.length) + 7, Math.min(26, cur.w / 2));
        if (tower.length > 1) digit(g, tower.length - 1, W / 2, 62, 58, '#fff');
        return;
      }
      if (look.plain) {
        g.fillStyle = '#777';
        for (let i = 0; y(i) > -BH; i++) {
          const len = i % 5 ? 6 : 14;
          g.fillRect(0, y(i) + BH, len, 2); g.fillRect(W - len, y(i) + BH, len, 2);
        }
        g.fillRect(0, y(0) + BH, W, 2);
      }
      tower.forEach((t, i) => {
        if (y(i) > H + 40) return;
        block(g, t.x, y(i), t.w, BH - 2, 0, i === tower.length - 1 ? '#fff' : mix(['#ffb18a', '#ffd9c4', '#ff8f57'][i % 3], Math.max(60, 190 - (tower.length - i) * 16)));
      });
      for (const c of scraps) block(g, c.x, c.y, c.w, BH - 2, 0, 'rgba(255,255,255,.4)');
      const top = y(tower.length);
      block(g, cur.x, top, cur.w, BH - 2, 0, look.plain ? '#fff' : ACCENT.stack);
      if (look.plain && cur.w > 6) {
        g.save(); g.beginPath(); g.rect(cur.x + 2, top + 2, cur.w - 4, BH - 6); g.clip();
        g.strokeStyle = '#333'; g.lineWidth = 6; g.beginPath();
        for (let x = cur.x; x < cur.x + cur.w + BH; x += 14) { g.moveTo(x, top); g.lineTo(x - BH, top + BH); }
        g.stroke(); g.restore();
      }
      hat(g, cur.x + cur.w / 2, y(tower.length) + 20, Math.min(26, cur.w / 2));
      if (tower.length > 1) digit(g, tower.length - 1, W / 2, 52, 44, look.plain ? '#fff' : 'rgba(255,255,255,.55)');
    },
  };

  // ---- snake: the button eats ----
  let seats, body, dir, queue, food, clock, was, tail, cols, rows, cell, ox, oy, sx, sy;
  const grid = keep => {                             // `keep`: the same squares, made to fit
    if (keep) cell = Math.min(40, Math.floor(Math.min((W - 6) / cols, (H - 6) / rows)));
    else { cell = Math.max(26, Math.min(40, Math.floor(W / 11))); cols = Math.max(6, Math.floor((W - 12) / cell)); rows = Math.max(6, Math.floor((H - 12) / cell)); }
    ox = (W - cols * cell) / 2; oy = (H - rows * cell) / 2;
  };
  const place = () => {
    do food = { x: Math.floor(rnd() * cols), y: Math.floor(rnd() * rows), n: 1 + Math.floor(rnd() * 9) };
    while (seats.has(food.y * cols + food.x) || body.some(b => b.x === food.x && b.y === food.y));
  };
  const steer = (dx, dy) => {
    const from = queue.at(-1) || dir;
    if ((dx && from.x) || (dy && from.y)) return;   // same line: nothing to turn
    if (queue.length < 2) queue.push({ x: dx, y: dy });
  };
  const snake = {
    hint: 'swipe to turn',
    back() { clock = -0.6; },
    fit() { if (!body) return this.enter(); grid(true); if (cell < 16 && !api.squeezed) this.enter(); },
    enter() {
      grid();
      const y = rows >> 1;
      seats = tables(api.s.best.snake >= 9 && rnd() < .55 && furniture[Math.floor(rnd() * furniture.length)], cols, rows);
      body = [{ x: 3, y }, { x: 2, y }, { x: 1, y }];
      dir = { x: 1, y: 0 }; queue = []; clock = 0; tail = own('n_tail'); was = api.s.best.snake || 0; place();
    },
    tick(dt) {
      clock += dt;
      const pace = Math.max(0.09, 0.19 - body.length * 0.003) + 0.014 * own('n_slow');
      if (clock < pace) return;
      clock = 0;
      dir = queue.shift() || dir;
      const head = { x: (body[0].x + dir.x + cols) % cols, y: (body[0].y + dir.y + rows) % rows };
      if (seats.has(head.y * cols + head.x)) {
        api.sound.thud(); api.streak = 0;
        api.say(body.length + ' long. hit a table');
        return this.enter();
      }
      const ate = Math.max(Math.abs(head.x - food.x), Math.abs(head.y - food.y)) <= (own('n_lick') ? 1 : 0);
      const long = body.length;
      if (!ate) body.pop();
      const bit = body.findIndex(b => b.x === head.x && b.y === head.y);
      if (bit > 2 && tail) { tail = 0; body.length = bit; api.sound.thud(); api.say('tail off, still in play'); }
      else if (bit >= 0) {
        api.tally?.('bite');
        api.say(long > was ? `${long} long. your best` : `${long} long`);
        api.sound.thud(); api.streak = 0;
        return this.enter();
      }
      body.unshift(head);
      if (ate) {
        api.streak++;
        api.record('snake', body.length);
        api.sound.note(food.n);
        api.win(P() * food.n * (3 + body.length * 0.5) * pays('n_pay') * api.mult(), ox + (head.x + .5) * cell, oy + head.y * cell, food.n > 6);
        if (body.length + seats.size >= cols * rows) return this.enter();
        place();
      }
    },
    down(x, y) { sx = x; sy = y; },
    move(x, y) {
      const dx = x - sx, dy = y - sy;
      if (Math.hypot(dx, dy) < 18) return;
      if (Math.abs(dx) > Math.abs(dy)) steer(Math.sign(dx), 0); else steer(0, Math.sign(dy));
      sx = x; sy = y;
    },
    turn(dx, dy) { steer(dx, dy); },
    bot() {                                            // shortest way to the food that is clear right now
      if (queue.length) return;
      const id = p => p.y * cols + p.x, wall = new Set(body.slice(0, Math.min(12, body.length - 1)).map(id));   // forgets how long it is
      const from = d => ({ x: (body[0].x + d.x + cols) % cols, y: (body[0].y + d.y + rows) % rows });
      const ways = [dir, { x: dir.y, y: dir.x }, { x: -dir.y, y: -dir.x }], seen = new Set([...wall, ...seats]);
      let edge = [], pick;
      for (const d of ways) { const p = from(d); if (!seen.has(id(p))) { seen.add(id(p)); edge.push({ ...p, d }); pick ??= d; } }
      while (edge.length) {
        const hit = edge.find(p => p.x === food.x && p.y === food.y);
        if (hit) { pick = hit.d; break; }
        edge = edge.flatMap(p => [[1, 0], [-1, 0], [0, 1], [0, -1]].flatMap(([a, b]) => {
          const q = { x: (p.x + a + cols) % cols, y: (p.y + b + rows) % rows, d: p.d };
          return seen.has(id(q)) ? [] : (seen.add(id(q)), [q]);
        }));
      }
      if (pick && pick !== dir) steer(pick.x, pick.y);
    },
    draw(g) {
      const close = food.x === body[0].x && food.y === body[0].y - 1;
      const cap = (g, x, y, r) => hat(g, x, y, close ? cell * 0.25 : r);
      if (look.n) {
        // Leave the top row clear of the goal without changing the grid mid-run.
        const top = look.theme === 'dino' ? 0 : 28;
        const size = Math.max(1, Math.min(cell, Math.floor((H - top - 6) / rows)));
        const board = { ox: (W - cols * size) / 2, oy: top + (H - top - rows * size) / 2, cell: size, cols, rows, body, food, dir, cap };
        LOUD.snake(g, board);
        return drawTables(g, seats, board.ox, board.oy, size, cols, true);
      }
      g.fillStyle = 'rgba(255,255,255,.16)';
      for (let i = 0; i <= cols; i++) for (let j = 0; j <= rows; j++) g.fillRect(ox + i * cell - 1, oy + j * cell - 1, 2, 2);
      drawTables(g, seats, ox, oy, cell, cols, false);
      digit(g, food.n, ox + (food.x + .5) * cell, oy + (food.y + .55) * cell, cell * 0.95, look.plain ? '#fff' : ACCENT.snake);
      for (let i = body.length - 1; i >= 0; i--) {
        const b = body[i], pad = i ? 2 : 1, k = cell - pad * 2;
        block(g, ox + b.x * cell + pad, oy + b.y * cell + pad, k, k, i ? 0 : k / 2, i ? mix('#8dffb8', Math.max(80, 200 - i * 9)) : '#fff');
      }
      const hx = ox + (body[0].x + .5) * cell, hy = oy + (body[0].y + .5) * cell;
      g.fillStyle = '#000';
      for (const s of [-1, 1]) {
        g.beginPath();
        g.arc(hx + dir.x * cell * .16 + dir.y * s * cell * .2, hy + dir.y * cell * .16 + dir.x * s * cell * .2, cell * .09, 0, TAU);
        g.fill();
      }
      cap(g, hx, hy, cell * 0.55);
    },
  };

  const more = makeMore(api), dig = makeMine(api), rx = makePills(api), war = makeClash(api), cuts = makeSlice(api), throws = makeFling(api), rods = makePins(api), march = makeBridge(api), bricks = makeBlocks(api), lot = makePark(api), gig = makeGo(api), pit = makeHole(api), table = makePinball(api), cart = makeWheels(api);
  let since = 0;                       // the doctor's own clock, for games it plays at a steady pace
  return {
    games: { tap, beat, catch: fall, stack, snake, ...more.games, ...dig.games, ...rx.games, ...war.games, ...cuts.games, ...throws.games, ...rods.games, ...march.games, ...bricks.games, ...lot.games, ...gig.games, ...pit.games, ...table.games, ...cart.games },
    // A new size restarts only the games whose layout depends on it.
    resize(w, h, mode) {
      const changed = w !== W || h !== H, k = w / W;
      W = w; H = h; more.resize(w, h); dig.resize(w, h); rx.resize(w, h); war.resize(w, h); cuts.resize(w, h); throws.resize(w, h); rods.resize(w, h); march.resize(w, h); bricks.resize(w, h); lot.resize(w, h); gig.resize(w, h); pit.resize(w, h); table.resize(w, h); cart.resize(w, h);
      if (changed && (mode === 'stack' || mode === 'snake')) (mode === 'stack' ? stack : snake).fit(k);
    },
  };
}
