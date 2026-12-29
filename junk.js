// The junk drawer. Twelve of them, really. Things turn up while you play, and you can shove them about. Rules first, no DOM in them, then the page.
import * as C from './core.js';

const list = s => s.trim().split('\n').map(l => l.split('|').map(x => x.trim()));
// What is in each, in the order of its picture: art/junk_<drawer>.webp, four across (tools/blender/junk.py makes them).
// key | name | what there is to say about it | how big it looks next to the others, if not the same
export const DRAWERS = {
  kitchen: { name: 'kitchen', paper: '#c9d8b6', things: list(`
sauce | hot sauce packet | from 2014. it's only getting stronger | .8
chopstick | one chopstick | the other one's holding a window open | 1.25
baller | melon baller | used once, at a party, to make a point
press | garlic press | takes longer to wash than the garlic did to eat | 1.1
straw | bendy straw | we said no to the straw and they put it in the bag anyway
candle3 | number 3 candle | he turned thirty-three this year, so we need another one | .8
clip | bread clip | don't throw that out, I need that | .6
wishbone | wishbone | both of them wished for the big half | .85
corn | corn holder, shaped like corn | in case you forgot what you were holding | .9
timer | kitchen timer | went off in here once at 3 am and nobody's been the same | .85
fortune | fortune cookie | "you will open a drawer" | .85
menu | takeout menu | they closed in 2011. best dumplings in town`) },
  cables: { name: 'cables', paper: '#b9c3cf', things: list(`
aa | battery | could be good, could be dead. put it back and we'll never know | .75
nine | 9 volt battery | everybody's licked one. don't lie | .8
charger | mystery charger | throw it out today and you'll need it tomorrow | 1.15
buds | headphones | I untangled these on tuesday
remote | remote control | we don't have that tv. we've never had that tv | 1.2
phone | old phone | still on 40% | 1.05
usb | usb stick | goes in on the third try | .8
floppy | floppy disk | holds almost one photo | .9
bulb | light bulb | give it a shake. ok, now it's broken | .95
adapter | travel adapter | fits every wall except the one you're looking at | .9
tape | mix tape | side b is just my dad looking for the stop button
webcam | webcam | there's tape on it, so they only got the audio`) },
  desk: { name: 'work stuff', paper: '#d8d2c4', things: list(`
stapler | stapler | it's empty. you find that out in front of people | 1.1
tack | one thumbtack | last seen with a foot | .6
bandball | rubber band ball | it was a quiet year at the office | .9
marker | highlighter | he highlighted the whole book
note | sticky note | the important part was on the other one | .85
tape | tape | the end's on there somewhere. good luck
eraser | big eraser | never found one big enough for tuesday | .85
stamp | rubber stamp | it's the original COPY | .95
fluid | correction fluid | works great on paper. ruined the monitor | .85
scissors | scissors | came in the kind of packaging you need scissors for | 1.1
badge | name badge | that's how you spell it, apparently
sharpener | pencil sharpener | takes a whole pencil to get one point | .7`) },
  garage: { name: 'garage', paper: '#a9a59c', things: list(`
hexkey | hex key | built every chair in this house. three of them wobble | .85
screw | one screw | left over. the shelf's fine. don't lean on the shelf | .7
measure | tape measure | measure twice, then go with your gut
duct | duct tape | it's holding the car together. ask me about the car
wrench | 10 mm wrench | NOBODY MOVE | 1.05
key | a key | we've tried it on everything, including the neighbors' | .8
lock | padlock | the key's inside the thing it locks | .9
spring | spring | shot out of something in 2016 and it's worked ever since | .75
glue | super glue | the cap's glued on. so is dave | .85
mudflap | mud flap | he had this done professionally | 1.2
paint | can of beige | matches the old wall in the old house | 1.15
torch | flashlight | takes four of a battery they don't make | 1.1`) },
  bath: { name: 'bathroom', paper: '#bfe0df', things: list(`
soap | hotel soap | we stayed three nights and came home with forty | .85
comb | comb | he hasn't needed it since 1998 but you never know
brush | the guest toothbrush | don't ask which guest | 1.15
bandaid | the last band-aid | it's the tiny one. it's always the tiny one | .7
clippers | nail clippers | you can hear these from the driveway | .8
swab | cotton swab | the box says don't. everybody does | .8
paste | toothpaste | there's a good week left in there if you're strong | .95
plunger | plunger | it's clean. I'm fairly sure it's clean | 1.3
tie | hair tie | you had forty of these. this is the forty-first | .65
thermo | thermometer | it says you're going to school | .95
polish | nail polish | the color's called "quarterly review" | .75
roll | toilet paper tube | he can see pirates through it | .85`) },
  toys: { name: 'toys', paper: '#f0d9a8', things: list(`
yoyo | yo-yo | goes down, then up. I only look at the second part | .9
marble | marble | he lost the other ones years ago | .6
die | a die | it's landed on 4 every time. nobody's told the casino | .65
top | spinning top | if it's still going, you're asleep | .85
jack | a jack | who's playing jacks? who was ever playing jacks? | .6
brick | plastic brick | I found this one with my foot, at 2 am, in the dark | .85
dino | dinosaur | she knows the real name and she'll tell you, for an hour | 1.1
slinky | stair spring | it did two stairs on christmas morning and that's it | 1.05
whistle | whistle | whoever gave him this doesn't have kids | .75
puzzle | puzzle piece | THE puzzle piece. we gave the puzzle away | .8
eight | fortune ball | should I tidy this drawer? "outlook not so good" | .95
car | toy car | three wheels, no doors, still better than mine`) },
  travel: { name: 'vacations', paper: '#a8d3e6', things: list(`
globe | snow globe | it was 104 out when we bought this
tower | le tower | le small one. le big one would not go in le bag | 1.2
postcard | postcard | postage due | 1.15
shell | seashell | hold it to your ear and you can hear a parking lot | .85
magnet | cactus magnet | took four of these to hold up one drawing
coin | foreign coin | they stopped taking these while we were in line | .65
tag | luggage tag | it made it to oslo. the bag didn't | .85
photo | passport photo | this is the good one | .75
pillow | neck pillow | I slept nine minutes and now it's part of my life | 1.25
maraca | one maraca | customs had some questions
umbrella | cocktail umbrella | kept the ice completely dry | .8
hot | hot sauce with a skull on it | the waiter took a picture of him | .9`) },
  party: { name: 'parties', paper: '#e9c3d6', things: list(`
horn | party horn | what five to midnight sounds like
balloon | last balloon | she won't let us pop it. it's been since march | 1.15
bow | gift bow | been on every present since 2003 | .9
bauble | ornament | the cat got this one. and that one. and the tree | .85
bell | jingle bell | now you'll hear this drawer coming | .75
popper | confetti popper | you'll be finding it in july | 1.05
cane | candy cane | somebody started this and had second thoughts | .95
choc | chocolate egg | hid it too well. found it with the vacuum | .75
pumpkin | small pumpkin | we carved it in october and now it's furniture
spider | plastic spider | works on dad every single time | .95
box | box of chocolates | there's three left and they're all the orange one
sparkler | sparkler | write your name fast. too slow, now you're "Bri" | 1.15`) },
  snacks: { name: 'snacks', paper: '#e6cf9a', things: list(`
mint | loose mint | blow on it, it's fine | .6
gum | stick of gum | so old it snaps | .8
drop | cough drop | the closest thing to candy at my aunt's | .65
peanut | peanut | may contain nuts | .7
potato | potato | it's a houseplant now | 1.05
noodles | instant noodles | dinner, on a good day in 2009 | 1.1
teabag | tea bag | she says there's another cup in it | .75
sugar | sugar cubes | for the horse. we don't have a horse | .75
pickles | jar of pickles | everyone in the family's had a go at that lid | 1.1
raisins | box of raisins | that house gave these out on halloween. we remember | .85
bear | gummy bear | he's the last one, so nobody'll do it | .7
lolly | lollipop | for being brave at the bank | .95`) },
  pockets: { name: 'from pockets', paper: '#c6cf9d', things: list(`
stick | what's brown and sticky? | a stick | 1.35
pebble | rock | she's got a hundred and she knows if one's gone | .8
feather | feather | "is it clean" is not a question he understood
acorn | acorn | a squirrel's been looking for this since fall | .7
cone | pine cone | sat down. found it | .95
clover | four-leaf clover | there's glue on it | .8
mushroom | mushroom | wash your hands. wash all of your hands | .95
snail | snail shell | there was a whole conversation about whether anyone's home | .7
jar | bug in a jar | he's called Kevin and he's got air holes | 1.05
leaf | a nice leaf | "for you." so now I have to keep it
fossil | a fossil | it's from the chicken place. let her have this | .9
dandelion | dandelion | don't sneeze | 1.05`) },
  old: { name: 'inherited', paper: '#cdb692', things: list(`
watch | pocket watch | he checked it every hour and he was late to everything
pipe | pipe | he never lit it. he just pointed with it | .9
monocle | monocle | for when one eye's reading and the other's on the kids | .9
teeth | dentures | he's looking for these. he asked, but we couldn't tell what he was saying | .9
medal | third place medal | sack race, 1961. there were three of them | .95
harmonica | harmonica | knew one song and it wasn't that one
camera | film camera | there's a roll in it from the wrong wedding | 1.15
compass | compass | points at the fridge. he always said it would | .9
skeleton | big old key | the house is a parking garage now
rotary | desk phone | hang on, he's still dialing | 1.3
soldier | tin soldier | been guarding this drawer since 1940. nothing's got out
stamp | rare stamp | it's worth a fortune, or it was, until he licked it | .7`) },
  cursed: { name: 'don\'t', paper: '#8f86a3', things: list(`
vial | some kind of soup | it was cold when we put it in there
doll | a little doll | stop that. my arm hurts
eye | an eye | you were already looking at it, too | .75
planchette | spirit pointer | we asked it one thing and it won't stop saying UP | .95
crystal | crystal ball | mostly does weather | 1.05
tooth | a big tooth | count yours. ok, now count again | .75
candle | black candle | it was like that when we opened the drawer
rune | very old stone | the scholars think it says "number" | .85
cube | puzzle cube | someone solved it, so we moved the stickers back | .85
contract | the terms | you scrolled right to the bottom. we saw
chicken | rubber chicken | don't squeeze it. it knows a long one | 1.2
drawer | a junk drawer | oh no | .95`) },
};
export const DRAWER = Object.keys(DRAWERS), IDS = DRAWER.flatMap(d => DRAWERS[d].things.map(t => `${d}.${t[0]}`));
const BY = Object.fromEntries(DRAWER.flatMap(d => DRAWERS[d].things.map(([k, name, line, big], i) => [`${d}.${k}`, { id: `${d}.${k}`, drawer: d, i, name, line, big: +big || 1 }])));
export const thing = id => BY[id];
export const FIRST = ['kitchen.clip', 'cables.aa', 'garage.screw', 'pockets.stick', 'desk.note'];        // in there when you get it

