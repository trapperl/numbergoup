// The trophy shelf. Nothing is kept about what you won: it follows from your bests and how often you prestiged. Rules first, then the page.
import * as C from './core.js';
import { bestText } from './report.js';

export const TIERS = ['bronze', 'silver', 'gold'];
// game: [what it takes for bronze, silver, gold], what it is called, what there is to say about it
export const CUPS = {
  tap: [[1000, 10000, 50000], 'the button, in metal', "it doesn't click. we tried"],
  beat: [[40, 120, 300], 'hit record', 'it skips, but on the beat'],
  catch: [[20, 50, 100], 'best hands', 'he dropped it at the ceremony'],
  mine: [[60, 150, 300], 'employee of the hole', 'he was the only one down there'],
  flap: [[10, 30, 75], 'a bird that used to fly', 'weighs nine pounds now'],
  stack: [[10, 25, 50], 'straightest stack', 'the judge brought a level and everything'],
  slice: [[25, 60, 150], 'fruit, do not eat', "my nephew bit one. he's fine, the fruit's got a mark"],
  pins: [[5, 20, 60], 'pulled the right one', "took me eleven tries, don't tell them that"],
  merge: [[4, 6, 7], 'good at addition', "and they said I'd always have a calculator on me"],
  clans: [[10, 40, 150], 'a castle, paid off', 'eleven years early. they sent a pen'],
  hole: [[100, 250, 500], 'hole in one', "wrong sport, but they'd already done the engraving"],
  blocks: [[10, 50, 200], 'the long one', 'turned up the day after I needed it'],
  go: [[3, 10, 40], 'best hair', 'four cans, and she slept standing up'],
  park: [[5, 20, 75], "world's okayest parker", 'it came with the dent'],
  pinball: [[10000, 50000, 200000], 'high score, initials taken', 'the initials were already on it when we got it'],
  wheels: [[3, 10, 30], 'arrived, mostly', 'the arm came in a separate box'],
  bridge: [[4, 10, 25], 'crossed it when we came to it', 'there was a toll'],
  pills: [[2, 6, 15], 'perfect attendance, pharmacy', 'they start on his order when the car pulls in'],
  snake: [[15, 30, 60], 'longest', "nose to tail. it's not a great photo of either"],
  fling: [[5, 20, 75], 'distance, bird', 'landed two yards over. they were nice about it'],
  match: [[20, 75, 250], 'three of a kind', 'has been licked, you can tell'],
};
export const GLOBES = {
  box: ['the tardi-sh', "please don't shake this one"], burrow: ["somebody's front door", 'mind your head on the way out of the gift shop'], wardrobe: ['the back of a closet', 'it was already snowing in there'],
  ship: ['a spaceship door', "you've got to do the noise yourself"], axe: ['a bathroom door', "there's a guy who'll sign it if you ask through the hole"], raft: ['a door, at sea', 'says on the bottom not to get it wet'],
  stone: ['a wall, until you push it', 'the instructions were a poem'], plain: ['a door', 'they were out of the other ones'], hole: ['a black hole', "don't shake it"],
};
const DOORS = Object.keys(GLOBES), GAMES = Object.keys(CUPS);
export const ACROSS = 10, ORDER = [...GAMES.flatMap(g => TIERS.map((_, t) => `${g}.${t}`)), ...DOORS.map(d => 'globe.' + d), 'cup'];      // how they lie on art/trophies.webp

const mark = (s, g) => g === 'tap' ? s.taps : s.best[g] || 0, text = (g, n) => g === 'tap' ? `${C.fmt(n)} taps` : bestText(g, n);
export const tier = (s, g) => CUPS[g][0].filter(n => mark(s, g) >= n).length - 1;       // -1 is none yet
export const been = s => DOORS.slice(0, s.again);
// Every one you have, each tier on its own.
export const won = s => [...been(s).map(d => 'globe.' + d), ...GAMES.flatMap(g => TIERS.slice(0, tier(s, g) + 1).map((_, t) => `${g}.${t}`))];
export const newShelf = () => ({ seen: {}, told: {} });
export function loadShelf(o) { const k = newShelf(); for (const l of ['seen', 'told']) for (const id of ORDER) if (o?.[l]?.[id]) k[l][id] = 1; return k; }
export const unseen = s => won(s).filter(id => !s.shelf.seen[id]).length;
const nameOf = id => { const [a, b] = id.split('.'); return a === 'globe' ? GLOBES[b][0] : CUPS[a][1]; };
// What there is to say since the last time it was asked, or nothing.
export function news(s) {
  const l = won(s).filter(id => !s.shelf.told[id]); if (!l.length) return ''; const first = !Object.keys(s.shelf.told).length; for (const id of l) s.shelf.told[id] = 1;
  if (l.every(id => id.startsWith('globe'))) return first ? 'you got a souvenir. there\'s a shelf for it on your home screen' : '';      // going through has enough to say already
  const id = l.findLast(id => !id.startsWith('globe')), t = TIERS[id.split('.')[1]];
  return l.length > 2 ? `${l.length} trophies. they're on your home screen` : `${t} trophy: ${nameOf(id)}${first ? ". there's a shelf for it on your home screen" : ''}`;
}

