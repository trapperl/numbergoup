// The rhythm game's band: big drums, rolling bass, wide chords. All made up on the spot, and the taps play the tune.
// It works on any audio context, so a run of it can also be rendered and looked at.
const hz = m => 440 * 2 ** ((m - 69) / 12);
// Eight bars, one chord each: bass note, then the chord.
const SONG = [[33, 57, 60, 64], [29, 57, 60, 65], [36, 55, 60, 64], [31, 55, 59, 62], [29, 57, 60, 65], [31, 55, 59, 62], [33, 57, 60, 64], [28, 55, 59, 64]];
const TUNE = ['4.324.23', '5.424.32', '4.543.24', '3.213.43', '45654.34', '56545.43', '7.654.32', '4.323.12'];     // steps up the chord
export const BAR = 8;                         // eighth notes
export function tuneNote(step, raw) {       // raw: how many steps up whatever chord it is
  const b = Math.floor(step / BAR) % 8, line = TUNE[b], c = SONG[b].slice(1);
  let i = step % BAR; while (line[i] === '.') i--;
  const n = +line[i]; if (raw) return n; return c[n % 3] + 12 * Math.floor(n / 3);
}

const made = new WeakMap();                    // noise and rooms take a moment to work out, so once per context
// The instruments, which every track in music.js plays too.
export function makeKit(ac, dest, bpm = 104) {
  if (!made.has(ac)) made.set(ac, new Map());
  const once = (key, make) => { const m = made.get(ac); if (!m.has(key)) m.set(key, make()); return m.get(key); };
  const gain = (v, to) => { const g = ac.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
  const bus = gain(1, dest), glue = ac.createDynamicsCompressor();
  glue.threshold.value = -16; glue.ratio.value = 4; glue.attack.value = 0.004; glue.release.value = 0.16; glue.connect(bus);
  const drums = gain(0.9, glue), duck = gain(1, glue);             // everything in `duck` steps back when the kick lands
  const noise = once('noise', () => { const b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; });
  const room = (secs, shape) => {
    const b = once(secs, () => {
    const n = Math.floor(secs * ac.sampleRate), b = ac.createBuffer(2, n, ac.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * shape(i / n); }
    return b; });
    const c = ac.createConvolver(); c.buffer = b; return c;
  };
  const hall = room(1.7, t => (1 - t) ** 3); hall.connect(gain(0.5, duck));
  const gate = room(0.27, t => t < 0.86 ? 0.9 - t * 0.35 : (1 - t) * 4); gate.connect(gain(0.6, glue));      // the famous snare: a huge room, then a shut door
  const beatSecs = 60 / bpm, echo = ac.createDelay(1), back = gain(0.38, echo), damp = ac.createBiquadFilter();
  echo.delayTime.value = beatSecs * 0.75; damp.type = 'lowpass'; damp.frequency.value = 2600; echo.connect(damp); damp.connect(back); damp.connect(gain(0.45, duck));

  // Saws, slightly out of tune with each other, through a filter that closes.
  function synth({ m, t, len, vol, type = 'sawtooth', spread = 9, attack = 0.006, from = 3000, to = 600, q = 1, wide = 0, out: o, sends = [] }) {
    const f = ac.createBiquadFilter(), g = ac.createGain(), end = t + len;
    f.type = 'lowpass'; f.Q.value = q; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, end);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.setValueAtTime(vol, Math.max(t + attack, end - len * 0.45)); g.gain.linearRampToValueAtTime(0, end);
    f.connect(g); g.connect(o); for (const [node, v] of sends) g.connect(gain(v, node));
    for (const s of spread ? [-1, 1] : [0]) {
      const x = ac.createOscillator(); x.type = type; x.frequency.value = hz(m); x.detune.value = s * spread;
      if (wide && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = s * wide; x.connect(p).connect(f); } else x.connect(f);
      x.start(t); x.stop(end + 0.02);
    }
  }
  function hiss(t, len, vol, type, freq, o, sends = []) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise; f.type = type; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
    s.connect(f).connect(g); g.connect(o); for (const [node, v] of sends) g.connect(gain(v, node));
    s.start(t, Math.random() * 0.5, len + 0.02);
  }
  function thump(t, f0, f1, drop, len, vol, o, sends = []) {
    const x = ac.createOscillator(), g = ac.createGain(); x.frequency.setValueAtTime(f0, t); x.frequency.exponentialRampToValueAtTime(f1, t + drop);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len); x.connect(g); g.connect(o); for (const [node, v] of sends) g.connect(gain(v, node)); x.start(t); x.stop(t + len);
  }
  return { bus, glue, drums, duck, gate, hall, echo, synth, hiss, thump, gain, beatSecs };
}
export function makeBand(ac, dest) {
  const { bus, glue, drums, duck, gate, hall, echo, synth, hiss, thump, beatSecs } = makeKit(ac, dest), E = beatSecs / 2;
  return {
    bus,
    // One eighth note of backing. `heat` 0, 1, 2: more of the band joins as the streak grows.
    play(step, t, heat = 0) {
      const i = step % BAR, bar = Math.floor(step / BAR), [low, ...chord] = SONG[bar % 8], fill = heat && bar % 4 === 3 && i > 5;
      if (i % 2 === 0) {
        thump(t, 165, 46, 0.07, 0.3, 0.95, drums); hiss(t, 0.012, 0.25, 'highpass', 2500, drums);
        duck.gain.setValueAtTime(0.32, t); duck.gain.linearRampToValueAtTime(1, t + E * 0.85);
      }
      if (i % 4 === 2) { hiss(t, 0.16, 0.42, 'bandpass', 1900, drums, [[gate, 0.55]]); thump(t, 240, 165, 0.05, 0.14, 0.4, drums, [[gate, 0.3]]); }
      hiss(t, i % 2 ? 0.13 : 0.035, i % 2 ? 0.13 : 0.08, 'highpass', 8200, drums);
      if (heat) hiss(t + E / 2, 0.03, 0.05, 'highpass', 9000, drums);
      if (fill) for (const k of [0, 1]) thump(t + k * E / 2, 190 - (i - 6) * 50 - k * 22, 85 - (i - 6) * 18, 0.16, 0.3, 0.55, drums, [[gate, 0.35]]);
      for (const k of [0, 1]) synth({ m: low + (k ? 12 : 0), t: t + k * E / 2, len: E * 0.46, vol: 0.27, spread: 6, from: 900 + heat * 500, to: 170, q: 5, out: duck });
      if (i === 0) for (const m of chord) synth({ m, t, len: E * 8, vol: 0.05, spread: 13, attack: 0.12, from: 1100 + heat * 500, to: 1500 + heat * 900, wide: 0.8, out: duck, sends: [[hall, 0.5]] });
      if (heat) for (const k of [0, 1]) { const n = (step * 2 + k) % 6; synth({ m: chord[n % 3] + (n > 2 ? 24 : 12), t: t + k * E / 2, len: 0.12, vol: 0.04 + heat * 0.012, type: 'square', spread: 5, from: 1800 + heat * 1100, to: 700, q: 3, out: duck, sends: [[echo, 0.35]] }); }
    },
    // A tap that landed plays the next note of the tune.
    lead(step, t, perfect) {
      const m = tuneNote(step) + 12;
      synth({ m, t, len: perfect ? 0.42 : 0.24, vol: 0.17, spread: 9, attack: 0.006, from: perfect ? 3400 : 2100, to: 950, q: 1.4, wide: 0.4, out: glue, sends: [[echo, 0.5], [hall, 0.35]] });
      if (perfect) synth({ m: m + 12, t, len: 0.2, vol: 0.026, type: 'square', spread: 6, from: 3600, to: 1500, out: glue, sends: [[echo, 0.5]] });
    },
    // One that did not.
    sour(t) { thump(t, 150, 62, 0.16, 0.2, 0.45, glue); hiss(t, 0.07, 0.14, 'lowpass', 700, glue); },
  };
}
