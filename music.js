import { lowWater } from './dinomusic.js';
// The music in the cosmetics shop. All of it is made up on the spot, by the same instruments as the rhythm game's band.
// Works on any audio context, so a track can also be rendered and looked at.
import { makeKit, makeBand, tuneNote } from './band.js';
import { songs } from './songs.js';
import { newTracks } from './newtracks.js';
const hz = m => 440 * 2 ** ((m - 69) / 12);

// bpm: how fast it goes. game: the beat the rhythm game taps along to, the same or half. swing: how late every other 16th is.
// chords: one a bar, bass note first. `play` gets a 16th note: n in the bar, bar, t when, S how long a 16th is, and
// heat 0, 1 or 2: how much of the band is in. `lead` is the voice your taps have in the rhythm game.
export const TRACKS = {
  dino: lowWater,
  lofi: {
    bpm: 82, game: 82, swing: 0.24, chords: [[38, 57, 60, 64, 65], [43, 53, 57, 59, 64], [36, 55, 59, 62, 64], [33, 55, 59, 60, 64]],
    play({ k, n, bar, t, S, heat, chord: [low, ...up] }) {
      if (n === 0 || n === 7 || n === 10) k.thump(t, 110, 45, 0.06, 0.24, n === 7 ? 0.4 : 0.8, k.drums);
      if (n === 4 || n === 12) { k.hiss(t + 0.012, 0.13, 0.3, 'bandpass', 1500, k.drums, [[k.hall, 0.12]]); k.thump(t + 0.012, 200, 150, 0.04, 0.09, 0.25, k.drums); }
      if (n % 2 === 0) k.hiss(t, n % 8 === 6 ? 0.1 : 0.03, n % 4 ? 0.055 : 0.03, 'highpass', 7000, k.drums);
      if (Math.random() < 0.3) k.hiss(t + Math.random() * S, 0.006, 0.05 + Math.random() * 0.06, 'highpass', 2500, k.glue);       // dust
      if (n === 0 || n === 10) up.forEach((m, i) => k.bell({ m, t: t + i * 0.014, len: n ? S * 5 : S * 9, vol: 0.085, ratio: 1, bite: 0.9, out: k.duck, sends: [[k.hall, 0.25]] }));
      if ([0, 3, 8, 11].includes(n)) k.synth({ m: low + (n === 11 ? 7 : 0), t, len: S * (n % 8 ? 1.6 : 2.8), vol: 0.3, type: 'triangle', spread: 0, from: 500, to: 220, out: k.duck });
      const tune = ['..0.2.3...2.....', '....3.2.0.......', '..2.3.5...3.2...', '3...2...0.......'][bar % 4][n];
      if (heat && tune !== '.') k.bell({ m: [69, 72, 74, 76, 79, 81][+tune], t, len: S * 5, vol: 0.09, ratio: 3, bite: 0.5, out: k.duck, sends: [[k.echo, 0.5], [k.hall, 0.4]] });
    },
    lead: (k, m, t, good) => k.bell({ m, t, len: 0.7, vol: 0.18, ratio: 3, bite: good ? 1.4 : 0.5, out: k.glue, sends: [[k.echo, 0.5]] }),
  },
  chip: {
    bpm: 124, game: 124, chords: [[36, 60, 64, 67], [31, 59, 62, 67], [33, 60, 64, 69], [29, 60, 65, 69], [36, 60, 64, 67], [31, 59, 62, 67], [29, 57, 60, 65], [31, 59, 62, 65]],
    tune: ['7.7.7.4.7...9...', '....7...4...2...', '0.0.0.2.4...7...', '9...7...4.2.0...', '7.7.7.9.c...9...', 'b...9.7.....4...', '9.9.7.4.2...4...', '2...7...........'],
    // Four voices and no more, like the old consoles: two pulses, a stepped triangle, and noise.
    play({ k, n, bar, t, S, heat, chord: [low, ...up] }) {
      const c = this.tune[bar % 8][n], fill = bar % 8 === 7 && n > 11;
      if (bar % 32 === 0 && n < 2) k.pulse({ m: n ? 76 : 71, t, len: n ? 0.45 : S, vol: 0.12, duty: 0.5 });                  // the coin
      if (heat && c !== '.') k.pulse({ m: 60 + parseInt(c, 16), t, len: S * 2.6, vol: 0.17, duty: bar % 16 > 7 ? 0.5 : 0.25, shake: true });
      if (n % 4 === 0 || (heat > 1 && n % 4 === 3)) k.pulse({ m: up[0], t, len: S * (n % 4 ? 0.9 : 2.4), vol: 0.085, duty: 0.125, arp: up.map(m => m - up[0]) });      // a chord, one note at a time, very fast
      if (n % 8 === 0 || n === 10) { k.tri({ m: 62, t, len: 0.07, vol: 0.5, drop: 30 }); k.crunch(t, 0.025, 0.12, 3500); }
      else if (n % 2 === 0) k.tri({ m: low + (n % 4 ? 12 : 0), t, len: S * 1.5, vol: 0.42 });
      if (n % 8 === 4 || fill) k.crunch(t, 0.13, fill ? 0.16 : 0.24, fill ? 2500 + (n - 12) * 1500 : 7000);
      else if (heat && n % 2 === 0) k.crunch(t, 0.03, 0.06, 14000);
    },
    lead(k, m, t, good, chord) {
      const arp = chord.slice(1).map(p => (p - m + 48) % 12).sort((a, b) => a - b);
      k.pulse({ m: m - 12, t, len: good ? 0.2 : 0.1, vol: 0.18, duty: good ? 0.25 : 0.5, arp: good ? [...arp, 12] : null });
    },
  },
  lift: {
    bpm: 116, game: 116, chords: [[41, 57, 60, 64], [41, 57, 60, 64], [43, 58, 62, 65], [36, 58, 64, 67], [41, 57, 60, 64], [38, 57, 60, 65], [43, 58, 62, 65], [36, 58, 64, 69]],
    tune: ['..0...4.2.......', '7...4.......0...', '..2...5.2.......', '9...7.......2...', '..0...4.7...9...', 'c.....9.7.......', '..c.9...5.......', '7.....4.........'],
    play({ k, n, bar, t, S, heat, chord: [low, ...up] }) {
      k.hiss(t, 0.035, n % 4 === 2 ? 0.075 : 0.035, 'highpass', 6500, k.drums);                         // a shaker
      if ([0, 6, 8, 14].includes(n)) k.thump(t, 80, 52, 0.05, 0.14, n % 8 ? 0.25 : 0.4, k.drums);
      if ([0, 3, 6, 10, 13].includes(n)) { k.hiss(t, 0.018, 0.25, 'bandpass', 2300, k.drums, [[k.hall, 0.1]]); k.thump(t, 1700, 1650, 0.02, 0.03, 0.1, k.drums); }       // the rim
      if (n % 8 === 0 || n % 8 === 6) k.synth({ m: low + (n >= 6 && n < 14 ? 7 : 0), t, len: S * (n % 8 ? 1.7 : 4.5), vol: 0.34, type: 'triangle', spread: 0, from: 700, to: 260, out: k.duck });
      if ([0, 3, 6, 10, 12].includes(n)) up.forEach((m, i) => k.bell({ m, t: t + i * 0.011, len: 0.3, vol: 0.06, ratio: 2, bite: 0.7, out: k.duck, sends: [[k.hall, 0.2]] }));
      const c = this.tune[bar % 8][n];
      if (heat && c !== '.') k.synth({ m: 65 + parseInt(c, 16), t, len: S * 3.6, vol: 0.11, type: 'sine', spread: 3, attack: 0.05, from: 5000, to: 3000, out: k.duck, sends: [[k.hall, 0.5], [k.echo, 0.15]] });
      if (bar % 16 === 15 && n === 8) [72, 69].forEach((m, i) => k.bell({ m, t: t + i * 0.45, len: 1.6, vol: 0.12, ratio: 3.5, bite: 0.6, out: k.glue, sends: [[k.hall, 0.5]] }));      // your floor
    },
    lead: (k, m, t, good) => k.synth({ m: m - 12, t, len: good ? 0.4 : 0.2, vol: 0.24, type: 'sine', spread: 4, attack: 0.02, from: 6000, to: 3000, out: k.glue, sends: [[k.hall, 0.5]] }),
  },
  // A banjo, a bass, and a harmonica that knows one thing.
  porch: {
    bpm: 98, game: 98, swing: 0.16, chords: [[43, 55, 59, 62, 67], [43, 55, 59, 62, 67], [36, 55, 60, 64, 67], [43, 55, 59, 62, 67], [43, 55, 59, 62, 67], [40, 55, 59, 64, 67], [38, 57, 62, 66, 69], [43, 55, 59, 62, 67]],
    tune: ['b...9.7.....4...', '7.......4...2...', '0...4...7...9...', '7...............', 'b...9.7.....4...', '4...2...4...7...', '9.....7.5...2...', '7...............'],
    play({ k, n, bar, t, S, heat, chord: [low, ...up] }) {
      if (n % 8 === 0) { k.thump(t, 95, 55, 0.04, 0.16, 0.42, k.drums); k.synth({ m: n ? low - 5 : low, t, len: S * 5, vol: 0.34, type: 'triangle', spread: 0, attack: 0.012, from: 750, to: 180, out: k.duck }); }
      if (n % 8 === 4) k.hiss(t, 0.09, 0.13, 'bandpass', 2600, k.drums, [[k.hall, 0.12]]); if (heat && n % 2 === 0) k.hiss(t, 0.03, n % 4 ? 0.06 : 0.025, 'highpass', 7000, k.drums);
      const roll = [0, 2, 3, 1, 2, 3, 0, 2, 3, 1, 2, 3, 0, 2, 1, 3][(n + bar % 2 * 3) % 16];                      // the banjo never puts the same finger down twice
      if (heat > 1 || n % 2 === 0) { const m = up[roll]; k.synth({ m, t, len: 0.2, vol: n % 4 ? 0.1 : 0.14, spread: 0, attack: 0.001, from: 5200, to: 500, q: 2.5, out: k.duck, sends: [[k.hall, 0.12]] }); k.synth({ m: m + 12, t, len: 0.06, vol: 0.05, type: 'square', spread: 0, attack: 0.001, from: 7000, to: 1500, out: k.duck }); }
      const c = this.tune[bar % 8][n]; if (heat && c !== '.') k.synth({ m: 67 + parseInt(c, 16), t, len: S * 3.7, vol: 0.06, type: 'square', spread: 5, attack: 0.05, from: 2300, to: 1500, wide: 0.3, out: k.duck, sends: [[k.hall, 0.35]] });
    },
    lead: (k, m, t, good) => k.synth({ m: m - 12, t, len: good ? 0.26 : 0.14, vol: 0.2, spread: 0, attack: 0.001, from: 5600, to: 600, q: 2.5, out: k.glue, sends: [[k.hall, 0.2]] }),
  },
  night: { bpm: 104, game: 104, chords: [], band: makeBand },
  bell: {
    bpm: 112, game: 112, chords: [[30, 61, 66, 69], [30, 61, 66, 69], [26, 62, 66, 69], [25, 61, 65, 68]],
    tune: ['0..0..0.3.3.5.3.', '0..0..0.3...7.7.', '8..8..3.5.5.3.0.', '7..7..5.2.2.7.b.'],
    play({ k, n, bar, t, S, heat, chord: [low] }) {
      const c = this.tune[bar % 4][n];
      if (c !== '.') k.cowbell(t, 66 + parseInt(c, 16), heat ? 0.3 : 0.2, k.glue, c === 'b' ? [] : [[k.hall, 0.2], [k.echo, 0.18]], Math.min(0.34, (16 - n) * S - 0.02));
      const kick = heat ? [0, 3, 6, 8, 11, 14].includes(n) : n % 8 === 0;
      if (kick) { k.thump(t, 190, 48, 0.05, 0.2, 0.95, k.drums); k.drop(t, low, S * (n === 14 ? 2 : 3), n === 14 && bar % 2 ? 12 : 0, 0.5, k.duck); }
      if (n === 4 || n === 12) { k.hiss(t, 0.14, 0.5, 'bandpass', 1500, k.drums, [[k.gate, 0.4]]); k.hiss(t + 0.012, 0.09, 0.3, 'bandpass', 1300, k.drums); }
      if (heat && n % 2 === 0) k.hiss(t, n % 4 ? 0.09 : 0.03, 0.12, 'highpass', 8500, k.drums);
      if (heat > 1 && bar % 2 && n > 11) k.hiss(t + S / 2, 0.03, 0.12, 'highpass', 9000, k.drums);
      if (n === 0) k.synth({ m: low + 24, t, len: S * 16, vol: 0.05, spread: 22, attack: 0.3, from: 500, to: 900, q: 2, wide: 0.9, out: k.duck, sends: [[k.hall, 0.6]] });
    },
    lead: (k, m, t, good) => k.softbell(t, m - 12, good ? 0.3 : 0.18, k.glue, [[k.echo, 0.4], [k.hall, 0.3]]),
  },
  wub: {
    bpm: 140, game: 70, chords: [[29, 60, 65, 68], [29, 60, 65, 68], [25, 61, 65, 68], [27, 58, 63, 67]],
    rate: [[2, 2, 4, 1], [3, 3, 6, 2], [2, 4, 2, 8], [1, 3, 4, 6]],                // wubs in each beat
    play({ k, n, bar, t, S, heat, chord: [low, ...up] }) {
      if (n === 0 || (heat && n === 6 && bar % 2) || (heat > 1 && n === 14 && bar % 4 === 3)) k.thump(t, 210, 44, 0.06, 0.3, 1, k.drums);
      if (n === 8) { k.hiss(t, 0.22, 0.6, 'bandpass', 1900, k.drums, [[k.gate, 0.6], [k.hall, 0.15]]); k.thump(t, 260, 180, 0.05, 0.16, 0.55, k.drums); }
      if (n % 2 === 0) k.hiss(t, 0.03, n % 4 ? 0.12 : 0.06, 'highpass', 8000, k.drums);
      if (heat && n % 4 === 0) k.wub({ m: low + (n === 12 && bar % 2 ? 12 : 0), t, len: S * 3.9, vol: 0.34, rate: this.rate[bar % 4][n / 4], beat: S * 4, high: 900 + heat * 700, out: k.duck });
      if (n === 0) k.thump(t, hz(low + 12) * 1.02, hz(low + 12), 0.05, S * 15, 0.3, k.duck);
      const c = ['0..1..2...1.....', '..2...1...0.....'][bar % 2][n];
      if (c !== '.') k.bell({ m: up[+c] + 12, t, len: S * 6, vol: heat ? 0.05 : 0.11, ratio: 3.5, bite: 1.2, out: k.glue, sends: [[k.echo, 0.6], [k.hall, 0.5]] });
      if (!heat && bar % 8 === 7 && n % (n < 8 ? 2 : 1) === 0) k.hiss(t, 0.07, 0.12 + n * 0.02, 'bandpass', 900 + n * 160, k.drums);       // here it comes
    },
    lead: (k, m, t, good) => k.wub({ m: m - 24, t, len: 0.3, vol: 0.4, rate: good ? 3 : 1, beat: 0.3, high: 3200, out: k.glue }),
  },
  dnb: {
    bpm: 174, game: 87, chords: [[29, 60, 65, 68], [29, 60, 65, 68], [25, 60, 65, 68], [25, 60, 65, 68], [32, 60, 63, 68], [32, 60, 63, 68], [27, 58, 63, 67], [27, 58, 63, 67]],
    play({ k, n, bar, t, S, heat, chord: [low, ...up] }) {
      if (heat ? n === 0 || n === 10 : n === 0) k.thump(t, 200, 50, 0.05, 0.17, 0.95, k.drums);
      if (heat && (n === 4 || n === 12)) { k.hiss(t, 0.13, 0.5, 'bandpass', 2300, k.drums, [[k.gate, 0.25]]); k.thump(t, 290, 190, 0.04, 0.1, 0.5, k.drums); }
      if (heat && [7, 9, 15].includes(n)) k.hiss(t, 0.05, 0.13, 'bandpass', 2600, k.drums);             // the ones you feel more than hear
      if (n % 2 === 0) k.hiss(t, n % 4 ? 0.05 : 0.025, 0.08, 'highpass', 6500, k.drums);
      if (heat) for (const [at, len, up2] of [[0, 5, 0], [6, 3, 0], [10, 3, 12], [14, 2, bar % 2 ? 7 : 0]]) if (n === at) k.synth({ m: low + 12 + up2, t, len: S * len, vol: 0.3, spread: 24, attack: 0.01, from: 350 + heat * 350, to: 900 + (bar % 2) * 700, q: 5, out: k.duck });
      if (n === 0) { k.thump(t, hz(low + 12), hz(low + 12) * 0.99, 0.1, S * 15, 0.32, k.duck); if (bar % 2 === 0) for (const m of up) k.synth({ m, t, len: S * 32, vol: 0.055, spread: 7, attack: 0.5, from: 700, to: 1800, wide: 0.9, out: k.duck, sends: [[k.hall, 0.6]] }); }
      if (heat !== 1 && [0, 3, 6, 8, 11, 14].includes(n)) k.bell({ m: up[(n + bar) % 3] + 12, t, len: S * 4, vol: 0.06, ratio: 2, bite: 0.8, out: k.duck, sends: [[k.echo, 0.6], [k.hall, 0.3]] });
    },
    lead: (k, m, t, good) => k.synth({ m: m - 12, t, len: 0.3, vol: 0.2, spread: 8, attack: 0.003, from: good ? 4200 : 2000, to: 700, q: 3, wide: 0.6, out: k.glue, sends: [[k.echo, 0.5]] }),
  },
  // Up a step every eight bars, for ever, once the band has settled in. After twelve it is quietly back where it began, which nobody has noticed.
  up: {
    bpm: 128, game: 128, key: bar => Math.max(0, Math.floor(bar / 8) - 1) % 12, chords: [[33, 57, 60, 64], [29, 57, 60, 65], [36, 55, 60, 64], [31, 55, 59, 62]],
    tune: ['0..0..0.3.3.7...', '8..8..5.3.0.....', '3..3..3.7.7.a...', '5..5..2.5.a.....'],
    play({ k, n, bar, t, S, heat, chord: [low, ...up], key }) {
      const ring = (hall, echo) => bar % 8 === 7 && n > 5 ? [] : echo ? [[k.hall, hall], [k.echo, echo]] : [[k.hall, hall]];       // nothing of the old key hangs over the new one
      if (n % 4 === 0) { k.thump(t, 190, 48, 0.06, 0.26, 1, k.drums); k.duck.gain.setValueAtTime(0.25, t); k.duck.gain.linearRampToValueAtTime(1, t + S * 3.4); }
      if (n % 4 === 2) { k.hiss(t, 0.1, 0.2, 'highpass', 7800, k.drums); }
      if (heat && n % 8 === 4) k.hiss(t, 0.15, 0.4, 'bandpass', 1700, k.drums, [[k.hall, 0.15]]);
      if (n % 4) k.synth({ m: low + (n % 4 === 2 ? 12 : 0), t, len: S * 0.85, vol: 0.27, spread: 7, from: 1500, to: 260, q: 4, out: k.duck });
      if (heat && [0, 3, 6, 10, 13].includes(n)) for (const m of up) k.synth({ m, t, len: S * 1.6, vol: 0.065, spread: 7, attack: 0.003, from: 3400, to: 1000, wide: 0.9, out: k.duck, sends: ring(0.3) });
      const c = this.tune[bar % 4][n];
      if (heat > 1 && c !== '.') k.synth({ m: 57 + key + parseInt(c, 16) - (key > 6 ? 12 : 0), t, len: S * 2, vol: 0.15, spread: 6, attack: 0.004, from: 4200, to: 1500, q: 1.5, wide: 0.5, out: k.glue, sends: ring(0.25, 0.3) });
      if (bar % 8 === 7 && n >= 8) k.hiss(t, 0.06, 0.12 + (n - 8) * 0.04, 'bandpass', 1200 + n * 150, k.drums, [[k.gate, 0.2]]);       // everybody knows what is coming
      if (bar % 8 === 0 && bar && n === 0) k.hiss(t, 1.4, 0.35, 'highpass', 5000, k.glue, [[k.hall, 0.2]]);
    },
    lead(k, m, t, good, chord, left, change) {
      const len = Math.min(good ? 0.35 : 0.2, change ? left : Infinity);
      k.synth({ m: m - 12, t, len, vol: 0.2, spread: 7, attack: 0.003, from: good ? 4200 : 2000, to: 1100, wide: 0.6, out: k.glue, sends: change ? [] : [[k.echo, 0.4], [k.hall, 0.3]] });
    },
  },
  ...songs,
  ...Object.fromEntries(['galop', 'west', 'ska', 'synth', 'boogie', 'jig'].map(id => [id, newTracks[id]])),
  cage: { bpm: 104, game: 104, silent: true },
};
// How a track builds when nobody is playing along: a quiet start, all of it, a breath, and round again.
export const shape = bar => { const b = bar % 32; return b < 4 ? 0 : b < 8 ? 1 : b < 16 ? 2 : b < 18 ? 0 : b < 28 ? 2 : 1; };
const LEVEL = { porch: 1.1, lofi: 1.35, chip: 1.05, lift: 1.1, night: 0.8, bell: 1, wub: 0.68, dnb: 1, up: 1, surf: 0.96, skate: 0.93, jig: 1.1, boogie: 1.19, galop: 1.33, ska: 1.25, west: 1.23 };

