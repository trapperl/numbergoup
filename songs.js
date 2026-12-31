// One digit per bar of harmony and one character per eighth of melody.
// Both count up the scale from 1. 8 is the octave, a is the tenth,
// - holds the last note and . leaves space. Four strains of eight bars.
const major = [0, 2, 4, 5, 7, 9, 11], minor = [0, 2, 3, 5, 7, 8, 10];
const degree = (scale, i) => scale[i % 7] + 12 * Math.floor(i / 7);
const scores = {
  // Two taps on the rim, a long stroke back. The middle eight trade
  // the little reed for plucked strings over a descending bass.
  mini: {
    bpm: 90, steps: 12, root: 62, scale: major,
    changes: '11564125 41562151 64324515 11564151',
    lines: [
      '3-5.32 1---.3 2-5-79 8--.65 6-4.31 5---32 4-6-42 5---..',
      '6-8.65 3--.53 2-5-79 8--.65 4-6.42 3-1-35 2-7-92 1---..',
      '8-6.38 6-4.16 5-3.75 4---.2 1-4-68 7-5-22 3-5-81 2---..',
      '3-5.32 1--.35 2-5-79 8--.65 6-4.31 5-3-15 2-7-92 1---.5',
    ],
  },
  // Low strings answer a picked octave. Half time under the high bridge.
  surf: {
    bpm: 128, root: 57, scale: minor,
    changes: '11764151 11764451 36374755 11764151',
    lines: [
      '1.15-531 8-885.31 7.74-742 6--.43.. 4.468.64 5-553.21 2.257542 1---.531',
      '1.15-531 8-88a.85 7.799.74 6--.864. 4.46-864 8-664.21 2.255.72 1---..35',
      '7---a-97 8--.6-43 5---7-53 4--.2-47 6---8-64 7---9-74 5-752-57 999955..',
      '1.15-531 8-885.38 7.74-742 6--.43.. 46888641 5.531.35 2.257542 1---.5..',
    ],
  },
  // Bass and muted keys leave a hole on the first beat of the question.
  spy: {
    bpm: 96, root: 62, scale: minor, seventh: true,
    changes: '11654511 41624515 63476325 11654511',
    lines: [
      '..3-51.7 8--.5... ..3-61.8 7--.2..5 ..4-68.3 2--.7.52 1---.35. 7.5.3...',
      '..6-84.1 3--.5... ..6-8a.6 4--.2..4 ..6-84.6 7-52..75 8---.753 2---....',
      'a--.8-65 7---.53. 8--.6-43 4---.27. a--.8-65 7-53..7. 6-42..64 5--.2...',
      '..3-51.7 8--.5..3 ..3-61.8 7--.2..5 ..4-68.3 2--.7.52 1..35.78 1---....',
    ],
  },
  // The trio is marked quiet. They go up a whole step for the last lap.
  march: {
    bpm: 116, root: 58, scale: major, key: bar => bar % 32 >= 24 ? 2 : 0,
    changes: '15144151 15162551 44621555 15144151',
    lines: [
      '1.13-5.8 7.55-2.. 3.35-8.5 6---4... 4.46-8.6 5.33-1.3 2.57-9.7 8---8...',
      '1.13-5.8 7.55-2.. 3.35-8.a 8---6... 2.46-9.6 7.52-5.7 9.97-5.2 1---1...',
      '6---4-16 8---6-4. 3---6-38 9---6-42 3-5-8-53 2-5-7-52 5.57.79. 5.......',
      '1.13-5.8 7.55-2.. 3.35-8.5 6---4... 4.46-8.6 5.33-1.3 2.57-9.7 8.8.....',
    ],
  },
  // A three-note pickup over the motor bass, then the long reply.
  drive: {
    bpm: 76, root: 59, scale: minor, seventh: true,
    changes: '16371645 63176345 42156377 16371651',
    lines: [
      '.55-38-- .66-38-- 7---5.37 4--2..47 .55-38-- .66-38-a 8-6-4.68 7---2...',
      '.88-6a-- .77-5a-- 8---5.38 9--7..47 .88-6a-- .77-5a-7 8-6-4-68 7---.752',
      '4-----68 6-----42 3---5-37 2-----.. 3---6-8a 7---5-37 4--2..47 9---7...',
      '.55-38-- .66-38-- 7---5.37 4--2..47 .55-38-a .66-38-- 7-5-2-75 1---..35',
    ],
  },
  // Roller rink. An octave bass, clipped upstrokes and an organ break.
  skate: {
    bpm: 112, root: 60, scale: [0, 2, 3, 5, 7, 9, 10], seventh: true,
    changes: '14171454 14371451 33772455 14171451',
    lines: [
      '3.55.7-5 .46.8-6. 3.55.7-8 .74.2... 3.55.7-5 .46.8-6. 7.52.7-5 .64.1.4.',
      '3.55.7-5 .46.8-6. 5.77.a-7 .94.7... 3.55.7-8 .46.8-a. 9.75.2-5 1--..1.3',
      '7--.53.7 a.7-5... 9--.74.9 7.4-2... 6--.42.6 8.6-4.68 7.55.2-7 5...5...',
      '3.55.7-5 .46.8-6. 3.55.7-8 .74.2... 3.55.7-8 .46.8-a. 9.75.2-5 1--..5..',
    ],
  },
};

