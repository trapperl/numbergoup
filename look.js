// How things look. A game is either quiet (white on black, one accent) or loud: dressed up
// as the kind of game it is making fun of. No DOM in here.
import { DINO } from './dino.js';
const PLAIN = '"Archivo", "Helvetica Neue", Arial, sans-serif';
// Skins you can buy: one style for every game. `px` draws everything that many times too big.
export const THEME = {
  fish: { font: '"Luckiest Guy", "Lilita One", Arial, sans-serif', weight: 400, scale: 0.98, wide: 0.95 },
  bit: { font: '"Jersey 10", monospace', weight: 400, scale: 1.35, wide: 0.7, px: 2 },
  study: { font: '"Kavoon", Georgia, serif', weight: 400, scale: 0.95, wide: 0.95 },
  biz: { font: 'Tahoma, "DejaVu Sans", Geneva, Arial, sans-serif', weight: 700, scale: 0.88, wide: 1 },
  synth: { font: '"Audiowide", Arial, sans-serif', weight: 400, scale: 0.92, wide: 1.1 },
  drift: { font: '"Russo One", "Arial Black", Arial, sans-serif', weight: 400, scale: 0.92, wide: 1 },
  rave: { font: '"Titan One", "Lilita One", Arial, sans-serif', weight: 400, scale: 0.92, wide: 0.98 },
  mini: { font: '"Lilita One", Arial, sans-serif', weight: 400, scale: 1.02, wide: 0.88 },
  dino: DINO,
  art: { font: '"Jost", "Century Gothic", sans-serif', weight: 400, scale: 1.05, wide: 0.85 },
};
let theme = null;
export const look = { get plain() { return !this.n && !theme; }, n: 0, skin: '', museum: false, font: PLAIN, weight: 500, scale: 1, wide: 1 };

