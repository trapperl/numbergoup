import { coast, fernBank } from './dino.js';
import { look } from './look.js';
import { pixels, put } from './art.js';
import { hat, inSkull } from './wear.js';

// Keep the playing surfaces independent of the gorge scenery.
export function ground(g, name, x, y, size, squash = 1, shade = 0) {
  const road = name === 'k_road';
  const tile = pixels('basin-' + name, 256, 256, c => {
    c.fillStyle = road ? '#ba9c76' : '#819258'; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 170; i++) {
      c.fillStyle = i % 3 ? '#fff3ba19' : '#341f1515';
      c.beginPath(); c.ellipse((i * 71) % 256, i * i * 37 % 257, 1 + i % 5, 1 + i % 2, i * 3.7, 0, 7); c.fill();
    }
  });
  g.save(); g.clip();
  const fill = g.createPattern(tile, 'repeat');
  fill.setTransform(new DOMMatrix([size / 256, 0, 0, size * squash / 256, x, y]));
  g.fillStyle = fill; g.fillRect(-10, -10, g.canvas.width + 20, g.canvas.height + 20);
  if (shade) { g.fillStyle = 'rgba(34,31,32,.65)'; g.fillRect(-10, -10, g.canvas.width + 20, g.canvas.height + 20); }
  g.restore();
}

export function clearing(g, w, h, base) {
  const sky = g.createLinearGradient(0, 0, 0, base);
  sky.addColorStop(0, '#7e999f'); sky.addColorStop(.69, '#ffdc9f');
  g.fillStyle = sky; g.fillRect(0, 0, w, h);
  coast(g, w, base, 0, look.seconds);
  g.save(); g.globalAlpha = .54; fernBank(g, w, base + 48, 0); g.restore();
  const sand = g.createLinearGradient(0, base, 0, h);
  sand.addColorStop(0, '#d0a982'); sand.addColorStop(.1, '#b98050'); sand.addColorStop(1, '#52382d');
  g.fillStyle = sand; g.fillRect(0, base, w, h - base);
  g.fillStyle = '#f9ce8a'; g.fillRect(0, base, w, 3);
}

export function flyerHat(g, x, y, width, a = 0) {
  g.save(); g.translate(x, y); g.rotate(a);
  hat(g, width * .12, -width * .038, width * .118);
  g.restore();
}

export function perch(g, k, x, base, count) {
  if (!count) return;
  const gap = Math.min(k * .85, (x - 12) / count);
  g.lineCap = 'round';
  for (const [c, b] of [['#402614', 6], ['#a66732', 3]]) {
    g.beginPath(); g.moveTo(x, base - 3); g.lineTo(x - gap * count, base - 8);
    g.strokeStyle = c; g.lineWidth = b; g.stroke();
  }
  g.lineCap = 'butt';
  for (let i = 0; i < count; i++) {
    const w = gap * 1.24, u = x - gap * (i + .88), v = base - 5 - i / count * 5 - w * .13;
    if (!inSkull(g, 'bird', u, v, w, () => put(g, 'bird', u, v, w))) flyerHat(g, u, v, w);
  }
}

// Nose positions refer to the four projected views, not the center of a square.
export function herd(g, c, d, k, free) {
  const bus = c.c === 'bus', armor = c.c === 'blue' || c.c === 'gold';
  const dx = [1, 0, -1, 0][d], dy = [0, 1, 0, -1][d];
  const reach = bus ? 1.27 : armor ? .7 : .59;
  const x = dx * reach, y = dy * reach * .84 - (bus && dx ? .39 : armor && dx ? -.035 : dy < 0 ? -.015 : .08);
  const bob = c.bump === undefined ? 0 : Math.max(0, Math.sin((c.bump - .5) * 2 * Math.PI));
  g.save(); g.scale(k, k);
  g.translate(x, y); g.rotate(dx * bob * .105); g.scale(1, 1 - Math.abs(dy) * bob * .13); g.translate(-x, -y);
  g.fillStyle = '#381a1544'; g.beginPath();
  g.ellipse(0, .06, dx ? c.len * .38 : .32, dy ? c.len * .32 : .27, 0, 0, 7); g.fill();
  const skull = inSkull(g, dx && 'side', x, y, bus ? .53 : .64,
    () => put(g, bus ? 'bus' + d : 'car_' + c.c + d, 0, 0, 3.2), 0, dx);
  if (free) {
    g.save(); g.translate(dx * .09, dy * .07); g.rotate(d * Math.PI / 2);
    g.strokeStyle = '#251b11'; g.lineJoin = 'round'; g.lineWidth = .09;
    g.beginPath(); g.moveTo(-.065, -.102); g.lineTo(.078, 0); g.lineTo(-.065, .102); g.stroke();
    g.lineWidth = .05; g.strokeStyle = '#fffbe2'; g.stroke(); g.restore();
  }
  if (!skull) hat(g, x, y, bus ? .153 : .192);
  g.restore();
}

export function mudPit(g, start, end, y, k, now) {
  g.save();
  g.beginPath(); g.rect(start, y, end-start, k*2); g.clip();
  g.fillStyle = '#e5a261'; g.fillRect(start, y, end-start, 2);
  for (let j=0; j<8; j++) {
    const x = start + (j*.618%1)*(end-start);
    const v = y + k*(.13 + .17*(j%4));
    const t = (now/1750 + .37*j)%1;
    g.fillStyle = '#552b1c'; g.strokeStyle = '#fbc17b'; g.lineWidth = 1;
    g.beginPath(); g.ellipse(x,v,k*t*.32,k*t*.117,0,0,7); g.fill();
    g.globalAlpha = 1-t; g.stroke(); g.globalAlpha = 1;
  }
  g.restore();
}

// A two-point swipe still needs a middle for the leaf to open out.
export function leafStroke(trail) {
  if (trail.length > 2) return trail;
  const [a, b] = trail;
  return Array.from({ length: 9 }, (_, i) => {
    const u = i / 8;
    return { x: a.x + (b.x-a.x)*u, y: a.y + (b.y-a.y)*u, t: a.t + (b.t-a.t)*u };
  });
}
