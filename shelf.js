// The trophy shelf. Nothing is kept about what you won: it follows from your bests and how often you prestiged. Rules first, then the page.
import * as C from './core.js';
import { bestText } from './report.js';
import * as D from './deeds.js';

export const TIERS = ['bronze', 'silver', 'gold'];
// game: [what it takes for bronze, silver, gold], what it is called, what there is to say about it
export const CUPS = {
  tap: [[1000, 10000, 50000], 'the button, in metal', "cast from a real button"],
  beat: [[40, 120, 300], 'hit record', 'it skips, but on the beat'],
  catch: [[20, 50, 100], 'best hands', 'he dropped it at the ceremony'],
  mine: [[60, 150, 300], 'employee of the hole', 'he was the only one down there'],
  flap: [[10, 30, 75], 'a bird that used to fly', 'weighs nine pounds now'],
  stack: [[10, 25, 50], 'straightest stack', 'the judge brought a level and everything'],
  slice: [[25, 60, 150], 'fruit, do not eat', "my nephew bit one. he's fine, the fruit's got a mark"],
  pins: [[5, 20, 60], 'pulled the right one', "awarded for outstanding pinmanship"],
  merge: [[4, 6, 7], 'good at addition', "and they said I'd always have a calculator on me"],
  clans: [[10, 40, 150], 'a castle, paid off', 'eleven years early. they sent a pen'],
  hole: [[100, 250, 500], 'hole in one', "wrong sport, but they'd already done the engraving"],
  blocks: [[10, 50, 200], 'the long one', 'turned up the day after I needed it'],
  go: [[3, 10, 40], 'best hair', 'four cans, and she slept standing up'],
  park: [[5, 20, 75], "world's okayest parker", 'it came with the dent'],
  pinball: [[10000, 50000, 200000], 'high score, initials taken', 'AAA wins for the sixth year running'],
  wheels: [[3, 10, 30], 'arrived, mostly', 'paid in full by insurance'],
  bridge: [[4, 10, 25], 'crossed it when we came to it', 'there was a toll'],
  pills: [[2, 6, 15], 'perfect attendance, pharmacy', 'they start on his order when the car pulls in'],
  snake: [[15, 30, 60], 'longest', "panoramic mode required for this snake"],
  fling: [[5, 20, 75], 'distance, bird', 'landed two yards over. they were nice about it'],
  match: [[20, 75, 250], 'three of a kind', 'has been licked, you can tell'],
};
export const GLOBES = {
  box: ['the tardi-sh', "please don't shake this one"], burrow: ["somebody's front door", 'mind your head on the way out of the gift shop'], wardrobe: ['the back of a closet', 'it was already snowing in there'],
  ship: ['a spaceship door', "you've got to do the noise yourself"], axe: ['a bathroom door', "there's a guy who'll sign it if you ask through the hole"], raft: ['a door, at sea', 'says on the bottom not to get it wet'],
  stone: ['a wall, until you push it', 'the instructions were a poem'], plain: ['a door', 'floor model, hinges extra'], hole: ['a black hole', "don't shake it"],
};
const DOORS = Object.keys(GLOBES), GAMES = Object.keys(CUPS);
export const ACROSS = 10, ORDER = [...GAMES.flatMap(g => TIERS.map((_, t) => `${g}.${t}`)), ...DOORS.map(d => 'globe.' + d), 'cup'];      // how they lie on art/trophies.webp

const mark = (s, g) => g === 'tap' ? s.taps : s.best[g] || 0, text = (g, n) => g === 'tap' ? `${C.fmt(n)} ${n === 1 ? 'tap' : 'taps'}` : bestText(g, n);
export const tier = (s, g) => CUPS[g][0].filter(n => mark(s, g) >= n).length - 1;       // -1 is none yet
export const been = s => DOORS.slice(0, s.again);
// Every one you have, each tier on its own.
export const won = s => [...been(s).map(d => 'globe.' + d), ...GAMES.flatMap(g => TIERS.slice(0, tier(s, g) + 1).map((_, t) => `${g}.${t}`))];
export const newShelf = () => ({ seen: {}, told: {}, print: null, held: 0 });
export function loadShelf(o) { const k = newShelf(); for (const l of ['seen', 'told']) for (const id of ORDER) if (o?.[l]?.[id]) k[l][id] = 1; if (Array.isArray(o?.print) && o.print.length === 2 && o.print.every(x => Number.isFinite(x) && x >= 0 && x <= 100)) k.print = o.print; if (Number.isFinite(o?.held) && o.held > 0) k.held = Math.floor(o.held) || 0; return k; }
export const unseen = s => won(s).filter(id => !s.shelf.seen[id]).length;
const nameOf = id => { const [a, b] = id.split('.'); return a === 'globe' ? GLOBES[b][0] : CUPS[a][1]; };
// What there is to say since the last time it was asked, or nothing.
export function news(s) {
  const l = won(s).filter(id => !s.shelf.told[id]); if (!l.length) return ''; const first = !Object.keys(s.shelf.told).length; for (const id of l) s.shelf.told[id] = 1;
  if (l.every(id => id.startsWith('globe'))) return first ? 'you got a souvenir. it\'s on your shelf' : '';      // going through has enough to say already
  const id = l.findLast(id => !id.startsWith('globe')), t = TIERS[id.split('.')[1]];
  return l.length > 2 ? `${l.length} trophies. they're on your home screen` : `${t} trophy: ${nameOf(id)}${first ? ". there's a shelf for it on your home screen" : ''}`;
}

