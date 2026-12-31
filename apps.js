// The icons on the home screen: Blender sheets (tools/blender/icons.py and homeicons.py), six across.
// art/icons_0.webp is the same set in gray with one color each: what you get before a game's graphics.
// New homes share the same slots, with two extra cells for the music and stats widgets.
import { look } from './look.js';
import { want, pics, coated } from './art.js';
const ON_SHEET = 'tap beat catch mine flap stack slice pins merge clans hole blocks go park bridge pills snake fling match side feed doctor calc panic crates junk inbox ai pass hand prestige shelf pinball wheels';
export const PAINTED = ON_SHEET.split(' ');
const SIDE = 192, HOME = [...PAINTED, 'music', 'stats'], PUNKS = 35;      // the band is only on synthwave's go icon
// Readiness is part of the home screen's paint key. Keep the old pictures until the new set arrives.
const hasHome = skin => ['dino', 'fish', 'drift', 'study', 'rave', 'bit', 'biz', 'synth', 'art', 'mini'].includes(skin);
export function homeSheet(skin) {
  const name = 'home/' + (skin === 'dino' && look.museum ? 'dino_museum' : skin);
  return hasHome(skin) && want(name) ? name : '';
}

// What each skin does to a finished icon. `wash` colours it, `dots` is how many pixels it is allowed, `steps` how many shades.
const FINISH = {
  fish: { wash: ['#c9f6ff', '#0d6f9c'], much: 0.42, shade: 'rgba(0,50,80,.18)' },
  bit: { dots: 32, steps: 5 }, biz: { dots: 34 },
  study: { wash: ['#ffcf8a', '#b0655a'], much: 0.5, shade: 'rgba(60,25,40,.25)' },
  synth: { wash: ['#5ff4ff', '#ff2fd0', '#7a2bff'], much: 0.88, shade: 'rgba(30,0,70,.28)' },
  drift: { wash: ['#8a93a5', '#ff2a1f'], much: 0.92, shade: 'rgba(0,0,0,.3)' },
  rave: { each: [['#ff00c8', '#ff6a00'], ['#00e5ff', '#6a00ff'], ['#c6ff00', '#00c853'], ['#ffe600', '#ff00c8']], much: 0.85 },
  art: { wash: ['#888', '#888'], much: 1 },
  mini: { wash: ['#a4acb8', '#707a88'], dry: true },            // gray until its game is painted
};
// Paints one. False until the sheet has arrived: ask again.
export function paintApp(canvas, id, skin, i = 0, plain = false, home = homeSheet(skin)) {
  const sheet = plain ? 'icons_0' : home || 'icons', at = !home && id === 'go' && skin === 'synth' ? PUNKS : (home ? HOME : PAINTED).indexOf(id);
  if (at < 0 || !want(sheet)) return false;
  const f = home || (plain && hasHome(skin)) ? {} : FINISH[skin] || {}, n = f.dots || SIDE, g = canvas.getContext('2d'); if (canvas.width !== n) canvas.width = canvas.height = n;
  g.setTransform(n / 64, 0, 0, n / 64, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(pics[sheet], at % 6 * SIDE, Math.floor(at / 6) * SIDE, SIDE, SIDE, 0, 0, 64, 64);
  const wash = f.wash || f.each?.[i % f.each.length];
  if (wash) { const s = g.createLinearGradient(0, 0, 20, 64); wash.forEach((c, k) => s.addColorStop(k / (wash.length - 1), c)); g.save(); g.globalCompositeOperation = 'color'; g.globalAlpha = f.dry ? 1 - coated(id) : f.much; g.fillStyle = s; g.fillRect(0, 0, 64, 64); g.restore(); }
  if (f.shade) { const s = g.createRadialGradient(32, 28, 18, 32, 32, 48); s.addColorStop(0, 'transparent'); s.addColorStop(1, f.shade); g.fillStyle = s; g.fillRect(0, 0, 64, 64); }
  if (f.steps) { const im = g.getImageData(0, 0, n, n), d = im.data, q = 255 / f.steps; for (let k = 0; k < d.length; k++) if (k % 4 < 3) d[k] = Math.round(((d[k] - 128) * 1.25 + 128) / q) * q; g.putImageData(im, 0, 0); }      // not many colors either
  return true;
}
