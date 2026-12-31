import { SAMPLE } from './dino.js';
import { look } from './look.js';
// Pictures rendered from models (the models are in tools/art). Each set is fetched the first time a game asks for it.
const list = (name, ...n) => n.map(i => name + i), GOLD = list('g', 1, 2, 3, 4, 5, 6, 7, 8, 9);
const CARS = ['car_red', 'car_blue', 'car_gold', 'car_green', 'bus'].flatMap(n => list(n, 0, 1, 2, 3));
const CUT = ['bomb', ...['melon', 'orange', 'apple', 'kiwi', 'lemon', 'coco'].flatMap(k => [k, k + '_h'])];
const SETS = { tap: ['cookie', 'hand'], match: list('sweet', 1, 2, 3, 4, 5), side: [...GOLD, ...list('run', 0, 1, 2, 3, 'f'), ...list('train', 0, 1, 2)], events: [...GOLD, 'gcoin'],
  slice: [...CUT, 'sl_wall'], ...Object.fromEntries(['fish', 'study', 'bit', 'biz', 'synth', 'drift', 'rave', 'art', 'mini'].map(t => ['slice_' + t, [`sl_${t}`, `sl_${t}_wall`]])), fling: ['bird', 'pig', 'plank', 'beam', 'pane', 'crate', 'sling'], pins: ['man', 'man_win', 'man_sad', 'beast', 'boulder', 'pol'], bridge: ['troop', 'ghoul', 'gunbox', 'beast', 'br_kit'], march: ['br_roll0', 'br_roll1', 'br_roll2', 'br_roll3', 'br_door'],
  go: ['p', 'c'].flatMap(t => [0, 1, 2, 3].flatMap(h => [`go_${t}${h}`, `go_${t}${h}_x`])),
  pinball: ['pb'], wheels: ['wh'], park: ['o_cone', ...CARS], hole: ['man', 'tree0', 'tree1', ...CARS, ...['cone', 'hydrant', 'bench', 'house', 'shop', 'flats', 'tower'].map(n => 'o_' + n)] };
// One file with a whole skin on it, four across. It is cut up when it arrives.
const SHEETS = Object.fromEntries(['fish', 'study', 'bit', 'biz', 'synth', 'drift', 'rave', 'art', 'mini', 'mini0'].map(t => ['sl_' + t, CUT.map(n => `sl_${t}_${n}`)]));
SHEETS.sl_fish.push(...CUT.filter(n => n.endsWith('_h')).map(n => `sl_fish_${n.replace('_h', '_t')}`));      // a fish has a different other half
SHEETS.wh = ['cart', 'fish', 'study', 'bit', 'biz', 'synth', 'drift', 'rave', 'art', 'wheel', 'rake', 'spring', 'piano', 'ball', 'saw'].map(n => 'wh_' + n); SHEETS.pb = ['bump0', 'bump1', 'bump2', 'ball'].map(n => 'pb_' + n);      // tools/blender/rides.py
SHEETS.pol = ['br_post', 'br_isle', 'br_buoy', 'pn_pull', 'pn_collar', 'pn_coin0', 'pn_coin1', 'pn_coin2'];      // tools/blender/polish.py
// march.py supplies the first five cells. cast.py packs the plain walks after them.
SHEETS.br_kit = [...SETS.march, ...list('br_red', 0, 1, 2, 3), ...list('br_big', 0, 1, 2, 3)];
SHEETS.br_troop = list('br_troop', 0, 1, 2, 3);
// What passes through (wander.js), all on one sheet.
SHEETS.go_by = ['printer0', 'printer1', ...list('chair', 0, 1, 2, 3, 4, 5, 6, 7), 'moth0', 'moth1', 'fin0', 'fin1', 'tire0', 'goat0', 'goat1', 'goat2', 'gnome0', 'vacuum0', 'ufo0', 'pigeon0', 'pigeon1', 'pigeon2'].map(n => 'go_by_' + n);
export const PASSING = SHEETS.go_by;
// Everything again in each skin: art/w_<skin>_<group>.webp, in this order (tools/blender/sheets.py packs them the same way).
const WARDROBE = { tap: SETS.tap, match: SETS.match, gold: [...GOLD, 'gcoin'], run: [...list('run', 0, 1, 2, 3, 'f'), ...list('train', 0, 1, 2)], fling: SETS.fling, folk: ['man', 'man_win', 'man_sad', 'beast', 'boulder', 'troop', 'ghoul', 'gunbox'], go: SETS.go, cars: SETS.park,
  town: ['tree0', 'tree1', ...['hydrant', 'bench', 'house', 'shop', 'flats', 'tower'].map(n => 'o_' + n)], clans: ['hall', 'pump0', 'pump1', 'camp', 'rock', 'rubble', 't1', 't7', 't9', 'f1', 'f7', 'f9', ...list('cannon', 0, 1, 2, 3, 4, 5, 6, 7), ...list('wall_stone', 0, 1, 2, 3), ...list('wall_gold', 0, 1, 2, 3)],
  kit: [...list('k_t', ...Array(16).keys()), 'k_capr', 'k_capy', 'k_capb', 'k_pillr', 'k_pilly', 'k_pillb', 'k_germr', 'k_germy', 'k_germb', 'k_mine', 'k_pad', 'k_pipe', 'k_lip', 'k_bird', 'k_drill', 'k_head', 'k_sun'], land: ['k_hills', 'k_bush', 'k_floor', 'k_road'] };