// ---- the page ----
// What the cup says it's for. It's a different one each time.
const CUP = ['everybody got one', 'closest to the pin, including the three people who pulled it', 'first place in the division for people holding the phone this way', 'for service to the town prior to swallowing it', 'perfect attendance at both ends of the bridge', 'awarded for holding the record while we engraved it', 'for getting the whole bus out without waking the guy in the back'];
const THUMB = ([x, y]) => `<svg class="thumb" viewBox="0 0 20 26" style="left:${x}%;top:${y}%" aria-hidden="true"><g fill="none" stroke="#6b4a08" stroke-width="1.1"><path d="M10 9c-2 0-3 1.500-3 4s1 5 3 5 3-2.500 3-5-1-4-3-4zM10 12v4M5 19c-1.500-6-1-13 5-13s6.500 7 5 13M3 17C1.500 9 3 3 10 3s8.500 6 7 14M7 21.500q3 1.500 6 0"/></g></svg>`;
export function makeShelf(el, { state, sound, calm, save, close, icon = () => '', play = () => {} }) {
  el.innerHTML = `<div class="top"><p><small>the trophy shelf</small><b></b></p><button data-close>close</button></div><div class="tabs"><button data-tab="cups">trophies<em hidden></em></button><button data-tab="pins">achievements<em hidden></em></button></div><div class="case"></div><div class="plate" role="status"><p><b></b><em></em></p><span></span><u hidden><i></i></u><button data-play hidden></button></div>`;
  const $ = q => el.querySelector(q), put = (e, t) => { if (e.textContent !== t) e.textContent = t; }; let at = '', tab = 'cups';
  const spot = id => { const i = ORDER.indexOf(id), rows = Math.ceil(ORDER.length / ACROSS); return `background-position:${i % ACROSS / (ACROSS - 1) * 100}% ${Math.floor(i / ACROSS) / (rows - 1) * 100}%`; };
  function shown(s) {
    const next = DOORS[s.again], globes = [...been(s).map(d => ['globe.' + d, true]), ...(next && next !== 'hole' ? [['globe.' + next, false]] : [])];         // the last one is not given away
    return [["where you've been", globes], ['what you did there', [['cup', true], ...GAMES.filter(g => C.hasGame(s, g)).map(g => { const t = tier(s, g); return [`${g}.${Math.max(0, t)}`, t >= 0]; })]]];
  }
  const fresh = (s, id) => { const [g, t] = id.split('.'); return g === 'cup' ? false : g === 'globe' ? !s.shelf.seen[id] : TIERS.slice(0, +t + 1).some((_, k) => !s.shelf.seen[`${g}.${k}`]); };
  const pin = d => { const i = D.ID[d.id].i, rows = Math.ceil(D.DEEDS.length / D.ACROSS); return `background-position:${i % D.ACROSS / (D.ACROSS - 1) * 100}% ${Math.floor(i / D.ACROSS) / (rows - 1) * 100}%`; };
  // Only what you have, newest kind of thing first come. The three at the end have a name and that's all you get.
  function pins(s) {
    put($('.top b'), `${D.count(s)} so far`);
    const l = Object.entries(D.KINDS).map(([k, [name]]) => [name, D.DEEDS.filter(d => d.kind === k && s.deeds.got[d.id])]).filter(x => x[1].length), next = D.hints(s);
    $('.case').innerHTML = l.map(([name, l]) => `<h3>${name}</h3><div class="felt">${l.map(d => `<button data-pin="${d.id}" class="${at === d.id ? 'on' : ''}" aria-label="${d.name}"><i style="${pin(d)}"></i>${s.deeds.seen[d.id] ? '' : '<em>new</em>'}</button>`).join('')}</div>`).join('') + (next.length ? `<h3>you don't have these</h3><ul class="next">${next.map(d => `<li>${d.name}</li>`).join('')}</ul><p class="more">there are others. we're not saying how many</p>` : '');
  }
  function draw() {
    const s = state(), n = won(s).length, cups = tab === 'cups'; put($('.top small'), cups ? 'the trophy shelf' : 'achievements'); put($('.top b'), n === 1 ? '1 thing to dust' : `${n} things to dust`);
    for (const [k, c] of [['cups', unseen(s)], ['pins', D.fresh(s)]]) { const b = $(`[data-tab=${k}]`), e = b.lastChild; b.setAttribute('aria-pressed', tab === k); e.hidden = !c; put(e, String(c)); }
    el.classList.toggle('pins', !cups); if (!cups) return pins(s);
    $('.case').innerHTML = shown(s).filter(([, l]) => l.length).map(([name, l]) => `<h3>${name}</h3><div class="row">${l.map(([id, have]) => `<button data-id="${id}" class="${have ? '' : 'gap'}${at === id ? ' on' : ''}" aria-label="${have ? id === 'cup' ? 'you were there' : nameOf(id) : 'an empty spot'}">${!have && !id.startsWith('globe') ? `<i class="sketch">${icon(id.split('.')[0])}</i>` : `<i style="${spot(id)}">${id === 'cup' && s.shelf.print ? THUMB(s.shelf.print) : ''}</i>`}${id.startsWith('globe') ? '' : `<s>${id === 'cup' ? 'cup' : id.startsWith('tap') ? 'button' : id.split('.')[0]}</s>`}${have && fresh(s, id) ? '<em>new</em>' : ''}</button>`).join('')}${'<u></u>'.repeat((4 - l.length % 4) % 4)}</div>`).join('');
  }
  function plate(a, b, far = '', part = -1, game = '') { put($('.plate b'), a); put($('.plate span'), b); put($('.plate em'), far); $('.plate u').hidden = part < 0; $('.plate i').style.width = Math.min(100, part * 100) + '%'; const p = $('[data-play]'); p.hidden = !game; p.dataset.play = game; put(p, game === 'tap' ? 'go press the button' : `play ${game}`); }
  function look(id, b, e) {
    const s = state(), [g, k] = id.split('.'), have = !b.classList.contains('gap'); at = id; if (have) sound.coin(); else sound.click(0.25);
    if (g === 'cup') { plate('you were there', CUP[s.shelf.held++ % CUP.length]); const r = b.querySelector('i').getBoundingClientRect(); if (e.clientX) s.shelf.print = [Math.max(26, Math.min(74, (e.clientX - r.left) / r.width * 100)), Math.max(26, Math.min(58, (e.clientY - r.top) / r.height * 100))]; save(); }
    else if (g === 'globe') { const n = k === 'hole' ? s.again - DOORS.length + 1 : 1; plate(have ? GLOBES[k][0] + (n > 1 ? `, ×${n}` : '') : 'an empty spot', have ? GLOBES[k][1] : 'you bring one back every time you prestige'); }
    else { const [need, name, line] = CUPS[g], t = tier(s, g), far = need[t + 1]; const had = mark(s, g), says = have ? `${line}. ` : ''; plate(have ? `${name}, ${TIERS[t]}` : `${g === 'tap' ? 'the button' : g}, no trophy yet`, far ? `${says}${TIERS[t + 1]} takes ${text(g, far)}${had ? `. you got ${text(g, had)}` : ''}` : `${says}your best is ${text(g, had)}`, '', far ? had / far : -1, g); }
    let was = false; if (have && g !== 'cup') for (const x of g === 'globe' ? [id] : TIERS.slice(0, +k + 1).map((_, t) => `${g}.${t}`)) if (!s.shelf.seen[x]) { s.shelf.seen[x] = 1; was = true; } if (was) save(); draw();
    if (!calm && have) el.querySelector(`[data-id="${id}"] i`).animate(g === 'globe' ? [{}, { transform: 'rotate(-9deg)' }, { transform: 'rotate(8deg)' }, { transform: 'rotate(-5deg)' }, {}] : [{}, { transform: 'translateY(-9px) scale(1.06)' }, {}], { duration: g === 'globe' ? 520 : 260, easing: 'ease-out' });
    el.querySelector(`[data-id="${id}"]`).focus({ preventScroll: true });
  }
  function hold(id) {
    const s = state(), d = D.ID[id]; at = id; D.bump(s, 'poke'); s.deeds.seen[id] = 1; sound.coin(); save(); plate(d.name, d.how); draw();
    const b = el.querySelector(`[data-pin="${id}"]`); if (!calm) b.firstChild.animate([{}, { transform: 'rotate(-14deg) scale(1.12)' }, { transform: 'rotate(9deg)' }, {}], { duration: 380, easing: 'ease-out' }); b.focus({ preventScroll: true });
  }
  function turn(to) { tab = to; at = ''; el.scrollTop = 0; if (to === 'pins') { D.bump(state(), 'page'); plate('achievements', 'press one to see what you did'); } else plate('souvenirs, mostly', 'pick one up'); draw(); }
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('close' in b.dataset) return close(); if (b.dataset.tab) { sound.click(0.2); return turn(b.dataset.tab); } if (b.dataset.pin) return hold(b.dataset.pin); if (b.dataset.play) return play(b.dataset.play); if (b.dataset.id) look(b.dataset.id, b, e); };
  return { draw, show() { const s = state(); turn(!won(s).length || !unseen(s) && D.fresh(s) ? 'pins' : 'cups'); } };
}
