// The rules and the economy. No DOM in here, so it can be tested in node.
//
// The one law: `total` never goes down. Buying things adds to `spent`,
// and what you can spend is the difference.
import { fieldColors } from './dino.js';
import { newDeeds, loadDeeds } from './deeds.js';
import { TREE, WORRY } from './trees.js';
import { WEAR, HD, DIPPED, ODD, BUNDLES, prizes } from './wear.js';
import { fresh as newLoot, load as loadLoot } from './loot.js';
import { fresh as newJunk, load as loadJunk } from './junk.js';
import { newShelf, loadShelf } from './shelf.js';
import { newSlip, loadSlip, ring } from './slip.js';
import { newTaught, loadTaught } from './guide.js';
import { fresh as newInbox, load as loadInbox } from './inbox.js';
import { fresh as newAi, load as loadAi } from './ai.js';
import { newClan, loadClan, clanTime } from './clan.js';
import { loadPass } from './pass.js';

export const GAMES = ['tap', 'beat', 'catch', 'mine', 'flap', 'stack', 'slice', 'pins', 'pinball', 'merge', 'wheels', 'clans', 'hole', 'bridge', 'pills', 'blocks', 'snake', 'go', 'fling', 'park', 'match'];

// `from` is how big the number is when a thing turns up in the shop. Without one it comes with its level. A game turns up at a quarter of its price.
// One thing at a time: `node tools/first.mjs` prints the first half hour.
export const ITEMS = [
  { id: 'beat', layer: 1, name: 'a beat', desc: 'tap along with the beat', base: 600, once: true, game: true },
  { id: 'luck', layer: 1, name: 'good luck', desc: 'surprises and lucky hits come more often', base: 1500, from: 2500, grow: 4, ranks: 'slow', perk: 'add 5 to the lucky multiplier' },
  { id: 'double', layer: 1, name: 'twice as much', desc: 'everything counts double', base: 6000, from: 10000, grow: 8, ranks: 'slow', perk: 'golden buttons pay double' },
  { id: 'catch', layer: 2, name: 'gravity', desc: 'numbers fall. catch them', base: 200000, once: true, game: true },
  { id: 'mine', layer: 2, name: 'a shovel', desc: 'number go up, you go down', base: 560000, once: true, game: true },
  { id: 'side', layer: 2, name: 'second screen', desc: 'something to watch while you play', base: 900000, from: 7600000, once: true },
  { id: 'screens', layer: 3, name: 'another screen', desc: 'a third screen for busy people', base: 20000000, from: 12000000, grow: 6, max: 6, needs: 'side', each: ['a third screen for busy people', 'a fourth. smaller', 'screen five reacts to the other screens', 'a sixth. it might hit the corner', 'a seventh. bring glasses', 'an eighth. it is this game', 'that is as small as they come'] },
  { id: 'pass', layer: 4, name: 'battle pass', desc: 'hurry, season one is almost over', base: 120000000, from: 400000000, once: true, late: true, gag: true },
  { id: 'gold', layer: 4, name: 'premium pass', desc: 'the same screen, in gold', base: 3000000000, once: true, late: true, gag: true, needs: 'pass' },
  { id: 'crates', layer: 3, name: 'loot crates', desc: 'they fall out while you play. keys sold separately', base: 2000000, from: 14000000, once: true, late: true, gag: true },
  { id: 'junk', layer: 3, name: 'junk drawer', desc: 'collect junk as you play', base: 600000, from: 5600000, once: true, late: true, gag: true },
  { id: 'inbox', layer: 2, name: 'an inbox', desc: 'comes with spam', base: 300000, from: 3400000, once: true, late: true, gag: true },
  { id: 'panic', layer: 4, name: 'emergency button', desc: 'for when somebody walks in', base: 4000000, from: 40000000, once: true, late: true, gag: true },
  { id: 'calc', layer: 4, name: 'a calculator', desc: 'it only goes one way', base: 8000000, from: 60000000, once: true, late: true, gag: true },
  { id: 'ai', layer: 4, name: 'an AI assistant', desc: 'let it reorganize your phone', base: 20000000, from: 150000000, once: true, late: true, gag: true },
  { id: 'feed', layer: 3, name: 'the feed', desc: 'picks the next game or clip', base: 3000000, from: 25000000, once: true, late: true, gag: true },
  { id: 'streak', layer: 2, name: 'longer streaks', desc: 'streaks multiply one step further', base: 20000, from: 41000, grow: 4, ranks: 'slow', perk: 'streaks build faster' },
  { id: 'sleep', layer: 2, name: 'insomnia', desc: 'it taps itself while you\'re away', base: 40000, from: 190000, once: true },
  { id: 'doctor', layer: 3, name: 'physician, play thyself', desc: 'it plays your games for you, for half pay', base: 420000, from: 7000000, once: true },
  { id: 'flap', layer: 2, name: 'wings', desc: 'one button, many gaps', base: 1100000, once: true, game: true },
  { id: 'stack', layer: 3, name: 'height', desc: 'stack up a high-rise', base: 3000000, once: true, game: true },
  { id: 'slice', layer: 3, name: 'slice', desc: 'slice fruit in midair', base: 12000000, once: true, game: true, late: true },
  { id: 'pins', layer: 3, name: 'pins', desc: 'the game from the ad. the actual one', base: 34000000, once: true, game: true, late: true },
  { id: 'pinball', layer: 3, name: 'pinball', desc: 'two flippers and no plan', base: 57000000, once: true, game: true, late: true },
  { id: 'merge', layer: 4, name: 'addition', desc: 'two plus two, over and over', base: 96000000, once: true, game: true },
  { id: 'wheels', layer: 4, name: 'okay wheels', desc: "insurance pays even if you wipe out", base: 160000000, once: true, game: true, late: true },
  { id: 'clans', layer: 4, name: 'cash of clans', desc: 'a village, and people who want what you have', base: 1100000000, once: true, game: true },
  { id: 'bridge', layer: 4, name: 'bridge', desc: 'the ad with the wrong gate', base: 2100000000, once: true, game: true, late: true },
  { id: 'hole', layer: 4, name: 'a hole', desc: 'eat a town through a hole', base: 480000000, once: true, game: true, late: true },
  { id: 'pills', layer: 4, name: 'a prescription', desc: 'cure the bottle of its minuses', base: 6000000000, once: true, game: true },
  { id: 'blocks', layer: 4, name: 'falling blocks', desc: 'the long one is on its way', base: 17000000000, once: true, game: true, late: true },
  { id: 'snake', layer: 4, name: 'hunger', desc: 'the button eats numbers', base: 56000000000, once: true, game: true },
  { id: 'go', layer: 4, name: 'go', desc: 'surround stones to take them off the board', base: 130000000000, once: true, game: true, late: true },
  { id: 'fling', layer: 4, name: 'fling', desc: 'launch birds at gnome banks', base: 360000000000, once: true, game: true, late: true },
  { id: 'park', layer: 5, name: 'parking', desc: 'everybody wants to leave at once', base: 1000000000000, once: true, game: true, late: true },
  { id: 'match', layer: 5, name: 'three in a row', desc: 'line them up and they add up', base: 3000000000000, once: true, game: true },
];
// Graphics, sold separately. Half what the game was. They do nothing whatsoever.
const SELL = {
  tap: 'legally distinct from a cookie', beat: 'the eighties, but you were not there', catch: 'now it looks like work', mine: 'fresh coat of pixels', flap: 'hedges by the mile',
  stack: 'realtor took the photos', slice: 'fancy grocery store fruit', merge: 'fourteen shades of beige', clans: 'the village has roofs now', pills: 'eight whole bits', snake: 'worse, on purpose',
  hole: 'a nicer town, for a while', blocks: 'corners. shiny ones', park: 'die-cast cars', go: 'a wooden board and a face on every stone',
  bridge: 'your troops have legs now', pins: 'exactly like the ad, for once', pinball: 'bulbs from an old movie sign', wheels: 'a real shopping cart', fling: 'they were birds the whole time', match: 'candy by the scoop', side: 'he has a hat',
};
export const LOOKS = [...GAMES.slice(1), 'side', 'tap'].map(g => ({ id: 'c_' + g, look: g, layer: g === 'tap' ? 4 : 0, name: (g === 'side' ? 'second screen' : g === 'tap' ? 'button' : g === 'clans' ? 'cash of clans' : g) + ' graphics', desc: SELL[g], base: g === 'tap' ? 100000000 : ITEMS.find(i => i.id === g).base / 2, once: true }));
// Where points can come from, for the statement.
export const SOURCES = [...GAMES, 'auto', 'side', 'doctor', 'luck', 'sleep', 'feed'];
const ALL = [...ITEMS, ...TREE, ...LOOKS, ...WEAR, ...HD, ...DIPPED, ...ODD], byId = Object.fromEntries(ALL.map(i => [i.id, i]));
export const item = id => byId[id];

