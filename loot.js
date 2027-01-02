// Loot crates. They fall out while you play; keys are sold separately; no real money goes anywhere. Rules first, no DOM in them, then the page.
import * as C from './core.js';
import { deck } from './words.js';

export const RARITY = ['common', 'rare', 'epic', 'legendary', 'up'];
export const KINDS = {                 // odds in percent, and what one costs: a share of whatever you have. It is only fair
  card: { name: 'the box it came in', desc: 'says FRAGILE under the dent', odds: [74, 20, 5, 0.9, 0.1], share: 0.01, least: 400, falls: 60 },
  wood: { name: 'a proper crate', desc: 'shipping cost more than the lock', odds: [60, 27, 10, 2.7, 0.3], share: 0.02, least: 900, falls: 28 },
  gold: { name: 'the nice one', desc: 'no commons, even the coconut\'s fancy', odds: [0, 50, 36, 12.5, 1.5], share: 0.06, least: 5000, falls: 4 },
  sus: { name: 'this one', desc: 'half junk, half treasure, and it just blinked', odds: [50, 0, 0, 45, 5], share: 0.05, least: 4000, falls: 8 },
};
export const KEY = { share: 0.01, least: 300 }, PITY = 25;      // this many without a legendary and it feels sorry for you
// Any thing comes in any finish. [picture, name, what there is to say about it]
export const THINGS = [
  ['apple', 'apple', 'comes with a sticker you can eat by accident'], ['apple_h', 'half an apple', 'kid said he\'d finish it in the car'], ['bird', 'sling bird', 'return by air mail'], ['bomb', 'bomb', 'do not hold on to this'], ['boulder', 'boulder', 'day one of pushing it'],
  ['bus0', 'bus', 'two more are right behind it'], ['car_red0', 'small car', 'gets 40 miles per fresh set of AAs'], ['car_gold1', 'car, from above', 'the way birds see it'], ['camp', 'circus tent', 'for whatever this is'], ['coco', 'coconut', 'opens with a hammer'], ['coco_h', 'coconut bowl', 'comes with its own soup'],
  ['cookie', 'cookie', 'legally, a button'], ['crate', 'another crate', 'keyhole painted on'], ['donut', 'donut', 'the hole is a separate drop'], ['egg', 'egg', 'packed loose for the ride over'], ['g7', 'the number 7', 'it did what to nine?'], ['g9', 'the number 9', 'seen boarding the 7 at 8'], ['g1', 'the number 1', 'comes with a foam finger'],
  ['gcoin', 'coin', 'worth exactly one coin'], ['ghoul', 'ghoul', 'he is somebody\'s little ghoul'], ['beast', 'beast', 'one eye, and it is on you'], ['h_call', 'call center guy', 'your drop is important to us'], ['h_farm', 'shelf of phones', 'all of them are playing this'], ['h_intern', 'intern', 'please let him out'], ['h_moon', 'the moon', 'the tides are your problem now'], ['h_next', 'portal', 'takes you behind the gift shop'], ['h_land', 'private island', 'tide comes in around four'],
  ['hall', 'town hall', 'closes when my ride gets here'], ['hand', 'glove', 'just the one'], ['hat_chef', 'chef hat', 'yes, chef. sorry, chef'], ['hat_cone', 'traffic cone', 'borrowed from the exit ramp'], ['hat_top', 'top hat', 'the rabbit moved out'], ['hat_prop', 'propeller hat', 'cleared for takeoff. grounded by mom'], ['kiwi', 'kiwi', 'ripe for about ten minutes'], ['kiwi_h', 'cut kiwi', 'looks surprised'], ['lemon', 'lemon', 'fished out of a water pitcher'], ['lemon_h', 'half a lemon', 'half as bitter'],
  ['man', 'worried man', 'he saw the odds'], ['man_win', 'happy man', 'he did not see the odds'], ['melon', 'melon', 'dad knocks on these'], ['melon_h', 'melon slice', 'seeds go in the paper cup'], ['o_bench', 'bench', 'reserved for ron'], ['o_hydrant', 'fire hydrant', 'popular with dogs'], ['o_house', 'starter home', 'you will never see another one at this price'], ['orange', 'orange', 'bought a case from the band kids. still got 39 left'],
  ['pane', 'window', 'close enough'], ['pet_cat', 'cat', 'you did not open the box. the cat let you'], ['pet_clip', 'binder clip', 'it looks like you are gambling. want help?'], ['pet_duck', 'rubber duck', 'same squeak as the door at the laundromat'], ['pet_ghost', 'ghost', 'the crate was its home'], ['pet_rock', 'rock with eyes', 'glued on crooked'], ['pet_snail', 'snail', 'left the factory in 2009'],
  ['pig', 'gnome bank', 'shake for balance'], ['pizza', 'pizza', 'still warm. from what?'], ['plank', 'plank', 'wood flavor'], ['record', 'record', 'plays the sound of a crate opening'], ['rubble', 'gravel', 'it was a castle when we sent it'], ['sling', 'slingshot', 'confiscated twice'], ['sweet5', 'purple candy', 'tastes purple'], ['train0', 'the front of a train', 'the rest is on another track'], ['troop', 'tiny soldier', 'he has questions about the pay'], ['loot_key', 'a key', 'not that kind'],
];
// [name, rarity, what it does to the picture, what it adds]
export const FINISH = [
  ['', 0, '', ''], ['slightly used', 0, 'filter:sepia(.55) brightness(.9)', 'one owner, a rental company'], ['gray', 0, 'filter:grayscale(1)', 'for the office'], ['left-handed', 0, 'transform:scaleX(-1)', 'at last'], ['upside down', 0, 'transform:rotate(180deg)', 'or you are'], ['store brand', 0, 'filter:saturate(.45) brightness(1.2)', 'you can taste the savings'],
  ['blue', 1, 'filter:hue-rotate(200deg)', 'blue like the ice pops that stain the rug'], ['midnight', 1, 'filter:brightness(.38) saturate(1.4)', 'the same one with the light off'], ['blurry', 1, 'filter:blur(2.5px)', 'photo by dad'], ['travel size', 1, 'transform:scale(.45)', 'allowed on planes'], ['extra wide', 1, 'transform:scale(1.35,.7)', 'more of it, sideways'], ['lime', 1, 'filter:hue-rotate(80deg) saturate(1.3)', 'does not taste of lime'],
  ['x-ray', 2, 'filter:invert(1) hue-rotate(180deg)', 'film costs extra'], ['haunted', 2, 'opacity:.45;filter:drop-shadow(0 0 6px #9fd8ff) grayscale(.6)', 'shows up in photos'], ['radioactive', 2, 'filter:saturate(1.5) drop-shadow(0 0 8px #7dff3a) drop-shadow(0 0 3px #7dff3a)', 'keep away from your other things'], ['deep-fried', 2, 'filter:contrast(1.9) saturate(2.2) sepia(.3)', 'very crispy'],
  ['solid gold', 3, 'filter:grayscale(1) sepia(1) saturate(5) hue-rotate(-8deg) brightness(1.05)', 'too heavy to use. perfect'], ['holographic', 3, 'animation:holo 2.5s linear infinite', 'tilt your head. now tilt it back'], ['signed', 3, 'filter:drop-shadow(0 0 5px #ffd400) drop-shadow(0 0 2px #fff)', 'by whom, it does not say'],
];
export const UPS = [['hand', 'a second thumb', 'you can now scroll and regret at the same time'], ['g9', 'the last number', 'we ran out of room after this one'], ['h_next', 'the end of the feed', 'framed right down to the little loading wheel'], ['tree1', 'grass, touched', 'by a professional'], ['loot_wood', 'the crate itself', 'you never wanted what was in it'], ['h_moon', 'eight hours of sleep', 'mint condition. never used'], ['pet_duck', 'the 1 in 100 ducks', 'he solved it'], ['man_win', 'a feeling of enough', 'lasts until the next crate']];
const byName = n => THINGS.findIndex(t => t[0] === n);
export const ALL_LOOT = THINGS.length * FINISH.length + UPS.length;
// An id is "duck picture/finish", or "up/3". A cosmetic keeps its own id.
const stop = s => /[.?!]$/.test(s) ? s : s + '.', SMALL = { camp: 1.7, car_gold1: 1.7, hat_chef: 1.6, hat_prop: 1.7, rubble: 2.6, tree1: 1.6 };
export function read(id) {
  const [a, b] = String(id).split('/'), n = Number(b);
  if (id !== `${a}/${n}`) return null;
  if (a === 'up' && UPS[n]) return { id, img: UPS[n][0], name: UPS[n][1], line: UPS[n][2], rarity: 4, css: 'filter:drop-shadow(0 0 7px #fff)' };
  const t = THINGS[byName(a)], f = FINISH[n]; if (!t || !f || !/^\d+$/.test(b)) return null;
  return { id, img: a, name: f[0] ? `${t[1]}, ${f[0]}` : t[1], line: f[3] ? `${stop(t[2])} ${f[3]}` : t[2], rarity: f[1], css: `${f[2]};scale:${SMALL[a] || 1}` };
}
export const fresh = () => ({ card: 0, wood: 0, gold: 0, sus: 0, keys: 0, got: {}, opened: 0, dry: 0, wait: 60 });
export function load(o) {
  const l = fresh(), n = x => Number.isFinite(x) && x > 0 ? Math.floor(x) : 0; if (!o || typeof o !== 'object') return l;
  for (const k of [...Object.keys(KINDS), 'keys', 'opened', 'dry']) l[k] = n(o[k]); l.wait = Number.isFinite(o.wait) ? Math.max(0, Math.min(200, o.wait)) : 60;
  if (o.got && typeof o.got === 'object') for (const [id, k] of Object.entries(o.got)) if (read(id) && n(k)) l.got[id] = n(k);
  return l;
}
const pickOf = (l, r) => l[Math.min(l.length - 1, Math.floor(r * l.length))];
export const crates = l => Object.keys(KINDS).reduce((n, k) => n + l[k], 0);
const round = n => { const p = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1); return Math.ceil(n / p) * p; };
export const priceOf = (s, what) => { const k = what === 'key' ? KEY : KINDS[what]; return round(Math.max(k.least, C.wallet(s) * k.share)); };
export function sell(s, what, price = priceOf(s, what)) { if (!C.pay(s, price, what === 'key' ? 'a key' : KINDS[what].name)) return false; s.loot[what === 'key' ? 'keys' : what]++; return true; }
export function roll(odds, r) { let at = r * odds.reduce((a, b) => a + b, 0); for (let i = 0; i < odds.length; i++) { if (odds[i] > 0 && (at -= odds[i]) < 0) return i; } return odds.findLastIndex(o => o > 0); }
export function thing(rarity, r = Math.random) { if (rarity === 4) return `up/${Math.floor(r() * UPS.length)}`; const f = FINISH.map((x, i) => [x[1], i]).filter(x => x[0] === rarity); return `${pickOf(THINGS, r())[0]}/${pickOf(f, r())[1]}`; }
const WORTH = [[30, 0.0005], [120, 0.003], [500, 0.01], [2500, 0.04], [20000, 0.2]];
export const worth = (s, rarity) => C.power(s) * WORTH[rarity][0] + C.climbed(s) * WORTH[rarity][1];
// Opens one. What you get is yours before the wheel starts turning; the wheel is theater.
export function unbox(s, kind, r = Math.random) {
  const l = s.loot; if (!KINDS[kind] || l[kind] < 1 || l.keys < 1) return null;
  l[kind]--; l.keys--; l.opened++; let rarity = roll(KINDS[kind].odds, r()); const pity = rarity < 3 && l.dry + 1 >= PITY; if (pity) rarity = 3; l.dry = rarity >= 3 ? 0 : l.dry + 1;
  const left = rarity >= 2 && rarity < 4 ? C.unworn(s).filter(i => rarity === 3 ? i.rare >= 2 : i.rare < 2) : [], pay = C.earn(s, worth(s, rarity), 'luck');
  if (left.length && r() < 0.35) { const i = pickOf(left, r()); s.own[i.id] = 1; return { id: i.id, rarity, wear: i, name: i.name, line: `${i.desc}. look in cosmetics`, pay, pity, isNew: true }; }
  const id = thing(rarity, r), had = l.got[id] || 0; l.got[id] = had + 1; const again = had ? C.earn(s, worth(s, rarity), 'luck') : 0;
  return { ...read(id), pay: pay + again, pity, isNew: !had };
}
// Playing shakes them loose. Says what fell out, or nothing.
export function drop(s, dt, r = Math.random) {
  const l = s.loot; if ((l.wait -= dt) > 0) return ''; l.wait = 90 + r() * 70; if (crates(l) >= 99) return '';
  const k = Object.keys(KINDS)[roll(Object.values(KINDS).map(x => x.falls), r())], key = r() < 0.45; l[k]++; if (key) l.keys++; return key ? 'a crate fell out. and a key, for once' : 'a crate fell out. keys sold separately';
}