export const fresh = () => ({ got: {}, seen: {}, wait: 45 });
export function load(o) {
  const j = fresh(); if (!o || typeof o !== 'object') return j;
  for (const id of IDS) { const n = Math.floor(o.got?.[id] ?? (id === 'garage.mudflap' ? o.got?.['garage.hinge'] : 0));   // there was a hinge here once
    if (n > 0 && Number.isFinite(n)) { j.got[id] = n; if (o.seen?.[id]) j.seen[id] = 1; } }
  j.wait = Number.isFinite(o.wait) ? Math.max(0, Math.min(300, o.wait)) : 45; return j;
}
export const inside = (j, d) => DRAWERS[d].things.filter(t => j.got[`${d}.${t[0]}`]).length;
export const kinds = j => Object.keys(j.got).length;
export const unseen = (j, d) => Object.keys(j.got).filter(id => !j.seen[id] && (!d || BY[id].drawer === d)).length;
const pays = (s, big) => Math.floor(C.power(s) * (big ? 4000 : 80) + C.climbed(s) * (big ? 0.04 : 0.002));
// One more thing for the drawer. Mostly it is something you do not have, until you have it all.
export function find(s, r = Math.random) {
  const j = s.junk, miss = IDS.filter(id => !j.got[id]), l = miss.length && r() < 0.85 ? miss : IDS, id = l[Math.min(l.length - 1, Math.floor(r() * l.length))], isNew = !j.got[id], t = BY[id];
  j.got[id] = (j.got[id] || 0) + 1; const full = isNew && inside(j, t.drawer) === DRAWERS[t.drawer].things.length;
  return { ...t, isNew, full, pay: C.earn(s, pays(s) + (full ? pays(s, true) : 0), 'luck') };
}
export const BAG = { share: 0.02, least: 500, holds: 3 };
export const bagPrice = s => { const n = Math.max(BAG.least, C.wallet(s) * BAG.share), p = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1); return Math.ceil(n / p) * p; };
export function buyBag(s, r = Math.random) { return C.pay(s, bagPrice(s)) ? Array.from({ length: BAG.holds }, () => find(s, r)) : null; }
// Things turn up while you play. Says what, or nothing.
export function turnUp(s, dt, r = Math.random) {
  const j = s.junk; if ((j.wait -= dt) > 0) return ''; j.wait = 100 + r() * 120;
  const t = find(s, r); return t.full ? `${t.name}. that's the ${DRAWERS[t.drawer].name} drawer full` : t.isNew ? `you found something: ${t.name}` : `another one: ${t.name}`;
}

