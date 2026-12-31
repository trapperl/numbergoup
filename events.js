// Surprises: things that happen on their own, in any game, and only ever help.
// Gifts go through api.gift(amount, x, y); mult() boosts what the player earns.
import { power, rolls, goldPays, nextSurprise, pickSurprise } from './core.js';
import { face, look, plainInk } from './look.js';
import { want, put, glow } from './art.js';

const TAU = Math.PI * 2, rnd = Math.random;
const LASTS = { gold: 7, frenzy: 9, rain: 6, giant: 9, roll: 1.8 };
const TITLE = {
  gold: 'golden one, tap it', frenzy: 'everything ×5', rain: "it's raining numbers",
  giant: 'big button, ×4', roll: 'the number is rolling',
};

export function makeEvents(api) {
  let kind = '', left = 0, wait = nextSurprise(api.s, rnd()), last = '', gold = [], rain = [], sparks = [], pour = 0;
  let W = 360, H = 400;

  const coin = (x, y, v, r) => ({ x, y, y0: y, v, r, t: rnd() * 6 });
  const burst = (x, y, n) => { for (let i = 0; i < n; i++) { const a = rnd() * TAU, v = 80 + rnd() * 320; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, t: 0 }); } };

  function start(k) {
    kind = last = k; left = LASTS[k]; api.s.surprises++;
    if (k === 'gold') { const side = rnd() < 0.5; gold = [coin(side ? -30 : W + 30, H * 0.17, (side ? 1 : -1) * (W + 60) / LASTS.gold, 32)]; }
    if (k === 'rain') { rain = []; pour = 0; }
    api.sound.fanfare();
    api.changed(kind);
  }
  function stop() {
    if (kind === 'roll') {
      const s = api.s;
      api.gift(rolls(s, rnd()), W / 2, 70);
      burst(W / 2, 30, 30); api.sound.coin();
    }
    kind = ''; left = 0; gold = [];
    wait = nextSurprise(api.s, rnd());
    api.changed('');
  }

  return {
    get kind() { return kind; },
    get title() { return look.plain && kind === 'gold' ? 'tap the plus' : TITLE[kind] || ''; },
    mult: () => kind === 'frenzy' ? 5 : kind === 'giant' ? 4 : 1,
    // Changing game keeps a surprise going, unless it needs the big button.
    moved(mode) { if (kind === 'giant' && mode !== 'tap' && mode !== 'beat') stop(); },
    reset() { kind = ''; left = 0; gold = []; rain = []; sparks = []; last = ''; wait = nextSurprise(api.s, rnd()); api.changed(''); },
    tick(dt, w, h) {
      W = w; H = h;
      if (kind) {
        left -= dt;
        if (left <= 0 || (kind === 'gold' && !gold.length)) stop();
      } else if (api.s.total >= 25 && (wait -= dt) <= 0) start(pickSurprise(api.s, last, rnd()));

      for (const c of gold) { c.t += dt; c.x += c.v * dt; c.y = c.y0 + Math.sin(c.t * 3) * H * 0.05; }
      if (kind === 'rain' && left > 1 && (pour -= dt) <= 0) {
        pour = 0.13;
        rain.push({ x: 16 + rnd() * (W - 32), y: -20, v: H * (0.5 + rnd() * 0.4), n: 1 + Math.floor(rnd() * 9) });
      }
      rain = rain.filter(r => {
        if ((r.y += r.v * dt) < H - 12) return true;
        api.gift(power(api.s) * r.n, r.x, H - 12, false);
        return false;
      });
      for (const p of sparks) { p.t += dt * 1.3; p.vy += 700 * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
      sparks = sparks.filter(p => p.t < 1);
    },
    // True when the tap was for a golden button, so the game underneath ignores it.
    down(x, y) {
      const i = gold.findIndex(c => Math.hypot(c.x - x, c.y - y) < c.r + 16);
      if (i < 0) return false;
      const [c] = gold.splice(i, 1); api.tally?.('gold');
      api.gift(power(api.s) * (c.r > 30 ? 60 : 40) * goldPays(api.s), c.x, c.y);
      api.sound.coin(); burst(c.x, c.y, 26);
      if (c.r > 30 && rnd() < 0.35) {        // sometimes it breaks into three
        left = 5;
        for (const k of [-1, 0, 1]) gold.push(coin(Math.max(40, Math.min(W - 40, W / 2 + k * W * 0.3)), H * 0.17, k * 8, 24));
      }
      return true;
    },
    draw(g) {
      const nice = look.n && want('events');
      for (const r of rain) {
        if (nice) { put(g, 'g' + r.n, r.x, r.y, 46); continue; }
        g.fillStyle = plainInk('#ffd400'); g.font = face(26); g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(r.n, r.x, r.y);
      }
      for (const c of gold) {
        if (nice) { const turn = Math.cos(c.t * 2.4); glow(g, c.x, c.y, c.r * 2.1, '255,220,90', 0.7); g.save(); g.translate(c.x, c.y); g.scale(Math.sign(turn) * Math.max(0.28, Math.abs(turn)) * (turn < 0 ? -1 : 1), 1); put(g, 'gcoin', 0, 0, c.r * 2.5); g.restore(); continue; }
        g.fillStyle = plainInk('#ffd400'); g.beginPath(); g.arc(c.x, c.y, c.r, 0, TAU); g.fill();
        g.strokeStyle = '#000'; g.lineWidth = 1.5; g.beginPath(); g.arc(c.x, c.y, c.r * 0.78, 0, TAU); g.stroke();
        g.fillStyle = '#000'; g.fillRect(c.x - c.r * 0.35, c.y - 2, c.r * 0.7, 4); g.fillRect(c.x - 2, c.y - c.r * 0.35, 4, c.r * 0.7);
      }
      for (const p of sparks) {
        g.globalAlpha = 1 - p.t; g.fillStyle = plainInk('#ffd400'); g.fillRect(p.x - 3, p.y - 3, 6, 6);
      }
      g.globalAlpha = 1;
    },
  };
}