// ---- the page ----
const HOT = [
  ['good for parts', 'ok can i have the box', 'you could put it on a shelf', 'anyone want to trade', 'check for a gift slip', 'the crate was nicer', 'one for the drawer'],
  ['my brother traded a whole bike for one', 'hang on to that one', 'your neighbor does not have one', 'rare, like a good haircut', 'ok wow'],
  ['EPIC. in the old sense: long', 'post it in the clan chat', 'PURPLE get in here', 'he is standing up now'],
  ['LEGENDARY. songs will be hummed', 'CLIP IT', 'get a screenshot before your friends log off', 'he is on the floor'],
  ['UP. UP. UP', 'one of only eight in the set'],
].map(l => deck(l));
const STATE = deck(['factory new', 'minimal fear', 'field-tested', 'well-worn', 'battle-scarred', 'dishwasher safe', 'smells of crate', 'as seen', 'mostly there']), TILES = 46, WIN = 40;
export function makeLoot(el, { state, sound, calm, save, close, picOf }) {
  el.innerHTML = `<div class="top"><p><small>loot crates</small><b></b></p><button data-close>close</button></div>
  <div class="hall"><i class="rays"></i><img class="crate" alt=""><div class="reel" hidden><div class="belt"></div><i class="mark"></i></div><img class="fan" src="art/man.webp" alt=""><p class="chat" aria-live="polite"></p><i class="keyring" aria-hidden="true"></i></div>
  <div class="kinds">${Object.entries(KINDS).map(([k]) => `<button data-kind="${k}"><img src="art/loot_${k}.webp" alt=""><b></b></button>`).join('')}</div>
  <div class="tell"><div class="won" hidden></div><div class="about"><h3></h3><p></p></div></div><div class="go"><button data-open></button><button data-ten>open ten</button><button data-buy="key"><img src="art/loot_key.webp" alt=""><span></span></button><button data-buy="crate"><span></span></button></div>
  <p class="odds"></p><h3 class="shelf">the shelf<small></small></h3><p class="note">press something to be told about it</p><div class="got"></div><p class="end">no real money involved. keep your card in your wallet</p>`;
  const $ = q => el.querySelector(q), put = (e, t) => { if (e.textContent !== t) e.textContent = t; }; let kind = 'wood', busy = null, shown = '', last = null;
  const pic = i => i.wear ? `<span class="pic">${picOf(i.wear)}</span>` : `<img src="art/${i.img}.webp" style="${i.css}" alt="">`, tile = i => `<span class="tile q${i.rarity}">${pic(i)}</span>`;
  const face = n => { $('.fan').src = `art/${n}.webp`; }, chat = t => put($('.chat'), t);
  function draw() {
    hang(state().loot); const s = state(), l = s.loot, k = KINDS[kind], n = crates(l), wait = !!busy;
    put($('.top b'), `${n} crate${n === 1 ? '' : 's'}, ${l.keys} key${l.keys === 1 ? '' : 's'}`);
    for (const b of el.querySelectorAll('.kinds [data-kind]')) { b.setAttribute('aria-pressed', b.dataset.kind === kind); b.setAttribute('aria-label', `${KINDS[b.dataset.kind].name}: ${l[b.dataset.kind]}`); put(b.lastChild, String(l[b.dataset.kind])); b.disabled = wait; b.classList.toggle('bare', !l[b.dataset.kind]); }
    put($('.about h3'), k.name); put($('.about p'), k.desc); const o = $('[data-open]'), ten = Math.min(10, l[kind], l.keys);
    o.disabled = !wait && (!l[kind] || !l.keys); put(o, wait ? 'get on with it' : !l[kind] ? 'none of these left' : !l.keys ? 'locked. you need a key' : last ? 'just one more' : 'open it');
    $('[data-ten]').hidden = ten < 2; $('[data-ten]').disabled = wait; put($('[data-ten]'), `open ${ten} at once`);
    for (const b of el.querySelectorAll('[data-buy]')) { const what = b.dataset.buy === 'key' ? 'key' : kind, p = priceOf(s, what); b.dataset.price = p; b.disabled = wait || C.wallet(s) < p; put(b.querySelector('span'), `${what === 'key' ? 'a key' : 'one of these'}: ${C.tiny(p)}`); }
    put($('.odds'), `odds: ${k.odds.map((x, i) => x ? `${RARITY[i]} ${x}%` : '').filter(Boolean).join(', ')}. a legendary within ${PITY - l.dry}, out of pity. prices are a share of what you have, because we looked`);
    const ids = Object.keys(l.got), key = ids.length + ':' + l.opened; put($('.shelf small'), `${ids.length} of ${ALL_LOOT.toLocaleString('en-US')}`);
    if (shown !== key) { shown = key; const all = ids.map(read).sort((a, b) => b.rarity - a.rarity), top = all.slice(0, 160); $('.got').innerHTML = top.map(i => `<button class="tile q${i.rarity}" data-id="${i.id}" aria-label="${i.name}">${pic(i)}${l.got[i.id] > 1 ? `<b>×${l.got[i.id]}</b>` : ''}</button>`).join('') + (all.length > 160 ? `<p>and ${all.length - 160} more in the garage</p>` : ''); }
  }
  // Your keys are on a ring. When the last one is used, there's still the ring.
  let hung = -1; function hang(l) {
    if (l.keys === hung) return; const box = $('.keyring'), rolled = hung > 0 && !l.keys; hung = l.keys; box.hidden = !l.keys && !l.opened;
    box.innerHTML = Array.from({ length: Math.min(6, l.keys) }, (_, i, a) => `<img src="art/loot_key.webp" alt="" style="rotate:${(i - (Math.min(6, l.keys) - 1) / 2) * 24}deg">`).join('');
    if (rolled && !calm) { box.animate([{ transform: 'none' }, { transform: 'translate(-46px, 6px) rotate(-240deg)' }, { transform: 'translate(-14px, -10px) rotate(-420deg)' }, { transform: 'translate(-20px, 5px) rotate(-560deg)' }, { transform: 'none' }], { duration: 1700, easing: 'ease-out' }); sound.coin(); }
  }
  const crate = open => { const c = $('.crate'); c.src = `art/loot_${kind}${open ? '_o' : ''}.webp`; };
  function rest() { $('.reel').hidden = true; $('.won').hidden = true; el.dataset.q = ''; crate(false); face('man'); chat(state().loot.opened ? 'this could be the one' : 'one key per crate. twist hard'); }
  function reveal(got) {
    busy = null; last = got; face(got.rarity > 1 ? 'man_win' : got.rarity ? 'man' : 'man_sad'); chat(got.pity ? 'we felt bad. here' : HOT[got.rarity]()); el.dataset.q = got.rarity;
    $('.won').hidden = false; $('.won').innerHTML = `${tile(got)}<p><em class="q${got.rarity}">${RARITY[got.rarity]}${got.isNew ? ', new' : ''}</em><b>${got.name}</b><small>${stop(got.line)} ${got.wear ? '' : STATE() + '. '}${got.isNew ? `+${C.short(got.pay)}` : `duplicate, double points: +${C.short(got.pay)}`}</small></p>`;
    if (got.rarity > 2) { sound.boom(); setTimeout(() => sound.fanfare(), 250); navigator.vibrate?.([40, 50, 90]); } else if (got.rarity) sound.fanfare(); else sound.coin(); if (!calm) $('.won').animate([{ transform: 'scale(.7)', opacity: 0 }, { transform: 'scale(1.04)' }, {}], 320); draw();
  }
  function start(got) {
    crate(true); $('.won').hidden = true; el.dataset.q = ''; face('man'); chat('come on, come on'); sound.crack(false);
    if (calm) return reveal(got);
    // The one beside where it stops is always better than yours. This is traditional.
    const odds = [58, 25, 12, 5, 0], l = Array.from({ length: TILES }, (_, i) => i === WIN ? got : read(thing(i === WIN + 1 ? (got.rarity < 3 ? 3 : 4) : roll(odds, Math.random())))), belt = $('.belt'); belt.innerHTML = l.map(tile).join(''); $('.reel').hidden = false;
    const w = belt.children[1].offsetLeft - belt.children[0].offsetLeft, mid = $('.reel').clientWidth / 2, to = WIN * w + w * (got.rarity < 3 ? 0.78 + Math.random() * 0.14 : 0.2 + Math.random() * 0.6) - mid, t0 = performance.now(), ms = 5200; let was = -1; const run = busy = { got, hurry() { busy === run && land(); } };
    function land() { belt.style.transform = `translateX(${-(WIN * w + w / 2 - mid)}px)`; $('.reel').hidden = false; reveal(got); }
    (function turn() { if (busy !== run) return; const u = Math.min(1, (performance.now() - t0) / ms), x = to * (1 - (1 - u) ** 4), n = Math.floor((x + mid) / w); belt.style.transform = `translateX(${-x}px)`; if (n !== was) { was = n; sound.click(0.22); } if (u > 0.82) chat('oh. oh no. oh yes'); if (u < 1) requestAnimationFrame(turn); else setTimeout(() => run.hurry(), 350); })();
    draw();
  }
  function ten() {
    const l = state().loot, out = []; for (let i = Math.min(10, l[kind], l.keys); i > 0; i--) out.push(unbox(state(), kind)); if (!out.length) return; const best = Math.max(...out.map(o => o.rarity)); last = out[0]; crate(true); $('.reel').hidden = true; el.dataset.q = best; face(best > 1 ? 'man_win' : 'man_sad');
    $('.won').hidden = false; $('.won').innerHTML = `<div class="many">${out.map(tile).join('')}</div><p><b>${out.filter(o => o.isNew).length} new, ${out.filter(o => !o.isNew).length} recycled</b><small>+${C.short(out.reduce((n, o) => n + o.pay, 0))}. thanks for shopping in bulk</small></p>`; chat(best > 2 ? 'wait. go back. what was that' : 'bulk order ready for pickup'); sound.fanfare(); save(); draw();
  }
  el.onclick = e => {
    const b = e.target.closest('button'); if (!b) { if (busy && e.target.closest('.hall')) busy.hurry(); return; } const d = b.dataset, s = state();
    if ('close' in d) return close();
    if (d.kind) { kind = d.kind; last = null; sound.click(0.2); rest(); }
    else if ('open' in d) { if (busy) return busy.hurry(); const got = unbox(s, kind); if (got) { save(); start(got); } return; }
    else if ('ten' in d) return ten();
    else if (d.buy) { if (sell(s, d.buy === 'key' ? 'key' : kind, +d.price)) { sound.buySound(); save(); chat(d.buy === 'key' ? 'one key. the ring is yours to keep' : 'a sealed one. it rattles'); } }
    else if (d.id) { const i = read(d.id); put($('.note'), `${stop(i.name)} ${i.line}`); sound.click(0.2); }
    draw();
  };
  return { draw, show() { const l = state().loot; if (!l[kind]) kind = Object.keys(KINDS).find(k => l[k]) || kind; last = null; rest(); el.scrollTop = 0; draw(); }, stop() { if (busy) { busy = null; } } };
}
