// A strip of shops, the distant view and the inside of the hill share one WebP.
// Only the current stop stays in memory. Leave the original drawing in place on a miss.
import { coast } from './dino.js';
import { look } from './look.js';
import { coated, glow } from './art.js';

const stops = ['town', 'mesa', 'port', 'snow'];
const colors = {
  // Zenith, foreground haze, retaining wall, pavement, painted curb
  dino: ['#7e999f', '#c2b386', '#7d533b', '#3d392e', '#d8993b'],
  fish: ['#58e0ed', '#80caca', '#81523d', '#235065', '#38c4b6'],
  study: ['#b98186', '#e3aa93', '#712651', '#452237', '#f48a7d'],
  bit: ['#18215d', '#635c96', '#282052', '#271745', '#66ffb2'],
  biz: ['#589e9d', '#a2beb9', '#354954', '#2b4149', '#49aea9'],
  synth: ['#311563', '#a453ac', '#311548', '#381446', '#fc62ba'],
  drift: ['#14203c', '#78869c', '#304058', '#23273b', '#ef4746'],
  rave: ['#2e155c', '#654a8d', '#251743', '#242035', '#bdf540'],
  art: ['#c7af96', '#efd8b2', '#70412d', '#383547', '#dca040'],
  mini: ['#457970', '#a6c597', '#354437', '#2b3d38', '#d7924b'],
  mini0: ['#777777', '#bbbbbb', '#424242', '#343434', '#a1a1a1'],
  town: ['#45b3ec', '#c1c5b9', '#724b3d', '#354157', '#ffbd36'],
  mesa: ['#895097', '#d59069', '#7f3430', '#483448', '#ffa42f'],
  port: ['#202659', '#6887ac', '#1f2942', '#242938', '#62def1'],
  snow: ['#5b88cc', '#cfdee8', '#305076', '#304365', '#85dfff'],
};
// Flat scenery follows the same paint clock as the rest of the mini table.
// Reuse one canvas and only mix it again when the paint advances a step.
function prime(view, step) {
  if (!view.mix) {
    view.mix = document.createElement('canvas');
    view.mix.width = view.color.width; view.mix.height = view.color.height;
  }
  const g = view.mix.getContext('2d'), t = step / 20;
  g.clearRect(0, 0, view.mix.width, view.mix.height);
  g.drawImage(view.gray, 0, 0);
  g.globalAlpha = t;
  g.drawImage(view.color, 0, 0);
  g.globalAlpha = 1;
  view.image = view.mix;
  view.colors = colors.mini.map((c, i) => '#' + [1, 3, 5].map(j => {
    const byte = hex => parseInt(hex.slice(j, j + 2), 16);
    return Math.round(byte(c) * t + byte(colors.mini0[i]) * (1 - t)).toString(16).padStart(2, '0');
  }).join(''));
}

function load(place) {
  const image = new Image();
  image.src = 'art/whroad_' + place + '.webp';
  return image;
}
const ready = image => image.complete && image.naturalWidth;
let current;
export function roadside(level) {
  if (typeof Image === 'undefined') return;
  const place = look.theme || stops[Math.floor((level - 1) / 3) % stops.length];
  if (!colors[place]) return;
  const sheet = place === 'dino' && look.museum ? 'dino_museum' : place;
  if (current?.sheet !== sheet) current = { place, sheet, colors: colors[place] };
  const step = place === 'mini' ? Math.round(20 * (coated('wheels') - .04) / .96) : 20;
  if (current.step !== step) {
    const color = step === 0 || ready(current.color ??= load(sheet));
    const gray = step === 20 || ready(current.gray ??= load('mini0'));
    if (!color || !gray) return current.image ? current : null;
    if (step === 0 || step === 20) {
      current.colors = colors[step ? place : 'mini0'];
      current.image = step ? current.color : current.gray;
      current.mix = null;
    } else prime(current, step);
    current.stripe = null;
    current.step = step;
  }
  return current;
}

function strip(g, im, sx, sy, sw, sh, x, y, width, height, W) {
  // Overlap a device pixel to cover fractional edges in accelerated canvases.
  for (let l = x - Math.ceil((x + 8) / width) * width; l < W + 8; l += width)
    g.drawImage(im, sx + 1, sy + 1, sw - 2, sh - 2, l, y, width + 1.2, height);
}

