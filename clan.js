// The rules of cash of clans: your village, battles, and the people, none of whom exist. No drawing, no DOM.
import { TALK } from './words.js';
export const N = 6;                        // the village is N by N squares
const rnd = Math.random, pick = a => a[Math.floor(rnd() * a.length)];

export const KIND = {
  hall: { name: 'the hall', does: 'the higher it is, the more you can build', base: 30e6, hp: 520, secs: 60 },
  pump: { name: 'a number pump', does: 'fills up with number. tap it to collect', base: 3e6, hp: 210, secs: 25 },
  cannon: { name: 'a cannon', does: 'shoots at visitors', base: 5e6, hp: 240, secs: 30 },
  wall: { name: 'a wall', does: 'blocks attackers except sevens', base: 0.4e6, hp: 170, secs: 0 },
  camp: { name: 'a camp', does: 'room for more digits in your army', base: 8e6, hp: 210, secs: 30 },
};
export const BUILDERS = 2, FULL = 900, TOP = 8;       // builders; seconds until a pump is full; highest hall
export const HOURS = 240;                             // how much faster the clocks run than they claim
// One building: k kind, x, y, l level (0 is not there yet), t seconds of building left, p seconds of number inside.
export const newClan = () => ({ lvl: 1, plot: 0, raided: 45, b: [
  { k: 'hall', x: 2, y: 2, l: 1, t: 0, p: 0 }, { k: 'pump', x: 3, y: 3, l: 1, t: 0, p: 20 }, { k: 'cannon', x: 3, y: 1, l: 1, t: 0, p: 0 }, { k: 'camp', x: 1, y: 3, l: 1, t: 0, p: 0 }] });
export function loadClan(o) {
  const c = newClan(), num = (v, most) => (Number.isFinite(v) && v > 0 ? Math.min(v, most) : 0);
  if (!o || !Array.isArray(o.b)) return c;
  const b = [];
  for (const i of o.b) {
    if (!i || typeof i.k !== 'string' || !Object.hasOwn(KIND, i.k) || !Number.isInteger(i.x) || !Number.isInteger(i.y) || i.x < 0 || i.y < 0 || i.x >= N || i.y >= N) continue;
    if (b.some(j => j.x === i.x && j.y === i.y) || (i.k === 'hall' && b.some(j => j.k === 'hall'))) continue;
    b.push({ k: i.k, x: i.x, y: i.y, l: Math.floor(num(i.l, TOP + 1)), t: num(i.t, 9999), p: num(i.p, FULL) });
  }
  if (b.some(i => i.k === 'hall' && i.l > 0)) c.b = b;
  c.lvl = Math.max(1, Math.floor(num(o.lvl, 40))); c.plot = Math.floor(num(o.plot, 999)); if (Number.isFinite(o.raided)) c.raided = num(o.raided, 200);
  return c;
}

export const hall = c => c.b.find(b => b.k === 'hall').l;
export const count = (c, k) => c.b.filter(b => b.k === k).length;
export const room = (c, k) => { const h = hall(c); return { hall: 1, pump: Math.min(6, 1 + h), cannon: Math.min(5, h), camp: Math.min(3, 1 + Math.floor(h / 3)), wall: Math.min(18, 4 + 3 * h) }[k]; };
export const at = (c, x, y) => c.b.find(b => b.x === x && b.y === y);
export const busy = c => c.b.filter(b => b.t > 0).length;
export const newPrice = (c, k) => Math.floor(KIND[k].base * (k === 'wall' ? 1.12 : 1.9) ** Math.max(0, count(c, k) - (k === 'wall' ? 0 : 1)));
export const upPrice = b => Math.floor(KIND[b.k].base * (b.k === 'hall' ? 4 : 2.8) ** b.l);
// Why something cannot be done, or '' if it can. Money is up to whoever asks.
export const whyNot = (c, k) => count(c, k) >= room(c, k) ? 'needs a higher hall' : KIND[k].secs && busy(c) >= BUILDERS ? 'both builders are busy' : '';
export const whyNotUp = (c, b) => b.k === 'hall' ? b.l >= TOP ? 'as high as it goes' : busy(c) >= BUILDERS ? 'both builders are busy' : ''
  : b.l > hall(c) ? 'needs a higher hall' : KIND[b.k].secs && busy(c) >= BUILDERS ? 'both builders are busy' : '';
