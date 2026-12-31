// Things from one game, passing through another. Nothing announces them and nothing explains them.
// Touching one never takes the touch away from the game underneath.
import { power } from './core.js';
import { look } from './look.js';
import { want, put } from './art.js';
import { loop } from './loops.js';
import { reduced } from './motion.js';
const rnd = Math.random, TAU = Math.PI * 2;
const wrap = (n, count) => (n % count + count) % count;
// Lower the head through four poses and come back to double support.
function dip(phase) {
  const n = Math.round(4 * Math.sin(Math.PI * (phase % 1)));
  return n ? 7 + n : 0;
}
// home: the skin it lives in, where it would not be strange. pics: its poses, on the sheet art/go_by.webp.
export const GUESTS = {
  printer: { home: 'biz', pics: ['printer0', 'printer1'] },
  chair: { home: 'biz', pics: [0, 1, 2, 3, 4, 5, 6, 7].map(i => 'chair' + i) },
  moth: { home: 'study', pics: ['moth0', 'moth1'] },
  fin: { home: 'fish', pics: ['fin0', 'fin1'] },
  tire: { home: 'drift', pics: ['tire0'] },
  goat: { pics: ['goat0', 'goat1', 'goat2'] },
  gnome: { pics: ['gnome0'] },
  vacuum: { pics: ['vacuum0'] },
  ufo: { pics: ['ufo0'] },
  pigeon: { pics: ['pigeon0', 'pigeon1', 'pigeon2'] },
};
export const FROM = 3000;                                    // the number it starts at: after the first few surprises
export const nextGuest = r => 80 + r * 150;                  // seconds of playing
export const pickGuest = (last, theme, r) => { const l = Object.keys(GUESTS).filter(k => k !== last && (!GUESTS[k].home || GUESTS[k].home !== theme)); return l[Math.floor(r * l.length)]; };
export function makeWander(api) {
  let v = null, wait = nextGuest(rnd()), last = '', W = 360, H = 400, mode = '', bits = [], eaten = null, gnome = null;
  const hats = () => [...document.querySelectorAll('#pad .hats img')];
  const gift = (x, y, n = 25) => api.gift(power(api.s) * n, x, y, false), low = size => H - size * 0.42;
  const paper = (n, x, y) => { for (let i = 0; i < n; i++) bits.push({ x, y, vx: (rnd() - 0.5) * 220, vy: -60 - rnd() * 240, a: rnd() * TAU, s: (rnd() - 0.5) * 7, t: 0 }); };
  function start(kind) {
    const dir = rnd() < 0.5 ? 1 : -1; last = kind; v = { kind, dir, t: 0, x: dir > 0 ? -50 : W + 50, y: 0, hit: 0, size: 78, on: mode };
    if (kind === 'moth') { v.size = 58; v.y = H * 0.2; v.eat = 0; v.land = null; }
    if (kind === 'ufo') { v.y = H * 0.16; v.stop = W * (0.25 + rnd() * 0.5); v.size = 96; v.got = 0; }
    if (kind === 'gnome') { v.x = W - 34; v.stay = 0; v.size = 58; gnome = v; }
    if (kind === 'goat') v.stop = W * (0.3 + rnd() * 0.4);
  }
  const mend = () => { for (const im of eaten || []) { im.style.maskImage = ''; im.style.webkitMaskImage = ''; } eaten = null; };
  const over = () => { mend(); v = null; gnome = null; wait = nextGuest(rnd()); };
  // Round bites, from the top corner in. `n` is how many so far.
  const BITES = [[78, 20, 13], [64, 14, 12], [84, 38, 13], [52, 24, 13], [70, 44, 13], [38, 18, 12], [54, 48, 14], [34, 38, 13], [86, 58, 12], [22, 28, 12], [40, 58, 13], [66, 64, 13], [18, 50, 13], [28, 68, 14], [50, 74, 14], [78, 78, 14], [10, 72, 12]];
  function bite(im, n) {
    const m = BITES.slice(0, n).map(([x, y, r]) => `radial-gradient(circle at ${x}% ${y}%, transparent ${r}%, #000 ${r + 0.8}%)`).join(',');
    if (im.dataset.ate === m && im.style.maskImage) return; im.dataset.ate = m; im.style.webkitMaskImage = im.style.maskImage = m; im.style.maskComposite = 'intersect'; im.style.webkitMaskComposite = 'source-in';
  }
  const STEP = {
    printer(dt) { if (v.hit) { if (v.hit < 2.2) { if (rnd() < dt * 9) paper(1, v.x, v.y - 14); return; } } v.x += v.dir * 46 * dt; if (!v.hit && rnd() < dt * 0.7) paper(1, v.x - v.dir * 24, v.y); },
    chair(dt) { v.go = Math.max(v.go ?? 120, 30); v.go -= dt * 14; v.x += v.dir * v.go * dt; v.turn = (v.turn || 0) + dt * (v.go / 22 + (v.hit ? 26 / (1 + v.hit * 2) : 0)); },
    fin(dt) { if (v.hit && v.hit < 2.4) return; v.x += v.dir * 58 * dt; },
    tire(dt) { v.x += v.dir * (v.hit ? 420 : 120) * dt; v.roll = (v.roll || 0) + v.dir * (v.hit ? 420 : 120) * dt / (v.size * 0.86 * 0.882 / 2.35); },
    goat(dt) { const there = v.dir > 0 ? v.x >= v.stop : v.x <= v.stop; if (there && (v.rest = (v.rest || 0) + dt) < 4 && !v.hit) return; v.x += v.dir * (v.hit ? 170 : 42) * dt; },
    pigeon(dt) { v.beat = (v.beat || 0) + dt; if (v.hit) { v.x += v.dir * 190 * dt; v.fly = (v.fly || 0) + 230 * dt; return; } const c = v.beat % 3.4; v.x += v.dir * 48 * Math.max(0, Math.min(c, 2.2) - Math.max(0, c - dt)); },
    vacuum(dt) { v.x += v.dir * 62 * dt; if (v.hit && !v.back) { v.back = true; v.dir *= -1; } },
    ufo(dt) { const near = Math.abs(v.x - v.stop) < 6; if (near && v.got < 3.6 && !v.hit) { v.got += dt; return; } v.x += v.dir * (v.got ? 260 : 90) * dt; if (v.got) v.y -= 130 * dt; },
    gnome(dt) { v.stay += dt; if (v.on !== mode) { v.on = mode; v.times = (v.times || 0) + 1; v.x = v.x > W / 2 ? 34 : W - 34; v.size += 16; if (v.times > 4) over(); } else if (v.stay > 150) v.x += 9999; },
    moth(dt) {
      v.flap = (v.flap || 0) + dt * (v.land && !v.hit ? 6 : 32);
      const l = mode === 'tap' && !document.body.dataset.event ? hats() : [], fx = document.getElementById('fx').getBoundingClientRect();
      if (v.hit) { v.x += v.dir * 150 * dt; v.y -= 110 * dt; if (v.hit > 0.7) mend(); return; }
      if (l.length && v.t < 40) {
        const im = l[0], r = im.getBoundingClientRect(), flip = document.body.classList.contains('mirror'), cx = r.left + r.width / 2, tx = (flip ? fx.right - cx : cx - fx.left) + r.width * 0.12, ty = r.top + r.height * 0.42 - fx.top, d = Math.hypot(tx - v.x, ty - v.y);
        if (d > 5) { const k = Math.min(d, 130 * dt); v.x += (tx - v.x) / d * k; v.y += (ty - v.y) / d * k; v.land = false; } else { v.land = true; v.eat += dt; eaten = l; for (const q of l) bite(q, Math.min(BITES.length, Math.floor(v.eat / 1.1))); if (Math.floor(v.eat * 1.6) !== v.chew) { v.chew = Math.floor(v.eat * 1.6); if (v.eat < 19) api.sound.crumb(); } }
      } else { v.land = false; if (eaten) mend(); v.x += v.dir * 60 * dt; v.y = H * 0.25 + Math.sin(v.t * 1.7) * H * 0.1; }
    },
  };
  // Same camera and center as go_by. Only the extra transparent border
  // changes the destination rectangle. A null frame selects a special still.
  function pic(g, still, index, y = v.y, size = v.size, flip = 1, angle = 0) {
    const im = index !== null && loop('visitor', 'by_' + v.kind);
    if (!im && !want('go_by')) return false;
    g.save(); g.translate(v.x, y); g.scale(flip, 1);
    if (im) {
      const w = im.naturalWidth / 6, d = size * 1.08, i = wrap(index, 12);
      // The tread follows distance even between the twelve rendered angles.
      g.rotate(v.kind === 'tire' ? angle - index * TAU / 12 : angle);
      g.drawImage(im, i % 6 * w, Math.floor(i / 6) * w, w, w, -d / 2, -d / 2, d, d);
    } else {
      if (!reduced()) g.rotate(angle);
      put(g, 'go_by_' + still, 0, 0, size);
    }
    g.restore();
    return !!im;
  }
  const DRAW = {
    printer(g) {
      const jam = v.hit && v.hit < 2.2;
      if (jam && !reduced()) {
        g.save(); g.translate(Math.sin(v.t * 60) * 2, 0);
        pic(g, 'printer1', null); g.restore();
      } else pic(g, jam ? 'printer1' : 'printer0', jam ? null : Math.floor(v.t * 13));
    },
    chair(g) { pic(g, 'chair0', Math.floor((v.turn || 0) * 1.5)); },
    fin(g) {
      const up = v.hit && v.hit < 2.4; if (up) { const k = Math.min(1, v.hit * 5, (2.4 - v.hit) * 5); g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip(); pic(g, 'fin1', null, H + v.size * 0.4 * (1 - 2 * k), v.size * 1.1); g.restore(); } else pic(g, 'fin0', Math.floor(v.t * 12), H - 14, v.size, -v.dir);
    },
    tire(g) {
      const a = v.roll || 0;
      pic(g, 'tire0', Math.round(a * 12 / TAU), v.y, v.size * 0.86, 1, a);
    },
    goat(g) {
      const grazing = v.rest > 0 && v.rest < 4 && !v.hit;
      const stride = v.size * 1.1 * 0.88 / 2.35;
      const walk = wrap(Math.round((v.x - v.stop) * v.dir * 8 / stride), 8);
      pic(g, grazing ? 'goat2' : 'goat0', grazing ? dip(v.rest * 0.75) : walk, v.y, v.size * 1.1, v.dir);
    },
    pigeon(g) {
      const c = (v.beat || 0) % 3.4, peck = !v.hit && c > 2.2;
      const walk = wrap(Math.round(c * 32 / 2.2), 8);
      pic(g, peck ? 'pigeon2' : 'pigeon0', v.hit ? 0 : peck ? dip((c - 2.2) / 0.6) : walk,
        v.y + 6 - (v.fly || 0), v.size * 0.72, v.dir, v.hit ? -0.35 : 0);
    },
    vacuum(g) {
      if (pic(g, 'vacuum0', Math.floor(v.t * 9), v.y, v.size * 1.1, v.dir)) return;
      if (want('hd/pet_cat')) { g.save(); g.translate(v.x, v.y - v.size * 0.14); g.scale(v.dir, 1); put(g, 'hd/pet_cat', 0, 0, v.size * 0.78); g.restore(); }
    },
    ufo(g) {
      if (v.got > 0 && v.got < 3.6 && !v.hit) {
        const a = Math.min(1, v.got * 3, (3.6 - v.got) * 3), s = g.createLinearGradient(0, v.y, 0, H); s.addColorStop(0, `rgba(217,255,176,${0.55 * a})`); s.addColorStop(1, 'rgba(217,255,176,0)'); g.fillStyle = s; g.beginPath(); g.moveTo(v.x - 12, v.y + 8); g.lineTo(v.x + 12, v.y + 8); g.lineTo(v.x + 46, H); g.lineTo(v.x - 46, H); g.fill();
        const k = Math.max(0, v.got - 0.5) / 3.1; if (want('hd/hat_cowboy_cow')) { g.save(); g.translate(v.x + Math.sin(v.t * 3) * 5, H - 30 + (v.y + 20 - H + 30) * k * k); g.rotate(Math.sin(v.t * 2.2) * 0.4); put(g, 'hd/hat_cowboy_cow', 0, 0, 92 * (1 - k * 0.75)); g.restore(); }
      }
      pic(g, 'ufo0', Math.floor(v.t * 11), v.y, v.size, 1, v.hit && !reduced() ? Math.sin(v.t * 18) * 0.2 : 0);
    },
    gnome(g) {
      const i = v.hit && v.hit < 1 ? Math.floor(v.hit * 12) : null;
      pic(g, 'gnome0', i, H - v.size * 0.46, v.size, v.x > W / 2 ? 1 : -1);
    },
    moth(g) {
      pic(g, 'moth0', Math.floor(v.flap || 0), v.y + (v.land || reduced() ? 0 : Math.sin(v.t * 9) * 5));
    },
  };
  const POKED = { printer: () => api.sound.crumb(), chair: () => api.sound.woosh(), tire: () => api.sound.woosh(), goat: () => api.sound.bleat(), pigeon: () => api.sound.woosh(), gnome: () => api.sound.thud(), moth: () => api.sound.woosh(), fin: () => api.sound.pop(), vacuum: () => api.sound.thud(), ufo: () => api.sound.woosh() };
  return {
    get kind() { return v?.kind || ''; }, get at() { return v && [v.x, v.y]; },
    start: k => { mend(); start(k); },
    reset: over,
    tick(dt, w, h, m) {
      W = w; H = h; mode = m;
      if (!v) { if (api.s.total >= FROM && (wait -= dt) <= 0) { const k = pickGuest(last, look.theme, rnd()); if (want('go_by')) start(k); else { wait = 0.5; last = ''; } } } else {
        v.t += dt; if (v.hit) v.hit += dt; if (!['moth', 'ufo', 'gnome', 'fin'].includes(v.kind)) v.y = low(v.size); if (v.kind === 'fin') v.y = H - 24;
        STEP[v.kind](dt); if (v && (v.x < -70 || v.x > W + 70 || v.y < -90)) over();
      }
      for (const b of bits) { b.t += dt; b.vy += 420 * dt; b.vx *= 1 - dt; b.x += b.vx * dt; b.y = Math.min(H - 5, b.y + b.vy * dt); if (b.y < H - 6) b.a += b.s * dt; else b.vx = 0; } bits = bits.filter(b => b.t < 4);
    },
    draw(g) {
      for (const b of bits) { g.save(); g.globalAlpha = Math.min(1, (4 - b.t) * 2); g.translate(b.x, b.y); g.rotate(b.a); g.fillStyle = '#fff'; g.fillRect(-9, -12, 18, 24); g.fillStyle = '#9aa0ac'; for (let i = 0; i < 4; i++) g.fillRect(-6, -8 + i * 4, i === 3 ? 7 : 12, 1.4); g.restore(); }
      if (v) DRAW[v.kind](g);
    },
    poke(x, y) {                                           // true if it was there. Whatever is under it still gets the touch
      if (!v || v.hit && v.kind !== 'gnome' || Math.hypot(x - v.x, y - (v.kind === 'gnome' ? H - v.size * 0.46 : v.y)) > 40) return false;
      const first = !v.hit; if (first || v.hit >= 1) v.hit = 0.001; POKED[v.kind](); if (v.kind === 'printer') paper(9, v.x, v.y); if (first) gift(v.x, v.y - 30); return true;
    },
  };
}
