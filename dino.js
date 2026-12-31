// Sample only. The full wardrobe can take over these names when the town is built.
export const SAMPLE = ['ghoul', 'ghoul1', 'tuft0', 'tuft1', 'beast', 'beast1', 'troop', 'swat', 'k_bird', 'k_bird_up', 'k_pipe', 'k_lip'];
export const DINO = { font: '"DejaVu Sans", sans-serif', weight: 700, scale: 1.02, wide: 0.9 };
export const fieldColors = { sheet: '#192d2b', ink: '#fff0cd', card: '#33483e', button: '#e3b166' };

function oval(g, c, x, y, a, b = a, angle = 0) {
  g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, angle, 0, Math.PI * 2); g.fill();
}
export function streak(g, x, y, seconds = 0) {
  const r = 3.4 + 7 * seconds / (seconds + 600);
  g.save(); g.translate(x, y); g.rotate(-0.56); g.scale(r, r);
  for (const [c, w, h] of [['#ff8443', 6, 1.1], ['#fff0a0', 4, 0.88]]) {
    g.beginPath(); g.moveTo(0, -h); g.lineTo(w, 0); g.lineTo(0, h); g.fillStyle = c; g.fill();
    oval(g, c, 0, 0, h);
  }
  oval(g, '#934338', -0.14, 0, 0.76); oval(g, '#f29156', -0.29, -0.31, 0.27);
  g.restore();
}

// Two repeating paintings. Cache the individual leaflets and distant tree line.
let ridge, understory;
function forest(near) {
  const layer = document.createElement('canvas'), g = layer.getContext('2d');
  layer.width = 1280; layer.height = near ? 300 : 1200;
  g.scale(2, 2);
  let seed = 137;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  function frond(x, y, length, a, tint) {
    g.save(); g.translate(x, y); g.rotate(a); g.scale(length, length);
    g.fillStyle = tint; g.beginPath();
    const curve = x => -0.52 * x + 0.55 * x * x;
    for (let i = 0; i <= 20; i++) g.lineTo(i / 20, curve(i / 20) - 0.011);
    for (let i = 20; i >= 0; i--) g.lineTo(i / 20, curve(i / 20) + 0.011);
    for (let j = 2; j <= 24; j++) for (const side of [-1, 1]) {
      const t = j / 25, y = curve(t), h = Math.sin(t * Math.PI) ** 0.69 * side * 0.122;
      g.moveTo(t, y); g.quadraticCurveTo(t + 0.013, y + h * 0.73, t + 0.132 * (1 - t), y + h);
      g.lineTo(t + 0.049, y); g.closePath();
    }
    g.fill(); g.restore();
  }
  function cycad(x, y, s, colors) {
    g.fillStyle = colors[0]; g.fillRect(x - s * 0.069, y, s * 0.138, s * 1.48);
    for (let i = 0; i < 11; i++) frond(x, y, (0.54 + rnd() * 0.55) * s, -3.46 + i * 0.377, colors[i % colors.length]);
  }
  if (near) {
    for (let i = 0; i < 48; i++) {
      const x = rnd() * 640, y = 98 + rnd() * 32, s = 32 + 44 * rnd();
      const colors = i < 18 ? ['#32463b', '#526139', '#697340'] : ['#132d29', '#213c30', '#374f32'];
      const state = seed;
      for (let u = -640; u < 641; u += 640) { seed = state; cycad(x + u, y, s, colors); }
    }
    g.fillStyle = '#152c24'; g.fillRect(0, 126, 640, 25);
  } else {
    for (let i = 0; i < 5; i++) {
      const hue = ['#bc9c78', '#978e77', '#6b776c', '#485e56', '#324e44'][i];
      const mist = g.createLinearGradient(0, 288 + i * 56, 0, 415 + i * 51);
      mist.addColorStop(0, hue); mist.addColorStop(1, i < 3 ? '#ead2a8' : '#93a08a');
      g.fillStyle = mist; g.beginPath(); g.moveTo(0, 600);
      const trees = [];
      for (let x = 0; x <= 640; x++) {
        const a = Math.PI * x / 320, v = Math.sin(2 * a + i * 5) + Math.sin(3 * a + i * 2) * 0.6;
        const y = 342 + 50 * i - v * 39 - 38 * Math.tanh(5 * Math.sin(4 * a + i)) * (1 - i / 5) + 3 * Math.cos(32 * a) + rnd() * 6;
        g.lineTo(x, y);
        if (i > 1 && rnd() < 0.2) trees.push([x, y, 2 + rnd() * (i * 5 - 4)]);
      }
      g.lineTo(640, 600); g.fill();
      for (const [x, y, s] of trees) cycad(x, y - s * 0.6, s, [hue]);
    }
  }
  return layer;
}
export function coast(g, w, h, far, seconds) {
  ridge ??= forest(false);
  const x = w * 0.68, y = h * 0.34;
  const light = g.createRadialGradient(x, y, 22, x, y, w * 0.74);
  light.addColorStop(0, '#ffefb0'); light.addColorStop(0.43, '#ffc58980'); light.addColorStop(1, '#ffd79600');
  g.fillStyle = light; g.fillRect(0, 0, w, h); oval(g, '#fff5cb', x, y, 31);
  for (let j = 0; j < 19; j++) {
    const x = (j * 217 - far * 0.035 % (w + 326) + w + 326) % (w + 326) - 163;
    oval(g, '#fff7d955', x, (0.13 + j * 0.022) * h, 73 + 49 * Math.sin(j * 4), 0.7 + j % 3);
  }
  for (let x = -(far * 0.09 % 640); x < w; x += 640) g.drawImage(ridge, x, 0, 641, h);
  streak(g, w * 0.29, h * 0.084, seconds);
}

export function fernBank(g, w, h, far) {
  understory ??= forest(true);
  for (let x = -(far * 0.63 % 640); x < w; x += 640) g.drawImage(understory, x, h - 151, 641, 151);
}
