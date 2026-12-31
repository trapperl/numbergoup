import { look } from './look.js';
// Pictures rendered from models (the models are in tools/art). Each set is fetched the first time a game asks for it.
const list = (name, ...n) => n.map(i => name + i), GOLD = list('g', 1, 2, 3, 4, 5, 6, 7, 8, 9);
const CARS = ['car_red', 'car_blue', 'car_gold', 'car_green', 'bus'].flatMap(n => list(n, 0, 1, 2, 3));
const CUT = ['bomb', ...['melon', 'orange', 'apple', 'kiwi', 'lemon', 'coco'].flatMap(k => [k, k + '_h'])];
const SETS = { tap: ['cookie', 'hand'], match: list('sweet', 1, 2, 3, 4, 5), side: [...GOLD, ...list('run', 0, 1, 2, 3, 'f'), ...list('train', 0, 1, 2)], events: [...GOLD, 'gcoin'],
  slice: [...CUT, 'sl_wall'], ...Object.fromEntries(['fish', 'study', 'bit', 'biz', 'synth', 'drift', 'rave', 'art'].map(t => ['slice_' + t, [`sl_${t}`, `sl_${t}_wall`]])), fling: ['bird', 'pig', 'plank', 'beam', 'pane', 'crate', 'sling'], pins: ['man', 'man_win', 'man_sad', 'beast', 'boulder', 'pol'], bridge: ['troop', 'ghoul', 'gunbox', 'beast', 'pol', 'br_tower'],
  go: ['p', 'c'].flatMap(t => [0, 1, 2, 3].flatMap(h => [`go_${t}${h}`, `go_${t}${h}_x`])),
  pinball: ['pb'], wheels: ['wh'], park: ['o_cone', ...CARS], hole: ['man', 'tree0', 'tree1', ...CARS, ...['cone', 'hydrant', 'bench', 'house', 'shop', 'flats', 'tower'].map(n => 'o_' + n)] };
// One file with a whole skin on it, four across. It is cut up when it arrives.
const SHEETS = Object.fromEntries(['fish', 'study', 'bit', 'biz', 'synth', 'drift', 'rave', 'art'].map(t => ['sl_' + t, CUT.map(n => `sl_${t}_${n}`)]));
SHEETS.sl_fish.push(...CUT.filter(n => n.endsWith('_h')).map(n => `sl_fish_${n.replace('_h', '_t')}`));      // a fish has a different other half
SHEETS.wh = ['cart', 'fish', 'study', 'bit', 'biz', 'synth', 'drift', 'rave', 'art', 'wheel', 'rake', 'spring', 'piano', 'ball', 'saw'].map(n => 'wh_' + n); SHEETS.pb = ['bump0', 'bump1', 'bump2', 'ball'].map(n => 'pb_' + n);      // tools/blender/rides.py
SHEETS.pol = ['br_post', 'br_isle', 'br_buoy', 'pn_pull', 'pn_collar', 'pn_coin0', 'pn_coin1', 'pn_coin2'];      // tools/blender/polish.py
// What passes through (wander.js), all on one sheet.
SHEETS.go_by = ['printer0', 'printer1', ...list('chair', 0, 1, 2, 3, 4, 5, 6, 7), 'moth0', 'moth1', 'fin0', 'fin1', 'tire0', 'goat0', 'goat1', 'goat2', 'gnome0', 'vacuum0', 'ufo0', 'pigeon0', 'pigeon1', 'pigeon2'].map(n => 'go_by_' + n);
export const PASSING = SHEETS.go_by;
// Everything again in each skin: art/w_<skin>_<group>.webp, in this order (tools/blender/sheets.py packs them the same way).
const WARDROBE = { tap: SETS.tap, match: SETS.match, gold: [...GOLD, 'gcoin'], run: [...list('run', 0, 1, 2, 3, 'f'), ...list('train', 0, 1, 2)], fling: SETS.fling, folk: ['man', 'man_win', 'man_sad', 'beast', 'boulder', 'troop', 'ghoul', 'gunbox'], go: SETS.go, cars: SETS.park,
  town: ['tree0', 'tree1', ...['hydrant', 'bench', 'house', 'shop', 'flats', 'tower'].map(n => 'o_' + n)], clans: ['hall', 'pump0', 'pump1', 'camp', 'rock', 'rubble', 't1', 't7', 't9', 'f1', 'f7', 'f9', ...list('cannon', 0, 1, 2, 3, 4, 5, 6, 7), ...list('wall_stone', 0, 1, 2, 3), ...list('wall_gold', 0, 1, 2, 3)],
  kit: [...list('k_t', ...Array(16).keys()), 'k_capr', 'k_capy', 'k_capb', 'k_pillr', 'k_pilly', 'k_pillb', 'k_germr', 'k_germy', 'k_germb', 'k_mine', 'k_pad', 'k_pipe', 'k_lip', 'k_bird', 'k_drill', 'k_head', 'k_sun'], land: ['k_hills', 'k_bush', 'k_floor', 'k_road'] };
const RACK = {}; for (const [group, names] of Object.entries(WARDROBE)) for (const n of names) RACK[n] = group;
SETS.kit = [...WARDROBE.kit, ...WARDROBE.land]; for (const k of ['clans', 'gold', 'town']) SETS[k] = WARDROBE[k];
const LAND = [[0, 0, 1024, 384], [0, 384, 1024, 256], [0, 640, 256, 256], [256, 640, 256, 256]];
export const pics = {};
const cut = (im, key, x, y, w, h) => { const c = pics[key] = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, x, y, w, h, 0, 0, w, h); };
const worn = n => look.theme && RACK[n] ? `${look.theme}/${n}` : n;
export const pic = n => pics[worn(n)] || pics[n];
function fetchOn(t, group) {                    // a whole group at once, in the skin that is on
  const f = `w_${t}_${group}`; if (asked.has(f)) return; asked.add(f);
  const im = new Image(); im.onload = () => WARDROBE[group].forEach((n, i) => cut(im, `${t}/${n}`, ...(group === 'land' ? LAND[i] : [i % 4 * 256, Math.floor(i / 4) * 256, 256, 256]))); im.src = `art/${f}.webp`;
}
// A hat in everything it can be dipped in: art/fin/hat_<name>.webp, four across, in this order.
export const DIP_ORDER = ['polka', 'tartan', 'ice', 'air', 'earth', 'water', 'fire', 'gold'];
const asked = new Set();
// Asks for a set. True once all of it is here; until then the caller draws something simpler.
export function want(set) {
  if (typeof Image === 'undefined') return false;
  const all = SETS[set] || [set];               // a name on its own is a set of one
  for (const n of all) if (worn(n) !== n) fetchOn(look.theme, RACK[n]); else if (!asked.has(n)) { asked.add(n); const im = new Image(); im.onload = () => { const dips = n.startsWith('fin/') && DIP_ORDER.map(k => `${n}_${k}`), c = dips ? 336 : 256; (dips || SHEETS[n])?.forEach((k, i) => { asked.add(k); cut(im, k, i % 4 * c, Math.floor(i / 4) * c, c, c); }); pics[n] = im; }; im.src = `art/${n}.webp`; }
  return all.every(n => pics[worn(n)]);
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