// Values are chord positions, starting at the bass root. 3 is its octave,
// v the fifth below. The space before the next downbeat is part of the line.
const bass = {
  mini:  ['0---..2-..1.', '0--.2...3-2.', '3---2---1-..', '0---..2-1-2.'],
  surf:  ['0-0.2-3-0-0.1-2-', '0.002-3.2-1-2-1.', '0-----2.3---2-1.', '0.002-3.2.201-2-'],
  spy:   ['0--.2.3--..1..2.', '0--..v2.3--..2.1', '0---1---2---3-2.', '0--.2.3--..1..v.'],
  march: ['0--.2--.0--.v-1.', '0--.v-2.0--.1.2.', '0----.2.3---1-2.', '0--.2.2.0--.v.2.'],
  drive: ['0-3.0-2.0-3.1-2.', '0-3.2.3.0-3.2.1.', '0------.2---1-2.', '0-3.0-2.0-3.2.1.'],
  skate: ['0-.3..2.0.3..12.', '0-.3.2.30-.3.21.', '0---.12.3--.2.1.', '0-.3..230.3..12.'],
};
const kit = {  // kick, backbeat, hat or brush, one character per sixteenth
  mini:  ['x...........', '....x...x...', '..x...x...x.'],
  surf:  ['x.....x.x.x.....', '....x.......x...', 'x.x.x.x.x.x.x.x.'],
  spy:   ['x......x..x.....', '....x........x..', 'x..x..x.x..x..x.'],
  march: ['x.......x.......', '....x..x....x.x.', 'x...x...x...x...'],
  drive: ['x.....x...x....x', '....x.......x...', 'x.x.x.x.x.x.x.x.'],
  skate: ['x...x...x...x...', '....x.......x...', '..x...x...x...x.'],
};
function drums(id, { k, bar, n, t, S, heat }, part, left) {
  const [foot, hand, hat] = kit[id], mini = id === 'mini', brush = mini || id === 'spy';
  const roll = bar % 8 === 7 && left <= (mini ? 4 : 6);
  const half = part === 2 && (id === 'surf' || id === 'drive');
  if ((half ? !n : foot[n] === 'x') && !roll) {
    k.thump(t, brush ? 100 : 158, brush ? 59 : 48, 0.054, brush ? 0.21 : 0.27, brush ? 0.49 : 0.82, k.drums);
    if (!brush) {
      k.duck.gain.setValueAtTime(0.53, t);
      k.duck.gain.linearRampToValueAtTime(1, t + S * 1.8);
    }
  }
  if (roll || (half ? n === 8 : hand[n] === 'x')) {
    if (brush) {
      k.hiss(t, roll ? 0.09 : 0.22, 0.21, 'bandpass', mini ? 1420 : 1060, k.drums, [[k.hall, 0.14]]);
      if (mini) { // tin wall and lip
        k.thump(t, 462, 438, 0.016, 0.074, 0.085, k.drums);
        k.thump(t, 1040, 1010, 0.01, 0.047, 0.047, k.drums);
      } else k.thump(t, 340, 240, 0.032, 0.075, 0.19, k.drums);
    } else if (roll && id !== 'march') {
      if (left !== 5 && (left !== 2 || part % 2)) k.thump(t, 112 + left * 22, 74 + left * 13, 0.08, 0.24, 0.49, k.drums, [[k.gate, 0.33]]);
    } else {
      const parade = id === 'march', ghost = n % 4 && !roll, v = ghost ? 0.15 : roll ? 0.48 - left * 0.04 : 0.4;
      k.thump(t, 240, parade ? 191 : 154, 0.045, 0.13, v, k.drums);
      k.hiss(t, parade ? 0.12 : 0.18, v, 'bandpass', parade ? 2050 : 1700, k.drums, [[k.gate, id === 'drive' ? 0.68 : 0.24]]);
      if (parade) k.hiss(t + (roll ? S / 2 : 0.023), 0.085, v * 0.7, 'bandpass', 1540, k.drums);
    }
  }
  if (hat[n] === 'x' && !roll && (heat || n % 4 === 2))
    k.hiss(t, brush ? 0.16 : n % 4 ? 0.093 : 0.035, brush ? 0.085 : 0.069, 'bandpass', brush ? 2300 : 4400, k.drums);
  if (!brush && !n && bar % 8 === 0 && heat) k.hiss(t, 0.83, 0.16, 'bandpass', 3400, k.drums, [[k.hall, 0.35]]);
}