export function street(g, view, W, H, k, cam, level) {
  const { image, colors: [sky, haze] } = view;
  const x = (cam.x - 5.28) * k, y = Math.max(-k, Math.min(k, (cam.y + 1.15) * k * .09));
  const base = H * .56 + 1.04 * k - y, scale = Math.min(.72 * k, H * .052);
  g.fillStyle = sky;
  g.fillRect(-10, -10, W + 20, H + 20);
  const h = H * .62, sun = view.place === 'port' ? .24 : .76;
  const start = [0, 12, 34][(level - 1) % 3];
  if (view.place === 'dino') {
    const wash = g.createLinearGradient(0, 0, 0, h);
    wash.addColorStop(0, sky); wash.addColorStop(1, '#ffe0a8');
    g.fillStyle = wash; g.fillRect(-10, -10, W + 20, h + 20);
    g.save(); g.translate(0, 40); coast(g, W, h, x, look.seconds); g.restore();
  }
  strip(g, image, 0, 408, 1152, 480, W * sun - x * .09 - h * 407 / 480, -y * .4, h * 2.4, h, W);
  g.fillStyle = haze;
  g.fillRect(-10, base - scale * 2, W + 20, H);
  strip(g, image, 0, 0, 1920, 400, W / 2 - x * .51 - ((view.place === 'dino' ? 20 : 24) + start) * scale, base - scale * 10, scale * 48, scale * 10, W);
  const fog = g.createLinearGradient(0, base - scale * 3, 0, base);
  fog.addColorStop(0, haze + '00'); fog.addColorStop(1, haze);
  g.fillStyle = fog;
  g.fillRect(-10, base - scale * 3, W + 20, scale * 3 + 1);
}

// The caller supplies the same land and edge paths it uses without the picture.
export function cutaway(g, view, W, H, k, ox, oy, top) {
  const { image, colors: [, , wall, road, paint] } = view;
  const h = k * 6.4, w = h * 1.6;
  g.save();
  g.clip();
  for (let y = oy - Math.ceil((oy + 8) / h) * h; y < H + 8; y += h)
    strip(g, image, 1152, 408, 768, 480, ox, y, w, h + 1.2, W);
  top(20, '#100f263f', 33);
  top(18, wall, 25);
  top(17, '#ffffff38', 17);
  top(17, '#171624af', 9);
  // A painted stripe fixed to world x, including when the visible path starts on a hill.
  if (!view.stripe) {
    const tile = document.createElement('canvas');
    tile.width = 64; tile.height = 2;
    const pen = tile.getContext('2d');
    pen.fillStyle = paint; pen.fillRect(0, 0, 64, 2);
    pen.fillStyle = '#fff9e9'; pen.fillRect(0, 0, 32, 2);
    view.stripe = g.createPattern(tile, 'repeat');
  }
  view.stripe.setTransform(new DOMMatrix([k / 48, 0, 0, 1, ox, 0]));
  top(14, view.stripe, 8);
  top(4, road, 15);
  g.restore();
  top(0, '#141728', 3);
  top(1, '#fffbe0', 2);
}

// Short flexible reflectors on the shoulder. Keep out of warning signs and jumps.
export function markers(g, view, m, at, k, x0, x1) {
  const T = m.track;
  // Soften lettering behind airborne digits. Keep the teeth visible against snow.
  for (const c of T.coins) if (!c.got && c.x > x0 && c.x < x1)
    glow(g, ...at(c.x, c.y), k * .98, '255,250,215', .73);
  for (const q of T.things) if (q.k === 'saw' && q.x > x0 - 1 && q.x < x1 + 1)
    glow(g, ...at(q.x, q.sy ?? q.y + 1), k * 1.52, '18,27,48', .46);
  if (!stops.includes(view.place)) return;
  for (let x = 9 + 8 * Math.ceil((x0 - 9) / 8); x < Math.min(T.end - 3, x1); x += 8) {
    if (x < 0 || T.things.some(o => Math.abs(o.x - x) < 3.5) ||
        T.pits.some(([a, b]) => x >= a - 11 && x <= b + 2) ||
        T.coins.some(c => Math.abs(c.x - x) < 1)) continue;
    const [p, q] = at(x, T.at(x));
    g.save();
    g.translate(p, q); g.scale(k / 38, k / 38);
    if (!m.on && Math.abs(m.top.x - x) < 3)
      g.rotate(Math.sin(m.over * 23) * Math.exp(-m.over * 3) * .48);
    g.globalAlpha = .72;
    g.fillStyle = '#49536a'; g.beginPath(); g.roundRect(-5, -35, 10, 37, 3); g.fill();
    g.fillStyle = '#fff5da'; g.beginPath(); g.roundRect(-5, -35, 7, 37, 3); g.fill();
    g.fillStyle = '#464152'; g.fillRect(-5, -31, 9, 11);
    g.fillStyle = view.colors[4]; g.fillRect(-4, -29, 6, 6);
    g.restore();
  }
}
