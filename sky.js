// Above the mine, for those who bought "dig up". It starts as clouds. Then it is the cloud.
import { tone, mix, look, plainInk, WARNING } from './look.js';
import { digit } from './games.js';

const TAU = Math.PI * 2, rnd = Math.random;
export const STORM = 15, CLOUD = 40, MOON = 100;           // how far up each begins
const hash = (a, b) => { const v = Math.sin(a * 91.7 + b * 233.1) * 43758.5453; return v - Math.floor(v); };

export function makeSky(h, wide, moon) {
  return Array.from({ length: wide }, () => {
    const x = rnd();
    if (moon && h >= MOON) return { k: x < 0.03 ? 'coin' : x < 0.08 ? 'fan' : 'moon' };
    if (h >= CLOUD) {
      if (x < 0.01 + Math.min(0.01, (h - CLOUD) * 0.0002)) return { k: 'coin' };
      if (x < 0.06) return { k: 'fan' };
      if (x < 0.34) return { k: 'chip', n: 1 + Math.floor(rnd() * 9) };
      if (x < 0.4) return { k: 'air' };
      return { k: x > 0.88 ? 'cable' : 'board' };
    }
    if (h > 26 && x < (h - 26) * 0.012) return { k: x < 0.03 ? 'chip' : 'board', n: 1 + Math.floor(rnd() * 9) };   // nobody mentions it
    if (h >= STORM) return { k: x > 0.94 ? 'bolt' : x > 0.86 ? 'air' : 'storm' };
    return { k: x > 0.72 ? 'air' : 'cloud' };
  });
}
export const SKYSECS = { cloud: 0.1, storm: 0.14, bolt: 0.14, board: 0.14, chip: 0.17, fan: 0.14, cable: 0.4, coin: 0.25, moon: 0.2 };
// What a thing pays, in taps.
export const skyPays = (cell, h) => ({ cloud: 0.1, storm: 0.3, chip: cell.n * (3 + Math.min(h, 100) / 20), moon: 5 * (3 + Math.min(h, 160) / 20) }[cell.k] || 0);
export const bitColor = k => ({ cloud: '#ffffff', storm: '#8b93a8', bolt: '#ffe14d', chip: '#ffd400', coin: '#ffd400', moon: '#d6d3c8' }[k] || '#3fae6a');

export const backdrop = h => {
  const c = h >= CLOUD ? '#062415' : h >= STORM ? '#3a4a66' : '#7ec0ff';
  return mix(c, h >= CLOUD ? 6 : 14);
};
export function coin(g, x, y, r) {
  g.fillStyle = plainInk('#ffd400'); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  g.strokeStyle = '#000'; g.lineWidth = Math.max(1, r * 0.1); g.beginPath(); g.arc(x, y, r * 0.8, 0, TAU); g.stroke();
  digit(g, 'N', x, y + r * 0.06, r * 1.05, '#000');
}
export function fan(g, x, y, r, turn, color) {
  g.strokeStyle = g.fillStyle = color; g.lineWidth = Math.max(1, r * 0.14);
  g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
  for (let i = 0; i < 3; i++) { const a = turn + i / 3 * TAU; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r * 0.8, a, a + 1.1); g.closePath(); g.fill(); }
}
const puff = (g, x, y, k, color, under) => {
  if (look.n) {                                              // blocks, like everything else down there
    g.fillStyle = color; g.fillRect(x, y, k + 0.5, k + 0.5); g.fillStyle = under; g.fillRect(x, y + k * 0.78, k + 0.5, k * 0.23);
    return;
  }
  g.fillStyle = color; g.beginPath();
  for (const [a, b, r] of [[0.28, 0.58, 0.25], [0.52, 0.42, 0.31], [0.75, 0.6, 0.22]]) { g.moveTo(x + k * (a + r), y + k * b); g.arc(x + k * a, y + k * b, k * r, 0, TAU); }
  g.fill(); g.fillRect(x + k * 0.26, y + k * 0.55, k * 0.5, k * 0.27);
};
export function drawSky(g, cell, x, y, k, col, h, turn) {
  const mid = x + k / 2, my = y + k / 2;
  if (cell.k === 'cloud') return puff(g, x, y, k, mix('#ffffff', 120), '#dbeaf7');
  if (cell.k === 'storm' || cell.k === 'bolt') {
    puff(g, x, y, k, mix('#7d869c', 62), '#5f6880');
    if (cell.k === 'bolt') {
      g.fillStyle = plainInk('#ffe14d', WARNING); g.beginPath();
      [[0.56, 0.2], [0.3, 0.56], [0.48, 0.56], [0.4, 0.86], [0.72, 0.44], [0.53, 0.44]].forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](x + k * a, y + k * b)); g.fill();
    }
    return;
  }
  if (cell.k === 'moon') {
    g.fillStyle = mix('#c9c6ba', 105); g.fillRect(x, y, k + 0.5, k + 0.5);
    g.fillStyle = mix('#a5a296', 82); g.beginPath(); g.arc(x + k * (0.3 + hash(col, h) * 0.4), y + k * (0.3 + hash(h, col) * 0.4), k * (0.1 + hash(col + 5, h) * 0.14), 0, TAU); g.fill();
    return;
  }
  // everything else is mounted on a circuit board
  g.fillStyle = mix('#12683a', 34); g.fillRect(x + 0.5, y + 0.5, k - 1, k - 1);
  g.strokeStyle = mix('#38b56c', 78); g.lineWidth = Math.max(1, k * 0.035); g.beginPath();
  for (let i = 0; i < 3; i++) {
    const a = x + k * (0.2 + i * 0.3), bend = hash(col * 3 + i, h) > 0.5 ? 0.15 : -0.15;
    g.moveTo(a, y); g.lineTo(a, y + k * 0.35); g.lineTo(a + k * bend, y + k * 0.55); g.lineTo(a + k * bend, y + k);
  }
  g.stroke();
  if (cell.k === 'chip') {
    g.fillStyle = tone('#c9ced6');
    for (const p of [0.26, 0.42, 0.58, 0.74]) { g.fillRect(x + k * 0.1, y + k * p - k * 0.03, k * 0.8, k * 0.06); g.fillRect(x + k * p - k * 0.03, y + k * 0.1, k * 0.06, k * 0.8); }
    g.fillStyle = '#0c0c0e'; g.fillRect(x + k * 0.17, y + k * 0.17, k * 0.66, k * 0.66);
    digit(g, cell.n, mid, my + k * 0.02, k * 0.5, cell.n > 6 ? plainInk('#ffd400') : '#fff');
  } else if (cell.k === 'fan') { g.fillStyle = '#0c0c0e'; g.beginPath(); g.arc(mid, my, k * 0.42, 0, TAU); g.fill(); fan(g, mid, my, k * 0.36, turn, plainInk('#5ff07f')); }
  else if (cell.k === 'coin') coin(g, mid, my, k * 0.4);
  else if (cell.k === 'cable') ['#e33b3b', '#f0c419', '#3b7be3', '#e8e8e8'].forEach((c, i) => { g.fillStyle = tone(c); g.fillRect(x, y + k * (0.14 + i * 0.2), k, k * 0.13); });
}