// Game-specific sheets. Each group is requested only by its own renderer.
WARDROBE.lots = list('o_lot', 0, 1, 2, 3, 4, 5);
WARDROBE.march = SETS.march;
WARDROBE.blocks = [...Array.from({ length: 7 }, (_, i) => 'cargo' + i + '_block'), 'hold'];
WARDROBE.stack = ['courses'];
WARDROBE.pins = ['pn_loot', 'pn_heavy', 'pn_water', 'pn_lava', 'pn_grip', 'pn_guard'];
WARDROBE.beat = ['bandstand', 'beat_solo', 'beat_cast', 'beat_right', 'beat_extra'];
const cuts = {
  beat: i => i ? [(i - 1) * 200, 1144, 200, 200] : [0, 0, 812, 1144],
  pins: i => [i * 128, 0, 128, 128],
  stack: () => [0, 0, 768, 1152],
  blocks: i => i === 7 ? [0, 96, 704, 1078] : [i * 96, 0, 96, 96],
};
const RACK = {}; for (const [group, names] of Object.entries(WARDROBE)) for (const n of names) RACK[n] = group;
SETS.slice_mini.push('sl_mini0', 'sl_mini0_wall'); SETS.ride_mini = ['wh_mini', 'wh_mini_wheel', 'wh_mini0', 'wh_mini0_wheel'];
SETS.kit = [...WARDROBE.kit, ...WARDROBE.land]; for (const k of ['clans', 'gold', 'town']) SETS[k] = WARDROBE[k];
const LAND = [[0, 0, 1024, 384], [0, 384, 1024, 256], [0, 640, 256, 256], [256, 640, 256, 256]];
export const pics = {};
const cut = (im, key, x, y, w, h) => { const c = pics[key] = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, x, y, w, h, 0, 0, w, h); };
// The dinosaurs' sheets hold a few things the other themes don't have.
SHEETS.wh_dino = ['shell', 'wheel', 'rake', 'spring', 'weight', 'pod', 'saw', 'cap'].map(n => 'wh_dino_' + n);
SETS.slice_dino = ['sl_dino', 'sl_dino_wall'];
SHEETS.sl_dino = [...CUT, ...CUT.filter(n => n.endsWith('_h')).map(n => n.replace('_h', '_t'))].map(n => 'sl_dino_' + n);
const DINO_SHEETS = ['march', 'tap', 'kit', 'land', 'beat', 'gold', 'stack', 'match', 'folk', 'pins', 'blocks', 'run', 'go', 'cars', 'clans', 'town', 'lots', 'fling'];
const dinoExtras = { tap: ['track'], folk: ['club1', 'club2', 'club3', 'resting'], clans: list('wall_wood', 0, 1, 2, 3), town: ['walker', 'walker2'] };
WARDROBE.sample = SAMPLE;
// Capture the finish when starting a request. A late reply can only populate
// its own cache, even if the shop swaps coats while the image is in flight.
const museumSheets = new Set(['sample', 'tap', 'gold', 'kit', 'beat', 'stack', 'folk', 'run', 'go', 'cars', 'town', 'clans', 'fling']);
const dinoSheet = group => look.museum && museumSheets.has(group) ? 'dino_museum' : 'dino';
// Sample poses take priority over duplicate slots, regardless of load order.
const dinoRack = Object.fromEntries([...DINO_SHEETS, 'sample'].flatMap(group =>
  WARDROBE[group].concat(dinoExtras[group] || []).map(n => [n, group])));