// A warning is the one shared game color. Purchased art and themes keep their own palettes.
export const WARNING = '#ff7878';
export const plainInk = (color, ink = '#fff') => look.plain ? ink : color;
export const ACCENT = {
  tap: '#ffffff', beat: '#ff2e63', catch: '#7d97ff', mine: '#ffb000', flap: '#00d5c8', stack: '#ff6a1a',
  feed: '#ff4f9a', music: '#c084ff', pass: '#ffc53d', crates: '#e0a04a', junk: '#c98f5c', inbox: '#4f9dff', ai: '#b98cff', hole: '#ff7a9c', blocks: '#22d3ee', park: '#ffd23f', pinball: '#ff5a6e', wheels: '#5fd0ff', go: '#ff4fc0', bridge: '#4fb3ff', pins: '#ff7a1a', panic: '#ff3b3b', calc: '#ff9f0a', merge: '#ffc400', pills: '#a97bff', clans: '#c6ff3d', slice: '#ff8f8f', fling: '#ff4b3e', snake: '#2ee66b', match: '#ff5fe2', side: '#58c4f6', doctor: '#ff5a5a', stats: '#ffffff', hand: '#ffffff',
};
// Lettering for each game once it is loud. `scale` evens out the sizes; `wide` is how much room a digit takes.
export const SKIN = {
  tap: { font: '"Kavoon", Georgia, serif', weight: 400, scale: 1, wide: 0.95 },              // the clicker
  beat: { font: '"Audiowide", Arial, sans-serif', weight: 400, scale: 0.95, wide: 1 },       // the neon rhythm game
  catch: { font: 'Tahoma, "DejaVu Sans", Geneva, Arial, sans-serif', weight: 700, scale: 0.9, wide: 1 },   // the office computer
  mine: { font: '"Silkscreen", monospace', weight: 700, scale: 0.9, wide: 1.12 },            // the block digger
  flap: { font: '"Jersey 10", monospace', weight: 400, scale: 1.35, wide: 0.7 },             // the one with the bushes
  stack: { font: '"Jost", "Century Gothic", sans-serif', weight: 300, scale: 1.1, wide: 0.85 },   // the tasteful one
  merge: { font: '"Rubik", Arial, sans-serif', weight: 700, scale: 1, wide: 0.92 },          // the beige one
  clans: { font: '"Luckiest Guy", "Lilita One", Arial, sans-serif', weight: 400, scale: 1, wide: 0.95 },   // the village
  slice: { font: '"Luckiest Guy", "Lilita One", Arial, sans-serif', weight: 400, scale: 1, wide: 0.95 },   // the one with the fruit
  fling: { font: '"Titan One", "Lilita One", Arial, sans-serif', weight: 400, scale: 0.95, wide: 0.98 },   // the one with the birds
  pins: { font: '"Lilita One", Arial, sans-serif', weight: 400, scale: 1.05, wide: 0.88 },     // the one from the advert
  bridge: { font: '"Luckiest Guy", "Lilita One", Arial, sans-serif', weight: 400, scale: 1, wide: 0.95 },     // the other advert
  hole: { font: '"Lilita One", Arial, sans-serif', weight: 400, scale: 1.05, wide: 0.88 },     // the one with the hole
  blocks: { font: '"Russo One", "Arial Black", Arial, sans-serif', weight: 400, scale: 0.94, wide: 1 },     // the one with the long one
  go: { font: '"Source Serif 4", Georgia, serif', weight: 600, scale: 1, wide: 1 },             // the club
  pinball: { font: '"Russo One", "Arial Black", Arial, sans-serif', weight: 400, scale: 0.94, wide: 1 },     // the machine in the corner
  wheels: { font: '"Titan One", "Lilita One", Arial, sans-serif', weight: 400, scale: 0.95, wide: 0.98 },     // the one with the accidents
  park: { font: '"Titan One", "Lilita One", Arial, sans-serif', weight: 400, scale: 0.95, wide: 0.98 },     // the car park
  pills: { font: '"Press Start 2P", monospace', weight: 400, scale: 0.66, wide: 1.42 },      // the console cartridge
  snake: { font: '"VT323", monospace', weight: 400, scale: 1.4, wide: 0.7 },                 // the old phone
  match: { font: '"Lilita One", Arial, sans-serif', weight: 400, scale: 1.08, wide: 0.85 },  // the sweets
};
export function setTheme(kind, museum = false) { look.museum = kind === 'dino' && museum; theme = THEME[kind] || null; look.theme = theme ? kind : ''; setLook(look.skin); }
export function setLook(skin) {
  const k = theme || SKIN[skin];
  look.n = skin ? 1 : 0; look.skin = skin || '';
  look.font = k?.font || PLAIN; look.weight = k?.weight || 500; look.scale = k?.scale || 1; look.wide = k?.wide || 1;
}

const cache = new Map();
const rgb = h => (h.length === 4 ? [...h.slice(1)].map(c => c + c) : [h.slice(1, 3), h.slice(3, 5), h.slice(5, 7)]).map(x => parseInt(x, 16));
const light = ([r, g, b]) => r * 0.3 + g * 0.59 + b * 0.11;
const grey = v => `rgb(${v},${v},${v})`;
// A colour when loud. When quiet: its own gray, near-black for scenery, or the gray that is asked for.
export const tone = hex => look.n ? hex : grey(cache.get(hex) ?? cache.set(hex, Math.round(light(rgb(hex)))).get(hex));
export const scene = hex => look.n ? hex : grey(14);
export const mix = (hex, v) => look.n ? hex : grey(Math.round(v));
export const inkOn = c => light(c[0] === '#' ? rgb(c) : c.match(/\d+/g).map(Number)) > 125 ? '#000' : '#fff';
export const face = (size, extra = 0) => `${look.plain ? Math.min(900, 650 + extra) : look.weight} ${(size * look.scale).toFixed(1)}px ${look.font}`;
// How far off the bottom the catcher sits, so a thumb fits underneath and covers nothing.
export const lift = h => Math.min(120, h * 0.21);
