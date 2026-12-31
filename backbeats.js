// Motion is driven by the song's existing beat phase. This layer has no
// knowledge of the note queue, the hit window or when the player tapped.
import { band } from './quarry.js';
import { want, pic } from './art.js';
import { look } from './look.js';

const turn = Math.PI * 2;
export function backbeat(g, w, h, now, ph) {
  if (!want('bandstand')) return false;
  const kick = (1 - ph) ** 3, swing = Math.sin(ph * turn), drift = Math.sin(now / 850);
  g.save();
  g.scale(w / 406, h / 572);
  g.drawImage(pic('bandstand'), 0, 0, 406, 572);
  const cast = [pic('beat_solo'), pic('beat_cast'), pic('beat_right'), pic('beat_extra')];
  const actor = (i, x, y, size, angle = 0, flip = 1) => {
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.scale(flip, 1);
    g.drawImage(cast[i], -size / 2, -size / 2, size, size);
    g.restore();
  };
  const light = (x, y, r, color) => {
    g.fillStyle = color;
    g.beginPath();
    g.arc(x, y, r, 0, turn);
    g.fill();
  };
  switch (look.theme) {
    case 'dino':
      g.restore(); band(g, w, h, ph); return true;
    case 'bit':
      for (let i = 0; i < 6; i++) actor(0, 45 + i * 63 + 15 * drift, 118 - kick * 16, 49);
      actor(3, 203 - 87 * drift, 424 + 7 * swing, 78);
      actor(1, 203 + drift * 53, 526, 61, -Math.PI / 2);
      g.fillStyle = '#ffda50';
      g.fillRect(200 + drift * 53, 495 - ph * 85, 5, 13);
      break;
    case 'biz':
      actor(0, 203, 477 + 7 * kick, 156);
      for (let i = 0; i < 3; i++) {
        const v = (ph + i) / 3;
        g.globalAlpha = Math.min(1, (1 - v) * 6, v * 9);
        actor(1, 202 + 150 * Math.sin(i * 2 + now / 570) * v, 475 - v * 116, 46 + v * 23, v - 0.5);
      }
      g.globalAlpha = 1;
      actor(2, 333, 104 + 6 * swing, 61, 0.48);
      break;
    case 'art':
      actor(2, 61, 127, 85, swing * 0.39);
      actor(0, 71, 385 - kick * 20, 108, -swing * 0.075);
      actor(1, 335, 385 - kick * 10, 108, swing * 0.1);
      actor(3, 203, 493 - 30 * kick, 99, 0.4 * swing);
      break;
    case 'synth':
      actor(0, 203, 91 + 5 * swing, 139, drift * 0.1);
      for (const x of [124, 282]) {
        g.fillStyle = '#ffca80';
        g.globalAlpha = 0.25 + kick * 0.75;
        g.fillRect(x - 26, 503, 56, 15);
        g.globalAlpha = 1;
        actor(1, x, 553, 14 + 37 * kick);
      }
      break;
    case 'fish':
      for (let i = 0; i < 6; i++) {
        const x = (now / 19 + i * 113) % 538 - 66;
        actor(i % 2, x, (i % 2 ? 413 : 102) + 22 * Math.sin(i * 3 + now / 510) - kick * 16, 68, swing * 0.14);
      }
      actor(2, 204 + drift * 45, 496 - kick * 17, 114, swing * 0.07);
      actor(3, 94, 530, 64, now / 1350);
      break;
    case 'study':
      actor(0, 164, 466 - kick * 17, 137, 0.07 * swing);
      actor(1, 215 + 34 * drift, 536 - 21 * kick, 65, drift);
      actor(3, 318, 421 - kick * 6, 82, 0.13 * swing);
      actor(2, 115 + 37 * drift, 108 - 17 * kick, 62, swing * 0.21);
      break;
    case 'drift':
      for (let i = 0; i < 3; i++) light(156 + 47 * i, 56, 9 + kick * 7, ['#ff4a36', '#ffdd45', '#8aff69'][i]);
      for (const x of [62, 344]) {
        const a = -1.45 + kick + drift * 0.33;
        g.strokeStyle = '#ff443e';
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(x, 551);
        g.lineTo(x + Math.cos(a) * 32, 551 + Math.sin(a) * 32);
        g.stroke();
        actor(1, 203 + Math.sign(x - 203) * (112 + ph * 78), 386 + ph * 81, 32 + ph * 49);
      }
      actor(0, 203, 566, 175, drift * 0.35 + swing * 0.06);
      break;
    case 'rave':
      actor(0, 203, 93, 109 + kick * 14, drift * 0.28);
      for (const x of [62, 344]) {
        actor(2, x, 443 - 6 * kick, 142 + kick * 14);
        actor(3, x, 129 - 12 * kick, 56, swing * 0.42);
      }
      actor(1, 203, 464 - kick * 26, 123, 0.1 * swing);
      break;
    case 'mini':
      actor(0, 134 + 15 * kick, 429 - 14 * kick, 128, kick * 0.2);
      actor(1, 268 - kick * 5, 430 - kick * 8, 138, kick * 0.18);
      actor(2, 47, 491, 87, -0.13 * swing);
      actor(3, 358, 495, 92, 0.13 * swing);
      break;
  }
  // Keep the immediate approach to the button low contrast.
  g.fillStyle = '#10082038';
  g.fillRect(0, 0, 406, 572);
  g.restore();
  return true;
}