const rack = n => look.theme === 'dino' ? dinoRack[n] : RACK[n];
const wardrobe = (t, group) => t === 'dino' ? dinoSheet(group) : t;
const worn = n => {
  const group = look.theme && rack(n);
  return group ? `${wardrobe(look.theme, group)}/${n}` : n;
};
export const pic = n => painted(worn(n)) || pics[n];

// ---- the painting club: every piece of that skin is there twice, in gray plastic and painted. Playing a game is what gets it painted ----
export const coat = { of: {}, now: 'tap' };                      // seconds played in each game with the skin on, and which game is being drawn
export const COATS = 300;
export const coated = (game = coat.now) => Math.min(1, 0.04 + (coat.of[game] || 0) / COATS);
const FLAT = /bandstand|courses|cargo|hold|k_(t\d+|floor|road)$|_wall$/, GRAY = /^(sl_|wh_|)mini(?=[_/]|$)/, SPLIT = 14, mixed = new Map();
const turnOf = n => {
  // Each Go figure gets the same paint on and off the board. Alternate the two armies.
  const go = /^mini\/go_([pc])([0-3])(?:_x)?$/.exec(n);
  if (go) return .06 + (.18 * Number(go[2])) + (go[1] === 'c' ? .09 : 0);
  let v = 7; for (const c of n) v = (v * 31 + c.charCodeAt(0)) % 9973; return v / 9973 * 0.74; };       // when it is this one's turn
