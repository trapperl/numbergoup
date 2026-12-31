// Low water. Numbers index the five tuned bars of a log drum, shared with
// the player. The reed takes the long notes, with an answering stroke in the gaps.
const logs = [0, 55, 57, 60, 62, 64, 67, 69];
const call = [
  '2--.35-3 4---.31. .23-5-32 1---.... 5-3.27-6 5---.31. 4-23-42. 1----.12',
  '2-35--63 4--.13-4 5-7--6-5 1---.135 7--.65-3 5-31--3. 4--32-4. 5----.31',
  '7----65. 4--.1--- 2---3-5. 1----... .32-5-76 5--.3--1 2-4--3-2 1--.5---',
  '2-35--63 4--.13-4 5-7--6-5 1---.135 7--65-32 5--.31-3 4-23-42. 2----...',
].join(' ').split(' ');
const changes = [
  [33, 57, 60, 64], [31, 55, 59, 62], [29, 57, 60, 65], [40, 55, 59, 64],
  [29, 57, 60, 65], [36, 55, 60, 64], [38, 57, 60, 65], [40, 55, 59, 64],
];
function wood(k, m, t, vol, len) {
  k.bell({ m, t, len, vol, ratio: 2, bite: 0.67, out: k.duck, sends: [[k.hall, 0.29]] });
  k.hiss(t, 0.052, 0.31 * vol, 'bandpass', 920, k.drums);
}
export const lowWater = {
  bpm: 96, game: 96, swing: 0.1,
  chords: [...changes, ...changes, ...changes.slice(4), ...changes.slice(0, 4), ...changes.slice(0, 7), changes[0]],
  play({ k, n, t, S, bar, heat, chord: [low, a, b, c] }) {
    const j = bar % 32, line = call[j], i = n >> 1, note = line[i];
    const breakBar = j === 15 || j === 31, spare = j === 16 || j === 17;
    if (breakBar && n >= 11) return;
    const room = [[k.hall, 0.23]];
    if (!spare && (n === 0 || n === 10 || (heat === 2 && n === 7))) {
      const f = 440 * 2 ** ((low - 69) / 12);
      k.thump(t, f * 2.35, f, 0.082, 0.42, n === 7 ? 0.24 : 0.55, k.drums, room);
      k.thump(t, f * 3, 2 * f, 0.055, 0.22, 0.19, k.drums);
    }
    if (!n || (heat && n === 9)) {
      k.synth({ m: low + 12, t, len: (n ? 4.9 : 7.7) * S, vol: 0.163, type: 'triangle',
        spread: 0, attack: 0.03, from: 485, to: 225, out: k.duck });
    }
    if (!n && heat) for (const m of [a, b, c]) {
      k.synth({ m: m - 12, t, len: S * (breakBar ? 9 : 15.8), vol: 0.046, type: 'triangle',
        spread: 0, attack: 0.31, from: 415, to: 700, out: k.duck, sends: room });
    }
    // Finger strokes around the rim. Leave the two bars after the break open.
    if (!spare && [3, 6, 12].includes(n)) wood(k, (n === 6 ? b : a) - 12, t, 0.105, S * 2.1);
    if (heat && !spare && n % 4 === 2) k.hiss(t, 0.148, n === 14 ? 0.131 : 0.08, 'bandpass', 1320, k.drums);
    if (heat === 2 && [4, 12].includes(n)) {
      k.thump(t, 265, 147, 0.041, 0.162, 0.24, k.drums);
      k.hiss(t, 0.119, 0.24, 'lowpass', 1390, k.drums, room);
    }
    if (n % 2) return;
    if (note === '.' || note === '-') {
      if (heat === 2 && [1, 3, 6].includes(i)) wood(k, i === 1 ? a : c, t + S, 0.115, 2.5 * S);
      return;
    }
    const m = logs[note], held = line.slice(i + 1).match(/^-*/)[0].length;
    const len = S * (1.83 + held * 2);
    wood(k, m, t, held ? 0.22 : 0.175, Math.min(0.71, len * 1.4));
    if (held || heat === 2) {
      k.hiss(t, 0.21, 0.087, 'bandpass', 755, k.duck, room);
      k.synth({ m, t, len, type: 'triangle', attack: held ? 0.081 : 0.035, spread: 0, vol: 0.115,
        from: 545, to: 1010, out: k.duck, sends: [[k.hall, 0.52]] });
    }
  },
  tap(k, step, t, good, bar, chord, shift, left) {
    const i = step % 8, c = call[bar % 32].slice(0, i + 1).replace(/-+$/, '').at(-1);
    wood(k, logs[c] || chord[i % 3 + 1], t, good ? 0.26 : 0.17, Math.min(left, 0.48));
  },
};

// Resonance after the strike. Use the same equal temperament as the band,
// dropping whole octaves on the brighter actions to keep them below A4.
export function fieldSound(ac, out, f0, f1, len, v, t, action) {
  const tone = (m, volume, sustain, attack, fall = 1) => {
    const f = 440 * 2 ** ((m - 69) / 12);
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(f * fall, t);
    o.frequency.exponentialRampToValueAtTime(f, t + Math.min(0.06, sustain * 0.35));
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v * volume, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + sustain);
    o.connect(g).connect(out);
    o.start(t); o.stop(t + sustain + 0.01);
  };
  if (action === 'fail' || f0 <= 180) {
    tone(33, 0.8, len * 1.65, 0.006, 2);
    tone(45, 0.48, len * 1.28, 0.005, 1.45);
    tone(52, 0.19, 0.141, 0.003);
    return;
  }
  if (action === 'tap') {
    tone(55, 0.74, 0.133, 0.003);
    tone(67, 0.41, 0.057, 0.002);
    tone(79, 0.22, 0.031, 0.003);
    return;
  }
  const stone = action === 'coin' || action === 'buy';
  const shift = action === 'coin' || action === 'buy' || action === 'win' ? 24 : 12;
  const m = action ? Math.round(69 + 12 * Math.log2(f0 / 440)) - shift : f1 > f0 ? 64 : 52;
  tone(m, stone ? 0.97 : 0.69, stone ? 0.42 : len * 1.81, 0.005);
  tone(m + 12, 0.28, stone ? 0.27 : 0.118, 0.003);
  tone(m + 19, 0.156, 0.072, 0.003);
}