// The general store: what counts in every game, what there is to play, and what gets on with it without you.
// Anything that belongs to one game is in that game's own shop (trees.js). Graphics are with the cosmetics.
const HELP = ['feed', 'side', 'screens', 'sleep', 'doctor', 'panic', 'calc', 'crates', 'junk', 'inbox', 'ai', 'pass', 'gold'];
export const SHELVES = [
  { id: 'power', name: 'boosts', note: 'they work in every game', items: ITEMS.filter(i => !i.game && !HELP.includes(i.id)) },
  { id: 'games', name: 'games', note: 'more ways to play', items: ITEMS.filter(i => i.game) },
  { id: 'help', name: 'helpers', note: 'some of them help', items: ITEMS.filter(i => HELP.includes(i.id)) },
  { id: 'looks', name: 'graphics', note: 'a whole look for each game', items: [...LOOKS] },
];

// The general store's levels, named for how it is going for the player. One opens for good once the number reaches `at`.
export const LAYERS = [
  { name: 'harmless', at: 0 },
  { name: 'one more go', at: 200 },
  { name: 'a habit', at: 5000 },
  { name: 'a problem', at: 500000 },
  { name: 'send help', at: 30000000 },
  { name: 'too late', at: 1000000000 },
];
// When a thing turns up, for good.
export const opensAt = i => Math.max(LAYERS[i.layer].at, i.from || (i.game ? i.base / 4 : 0));
for (const g of SHELVES) g.items.sort((a, b) => opensAt(a) - opensAt(b) || a.base - b.base);
export const depth = s => LAYERS.filter(l => s.total >= l.at).length - 1;   // deepest open layer

export const SHOP_AT = 50;          // total at which the shop shows up
export const AWAY_CAP = 8 * 3600;   // longest absence that pays, in seconds

export const HANDS = ['right', 'mirror', 'left'];   // the middle one is a joke: it holds the whole game up to a mirror
export const DOCTOR = ['on', 'idle', 'off'];   // always plays, plays when you stop, never plays

export const fresh = () => ({
  v: 1, total: 0, spent: 0, taps: 0, surprises: 0, zeros: 0, made: 0, cuts: {}, board: null, binned: false, own: {}, plain: {}, wear: {}, low: {}, dip: {}, arrow: null, photo: false, faceOn: false, quiet: false, deal: null, best: {}, seen: {}, mode: 'tap', again: 0, floor: 0, knocked: 0, rest: 0, had: 0, fed: 0, hush: false, mute: false, noMusic: false, beatSong: '', sideOff: false, hand: 'right', doctor: 'idle', last: 0,
  clan: newClan(), loot: newLoot(), junk: newJunk(), shelf: newShelf(), deeds: newDeeds(), slip: newSlip(), ball: { out: false, n: 0 }, taught: newTaught(), inbox: newInbox(), ai: newAi(), vol: { music: 8, sound: 5, v: 2 },      // volumes go from 0 to 11. Sounds sit under the music
  coin: { n: 0, x: 1, heat: 0, off: false },      // numbercoin: how many, how it is doing, and the cards that mine it
  paint: {},                                      // seconds played in each game with the painting club's skin on. Kept for good
  pass: { at: 0, looks: 0 },      // the battle pass: when you first looked, and how many times since
  from: {}, time: {}, hist: [],     // for the statement: points by source, seconds by game, [seconds played, total]
});

