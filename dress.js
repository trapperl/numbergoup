// What the drawer wears: the colors of the game it is under, or of the skin you have on. No DOM in here.
import { fieldColors } from './dino.js';
import { SKIN, THEME, inkOn } from './look.js';
// [sheet, ink, card, button]. The mine has a look of its own, in the stylesheet.
export const COLORS = {
  tap: ['#f7e3bd', '#3a2415', '#fff9ea', '#ffb84d'], beat: ['#170a33', '#ffd6f2', '#2a1458', '#ff4f9f'], catch: ['#c0c0c0', '#111111', '#ffffff', '#000080'], flap: ['#ded895', '#4a3339', '#f9f6d2', '#57b02c'], stack: ['#fff0e6', '#5a3444', '#ffffff', '#ffa270'],
  slice: ['#fff3d6', '#3a1405', '#ffffff', '#ff7a5c'], pins: ['#2a1650', '#ffffff', '#43267a', '#ffc21a'], merge: ['#f4efe2', '#574c40', '#fffdf6', '#f2b179'], clans: ['#e9dcc0', '#3b2a18', '#fffaf0', '#7ccb3f'], hole: ['#dcecff', '#17335e', '#ffffff', '#5fb0ff'],
  bridge: ['#dcefff', '#0a2f5c', '#ffffff', '#ffc53d'], pills: ['#0a0a2a', '#ffffff', '#1f1f56', '#ffe14d'], blocks: ['#120e33', '#e6ecff', '#241d5a', '#22d3ee'], snake: ['#b5c98a', '#1d2a10', '#c9dba0', '#1d2a10'], fling: ['#d9f1ff', '#17415e', '#ffffff', '#ffd23f'],
  park: ['#e9edf4', '#232a38', '#ffffff', '#ffc21a'], go: ['#eed3a3', '#3b2116', '#fff5de', '#9f381c'], match: ['#ffe3f6', '#5a0f4a', '#ffffff', '#7be04a'],
  pinball: ['#1c1450', '#ffffff', '#33248a', '#ffd23f'], wheels: ['#fdf6dc', '#3a2d1c', '#ffffff', '#5fd0ff'],
};
export const WORN = { dino: [fieldColors.sheet, fieldColors.ink, fieldColors.card, fieldColors.button], fish: ['#0f4a63', '#ffffff', '#17607d', '#ffd23f'], bit: ['#29366f', '#ffffff', '#1a1c2c', '#ffcd75'], study: ['#3a2738', '#ffe9cf', '#553a48', '#ffc67a'], biz: ['#c3c3c3', '#000000', '#ffffff', '#000080'], synth: ['#180636', '#ffffff', '#2f0e5e', '#ff5fd8'], mini: ['#1f3a33', '#fff3d8', '#2f5a4d', '#ffcb55'], drift: ['#141418', '#ffffff', '#27272f', '#ff2a1f'], rave: ['#1a0a2e', '#ffffff', '#3b1570', '#ffe600'], art: ['#f4f2ee', '#1b1b1b', '#ffffff', '#1b1b1b'] };
// null: the plain black one.
export function dressOf(tab, loud, theme) {
  const c = WORN[theme] || (loud && COLORS[tab]); if (!c) return null; const k = WORN[theme] ? THEME[theme] : SKIN[tab], [sheet, ink, card, btn] = c;
  return { '--sheet': sheet, '--sink': ink, '--card': card, '--buy': btn, '--on-buy': inkOn(btn), '--face': k.font, '--heavy': k.weight, '--size': k.scale };
}
// Where the drawer is when you let go of the handle. `dy` is how far it was pulled down.
export const settle = (full, dy) => Math.abs(dy) < 7 ? (full ? 'half' : 'full') : dy < -30 ? 'full' : dy > 60 ? (full && dy < 300 ? 'half' : 'shut') : full ? 'full' : 'half';