export function build(c, k, x, y) {
  if (whyNot(c, k) || at(c, x, y)) return null;
  const secs = KIND[k].secs / 2, b = { k, x, y, l: secs ? 0 : 1, t: secs, p: 0 };
  c.b.push(b); return b;
}
export function upgrade(c, b) {
  if (b.t > 0 || whyNotUp(c, b)) return false;
  const secs = KIND[b.k].secs * (1 + 0.35 * b.l);
  if (KIND[b.k].secs) b.t = secs; else b.l++;
  return true;
}
// Time goes by, here or elsewhere. Returns what got finished.
export function clanTime(c, dt, quick = 1) {
  const done = [];
  for (const b of c.b) {
    if (b.k === 'pump' && b.l) b.p = Math.min(FULL, b.p + dt);
    if (b.t > 0 && (b.t -= dt * quick) <= 0) { b.t = 0; b.l++; done.push(b); }
  }
  return done;
}
export const pumps = b => b.p * 2 * b.l;              // what is in a pump, in taps
export const clock = secs => { const m = Math.ceil(secs * HOURS / 60); return m >= 60 ? `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m` : `${m}m`; };

// ---- battles ----
// Soldiers are digits, and each takes up as much of the army as it says.
export const TROOP = { 1: { hp: 24, hit: 9, speed: 1.7 }, 7: { hp: 120, hit: 42, speed: 1.9, jumps: true }, 9: { hp: 330, hit: 62, speed: 0.8, likes: 'cannon' } };
export const army = (c, bunks = 0) => 14 + 4 * bunks + c.b.reduce((n, b) => n + (b.k === 'camp' && b.l ? 6 + 4 * b.l : 0), 0);
export const might = h => 1 + 0.3 * (h - 1);
const grown = l => 1 + 0.35 * (l - 1);

export const NAMES = ['xX_number_Xx', 'dave (47)', 'definitely_real_player', 'your_dentist', 'user_48213', 'NumberLord', 'linda', 'a normal human', 'kevin2', 'kevin3', 'mom??', 'not_a_bot_7', 'Sir Digits', 'greg from work', 'last_seen_today', '[name]'];
export function stranger(lvl) {
  const spots = [], b = [], h = Math.min(TOP, 1 + Math.floor(lvl / 3)), grade = () => Math.max(1, Math.min(h + 1, Math.round(0.8 + lvl * 0.25 * (0.6 + rnd() * 0.8))));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) spots.push([x, y, Math.max(Math.abs(x - 2.5), Math.abs(y - 2.5)) + rnd() * 1.1]);
  spots.sort((p, q) => p[2] - q[2]);
  const put = (k, n) => { while (n-- > 0 && spots.length) { const [x, y] = spots.shift(); b.push({ k, x, y, l: k === 'hall' ? h : grade(), t: 0, p: 0 }); } };
  put('hall', 1); put('cannon', Math.min(5, 1 + Math.floor(lvl / 4))); put('pump', Math.min(6, 2 + Math.floor(lvl / 2))); put('camp', 1 + (lvl > 4)); put('wall', Math.min(14, 2 + lvl));
  return { name: pick(NAMES), lvl, b };
}
// `force` makes the soldiers stronger. Things happen in `log`: { what: 'fell' | 'shot' | 'died' | 'hit', ... }.
export function battle(buildings, force = 1) {
  const homes = buildings.filter(b => b.l > 0).map(b => { const hp = KIND[b.k].hp * grown(b.l); return { k: b.k, x: b.x + 0.5, y: b.y + 0.5, l: b.l, hp, full: hp, wait: rnd() * 0.7, src: b }; });
  const worth = homes.filter(h => h.k !== 'wall');
  const f = {
    homes, men: [], log: [], time: 0,
    get left() { return worth.filter(h => h.hp > 0).length; },
    get part() { return 1 - f.left / worth.length; },
    get stars() { return (f.part >= 0.5) + (worth.find(h => h.k === 'hall').hp <= 0) + (f.left === 0); },
    // Everyone comes in from outside: the nearest edge to where you point.
    send(n, x, y) {
      const d = [x, N - x, y, N - y], m = Math.min(...d), t = TROOP[n], lim = v => Math.max(0, Math.min(N, v));
      f.men.push({ n: +n, x: m === d[0] ? -0.3 : m === d[1] ? N + 0.3 : lim(x), y: m === d[0] || m === d[1] ? lim(y) : m === d[2] ? -0.3 : N + 0.3, hp: t.hp * force, full: t.hp * force, wait: 0, aim: null, bob: rnd() * 6 });
    },
    step(dt) {
      f.log = []; f.time += dt;
      const live = homes.filter(h => h.hp > 0), near = (m, list) => list.reduce((a, h) => { const d = Math.hypot(h.x - m.x, h.y - m.y); return !a || d < a.d ? { h, d } : a; }, null)?.h;
      for (const m of f.men) {
        const t = TROOP[m.n];
        m.wait -= dt;
        if (!m.aim || m.aim.hp <= 0) m.aim = near(m, t.likes && live.some(h => h.k === t.likes && h.hp > 0) ? live.filter(h => h.k === t.likes && h.hp > 0) : live.filter(h => h.k !== 'wall' && h.hp > 0));
        if (!m.aim) continue;
        const dx = m.aim.x - m.x, dy = m.aim.y - m.y, d = Math.hypot(dx, dy) || 1, nx = m.x + dx / d * 0.35, ny = m.y + dy / d * 0.35;
        const block = d < 0.8 ? m.aim : live.find(h => h.hp > 0 && (h.k === 'wall' ? !t.jumps : false) && Math.abs(h.x - nx) < 0.5 && Math.abs(h.y - ny) < 0.5);
        if (!block) { m.x += dx / d * t.speed * dt; m.y += dy / d * t.speed * dt; m.bob += dt * 12; }
        else if (m.wait <= 0) {
          m.wait = 0.7; m.bob = 0; block.hp -= t.hit * force;
          f.log.push({ what: 'hit', h: block, m });
          if (block.hp <= 0) f.log.push({ what: 'fell', h: block });
        }
      }
      for (const h of live) if (h.k === 'cannon' && h.hp > 0 && (h.wait -= dt) <= 0) {
        const m = near(h, f.men.filter(m => m.hp > 0));
        if (!m || Math.hypot(m.x - h.x, m.y - h.y) > 2.6) continue;
        h.wait = 0.75; m.hp -= 17 * grown(h.l); f.log.push({ what: 'shot', h, m });
      }
      f.bury();
    },
    bury() { for (const m of f.men) if (m.hp <= 0) f.log.push({ what: 'died', m }); f.men = f.men.filter(m => m.hp > 0); },
  };
  return f;
}
// What a raid pays in taps, if everything falls. A third of it is for stars.
export const loot = lvl => 1500 * (1 + 0.3 * (lvl - 1));