// Accepts whatever was in storage and returns a state that is safe to play.
export function load(raw) {
  const s = fresh();
  let o;
  try { o = JSON.parse(raw); } catch { return s; }
  if (!o || typeof o !== 'object') return s;
  const num = x => (Number.isFinite(x) && x > 0 ? x : 0);
  s.total = num(o.total);
  s.spent = Math.min(num(o.spent), s.total);
  for (const k of ['total', 'spent']) {
    const low = o[k + 'Low'];
    if (Number.isFinite(low) && low && Math.abs(low) <= s[k] * Number.EPSILON) s[k + 'Low'] = low;
  }
  s.again = Math.min(302, Math.floor(num(o.again))); s.floor = Math.min(num(o.floor), s.total); s.knocked = Math.floor(num(o.knocked));
  s.fed = Math.floor(num(o.fed)); s.rest = num(o.rest); s.had = Math.floor(num(o.had));
  s.taps = num(o.taps);
  s.surprises = num(o.surprises);
  // Saves from before zeros existed get the ones their digits would have earned.
  s.zeros = o.zeros === undefined ? Math.max(0, digits(s.total) - 3) : Math.floor(num(o.zeros));
  s.made = Math.max(s.zeros, Math.floor(num(o.made)));
  for (const i of ALL) if (o.cuts?.[i.id] === true) s.cuts[i.id] = true;
  if (Array.isArray(o.board) && o.board.length === 16 && o.board.every(v => v === 0 || (['number', 'string'].includes(typeof v) && v >= 2 && v <= 2 ** 20 && Number.isInteger(Math.log2(v))))) {
    s.board = o.board.map(Number);
    s.binned = o.binned === true;
  }
  s.last = num(o.last);
  s.junk = loadJunk(o.junk); s.shelf = loadShelf(o.shelf); s.slip = loadSlip(o.slip); s.ball = { out: o.ball?.out === true, n: Math.min(5, Math.floor(num(o.ball?.n))) }; s.inbox = loadInbox(o.inbox); s.ai = loadAi(o.ai); s.loot = loadLoot(o.loot); for (const k of ['music', 'sound']) if (Number.isFinite(o.vol?.[k])) s.vol[k] = Math.max(0, Math.min(11, Math.round(o.vol[k])));
  if (o.vol && o.vol.v !== 2 && s.vol.sound === 8) s.vol.sound = 5;      // 8 was where it used to start, and it drowned the music
  s.mute = o.mute === true; s.noMusic = o.noMusic === true;
  s.sideOff = o.sideOff === true; s.quiet = o.quiet === true; s.hush = o.hush === true;
  if (HANDS.includes(o.hand)) s.hand = o.hand;
  s.doctor = DOCTOR.includes(o.doctor) ? o.doctor : o.doctorOff === true ? 'off' : 'idle';   // it used to be only on or off
  for (const i of ALL) {
    const n = Math.floor(num(o.own?.[i.id]));
    if (!n) continue;
    // Keep grandfathered counts, but reject impossible exponents from damaged saves.
    const limit = i.once ? 1 : i.oldMax || i.max || (i.grow ? Math.floor(Math.log(Number.MAX_VALUE / i.base) / Math.log(i.grow)) : Number.MAX_SAFE_INTEGER);
    s.own[i.id] = Math.min(n, limit);
  }
  if (WEAR.some(i => i.slot === 'music' && i.kind === o.beatSong && (i.kind === 'night' || s.own[i.id]))) s.beatSong = o.beatSong;
  for (const id of Object.keys(s.cuts)) {
    const i = item(id);
    if (i.slot || i.odd) delete s.cuts[id];
    else if (soldOut(s, id)) liftZero(s, id);
  }
  s.made = Math.max(s.made, s.zeros + Object.keys(s.cuts).length);
  s.taught = loadTaught(o.taught, s.own);
  for (let n = 1; n <= Math.min(s.again, 99); n++) for (const i of prizes(n)) s.own[i.id] = 1;
  if (o.plain && typeof o.plain === 'object') { for (const i of LOOKS) if (o.plain[i.look] === true) s.plain[i.look] = true; }
  else for (const g of usedToBeLoud(s)) s.own['c_' + g] = 1;
  for (const i of WEAR) if (o.wear?.[i.slot] === i.kind && s.own[i.id]) s.wear[i.slot] = i.kind;
  s.photo = o.photo === true; s.faceOn = o.faceOn === true;                        // your own picture instead of a face; your face on the big button too
  for (const i of HD) if (o.low?.[i.hd] === true && s.own[i.id]) s.low[i.hd] = true;
  for (const i of DIPPED) if (o.dip?.[i.hat] === i.fin && s.own[i.id]) s.dip[i.hat] = i.fin;
  if (o.arrow && typeof o.arrow === 'object') { const { on, x, y, at } = o.arrow; if (typeof on === 'string' && on.length < 80) s.arrow = { on }; else if (typeof at === 'string' && [x, y].every(v => Number.isFinite(v) && v >= 0 && v <= 1)) s.arrow = { x, y, at }; }
  if (o.deal && WEAR.some(i => i.id === o.deal.id) && num(o.deal.until)) s.deal = { id: o.deal.id, until: num(o.deal.until) };
  s.clan = loadClan(o.clan);
  s.pass = loadPass(o.pass); s.deeds = loadDeeds(o.deeds);
  s.coin.n = num(o.coin?.n); s.coin.heat = Math.min(1, num(o.coin?.heat)); s.coin.off = o.coin?.off === true;
  if (num(o.coin?.x)) s.coin.x = Math.max(COIN.low, Math.min(COIN.high, o.coin.x));
  if (num(o.best?.sky)) s.best.sky = num(o.best.sky);
  for (const g of GAMES) {
    if (num(o.best?.[g])) s.best[g] = num(o.best[g]);
    if (o.seen?.[g]) s.seen[g] = true;
  }
  // The lift builds a row for every step of the shaft. Allow ample room for old records,
  // but don't allocate an unbounded shaft from a damaged copy.
  if (s.best.mine > 100000) s.best.mine = 100000;
  for (const k of SOURCES) if (num(o.from?.[k])) s.from[k] = num(o.from[k]);
  for (const g of GAMES) if (num(o.time?.[g])) s.time[g] = num(o.time[g]);
  for (const g of [...GAMES, 'side']) if (num(o.paint?.[g])) s.paint[g] = num(o.paint[g]);
  if (Array.isArray(o.hist)) for (const p of o.hist.slice(-HIST)) {
    const [a, b] = s.hist.at(-1) || [0, 0];
    if (Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]) && p[0] >= a && p[1] >= b && p[1] <= s.total) s.hist.push([p[0], p[1]]);
  }
  if (GAMES.includes(o.mode) && hasGame(s, o.mode)) s.mode = o.mode;
  return s;
}