export const coatOn = (n, p = coated()) => Math.max(0, Math.min(1, (p - turnOf(n.replace(/_h$/, ''))) / 0.26));
function painted(key) {
  const done = pics[key], bare = done && GRAY.test(key) && pics[key.replace(GRAY, '$1mini0')]; if (!bare) return done;
  const v = Math.round((key === 'mini/courses' ? Math.max(0, (coated() - 0.04) / 0.96) : coatOn(key)) * SPLIT); if (v === SPLIT) return done; if (!v && !/floor|road/.test(key)) return bare;
  let m = mixed.get(key); if (!m) mixed.set(key, m = new Map()); if (m.has(v)) return m.get(v);
  const c = document.createElement('canvas'), w = c.width = done.width, h = c.height = done.height, g = c.getContext('2d'), y = h * (1 - v / SPLIT);
  if (FLAT.test(key)) { g.drawImage(bare, 0, 0); if (/floor|road/.test(key)) { g.fillStyle = 'rgba(30,38,50,.34)'; g.fillRect(0, 0, w, h); } g.globalAlpha = v / SPLIT; g.drawImage(done, 0, 0); if (m.size > 2) m.delete(m.keys().next().value); m.set(v, c); return c; }      // laid side by side, a wet edge would be a stripe
  g.drawImage(done, 0, 0);
  g.globalCompositeOperation = 'destination-in'; g.beginPath(); g.moveTo(0, h); for (let i = 0; i <= 24; i++) g.lineTo(i / 24 * w, y + Math.sin(i * 1.9 + v) * h * 0.022 + (i % 5 === 2 ? h * 0.035 : 0)); g.lineTo(w, h); g.fill();
  g.globalCompositeOperation = 'destination-over'; g.drawImage(bare, 0, 0); if (m.size > 2) m.delete(m.keys().next().value); m.set(v, c); return c;       // two games can be on the screen at once
}
function fetchOn(t, group) {                    // a whole group at once, in the skin that is on
  const key = wardrobe(t, group);
  const f = key === 'dino_museum' && group === 'sample' ? 'w_dino_museum' : `w_${key}_${group}`; if (asked.has(f)) return; asked.add(f);
  const names = t === 'dino' ? WARDROBE[group].concat(dinoExtras[group] || []) : WARDROBE[group];
  const im = new Image(); im.onload = () => names.forEach((n, i) => (t !== 'dino' || dinoRack[n] === group) && cut(im, `${key}/${n}`, ...(group === 'land' ? LAND[i] : cuts[group]?.(i) || [i % 4 * 256, Math.floor(i / 4) * 256, 256, 256]))); im.src = `art/${f}.webp`;
}
// Separate cell keys with a colon. The ice dip of hat_cone must not claim the hat_cone_ice sheet.
// A hat in everything it can be dipped in: art/fin/hat_<name>.webp, four across, in this order.
export const DIP_ORDER = ['polka', 'tartan', 'ice', 'air', 'earth', 'water', 'fire', 'gold'];
const asked = new Set();
// Asks for a set. True once all of it is here; until then the caller draws something simpler.
export function want(set) {
  if (typeof Image === 'undefined') return false;
  const all = SETS[set] || [set];               // a name on its own is a set of one
  for (const n of all) if (worn(n) !== n) { fetchOn(look.theme, rack(n)); if (look.theme === 'mini') fetchOn('mini0', RACK[n]); } else if (!asked.has(n)) { asked.add(n); const im = new Image(); im.onload = () => { const dips = n.startsWith('fin/') && DIP_ORDER.map(k => `${n}:${k}`), c = dips ? 336 : 256; (dips || SHEETS[n])?.forEach((k, i) => { asked.add(k); cut(im, k, i % 4 * c, Math.floor(i / 4) * c, c, c); }); pics[n] = im; }; im.src = `art/${n}.webp`; }
  return all.every(n => pics[worn(n)] && (look.theme !== 'mini' || !RACK[n] || pics['mini0/' + n]));
}
export const put = (g, name, x, y, size) => g.drawImage(pic(name), x - size / 2, y - size / 2, size, size);
// Every time the pinball comes back it has another sticker on it.
export const decal = { n: 0 };
export function stickers(g, r) {
  for (let i = 0; i < decal.n; i++) { const a = 0.75 + i * 1.25; g.save(); g.translate(Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6); g.rotate(a * 1.7); g.scale(r * 0.3, r * 0.3); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 1.15, 0, 7); g.fill(); g.fillStyle = '#e8622a'; g.beginPath(); g.moveTo(-0.85, -0.35); g.lineTo(0.85, -0.35); g.lineTo(0.5, 0.7); g.lineTo(-0.5, 0.7); g.fill(); g.strokeStyle = '#8a2f0c'; g.lineWidth = 0.2; g.beginPath(); g.arc(0, -0.35, 0.6, Math.PI, 0); g.stroke(); g.restore(); }
}
// A small canvas for pixel art, drawn once and kept.
const kept = new Map();
export function pixels(key, w, h, paint) {
  if (!kept.has(key)) { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); kept.set(key, c); if (kept.size > 400) kept.delete(kept.keys().next().value); }
  return kept.get(key);
}
export const glow = (g, x, y, r, rgb, a = 1) => { if (r <= 0) return; const s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, `rgba(${rgb},${a})`); s.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = s; g.fillRect(x - r, y - r, r * 2, r * 2); };