// ---- the page ----
export function makeShelf(el, { state, sound, calm, save, close }) {
  el.innerHTML = `<div class="top"><p><small>the trophy shelf</small><b></b></p><button data-close>close</button></div><div class="case"></div><p class="plate" role="status"><b></b><span></span></p>`;
  const $ = q => el.querySelector(q), put = (e, t) => { if (e.textContent !== t) e.textContent = t; }; let at = '';
  const spot = id => { const i = ORDER.indexOf(id), rows = Math.ceil(ORDER.length / ACROSS); return `background-position:${i % ACROSS / (ACROSS - 1) * 100}% ${Math.floor(i / ACROSS) / (rows - 1) * 100}%`; };
  function shown(s) {
    const next = DOORS[s.again], globes = [...been(s).map(d => ['globe.' + d, true]), ...(next && next !== 'hole' ? [['globe.' + next, false]] : [])];         // the last one is not given away
    return [["where you've been", globes], ['what you did there', [['cup', true], ...GAMES.filter(g => C.hasGame(s, g)).map(g => { const t = tier(s, g); return [`${g}.${Math.max(0, t)}`, t >= 0]; })]]];
  }
  const fresh = (s, id) => { const [g, t] = id.split('.'); return g === 'cup' ? false : g === 'globe' ? !s.shelf.seen[id] : TIERS.slice(0, +t + 1).some((_, k) => !s.shelf.seen[`${g}.${k}`]); };
  function draw() {
    const s = state(), n = won(s).length; put($('.top b'), n === 1 ? '1 thing to dust' : `${n} things to dust`);
    $('.case').innerHTML = shown(s).filter(([, l]) => l.length).map(([name, l]) => `<h3>${name}</h3><div class="row">${l.map(([id, have]) => `<button data-id="${id}" class="${have ? '' : 'gap'}${at === id ? ' on' : ''}" aria-label="${have ? id === 'cup' ? 'you were there' : nameOf(id) : 'an empty spot'}"><i style="${spot(id)}"></i>${have && fresh(s, id) ? '<em>new</em>' : ''}</button>`).join('')}${'<u></u>'.repeat((4 - l.length % 4) % 4)}</div>`).join('');
  }
  function plate(a, b) { put($('.plate b'), a); put($('.plate span'), b); }
  function look(id, b) {
    const s = state(), [g, k] = id.split('.'), have = !b.classList.contains('gap'); at = id; if (have) sound.coin(); else sound.click(0.25);
    if (g === 'cup') plate('you were there', 'everybody got one');
    else if (g === 'globe') { const n = k === 'hole' ? s.again - DOORS.length + 1 : 1; plate(have ? GLOBES[k][0] + (n > 1 ? `, ×${n}` : '') : 'an empty spot', have ? GLOBES[k][1] : 'you bring one back every time you prestige'); }
    else { const [need, name, line] = CUPS[g], t = tier(s, g), far = need[t + 1]; plate(have ? `${name}, ${TIERS[t]}` : 'an empty spot', `${have ? `${line}. ` : ''}${far ? `${TIERS[t + 1]} in ${g} takes ${text(g, far)}${mark(s, g) ? `. you got ${text(g, mark(s, g))}` : ''}` : `your best is ${text(g, mark(s, g))}`}`); }
    let was = false; if (have && g !== 'cup') for (const x of g === 'globe' ? [id] : TIERS.slice(0, +k + 1).map((_, t) => `${g}.${t}`)) if (!s.shelf.seen[x]) { s.shelf.seen[x] = 1; was = true; } if (was) save(); draw();
    if (!calm && have) el.querySelector(`[data-id="${id}"] i`).animate(g === 'globe' ? [{}, { transform: 'rotate(-9deg)' }, { transform: 'rotate(8deg)' }, { transform: 'rotate(-5deg)' }, {}] : [{}, { transform: 'translateY(-9px) scale(1.06)' }, {}], { duration: g === 'globe' ? 520 : 260, easing: 'ease-out' });
    el.querySelector(`[data-id="${id}"]`).focus({ preventScroll: true });
  }
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('close' in b.dataset) return close(); if (b.dataset.id) look(b.dataset.id, b); };
  return { draw, show() { at = ''; plate('souvenirs, mostly', 'pick one up'); el.scrollTop = 0; draw(); } };
}