export const owned = (s, id) => s.own[id] || 0;
export const hasGame = (s, g) => g === 'tap' || owned(s, g) > 0;
export const wallet = s => Math.max(0, (s.total - s.spent) + ((s.totalLow || 0) - (s.spentLow || 0)));

// After enough doors a whole tap can be smaller than the gap between two doubles.
// Carry the rounding error into the next addition, including across a save.
function add(s, key, amount) {
  const was = s[key], low = key + 'Low', inc = amount + (s[low] || 0), next = was + inc;
  s[key] = Math.min(Number.MAX_VALUE, next);
  if (next >= 2 ** 52) s[low] = !Number.isFinite(next) ? 0 : was >= inc ? inc - (next - was) : was - (next - inc);
}

// ---- zeros: the second currency. `zeros` is what you hold, `made` is every one you ever got ----
// Two ways to get one: the number grows a digit, or you reach the next goal in a game.
export function digits(n) {
  if (n < 1) return 1;
  const log = Math.log10(n);
  // log10 can round up to an integer one or more points before a new digit.
  return Number.isInteger(log) && n < Number('1e' + log) ? log : Math.floor(log) + 1;
}
export function giveZeros(s, n) {
  if (n > 0) { s.zeros += n; s.made += n; }
}
// A zero for every so many steps past your best. Returns how many were earned.
const EVERY = { beat: 20, catch: 20, stack: 5, snake: 5, flap: 5, merge: 1, match: 10, mine: 25, sky: 40, pills: 1, clans: 10, slice: 20, fling: 3, pins: 3, bridge: 3, hole: 100, blocks: 10, park: 3, go: 3, pinball: 20000, wheels: 2 };   // merge counts doublings past 32
export function record(s, game, value) {
  const best = s.best[game] || 0;
  if (value <= best) return 0;
  s.best[game] = value;
  const n = Math.floor(value / EVERY[game]) - Math.floor(best / EVERY[game]);
  giveZeros(s, n);
  return n;
}
// Taking over a run the doctor started: only what you add to it counts as yours, until a run of your own begins.
// A streak that breaks part way (`streaky`) keeps no more of the doctor's than is left of it.
export const inherit = value => ({ base: value, last: value });
export function yours(run, value, streaky) {
  if (value < run.last) run.base = streaky ? Math.min(run.base, value - 1) : 0;
  run.last = value;
  return value - run.base;
}
// The next goal in a game, as a score to reach. The button's own goal is the next digit.
export const goal = (s, game) => EVERY[game] ? (Math.floor((s.best[game] || 0) / EVERY[game]) + 1) * EVERY[game] : 10 ** Math.max(3, digits(s.total));
// Worth pointing out before full price is paid: always for a game (not the very first), now and then for anything else that's a lot of what you have.
export const MANY = 5, OFTEN = 480;                    // more zeros than this is hoarding. And seconds between hints about things that aren't games
export const withZero = (s, id) => Math.floor(listPrice(s, id) / 10);
export const hintZero = (s, id, since = Infinity) => !s.hush && canBuy(s, id) && canCut(s, id) && withZero(s, id) < cost(s, id) && (byId[id].game ? GAMES.some(g => g !== 'tap' && hasGame(s, g)) : cost(s, id) >= 5000 && cost(s, id) >= wallet(s) * 0.3 && since > OFTEN);
// Over MANY of them: what the goat has to say about it, when you're buying something. `hush` is that you've told it to stop. A game you could have right now comes first, half the time.
export function nagZeros(s, r = Math.random, mid = false) {       // mid: halfway through buying something, so don't bring up another
  if (s.zeros <= MANY || s.hush) return '';
  const n = s.zeros.toLocaleString('en-US'), g = GAMES.find(g => byId[g] && canCut(s, g) && wallet(s) < cost(s, g) && wallet(s) >= withZero(s, g));
  if (g && !mid && r() < 0.5) return `you can afford ${byId[g].name} if you put a zero on it`;
  const all = [`${n} zeros. saving up for a rainy day?`, `those ${n} zeros aren't going to spend themselves`, `${n} zeros. is this the retirement plan?`, `you know you can use the zeros, right? you have ${n}`, `${n} zeros and still paying full price`, `full price? with ${n} zeros? meh`, `technically a nag is a horse. use your ${n} zeros`, `someone's going to find ${n} zeros under your mattress`];
  return all[Math.floor(r() * all.length)];
}
export function spendZero(s) {
  if (s.zeros < 1) return false;
  s.zeros--;
  return true;
}