// Dry pluck under the string, or a pair of reeds under the air.
// Leave the last beat dry before a modulation.
function voice(id, k, m, t, len, vol, part, dry, tap = false) {
  const out = tap ? k.glue : k.duck, sends = dry ? [] : [[k.hall, id === 'surf' ? 0.65 : 0.29]];
  const note = { m, t, len, out, sends };
  if (id === 'surf' || id === 'spy' || (id === 'mini' && part === 2)) {
    k.bell({ ...note, ratio: id === 'surf' ? 2 : 1, bite: id === 'surf' ? 1.65 : 0.8, vol: vol * 1.45 });
    k.synth({ ...note, type: 'triangle', spread: 0, from: 2000, to: 610, vol: vol * 0.82 });
  } else if (id === 'mini') {
    k.synth({ ...note, type: 'square', spread: 3, wide: 0.22, from: 1350, to: 830, attack: 0.031, vol: vol * 0.49 });
  } else if (id === 'march') {
    k.synth({ ...note, spread: 5, wide: 0.34, from: 800, to: 2360, attack: 0.024, vol });
    if (!tap && part !== 2) k.synth({ ...note, m: m - 12, type: 'triangle', spread: 0, from: 1300, to: 740, vol: vol * 0.82 });
  } else if (id === 'drive') {
    k.synth({ ...note, attack: 0.028, spread: 8, wide: 0.52, from: 2280, to: 680, vol });
    k.bell({ ...note, ratio: 2, bite: 0.7, vol: vol * 0.66 });
  } else {
    k.synth({ ...note, type: part === 2 ? 'sine' : 'square', spread: 4, from: 750, to: 1660, attack: 0.014, vol: vol * 0.55 });
    k.synth({ ...note, m: m + 12, type: 'sine', spread: 0, from: 1750, to: 910, vol: vol * 0.45 });
  }
}