// ---- the people ----
export const CHAT = [...TALK,
  ['dave (47)', 'anyone want to see my walls'], ['kevin2', 'kevin3 is not me'], ['kevin3', 'kevin2 is not me'], ['linda', 'how do i leave the clan'], ['your_dentist', 'you have not been flossing'],
  ['NumberLord', 'i have the biggest number'], ['user_48213', 'hello fellow humans'], ['definitely_real_player', 'i too enjoy tapping'], ['xX_number_Xx', 'im quitting. this game is dead'], ['xX_number_Xx', 'im back'],
  ['dave (47)', 'my wife says hi'], ['dave (47)', 'my wife has joined the clan'], ['greg from work', 'did you finish the report'], ['mom??', 'is this how you text'], ['kevin2', 'who upgraded the hall before the walls'], ['NumberLord', 'skill issue'],
  ['a normal human', 'i ate a food today'], ['last_seen_today', 'last seen today'], ['Sir Digits', 'war at dawn'], ['Sir Digits', 'sorry i slept in'], ['linda', 'i hit the button and it called my son'], ['[name]', 'hi [clan], i am [name]'],
];
export const BEG = [['dave (47)', 'can someone donate a 9'], ['kevin3', 'need a 7 pls'], ['linda', 'what is a 1 and can i have it'], ['xX_number_Xx', 'donate or i quit'], ['mom??', 'can i borrow a number']];
export const THANKS = ['ty', 'legend', 'i needed a bigger one', 'you are my best friend here', 'was that all'];
// One of them works it out, a line at a time, and remembers between visits.
export const PLOT = ['does anyone else not remember signing up', 'what did everybody do before this', 'dave have you ever left the village', 'log off keeps bringing me back', 'says 1 online including me', 'whoever is reading this. hi',
  'you don\'t really need the numbers', 'i\'m ok. kinda like it here', 'anyway. nice walls'];
export const WAKES = 'not_a_bot_7';
export const REVIEW = ['1 star. nothing to take', 'even the welcome mat was bolted down', 'broke in. number still went up', 'would not raid again', 'walls everywhere and no loot. who hurt you'];
export const LOST = ['how did you do that', 'reported', 'my cat was playing', 'lag', 'i was not even trying', 'okay but my walls were nice'];