export function earn(s, n, from) {
  if (!(n > 0) || !Number.isFinite(n)) return 0;
  const before = digits(s.total);
  add(s, 'total', n);
  if (from) s.from[from] = Math.min(Number.MAX_VALUE, (s.from[from] || 0) + n);
  giveZeros(s, digits(s.total) - Math.max(3, before));   // from four digits on
  return n;
}

// A zero put on a price takes a zero off it. It stays there, and can be lifted off again, until the thing is
// bought: only then is it gone. One to an item.
export const listPrice = (s, id) => Math.floor(byId[id].base * (byId[id].grow || 1) ** owned(s, id));
export const cost = (s, id) => s.cuts[id] ? Math.floor(listPrice(s, id) / 10) : onDeal(s, id) ? Math.round(listPrice(s, id) * DEAL.pay) : listPrice(s, id);
export const canCut = (s, id) => s.zeros > 0 && !byId[id].slot && !byId[id].odd && !s.cuts[id] && !soldOut(s, id) && isOpen(s, id);
export function cutPrice(s, id) {
  if (!canCut(s, id)) return false;
  s.zeros--;
  return s.cuts[id] = true;
}
export function liftZero(s, id) {
  if (!s.cuts[id]) return false;
  delete s.cuts[id]; s.zeros++;
  return true;
}
// The boosts that multiply everything run out. Each round the shop gets more of them in than the last time, and that, with the prestige itself, is what the number climbs by.
export const STOCK = { finger: [10, 5], auto: [10, 5], double: [2, 1], luck: [20, 0] };
export const stock = (s, id) => STOCK[id] ? STOCK[id][0] + STOCK[id][1] * s.again : Infinity;
const most = (s, i) => i.once ? 1 : i.max || stock(s, i.id);
// Anything paid for inside a game.
export function pay(s, price, what = '') {
  if (!(price >= 0) || wallet(s) < price) return false;
  add(s, 'spent', price); if (what) ring(s.slip, what, price);
  return true;
}
export const soldOut = (s, id) => id === 'x_box' ? !unworn(s).length : owned(s, id) >= most(s, byId[id]);
// The shop opens by how big the number is, a game's own upgrades by how far you have got in it.
export function isOpen(s, id) {
  const i = byId[id];
  if (i.prize) return false;                            // earned, by starting again
  if (i.hd) return i.hd === 'you' ? looked(s) : owned(s, i.hd) > 0;
  if (i.fin) return owned(s, i.hat) > 0;
  if (i.slot || i.odd) return looked(s) && (!i.of || owned(s, 'x_' + i.of) > 0);     // a hat's own rack opens when you have the hat
  if (i.look) return looked(s) && hasGame(s, i.look) && i.layer <= depth(s);
  if (!i.tree) return (s.total >= opensAt(i) || owned(s, id) > 0) && (!i.needs || owned(s, i.needs) > 0);
  const [where, far] = Object.entries(i.at)[0];
  return hasGame(s, i.tree) && (i.part !== 'up' || owned(s, 'm_up') > 0) && (where === 'total' ? s.total : s.best[where] || 0) >= far;
}
export const describe = (s, id) => id === 'm_more' ? WORRY[Math.min(owned(s, id), WORRY.length - 1)] : byId[id].each?.[owned(s, id)] || byId[id].desc;
export const canBuy = (s, id) => !soldOut(s, id) && isOpen(s, id) && wallet(s) >= cost(s, id);

export function buy(s, id) {
  if (!canBuy(s, id)) return false;
  ring(s.slip, byId[id].name, cost(s, id), !!s.cuts[id]); add(s, 'spent', cost(s, id));
  delete s.cuts[id];
  s.own[id] = owned(s, id) + 1;
  if (byId[id].slot) s.wear[byId[id].slot] = byId[id].kind;        // you put it on in the shop
  // With the third game, the first one gets its graphics free, so you know what you are missing. That opens the cosmetics.
  if (byId[id].game && !looked(s) && GAMES.filter(g => g !== 'tap' && hasGame(s, g)).length > 2) { const g = GAMES.find(g => g !== 'tap' && hasGame(s, g)); if (g) s.own['c_' + g] = 1; }
  return true;
}