function backing(id, { k, t, n, bar, S, heat, chord: [low, ...up] }, part, left, dry) {
  const line = bass[id][bar % 4 === 3 && part !== 2 ? 3 : part], c = line[n];
  const stop = bar % 8 === 7 && left <= (id === 'march' ? 6 : 3);
  if (stop) return;
  if (c !== '.' && c !== '-') {
    const m = c === 'v' ? up[2] - 36 : c === '3' ? low + 12 : low + up[+c] - up[0];
    const len = S * (0.88 + line.slice(n + 1).match(/^-*/)[0].length);
    const electric = id === 'drive' || id === 'skate';
    k.synth({ m, t, len, vol: electric ? 0.235 : 0.37, type: electric ? 'sawtooth' : 'triangle',
      spread: electric ? 4 : 0, attack: 0.009, from: electric ? 920 : 590, to: 190, q: electric ? 3 : 1, out: k.duck });
  }
  const sends = dry ? [] : [[k.hall, 0.23]];
  if (id === 'drive') {
    if (!n) for (const m of up) k.synth({ m: m - 12, t, len: S * 15.9, vol: 0.057, attack: 0.24, spread: 11, wide: 0.84, from: 570, to: 1750, out: k.duck, sends });
    if (heat && n % 2 && part !== 2) {
      const i = [0, 2, 1, 3, 2, 0, 3, 1][n >> 1];
      k.bell({ m: up[i], t, len: S * Math.min(2.8, left), vol: 0.078, ratio: 2, bite: 0.76, out: k.duck, sends });
    }
    return;
  }
  const hits = { mini: [4, 8], surf: [2, 6, 10, 14], spy: [0, 6, 11], march: [4, 12], skate: [2, 5, 10, 13, 15] };
  if (!hits[id].includes(n) || (!heat && n > 9)) return;
  const pluck = id === 'mini' || id === 'spy';
  up.forEach((pitch, i) => {
    const m = pitch - 12, at = t + 0.008 * i, len = S * Math.min(left - 0.33, pluck ? 3.6 : id === 'march' ? 2.2 : 1.23);
    if (pluck) k.bell({ m, t: at, len, vol: 0.105, ratio: 1, bite: 0.95, out: k.duck, sends });
    else k.synth({ m, t: at, len, vol: id === 'march' ? 0.077 : 0.06, spread: 6, wide: 0.54, attack: 0.009, from: id === 'march' ? 810 : 2300, to: id === 'march' ? 1650 : 500, out: k.duck, sends });
  });
}

function arrange(id, score) {
  const { bpm, steps = 16, root, scale, key, seventh } = score;
  const lines = score.lines.join(' ').split(' ');
  const chords = [...score.changes.replaceAll(' ', '')].map(c => {
    const up = (seventh ? [0, 2, 4, 6] : [0, 2, 4]).map(i => root + degree(scale, +c - 1 + i));
    return [up[0] - (up[0] >= 69 ? 36 : 24), ...up];
  });
  const pitch = (c, shift) => root + degree(scale, parseInt(c, 16) - 1) + shift;
  const dry = bar => key && key(bar) !== key(bar + 1);
  return {
    bpm, game: bpm, steps, chords, key,
    play(args) {
      const { k, n, t, bar, S, heat } = args, part = (bar >> 3) % 4, left = steps - n;
      const line = lines[bar % 32], i = n >> 1, c = line[i];
      drums(id, args, part, left);
      backing(id, args, part, left, dry(bar));
      if (n % 2 || c === '.' || c === '-') return;
      const m = pitch(c, args.key), count = 1 + line.slice(i + 1).match(/^-*/)[0].length;
      const v = (id === 'march' && part === 2 ? 0.72 : 1) * [0.115, 0.133, 0.15][heat], picked = id === 'surf' && part !== 2 && count > 1;
      if (picked) {
        for (let j = 0; j < count * 2; j++) voice(id, k, m, t + j * S, S * 0.96, v * (j % 2 ? 0.6 : 0.95), part, false);
      } else voice(id, k, m, t, S * (2 * count - (id === 'march' ? 0.64 : 0.18)), v, part, dry(bar));
      // Answer in the gap, without a delay line carrying a note into another chord.
      if (id === 'drive' && heat && line[i + count] === '.') voice(id, k, m, t + count * 2 * S, S * 1.7, v * 0.33, part, false);
    },
    // The player doubles the hook. In the rests, answer it on a chord tone.
    tap(k, step, t, good, bar, chord, shift, left) {
      const i = step % (steps / 2), c = lines[bar % 32].slice(0, i + 1).replace(/-+$/, '').at(-1);
      let m = c && c !== '.' ? pitch(c, shift) : chord[1 + i % 3];
      if (m > 74) m -= 12;
      voice(id, k, m, t, Math.min(left, (good ? 25 : 16) / bpm), good ? 0.21 : 0.15, (bar >> 3) % 4, dry(bar), true);
    },
  };
}

export const songs = Object.fromEntries(Object.entries(scores).map(([id, score]) => [id, arrange(id, score)]));