// The same shape as the band: play(eighth note, when, heat) and lead(). With `alone`, the track looks after its own heat.
export function makeTrack(ac, dest, name) {
  const T = TRACKS[name], level = ac.createGain(); level.gain.value = LEVEL[name] ?? 1; level.connect(dest);
  if (T.silent) return { bus: level, play() {}, lead() {}, sour() {} };
  if (T.band) {
    const b = T.band(ac, level);
    return { bus: b.bus, sour: b.sour, lead: b.lead, play(step, t, heat, alone) {
      const bar = Math.floor(step / 8), h = alone ? shape(bar) : heat; b.play(step, t, h);
      if (alone && h > 1) { const p = 'x.xxx.x.'[step % 8]; if (p === 'x') b.lead(step, t, step % 3 > 0); }
    } };
  }
  const steps = T.steps || 16, k = kit(ac, level, T.bpm), S = 15 / T.bpm, many = 2 * T.bpm / T.game;       // sixteenths to one of the game's eighths
  const at = bar => { const key = T.key?.(bar) || 0, [low, ...up] = T.chords[bar % T.chords.length]; return { key, chord: [low + (key > 6 ? key - 12 : key), ...up.map(m => m + (key > 6 ? key - 12 : key))] }; };
  return {
    bus: k.bus,
    play(step, t, heat, alone) {
      for (let j = 0; j < many; j++) {
        const i = step * many + j, bar = Math.floor(i / steps), n = i % steps;
        T.play({ k, n, bar, S, t: t + j * S + (n % 2 ? S * (T.swing || 0) : 0), heat: alone ? shape(bar) : heat, ...at(bar) });
      }
    },
    lead(step, t, good, late = 0) {
      const bar = Math.floor(step * many / steps), { key, chord } = at(bar);
      // A hit can be accepted after its beat. Keep the release in its own key.
      const left = (steps - step * many % steps) * S - late - 0.021;
      const change = T.key && T.key(bar + 1) !== key;
      if ((T.tap || change) && left < 0.035) return this.lead((bar + 1) * steps / many, t + Math.max(0, left + 0.021), good);
      if (T.tap) return T.tap(k, step, t, good, bar, chord, key, left);
      const n = tuneNote(step, true);
      T.lead(k, chord[1 + n % 3] + 12 * (1 + Math.floor(n / 3)), t, good, chord, left, change);
    },
    sour(t) { k.thump(t, 150, 62, 0.16, 0.2, 0.45, k.glue); k.hiss(t, 0.07, 0.14, 'lowpass', 700, k.glue); },
  };
}
// The band's instruments, and a few it does not own.
function kit(ac, dest, bpm) {
  const k = makeKit(ac, dest, bpm), osc = (type, f, t, end) => { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.start(t); o.stop(end); return o; };
  const amp = (t, len, vol, out, sends = [], attack = 0.003) => { const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0008, t + len); g.connect(out); for (const [node, v] of sends) g.connect(k.gain(v, node)); return g; };
  // Two sines, one shaking the other: pianos, vibes and bells.
  k.bell = ({ m, t, len, vol, ratio, bite, out, sends }) => {
    const f = hz(m), end = t + len + 0.02, g = amp(t, len, vol, out, sends), o = osc('sine', f, t, end), q = osc('sine', f * ratio, t, end), d = ac.createGain();
    d.gain.setValueAtTime(f * bite, t); d.gain.exponentialRampToValueAtTime(f * bite * 0.08 + 0.01, t + len * 0.5); q.connect(d).connect(o.frequency); o.connect(g);
  };
  // The one from the drum machine: two squares that do not quite agree when they are hit, and then do.
  k.cowbell = (t, m, vol, out, sends, len) => {
    const f = ac.createBiquadFilter(), g = amp(t, len, vol, out, sends, 0.001), end = t + len + 0.02; f.type = 'bandpass'; f.frequency.value = hz(m) * 2.2; f.Q.value = 1.1;
    osc('square', hz(m), t, end).connect(f); const clang = osc('square', hz(m) * 1.482, t, end); clang.frequency.setValueAtTime(hz(m) * 2, t + 0.022); clang.connect(f); f.connect(g);
  };
  // A rounder one, for your thumb.
  k.softbell = (t, m, vol, out, sends) => {
    const f = ac.createBiquadFilter(), g = amp(t, 0.34, vol, out, sends, 0.004), end = t + 0.36; f.type = 'lowpass'; f.Q.value = 0.8; f.frequency.setValueAtTime(hz(m) * 3.4, t); f.frequency.exponentialRampToValueAtTime(hz(m) * 1.5, t + 0.16);      // the edge goes first
    osc('square', hz(m), t, end).connect(f); const clang = osc('square', hz(m) * 1.482, t, end); clang.frequency.setValueAtTime(hz(m) * 2, t + 0.022); clang.connect(k.gain(0.4, f)); f.connect(g);
  };
  const bend = new Float32Array(257).map((_, i) => Math.tanh((i / 128 - 1) * 3.2));
  // A long low note, bent out of shape, that may slide up by `to`.
  k.drop = (t, m, len, to, vol, out) => {
    const s = ac.createWaveShaper(), g = amp(t, len, vol, out, [], 0.004), o = osc('sine', hz(m + 12) * 1.6, t, t + len + 0.02); s.curve = bend;
    o.frequency.exponentialRampToValueAtTime(hz(m + 12), t + 0.04); if (to) o.frequency.exponentialRampToValueAtTime(hz(m + 12 + to), t + len); o.connect(s).connect(g);
  };
  // A bass with a filter on a spring.
  k.wub = ({ m, t, len, vol, rate, beat, high, out }) => {
    const f = ac.createBiquadFilter(), s = ac.createWaveShaper(), g = ac.createGain(), end = t + len; s.curve = bend; f.type = 'lowpass'; f.Q.value = 9;
    f.frequency.setValueAtTime(110, t); const one = beat / rate;
    for (let i = 0; i * one < len - 0.005; i++) { const a = t + i * one; f.frequency.setValueAtTime(110, a); f.frequency.exponentialRampToValueAtTime(high, a + one * 0.4); f.frequency.exponentialRampToValueAtTime(110, a + one * 0.98); }
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.setValueAtTime(vol, end - 0.02); g.gain.linearRampToValueAtTime(0.0001, end);
    for (const [type, d] of [['sawtooth', -9], ['sawtooth', 9], ['square', 0]]) { const o = osc(type, hz(m + 12), t, end + 0.01); o.detune.value = d; const q = k.gain(0.3); o.connect(q).connect(f); }
    f.connect(s).connect(g).connect(out);
  };
  // The console. Everything it does, it does in steps, sixty times a second.
  const TICK = 1 / 60, waves = {}, noise = {};
  const wave = (name, draw) => waves[name] ||= (() => {
    const N = 256, H = 64, re = new Float32Array(H), im = new Float32Array(H);
    for (let h = 1; h < H; h++) for (let i = 0; i < N; i++) { const v = draw((i + 0.5) / N) * 2 / N, a = 2 * Math.PI * h * (i + 0.5) / N; re[h] += v * Math.cos(a); im[h] += v * Math.sin(a); }
    return ac.createPeriodicWave(re, im, { disableNormalization: true });
  })();
  const steps = (t, len, vol, hold) => {
    const g = ac.createGain(); g.gain.setValueAtTime(vol, t);
    if (!hold) for (let v = 14; v > 0; v--) g.gain.setValueAtTime(vol * v / 15, t + len * (1 - v / 15));                // fifteen loudnesses, all it has
    g.gain.setValueAtTime(0, t + len); g.connect(k.glue); return g;
  };
  const voice = (w, m, t, len, g) => { const o = ac.createOscillator(); o.setPeriodicWave(w); o.frequency.setValueAtTime(hz(m), t); o.connect(g); o.start(t); o.stop(t + len); return o; };
  k.pulse = ({ m, t, len, vol, duty, arp, shake }) => {
    const o = voice(wave(duty, x => (x < duty ? 1 : 0) - duty), m, t, len, steps(t, len, vol));
    if (arp) for (let i = 1; i * TICK * 1.5 < len; i++) o.frequency.setValueAtTime(hz(m + arp[i % arp.length]), t + i * TICK * 1.5);
    else if (shake) for (let i = 8; i * TICK < len; i++) o.frequency.setValueAtTime(hz(m + [0, 0.25, 0, -0.25][(i >> 1) % 4]), t + i * TICK);
  };
  k.tri = ({ m, t, len, vol, drop = 0 }) => {
    const o = voice(wave('tri', x => { const s = Math.floor(x * 32); return (s < 16 ? s : 31 - s) / 7.5 - 1; }), m, t, len, steps(t, len, vol, true));
    if (drop) for (let i = 1; i * TICK < len; i++) o.frequency.setValueAtTime(hz(m - drop * i * TICK / len), t + i * TICK);
  };
  // Noise from a coin that is flipped `rate` times a second.
  k.crunch = (t, len, vol, rate) => {
    const b = noise[rate] ||= (() => { const n = Math.floor(ac.sampleRate / 4), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); let r = 1, last = -1; for (let i = 0; i < n; i++) { const at = Math.floor(i * rate / ac.sampleRate); if (at !== last) { last = at; r = (r >> 1) | (((r ^ (r >> 1)) & 1) << 14); } d[i] = r & 1 ? 1 : -1; } return b; })();
    const o = ac.createBufferSource(); o.buffer = b; o.loop = true; o.connect(steps(t, len, vol)); o.start(t); o.stop(t + len);
  };
  return k;
}