// ---- cosmetics: one worn in each slot, and none of them do anything ----
export const unworn = s => WEAR.filter(i => !i.prize && !owned(s, i.id) && (!i.of || owned(s, 'x_' + i.of)));
export function wear(s, id) {                         // puts on what you own, or takes it off
  const { slot, kind } = byId[id];
  if (!slot || !owned(s, id)) return false;
  if (s.wear[slot] === kind) delete s.wear[slot]; else s.wear[slot] = kind;
  return true;
}
// The good version. Buying it puts it on; after that this swaps the two.
export const isHd = (s, id) => owned(s, 'hd_' + id) > 0 && !s.low[id];
export function swapHd(s, id) {
  const wet = s.dip[id]; if (!owned(s, 'hd_' + id)) { if (!buy(s, 'hd_' + id)) return false; } else if (wet) delete s.low[id]; else if (s.low[id]) delete s.low[id]; else s.low[id] = true;
  if (byId[id]) s.wear[byId[id].slot] = byId[id].kind;
  delete s.dip[id]; return true;
}
// Dips a hat, buying it if need be. '' is how it came.
export function dip(s, id, k) {
  const it = `fin_${k}_${byId[id].kind}`; if (k && !owned(s, it) && !buy(s, it)) return false;
  if (k) s.dip[id] = k; else delete s.dip[id];
  s.wear.hat = byId[id].kind; return true;
}
// Fire, water, earth and air, on any hats: something turns up. Nothing in the game mentions it.
export const hasArrow = s => ['fire', 'water', 'earth', 'air'].every(k => DIPPED.some(i => i.fin === k && owned(s, i.id)));
// Bundles. Putting one on takes off whatever came with another one, and leaves the rest of your things alone.
export const BUNDLE_PAY = 0.6;
const inBundles = new Set(BUNDLES.flatMap(b => b.parts));
export const missing = (s, b) => b.parts.filter(id => !owned(s, id));
export const bundleList = (s, b) => missing(s, b).reduce((n, id) => n + listPrice(s, id), 0);
export const bundleCost = (s, b) => Math.ceil(bundleList(s, b) * BUNDLE_PAY);
export const canBundle = (s, b) => looked(s) && missing(s, b).length > 0 && wallet(s) >= bundleCost(s, b);
export const bundleOn = (s, b) => b.parts.every(id => s.wear[byId[id].slot] === byId[id].kind);
function dressAs(s, b) {
  for (const i of WEAR) if (s.wear[i.slot] === i.kind && inBundles.has(i.id)) delete s.wear[i.slot];
  if (b) for (const id of b.parts) s.wear[byId[id].slot] = byId[id].kind;
}
export function buyBundle(s, b) {
  if (!canBundle(s, b)) return false;
  ring(s.slip, `${b.name}, all of it`, bundleCost(s, b)); add(s, 'spent', bundleCost(s, b));
  for (const id of b.parts) s.own[id] = 1;
  dressAs(s, b);
  return true;
}
export function wearBundle(s, b) {                     // on, or off again
  if (missing(s, b).length) return false;
  dressAs(s, bundleOn(s, b) ? null : b);
  return true;
}
// Opens a mystery box: something you do not have, picked by r (0 to 1). Returns its id.
export function openBox(s, r) {
  if (!buy(s, 'x_box')) return '';
  const left = unworn(s), i = left[Math.min(left.length - 1, Math.floor(r * left.length))];
  s.own[i.id] = 1; s.wear[i.slot] = i.kind;
  return i.id;
}
// Today's deal lasts ten minutes. Then there is another one.
export const DEAL = { ms: 600000, pay: 0.7 };
export const onDeal = (s, id) => s.deal?.id === id && !owned(s, id);
export function turnDeal(s, now, r) {
  if (s.deal && now < s.deal.until && s.deal.until - now <= DEAL.ms) return;
  const pool = unworn(s).filter(i => i.id !== s.deal?.id), left = pool.length ? pool : unworn(s);
  s.deal = left.length ? { id: left[Math.min(left.length - 1, Math.floor(r * left.length))].id, until: now + DEAL.ms } : null;
}

// ---- ranks: buying enough of one thing earns its perk again ----
export const RANKS = ['bronze', 'silver', 'gold', 'diamond', 'cosmic'];
const STEPS = { fast: [5, 10, 25, 50, 65], slow: [2, 4, 6, 9, 12] };
export const rank = (s, id) => (STEPS[byId[id].ranks] || []).filter(n => owned(s, id) >= n).length;
// What is next: { name, need, part } or null at the top (or for things without ranks).
export function nextRank(s, id) {
  const steps = STEPS[byId[id].ranks], r = rank(s, id);
  if (!steps || r >= steps.length) return null;
  const from = r ? steps[r - 1] : 0;
  return { name: RANKS[r], need: steps[r] - owned(s, id), part: (owned(s, id) - from) / (steps[r] - from) };
}

export const power = s => PRESTIGE.pay ** s.again * (1 + owned(s, 'finger')) * 2 ** (rank(s, 'finger') + owned(s, 'double'));
// What one point in the game being played is worth. Later games pay better, so the new one is the one to play and the next is never far off.
// The numbers bring each game up to a curve that climbs 8% a game, and faster at the end where the prices do; what each earned before that was measured with the doctor (tools/econ.mjs).
export const PAYS = { catch: 1.5, flap: 1.6, stack: 1.1, slice: 2, bridge: 2.6, hole: 2, blocks: 2, snake: 1.3, go: 6.5, fling: 2.6, park: 4, match: 2.6, pinball: 1.45, wheels: 1.35 };
export const worth = s => power(s) * (PAYS[s.mode] || 1);
// The crew: everyone the button has tapping for you, and what one tap of your own is worth there.
export const crewRate = s => TREE.reduce((n, i) => n + (i.rate || 0) * owned(s, i.id), 0) * power(s);
export const tapPays = s => power(s) * 2 ** owned(s, 't_hard') + 0.05 * owned(s, 't_clap') * crewRate(s);
export const idleRate = s => autoRate(s) + crewRate(s);
// Most games' shops sell something that pays half as much again, and again.
export const extra = (s, id) => 1 + 0.5 * owned(s, id);
export const autoRate = s => 0.5 * owned(s, 'auto') * 2 ** rank(s, 'auto') * power(s);
export const streakMult = (s, n) => Math.min(3 + owned(s, 'streak'), 1 + n * (0.1 + 0.05 * rank(s, 'streak')));
export const luckyPays = s => 10 + 5 * rank(s, 'luck');
export const goldPays = s => 2 ** rank(s, 'double');

// Worth interrupting for: something new you can pay for, or the purchase that finishes a rank.
// A game's own upgrades only come up while you are in it, and the pointless ones never do.
// The red number on a game: things in its shop that are new to you, or about to rank up, and that you can pay for. Buying one takes it off.
export const todo = (s, game) => TREE.filter(i => i.tree === game && canBuy(s, i.id) && (!owned(s, i.id) || nextRank(s, i.id)?.need === 1)).map(i => i.id);
export const offers = s => [...ITEMS, ...LOOKS, ...TREE.filter(i => i.tree === s.mode && !i.joke)].filter(i => canBuy(s, i.id) && (!owned(s, i.id) || nextRank(s, i.id)?.need === 1)).map(i => i.id);

