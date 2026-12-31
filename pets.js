// Pets. They follow your finger, more or less, and go and sit in the corner when nothing is happening.
import { sheet, frame, petFrame, reduced } from './motion.js';
import { want, put } from './art.js';
import { poses } from './poses.js';
import { hat, worn, model, inSkull } from './wear.js';

// speed in pixels a second, how it moves, and where a hat goes: x, y, radius, in shares of its size.
export const PET = {
  rail: { speed: 206, size: 84, hat: [0.235, -0.181, 0.081] },
  rock: { speed: 0, size: 56, hat: [0, 0.02, 0.27] },
  snail: { speed: 16, size: 54, hat: [-0.08, -0.04, 0.24] },
  duck: { speed: 210, size: 52, hop: 5, hat: [0.13, -0.14, 0.2] },
  cat: { speed: 260, size: 58, hop: 3, shy: true, hat: [0.08, -0.14, 0.18] },
  bass: { speed: 150, size: 66, hop: 9, flop: true, hat: [0.13, -0.1, 0.19] },
  ghost: { speed: 130, size: 56, float: true, hat: [0, -0.1, 0.24] },
  clip: { speed: 190, size: 62, hop: 6, hat: [0.02, -0.12, 0.2] },
  mini: { speed: 300, size: 52, hop: 8, hat: [0, 0.0, 0.24] },
  pretty: { speed: 250, size: 92, hop: 9, hat: [0.2, -0.27, 0.13] },
  bagworm: { speed: 40, size: 70, hop: 2, hat: [0.28, 0.09, 0.148] }, kiwi: { speed: 210, size: 68, hop: 6, hat: [0.113, -0.19, 0.174] }, hermit: { speed: 120, size: 68, hop: 3, shy: true, hat: [0.22, -0.02, 0.132] }, cuckoo: { speed: 26, plain: true, size: 84, hat: [0, -0.185, 0.246] },
  killdeer: { speed: 240, size: 72, hop: 4, hat: [0.15, -0.26, 0.153], hurt: [0.15, -0.164, 0.153] },      // puts on the wing when you get too close
  // the ones that come through the door. The black hole goes where it likes, over everything: main.js puts it there, because it bends the page as well
  hole: { size: 76, speed: 1, roam: true, hat: [0, 0, 0] },
  toast: { size: 64, speed: 250, hop: 6, hat: [0, 0, 0.3] }, ring: { size: 56, speed: 300, hop: 4, hat: [0, -0.15, 0.22] }, lion: { size: 78, speed: 190, hop: 5, shy: true, hat: [0, -0.08, 0.27] }, fuzz: { size: 58, speed: 170, hop: 9, hat: [0, 0, 0.27] },
  trike: { size: 74, speed: 260, hat: [0.12, -0.13, 0.15] }, gem: { size: 56, speed: 90, float: true, hat: [0, -0.18, 0.2] }, pony: { size: 82, speed: 280, hop: 7, hat: [0.25, -0.17, 0.15] }, mat: { size: 76, speed: 70, hop: 2, plain: true, hat: [0, 0.06, 0.22] },
};
// The binder clip has noticed what you are doing.
const TIPS = {
  tap: ['tapping a button', 'pressing the same thing again'], beat: ['making music', 'dancing with one finger'], catch: ['doing office work', 'catching a falling number'], mine: ['digging a hole', 'looking for numbercoin'], flap: ['flying into a bush'], stack: ['building a tower'], slice: ['making a salad'],
  pins: ['falling for an ad'], merge: ['doing sums'], clans: ['running a village', 'arguing with strangers'], hole: ['being a hole'], bridge: ['starting a war on a bridge'], pills: ['giving medical advice'], blocks: ['waiting for the long one'], snake: ['about to bite yourself'], fling: ['throwing a bird'], park: ['parking a car', 'moving the wrong car'], pinball: ['shaking a table', 'losing a ball'], wheels: ['falling out of a shopping cart', 'filing a claim'], match: ['matching three sweets'], go: ['counting stones', 'being surrounded'],
};
const OFFERS = ['would you like help?', 'would you like to stop?', 'would you like to do more of it?', 'tip sent to printer', 'have you tried a bigger number?', 'help file missing'];
export const tip = (mode, r = Math.random) => { const t = TIPS[mode] || TIPS.tap; return `it looks like you're ${t[Math.floor(r() * t.length)]}. ${OFFERS[Math.floor(r() * OFFERS.length)]}`; };
export function makePet() {
  const p = { x: -40, y: 0, face: 1, walk: 0, kind: '', tx: 0, ty: 0, still: 9, mood: 0, thin: 1 };
  // Where your finger is.
  p.call = (x, y) => { p.met = true; p.tx = x; p.ty = y; p.still = 0; };
  p.step = (dt, w, h) => {
    if (!w || !h) return;      // the first paint can come before the stage has a size
    const k = PET[worn.pet]; if (!k) { p.kind = ''; return; }
    const home = [k.size * 0.55, h - k.size * 0.45 - 26];
    if (k.roam) { if (p.kind !== worn.pet) { p.kind = worn.pet; p.walk = 0; } p.walk += dt; const a = p.walk, m = k.size * 0.4; p.x = w / 2 - (w / 2 - m) * Math.cos(a * 0.19) * (0.86 + 0.14 * Math.cos(a * 0.53)); p.y = h / 2 + (h / 2 - m) * Math.sin(a * 0.27 + 0.9) * (0.86 + 0.14 * Math.sin(a * 0.41)); return; }
    if (p.kind !== worn.pet) { p.kind = worn.pet; p.still = 9; p.met = false; p.wing = p.distance = p.rest = p.walk = 0; p.loops = 10 + Math.floor(Math.random() * 10); } if (!p.met) [p.x, p.y] = home;      // waits at home until you do something, however the screen is still settling
    p.still += dt; p.rest += dt; if ((p.mood -= dt) < 0) p.mood = 6 + Math.random() * 8;
    let [x, y] = home; const away = k.shy && p.mood > 4;            // a cat comes when it feels like it
    if (p.still < 2.5) { const side = p.tx > p.x ? -1 : 1; if (away) { x = p.tx > w / 2 ? home[0] : w - home[0]; y = home[1]; } else { x = p.tx + side * 58; y = p.ty + 34; } }
    if (!k.speed) { p.y = home[1]; p.x = home[0]; if (p.still < 2.5) p.face = p.tx > p.x ? 1 : -1; p.moving = false; return; }
    x = Math.max(home[0], Math.min(w - home[0], x)); y = Math.max(k.size * 0.6, Math.min(home[1], y));
    const dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy); p.moving = d > 5;
    let speed = k.speed;
    if (p.kind === 'rail' && !reduced()) {
      // Short dashes, then a double peck after a couple of looks around.
      p.loops = 2;
      speed *= 0.85 + 0.42 * Math.sin(14 * p.walk);
      if (!p.moving && p.still < 2.5) p.face = p.tx > p.x ? 1 : -1;
    }
    if (k.hurt && !reduced()) {
      // Fold the wing before setting off, including when the target changes mid-display.
      const show = !p.moving && p.still < 1.48 && want('pet_killdeer_broken');
      p.wing = Math.min(3, Math.max(0, p.wing + (show ? 1 : -1) * dt / 0.06));
      if (p.wing > 0) { p.moving = false; p.rest = 0; }
      // Two fast strides, then check the ground. Keep the feet tied to distance.
      speed *= Math.min(1.35, 0.14 + 2.3 * Math.cos(p.walk * Math.PI / 0.44) ** 2);
    }
    if (p.moving) { const s = Math.min(d, speed * dt * Math.min(1, d / 26 + 0.25)); p.x += dx / d * s; p.y += dy / d * s; if (Math.abs(dx) > 3) p.face = Math.sign(dx); p.walk += dt; p.distance += s; p.rest = 0; }
    p.x = Math.min(p.x, w - home[0]); p.y = Math.min(p.y, home[1]);
  };
  p.draw = (g, now) => {
    const k = PET[p.kind]; if (!k || k.roam || p.kind !== worn.pet) return;
    const key = (worn.hd?.pet ? 'hd_' : '') + 'pet_' + p.kind, motion = sheet('pet', key), calm = reduced();
    const wing = k.hurt && motion ? Math.round(p.wing) : 0;
    const hurt = k.hurt && (motion ? wing === 3 : p.still < 1.6 && !p.moving) && want('pet_killdeer_broken');
    const n = hurt ? 'pet_killdeer_broken' : model('pet'), at = hurt ? k.hurt : k.hat, ready = want(n);
    const im = hurt ? null : motion;
    if (!im && !ready) return;
    const up = calm || motion ? 0 : k.float ? Math.sin(now / 420) * 5 : p.moving && k.hop ? Math.abs(Math.sin(p.walk * 11)) * k.hop : 0, squash = calm || motion ? 1 : p.kind === 'snail' && p.moving ? 1 + Math.sin(p.walk * 5) * 0.06 : 1 + Math.sin(now / 700) * 0.012, s = k.size;
    g.save(); if (!k.float) { g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(p.x, p.y + s * 0.4, s * 0.34, s * 0.08, 0, 0, 7); g.fill(); }
    g.translate(p.x, p.y - up); g.scale((k.plain ? 1 : p.face) * squash, 2 - squash); if (k.float) g.globalAlpha = 0.86; g.globalAlpha *= p.thin; if (k.flop && !im && !calm) g.rotate(p.moving ? Math.sin(p.walk * 22) * 0.16 : now % 5200 < 700 ? Math.sin(now % 5200 / 700 * 19) * 0.1 : 0);      // flops along, and now and then on the spot
    const i = im && (wing ? 33 + wing : petFrame(p, s));
    if (worn.hat === 'rex' && ['rail', 'duck', 'cat', 'kiwi', 'bass', 'pretty', 'pony', 'killdeer'].includes(p.kind)) {
      // Read the head pose before painting the frame so the back teeth go underneath.
      const pose = im && poses[key][i >= 34 ? 2 : 1], j = (i % 34) * 3;
      const dx = pose ? pose[j] / 10000 : 0, dy = pose ? pose[j + 1] / 10000 : 0;
      const tilt = pose ? pose[j + 2] / 10000 : wing === 3 ? .242 : 0;
      const r = p.kind === 'rail' ? .288263 : at[2] * 3.42;
      const pitch = { pretty: .43, pony: .24, kiwi: .15, bass: -.21 }[p.kind] || 0;
      inSkull(g, 'side', (at[0] + dx) * s, (at[1] + dy) * s, r * s,
        () => im ? frame(g, im, key, i, 0, 0, s) : put(g, n, 0, 0, s), tilt + pitch);
      g.restore(); return;
    }
    const [dx, dy, tilt] = im ? frame(g, im, key, i, 0, 0, s) : [0, 0, wing === 3 ? 0.242 : 0];
    if (!im) put(g, n, 0, 0, s);
    hat(g, at[0] * s + dx, at[1] * s + dy, at[2] * s, 0.08 + tilt); g.restore();
  };
  // Keep the lens under the roaming disk. Its old image stays in place until the sheet arrives.
  let disk, shown = -1;
  p.disk = root => {
    const im = sheet('pet', 'pet_hole');
    root.lastChild.hidden = !!im;
    if (disk) disk.hidden = !im;
    if (!im) return;
    if (!disk) {
      disk = document.createElement('canvas'); disk.width = disk.height = 176;
      disk.style.cssText = 'position:absolute;width:88px;height:88px;transform:translate(-50%,-50%)';
      root.insertBefore(disk, root.lastChild);
    }
    const t = p.walk % 31.2, phase = t % 3;
    const i = t >= 30 ? 22 + Math.floor((t - 30) * 10) : phase < 2 ? Math.floor(phase * 6) : 12 + Math.floor((phase - 2) * 10);
    if (i === shown) return;
    const g = disk.getContext('2d'); g.clearRect(0, 0, 176, 176);
    frame(g, im, 'pet_hole', i, 88, 88, 176); shown = i;
  };
  return p;
}