// ---- the page ----
const FULL = 'it won\'t shut anymore', SHUT = ['put it back, it\'s fine', 'we\'ll sort it out this weekend', 'it was in there the whole time', 'you\'ve got to lift it and push', 'don\'t let your mother see it'];
export function makeJunk(el, { state, sound, calm, save, close }) {
  el.innerHTML = `<div class="top"><p><small>the junk drawer</small><b></b></p><button data-close>close</button></div>
  <div class="chest">${DRAWER.map(d => `<button data-d="${d}"><b>${DRAWERS[d].name}</b><i></i><small></small><em hidden></em></button>`).join('')}</div>
  <button class="bag"><b>a bag from a yard sale</b><small></small></button><p class="said" aria-live="polite"></p>
  <div class="open" hidden><div class="box"><canvas></canvas></div><div class="label"><b></b><p></p></div><button data-shut>shut it</button></div>`;
  const $ = q => el.querySelector(q), put = (e, t) => { if (e.textContent !== t) e.textContent = t; }, cv = $('canvas'), g = cv.getContext('2d');
  const sheets = {}, cuts = {}; let at = '', bits = [], held = null, W = 0, H = 0, still = true, busy = false, said = '';
  const CELL = 320;
  function sheet(d) { if (!sheets[d]) { const im = sheets[d] = new Image(); im.onload = () => wake(); im.src = `art/junk_${d}.webp`; } return sheets[d]; }
  // One thing, cut out of the sheet, with the shadow it throws.
  function cut(id) {
    if (cuts[id]) return cuts[id]; const t = BY[id], im = sheet(t.drawer); if (!im.complete || !im.naturalWidth) return null;
    const one = document.createElement('canvas'), dark = document.createElement('canvas'); one.width = one.height = CELL; dark.width = dark.height = 100; const o = one.getContext('2d'), k = dark.getContext('2d');
    o.drawImage(im, t.i % 4 * CELL, Math.floor(t.i / 4) * CELL, CELL, CELL, 0, 0, CELL, CELL); k.filter = 'blur(3px)'; k.drawImage(one, 8, 8, 84, 84); k.filter = 'none'; k.globalCompositeOperation = 'source-in'; k.fillStyle = '#000'; k.fillRect(0, 0, 100, 100);
    const a = o.getImageData(0, 0, CELL, CELL).data; return cuts[id] = { one, dark, solid: (x, y) => { for (const [i, j] of [[0, 0], [9, 0], [-9, 0], [0, 9], [0, -9]]) { const u = Math.round((x + .5) * CELL) + i, v = Math.round((y + .5) * CELL) + j; if (u >= 0 && v >= 0 && u < CELL && v < CELL && a[(v * CELL + u) * 4 + 3] > 60) return true; } return false; } };
  }
  const size = b => Math.min(W, H * .8) * .4 * BY[b.id].big, dpr = () => Math.min(2.5, devicePixelRatio || 1);
  function fit() { W = cv.clientWidth; H = cv.clientHeight; const k = dpr(); if (cv.width !== Math.round(W * k)) cv.width = Math.round(W * k); if (cv.height !== Math.round(H * k)) cv.height = Math.round(H * k); }
  function paint() {
    const k = dpr(); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H);
    for (const b of bits) {
      const c = cut(b.id); if (!c) continue; const z = size(b), up = b === held ? 1 : 0;
      g.save(); g.globalAlpha = .42; g.translate(b.x + 3 + up * 7, b.y + 6 + up * 13); g.rotate(b.a); g.drawImage(c.dark, -z * .595, -z * .595, z * 1.19, z * 1.19); g.restore();
      g.save(); g.translate(b.x, b.y); g.rotate(b.a); const q = z * (1 + up * .06); g.drawImage(c.one, -q / 2, -q / 2, q, q); g.restore();
    }
  }
  // Pushed things slide, turn a little, push others less than they were pushed, and stop.
  function step(dt) {
    let moving = false;
    for (const b of bits) if (b !== held) { b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; const f = Math.exp(-7 * dt); b.vx *= f; b.vy *= f; b.va *= f; }
    for (let i = 0; i < bits.length; i++) for (let j = i + 1; j < bits.length; j++) {
      const p = bits[i], q = bits[j]; if (p !== held && q !== held && Math.hypot(p.vx, p.vy) + Math.hypot(q.vx, q.vy) < 30) continue;
      const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, gap = (size(p) + size(q)) * .3 - d; if (gap <= 0) continue;
      const u = dx / d, v = dy / d, push = Math.min(gap, 40) * 9; for (const [b, k] of [[p, -1], [q, 1]]) if (b !== held) { b.vx += u * k * push * dt * 9; b.vy += v * k * push * dt * 9; b.va += (u * (v > 0 ? 1 : -1)) * k * push * dt * .12; }
    }
    for (const b of bits) { const m = size(b) * .3; b.x = Math.max(m, Math.min(W - m, b.x)); b.y = Math.max(m, Math.min(H - m, b.y)); if (Math.hypot(b.vx, b.vy) > 3 || Math.abs(b.va) > .03) moving = true; }
    return moving;
  }
  let then = 0;
  function turn(now) { if (!at) { busy = false; return; } const dt = Math.min(.033, (now - then) / 1000); then = now; const moving = step(dt); paint(); if (moving || held) requestAnimationFrame(turn); else busy = false; }
  function wake() { if (busy || !at) return; busy = true; then = performance.now(); requestAnimationFrame(turn); }
  function fill() {
    const j = state().junk; fit(); bits = [];
    for (const t of DRAWERS[at].things) { const id = `${at}.${t[0]}`; for (let i = 0; i < Math.min(3, j.got[id] || 0); i++) bits.push({ id, x: W * (.16 + .68 * Math.random()), y: H * (.1 + .72 * Math.random()), a: (Math.random() - .5) * 2.6, vx: 0, vy: 0, va: 0, z: Math.random() + (j.seen[id] ? 1 : 0) }); }
    bits.sort((a, b) => a.z - b.z);                            // whatever is new is at the bottom
    if (!calm) for (const b of bits) { b.vy = 120 + Math.random() * 200; b.vx = (Math.random() - .5) * 160; b.va = (Math.random() - .5) * 3; }       // you pulled it too hard
    wake();
  }
  const label = (a, b) => { put($('.label b'), a); put($('.label p'), b); };
  function hint() { const j = state().junk, n = inside(j, at), all = DRAWERS[at].things.length, u = unseen(j, at); label(DRAWERS[at].name, u ? `there's something new in here${u > 1 ? `. ${u} somethings` : ''}` : n === all ? FULL : n ? `${n} of ${all}. shove things around` : 'nothing in this one yet. somehow'); }
  function pull(d) { at = d; sheet(d); $('.open').hidden = false; $('.box').style.setProperty('--paper', DRAWERS[d].paper); el.classList.add('pulled'); el.scrollTop = 0; hint(); fill(); sound.thud(); if (!calm) $('.box').animate([{ transform: 'translateY(-40%)', opacity: 0 }, { transform: 'translateY(2%)' }, {}], { duration: 260, easing: 'ease-out' }); $('[data-shut]').focus({ preventScroll: true }); }
  function shut() { if (!at) return false; at = ''; held = null; bits = []; $('.open').hidden = true; el.classList.remove('pulled'); sound.thud(); said = SHUT[Math.floor(Math.random() * SHUT.length)]; draw(); return true; }
  function look(b) {
    const j = state().junk, t = BY[b.id], n = j.got[b.id]; if (!j.seen[b.id]) { j.seen[b.id] = 1; sound.coin(); navigator.vibrate?.(15); save(); } else sound.click(.25);
    bits.push(...bits.splice(bits.indexOf(b), 1)); label(n > 1 ? `${t.name}, ×${n}` : t.name, t.line); b.va += (Math.random() - .5) * 2; wake();
  }
  // The whole game may be held up to a mirror, so a touch is measured across the picture as it is shown.
  const spot = e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W; return [document.documentElement.classList.contains('mirror') ? W - x : x, (e.clientY - r.top) / r.height * H]; };
  function under(x, y) { for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i], c = cut(b.id), z = size(b), dx = (x - b.x) / z, dy = (y - b.y) / z, co = Math.cos(-b.a), si = Math.sin(-b.a); if (c?.solid(dx * co - dy * si, dx * si + dy * co)) return b; } return null; }
  let hand = null;
  cv.onpointerdown = e => { if (hand) return; const [x, y] = spot(e), b = under(x, y); if (!b) return; cv.setPointerCapture(e.pointerId); held = b; hand = { id: e.pointerId, x, y, dx: b.x - x, dy: b.y - y, far: 0, px: x, py: y, t: performance.now(), vx: 0, vy: 0 }; b.vx = b.vy = b.va = 0; wake(); };
  cv.onpointermove = e => { if (!hand || e.pointerId !== hand.id || !held) return; const [x, y] = spot(e), now = performance.now(), dt = Math.max(.004, (now - hand.t) / 1000); hand.far = Math.max(hand.far, Math.hypot(x - hand.x, y - hand.y)); hand.vx += ((x - hand.px) / dt - hand.vx) * .4; hand.vy += ((y - hand.py) / dt - hand.vy) * .4; held.a += (x - hand.px) * .004; hand.px = x; hand.py = y; hand.t = now; if (hand.far > 7) { held.x = x + hand.dx; held.y = y + hand.dy; } wake(); };
  cv.onpointerup = cv.onpointercancel = e => { if (!hand || e.pointerId !== hand.id) return; const b = held, h = hand; held = hand = null; if (!b) return; if (h.far <= 7) look(b); else if (performance.now() - h.t < 60) { const k = Math.min(1, 1400 / (Math.hypot(h.vx, h.vy) || 1)); b.vx = h.vx * k; b.vy = h.vy * k; b.va = h.vx * k * .004; } wake(); };
  function draw() {
    const s = state(), j = s.junk, n = kinds(j); put($('.top b'), `${n} of ${IDS.length} things`);
    for (const b of el.querySelectorAll('[data-d]')) { const d = b.dataset.d, k = inside(j, d), u = unseen(j, d), all = DRAWERS[d].things.length; put(b.querySelector('small'), k === all ? 'full' : `${k} of ${all}`); b.classList.toggle('full', k === all); const e = b.querySelector('em'); e.hidden = !u; put(e, String(u)); }
    const p = bagPrice(s); $('.bag').disabled = C.wallet(s) < p; put($('.bag small'), `${BAG.holds} things, no looking first. ${C.tiny(p)}`); put($('.said'), said);
  }
  el.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; if ('close' in b.dataset) return close(); if ('shut' in b.dataset) return shut(); if (b.dataset.d) return pull(b.dataset.d);
    if (b.className === 'bag') { const got = buyBag(state()); if (!got) return; const full = got.find(t => t.full); sound.buySound(); if (full) setTimeout(() => sound.fanfare(), 200); said = full ? `that's the ${DRAWERS[full.drawer].name} drawer full. +${C.short(full.pay)}` : got.every(t => !t.isNew) ? 'you had all of these. now you have more of them' : `it went in ${[...new Set(got.map(t => DRAWERS[t.drawer].name))].join(', ')}`; save(); draw(); }
  };
  addEventListener('resize', () => { if (at) { fit(); wake(); } });
  return { draw, shut, show() { const j = state().junk; if (!kinds(j)) { for (const id of FIRST) j.got[id] = 1; save(); } said = 'pull one open'; el.scrollTop = 0; draw(); }, stop() { at && shut(); }, bits: () => bits };
}