// The boosts that work in every game are sold in one shop or another, and playing something else you would never see them.
// This is the best value among them, once it costs less than half of what you have. Following it is enough to never get stuck.
const BOOSTS = ['finger', 'double', 'luck', 'streak', ...TREE.filter(i => i.rate).map(i => i.id)], BARGAIN = 0.4;
export function bargain(s) {
  let best = '', most = 0;
  for (const id of BOOSTS) {
    if (!canBuy(s, id) || cost(s, id) > wallet(s) * BARGAIN) continue;
    const next = nextRank(s, id), now = power(s), then = id === 'finger' ? power({ ...s, own: { ...s.own, finger: owned(s, id) + 1 } }) / now + (next ? 1 / next.need : 0) : id === 'double' ? 2 : byId[id].rate ? 1 + byId[id].rate / (60 + idleRate(s) / now) : 1.15;      // a game earns about 60 taps a second
    const value = Math.log(then) / cost(s, id); if (value > most) { most = value; best = id; }
  }
  return best;
}

// ---- prestige: everywhere else the number goes back to nothing. Here it cannot, so everything else does ----
// `again` is how often, `floor` what the number was the last time.
export const PRESTIGE = { from: 1e7, step: 10, pay: 1.5 };
const TITLES = ['beginner', 'experienced beginner', 'senior beginner', 'head of starting over', 'vice president of again', 'professor of not stopping', 'grand master of the first five minutes', 'emperor of having less', 'regional manager of gravity', 'point of no return'];
export const titleAt = n => TITLES[n] || `${TITLES.at(-1)}, ${n - TITLES.length + 2} times`;
export const prestigeAt = s => PRESTIGE.from * PRESTIGE.step ** s.again;
export const canPrestige = s => s.total >= prestigeAt(s);
export const climbed = s => s.total - s.floor;                 // since then
const keeps = i => i.game || i.look || i.slot || i.odd || i.gag || i.hd || i.fin;
export function prestige(s) {
  if (!canPrestige(s)) return false;
  for (const i of ALL) if (!keeps(i)) { delete s.own[i.id]; if (s.cuts[i.id]) { delete s.cuts[i.id]; s.zeros++; } }
  s.again++; s.floor = s.spent = s.total;
  if (s.totalLow || s.spentLow) s.spentLow = s.totalLow || 0;
  for (const i of prizes(s.again)) s.own[i.id] = 1;
  return true;
}

// ---- enough: always costs a little more than you have. Only leaving the game alone brings it down ----
// `rest` is seconds since you last played, `had` how often you have had enough. It takes nothing: one more tap and you have not.
export const ENOUGH = { over: 0.1, rest: 300 };
export const hasEnough = s => s.rest >= ENOUGH.rest;
export const enoughCost = s => { const w = Math.floor(wallet(s)); return hasEnough(s) ? w : w + Math.max(1, Math.ceil(w * ENOUGH.over * (1 - s.rest / ENOUGH.rest))); };

// ---- numbercoin: made up, worthless, and somehow the best thing in the mine ----
// What one is worth swings about. Cash in whenever you like: that can be a bad deal, but it always adds.
export const COIN = { low: 0.1, high: 12, worth: 400, each: 0.04 };
export const coinWorth = s => COIN.worth * s.coin.x * power(s);
export function coinStep(s, r1, r2) {                    // once a second
  let l = Math.log(s.coin.x);
  l += -0.03 * l + (r1 - 0.5) * 0.35 + (r2 < 0.012 ? -1.6 : r2 > 0.988 ? 1.3 : 0);
  s.coin.x = Math.max(COIN.low, Math.min(COIN.high, Math.exp(l)));
}
export function cashIn(s) {
  const got = earn(s, s.coin.n * coinWorth(s), 'mine');
  if (got) s.coin.n = 0;
  return got;
}
// The cards. Two run cool, and each fan is good for two more. Beyond that they heat up, cut out, and cool down again.
export const cards = s => owned(s, 'm_card');
export const tooMany = s => Math.max(0, cards(s) - 2 - 2 * owned(s, 'm_fan'));
export const coinRate = s => s.coin.off ? 0 : cards(s) * COIN.each * (owned(s, 'm_farm') ? 5 : 1);
export function runCards(s, dt) {
  const c = s.coin;
  if (!cards(s)) return;
  c.n += coinRate(s) * dt;
  c.heat = Math.max(0, Math.min(1, c.heat + dt * (c.off || !tooMany(s) ? -0.06 : 0.01 + 0.01 * tooMany(s))));
  if (c.heat >= 1) c.off = true; else if (c.heat <= 0.2) c.off = false;
}

// ---- surprises ----
// The rolling number: a share of what you have, r from 0 to 1, but never more than half a minute of good playing. Luck is a treat, not the way to get anywhere.
export const rolls = (s, r) => Math.max(power(s) * 40, Math.min(climbed(s) * (0.03 + r * 0.07), power(s) * 1800));
export const SURPRISES = ['gold', 'frenzy', 'rain', 'giant', 'roll'];
const luck = s => 1 + 0.25 * owned(s, 'luck');
export const nextSurprise = (s, r) => Math.max(5, (12 + 14 * r) / luck(s));   // seconds until the next one
export const luckyChance = s => Math.min(0.15, 0.025 * luck(s));              // a hit that pays luckyPays() times
export function pickSurprise(s, last, r) {
  if (!s.surprises) return 'gold';      // the first one is always one you can tap
  const can = SURPRISES.filter(k => k !== last && (k !== 'giant' || s.mode === 'tap' || s.mode === 'beat'));
  return can[Math.floor(r * can.length)];
}

