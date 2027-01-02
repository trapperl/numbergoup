import { slalom } from './runs.js';
// The second screen: an endless three-lane run beside whatever you are playing.
// It plays itself, not always well. Tap a lane and it is yours for a few seconds, and pays triple.
// pay(points, mine) is called for each digit picked up.
import { tone, scene, mix, face, look } from './look.js';
import { reduced } from './motion.js';
import { want } from './art.js';
import { hat } from './wear.js';
import * as LOUD from './skins.js';
const TAU = Math.PI * 2, rnd = Math.random;
const GAP = 0.62;             // distance between rows; 1 is the horizon

export function makeRunner(pay) {
  let route, things, lane, x, next, speed, mine = 0, down = 0, pops = [], legs = 0, sees = new WeakMap(), far = 0;

  function start() { route = slalom(rnd); things = []; lane = 1; x = 1; next = 1; speed = 0.5; sees = new WeakMap(); }
  start();

  function row(z) {
    const part = route(), open = part?.open ?? Math.floor(rnd() * 3), two = part?.two ?? (rnd() < 0.45), id = {};
    for (let l = 0; l < 3; l++) {
      if (l === open) { if (part || rnd() < 0.8) things.push({ id, l, z, n: 1 + Math.floor(rnd() * (part ? 7 : 9)) }); }
      else if (two || l === (open + 1) % 3) things.push({ id, l, z, n: 0 });
      else if (rnd() < 0.3) things.push({ id, l, z, n: 1 + Math.floor(rnd() * 4) });
    }
  }
  function autopilot() {
    const near = things.filter(t => t.z > 0.02).sort((a, b) => a.z - b.z)[0];
    if (!near || near.z > 0.5) return;
    if (!sees.has(near.id)) sees.set(near.id, rnd() > 0.04);     // now and then it is not looking
    if (!sees.get(near.id)) return;
    const r = things.filter(t => t.id === near.id), worth = l => { const t = r.find(t => t.l === l); return t ? t.n || -99 : 0; };
    lane = [0, 1, 2].sort((a, b) => worth(b) - worth(a) || Math.abs(a - lane) - Math.abs(b - lane))[0];
  }

  return {
    get lane() { return lane; }, get down() { return down > 0; }, get mine() { return mine > 0; }, get things() { return things; },
    steer(l) { if (down > 0) return; lane = Math.max(0, Math.min(2, l)); mine = 4; },
    tick(dt) {
      for (const p of pops) p.t += dt * 1.3;
      pops = pops.filter(p => p.t < 1);
      if (down > 0) { if ((down -= dt) <= 0) start(); return; }
      mine = Math.max(0, mine - dt);
      speed = Math.min(0.95, speed + dt * 0.008);
      if (!reduced()) legs += dt * speed * 22;
      if (!mine) autopilot();
      x += (lane - x) * Math.min(1, dt * 14);
      next -= speed * dt;
      if (next <= 0) { row(1.1); next += GAP; far += 2; }
      const at = Math.round(x);
      for (const t of things) {
        const passed = t.z <= 0;       // still visible behind you, out of play
        t.z -= speed * dt;
        if (passed || t.z > 0 || t.gone || t.l !== at) continue;
        t.gone = true;
        if (t.n) pops.push({ text: '+' + pay(t.n, mine > 0), t: 0, x: t.l });
        else { down = 1.3; mine = 0; pops.push({ text: 'bonk', t: 0, x: t.l }); return; }
      }
      things = things.filter(t => !t.gone && t.z > -0.12);
    },
    draw(g, w, h) {
      const sky = h * 0.3, floor = h * 0.86;
      const k = z => 1 / (1 + Math.max(-0.12, z) * 5);
      const X = (l, z) => w / 2 + (l - 1) * w * 0.31 * k(z), Y = z => sky + (floor - sky) * k(z);
      if (look.n && want('side')) return LOUD.run(g, w, h, { things, x, legs, down, pops, next, GAP, k, X, Y, sky, floor, far });
      const quad = (a, b, z0, z1, color) => {
        g.fillStyle = color; g.beginPath();
        g.moveTo(X(a, z0), Y(z0)); g.lineTo(X(b, z0), Y(z0)); g.lineTo(X(b, z1), Y(z1)); g.lineTo(X(a, z1), Y(z1)); g.fill();
      };
      g.fillStyle = scene('#18a0fb'); g.fillRect(0, 0, w, h);
      [0.5, 0.8, 0.35, 0.65, 0.45, 0.75].forEach((t, i) => { g.fillStyle = mix(i % 2 ? '#0a4fd0' : '#1467ff', i % 2 ? 34 : 46); g.fillRect(i * w / 6, sky * (1 - t * 0.7), w / 6 + 1, sky * t * 0.7 + 1); });
      g.fillStyle = scene('#ff9d2e'); g.fillRect(0, sky, w, h - sky);
      quad(-0.62, 2.62, 1.5, -0.25, mix('#5a2a7a', 24));
      const roll = (GAP / 4) - ((next % (GAP / 4)) + GAP / 4) % (GAP / 4);
      for (let z = 1.3; z > -0.2; z -= GAP / 4) for (let l = 0; l < 3; l++) quad(l - 0.36, l + 0.36, z - roll + 0.02, z - roll - 0.01, mix('#3a1555', 48));
      for (let l = 0; l < 3; l++) for (const s of [-0.26, 0.26]) quad(l + s - 0.025, l + s + 0.025, 1.5, -0.25, mix('#ffffff', 150));

      g.textAlign = 'center'; g.textBaseline = 'middle';
      const runner = () => {
        const px = X(x, 0), r = w * 0.115, hop = Math.abs(Math.sin(legs)) * r * 0.25, fall = down > 0 ? Math.min(1, (1.3 - down) * 4) : 0;
        const py = floor - r * 1.5 - hop + fall * r * 0.9;
        g.strokeStyle = '#fff'; g.lineWidth = r * 0.24; g.lineCap = 'round';
        for (const s of [-1, 1]) {
          const lift = fall ? -0.4 : Math.max(0, Math.sin(legs) * s) * 0.7;
          g.beginPath(); g.moveTo(px + s * r * 0.4, py + r * 0.8); g.lineTo(px + s * r * (0.4 + fall * 0.8), floor - lift * r); g.stroke();
          g.beginPath(); g.moveTo(px + s * r * 0.9, py); g.lineTo(px + s * r * 1.35, py + r * (fall ? -0.7 : 0.35 * Math.sin(legs) * s)); g.stroke();
        }
        g.fillStyle = '#fff'; g.beginPath(); g.arc(px, py, r, 0, TAU); g.fill(); hat(g, px, py, r);
      };
      let drawn = false;
      for (const t of [...things].sort((a, b) => b.z - a.z)) {
        if (t.z < 0 && !drawn && down <= 0) { runner(); drawn = true; }
        const s = k(t.z), cx = X(t.l, t.z), y = Y(t.z), u = w * 0.3 * s;
        if (t.n) { g.font = face(u * 0.95, 200); g.lineWidth = u * 0.14; g.lineJoin = 'round'; g.strokeStyle = '#000'; g.strokeText(t.n, cx, y - u * 0.6); g.fillStyle = tone('#ffe600'); g.fillText(t.n, cx, y - u * 0.6); continue; }
        const bz = t.z + 0.22, b = k(bz), bx = X(t.l, bz), by = Y(bz), v = w * 0.3 * b;     // a train carrying a minus
        g.fillStyle = tone('#ff7a6b'); g.beginPath(); g.moveTo(cx - u / 2, y - u * 1.35); g.lineTo(cx + u / 2, y - u * 1.35); g.lineTo(bx + v / 2, by - v * 1.35); g.lineTo(bx - v / 2, by - v * 1.35); g.fill();
        if (t.l !== 1) {
          const e = t.l ? -1 : 1;
          g.fillStyle = tone('#7d0f1c'); g.beginPath(); g.moveTo(cx + e * u / 2, y); g.lineTo(cx + e * u / 2, y - u * 1.35); g.lineTo(bx + e * v / 2, by - v * 1.35); g.lineTo(bx + e * v / 2, by); g.fill();
        }
        g.fillStyle = tone('#f01f35'); g.fillRect(cx - u / 2, y - u * 1.35, u, u * 1.35);
        g.fillStyle = '#fff'; g.fillRect(cx - u * 0.26, y - u * 0.8, u * 0.52, u * 0.16);
      }
      if (!drawn) runner();
      for (const p of pops) {
        g.globalAlpha = 1 - p.t * p.t; g.font = face(Math.max(15, w * 0.15), 200);
        const half = g.measureText(p.text).width / 2 + 4, tx = Math.max(half, Math.min(w - half, X(p.x, 0))), ty = floor - w * 0.42 - p.t * 60;
        g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = '#000'; g.strokeText(p.text, tx, ty); g.fillStyle = '#fff'; g.fillText(p.text, tx, ty);
      }
      g.globalAlpha = 1;
    },
  };
}