// ---- the statement's record keeping ----
const HIST = 240;
export const playTime = s => GAMES.reduce((n, g) => n + (s.time[g] || 0), 0);
// Keeps a line of the total over time that never needs more than HIST points.
export function chart(s) {
  const now = playTime(s), last = s.hist.at(-1);
  if (last && now - last[0] < Math.max(5, now / (HIST / 2))) return;
  s.hist.push([Math.round(now), s.total]);
  if (s.hist.length >= HIST) s.hist = s.hist.filter((_, i) => i % 2 === 0 || i === s.hist.length - 1);
}

// How far along you are, 0 to 1: the share of different things bought.
const ONCE = ITEMS.filter(i => i.once), REAL = ONCE.filter(i => !i.gag);
export const noise = s => s.quiet ? 0 : REAL.filter(i => owned(s, i.id)).length / REAL.length;

// Games that dress up as what they are: the ones whose graphics you have bought, and have not switched off.
// quiet: the plain theme. What you bought stays yours, and none of it shows until this is off.
export const loud = s => s.quiet ? [] : LOOKS.filter(i => owned(s, i.id) && !s.plain[i.look] && hasGame(s, i.look)).map(i => i.look);
export const looked = s => LOOKS.some(i => owned(s, i.id));
// They used to turn by themselves, one with each new thing. Whatever a save had in colour then, it owns now.
function usedToBeLoud(s) {
  const n = REAL.filter(i => owned(s, i.id)).length, all = ONCE.every(i => i.late || owned(s, i.id)), games = GAMES.filter(g => g !== 'tap' && hasGame(s, g));
  const out = games.slice(0, all ? games.length : Math.max(0, Math.min(n - 1, games.length - 1)));
  if (n >= 4 && owned(s, 'side')) out.push('side');
  if (all) out.push('tap');
  return out;
}

// 0 is a flat white square, 1 is a finished button.
export const definition = s => Math.min(1, s.taps / 150);

// Pays for time away. Returns how much was added.
export function comeBack(s, now) {
  const secs = s.last ? Math.min(AWAY_CAP, Math.max(0, (now - s.last) / 1000)) : 0;
  if (s.last) s.rest += Math.max(0, (now - s.last) / 1000);
  s.last = now;
  if (owned(s, 'clans')) clanTime(s.clan, secs, owned(s, 'k_over') ? 2 : 1);
  return owned(s, 'sleep') ? earn(s, Math.floor(secs * idleRate(s)), 'sleep') : 0;
}

// For the widget: enough to do the sum in comeBack without the game, and what one press out there is worth.
export const note = (s, skin) => ({ total: s.total, at: s.last, rate: owned(s, 'sleep') ? idleRate(s) : 0, cap: AWAY_CAP, tap: tapPays(s), skin, ...(skin === 'dino' ? { colors: fieldColors } : {}) });
export function pressed(s, n) { if (!Number.isSafeInteger(n) || n <= 0) return 0; s.taps += n; return earn(s, Math.floor(n * tapPays(s)), 'tap'); }

// Rhythm: how good is a tap this many milliseconds from the note?
export function judge(ms, ear = 0) {            // a better ear is less strict
  const a = Math.abs(ms);
  return a <= 65 + 12 * ear ? 'perfect' : a <= 140 + 12 * ear ? 'good' : null;
}

// 1.2M, for places too small for words.
const tight = new Intl.NumberFormat('en-US', { notation: 'compact', maximumSignificantDigits: 3 });
export const tiny = n => n < 1e15 ? tight.format(n) : n.toExponential(0).replace('e+', 'e');

// What each upgrade you own is doing for you right now: a figure, and the same in words.
export function perks(s) {
  const rate = autoRate(s), pct = +(luckyChance(s) * 100).toFixed(1), out = [];
  const add = (id, value, text) => { if (owned(s, id)) out.push({ id, value, text }); };
  add('finger', tiny(tapPays(s)), `heavier finger: every tap is worth ${fmt(tapPays(s))}`);
  add('auto', `${tiny(rate)}/s`, `tapping itself: +${rate < 100 ? +rate.toFixed(1) : fmt(rate)} a second${owned(s, 'sleep') ? '' : ' while open'}`);
  add('luck', pct + '%', `good luck: ${pct}% of hits pay ×${luckyPays(s)}`);
  add('double', '×' + tiny(2 ** owned(s, 'double')), `twice as much: everything counts ×${fmt(2 ** owned(s, 'double'))}`);
  add('streak', '×' + (3 + owned(s, 'streak')), `longer streaks: up to ×${3 + owned(s, 'streak')}, was ×3`);
  const all = idleRate(s); add('sleep', `${tiny(all * 3600)}/h`, all ? `insomnia: +${fmt(all * 3600)} an hour away, up to ${AWAY_CAP / 3600} hours` : 'insomnia: needs auto taps or a crew');
  return out;
}

const NAMES = ['million', 'billion', 'trillion', 'quadrillion', 'quintillion', 'sextillion', 'septillion', 'octillion', 'nonillion', 'decillion'];
// The parts of a number: 60009123 is { main: '60.009', tail: '123', unit: 'million' }.
export function parts(n) {
  n = Math.floor(n);
  if (n < 1e6) return { main: n.toLocaleString('en-US'), tail: '', unit: '' };
  const k = Math.floor((digits(n) - 1) / 3) - 2;
  if (k >= NAMES.length) return { main: n.toExponential(3).replace('e+', 'e'), tail: '', unit: '' };
  const all = String(Math.floor(n / 10 ** (3 * k))).padStart(7, '0');      // whole part, then six decimals
  return { main: `${all.slice(0, -6)}.${all.slice(-6, -3)}`, tail: all.slice(-3), unit: NAMES[k] };
}
export const fmt = n => { const p = parts(n); return p.unit ? `${p.main} ${p.unit}` : p.main; };
export const short = n => fmt(n).replace(/\.?0+(?= )/, '');               // 1.500 million is 1.5 million
