import { fieldSound } from './dinomusic.js';
// All sound is synthesised, so there are no audio files to load.
import { makeBand } from './band.js';
import { TRACKS, makeTrack } from './music.js';
let ac, out, tunes, muted = false, vol = { music: 8, sound: 5 }, band = null, gap = -1e9;

export function wake() {           // call from a tap: browsers require it
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      out = ac.createGain(); tunes = ac.createGain(); level(0);
      out.connect(ac.destination); tunes.connect(ac.destination);
    }
    if (ac.state !== 'running') ac.resume().catch(() => {});
  } catch { /* no audio here: the game still works */ }
}
// Music and everything else have a volume each, 0 to 11. 8 is as it was made; 11 is because somebody will ask.
export const loudness = v => 0.5 * (Math.max(0, Math.min(11, v)) / 8) ** 1.6;
function level(over = 0.03) { if (!out) return; for (const [n, v] of [[out, vol.sound], [tunes, vol.music]]) { const to = muted ? 0 : loudness(v); if (over) n.gain.setTargetAtTime(to, ac.currentTime, over); else n.gain.value = to; } }
export function setMute(m) { muted = m; level(); }
export function setVolume(v) { vol = v; level(); }

// `at` is a performance.now() time; the speaker's delay is taken off.
function when(at) {
  const lag = ac.outputLatency || ac.baseLatency || 0;
  return at ? Math.max(ac.currentTime, ac.currentTime + (at - performance.now()) / 1000 - lag) : ac.currentTime;
}
// ---- sound packs: the same notes, through something else ----
let pack = '';
export const setPack = p => { pack = p; };
// `line` is the pitch, as [when, how high]. `throat` is a filter that moves the same way. `loud` is the shape.
function sing(type, line, throat, loud, len, vol, t, q = 5) {
  const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter(); o.type = type; f.type = 'bandpass'; f.Q.value = q;
  const go = (p, list) => list.forEach(([u, v], i) => i ? p.exponentialRampToValueAtTime(v, t + u * len) : p.setValueAtTime(v, t));
  go(o.frequency, line); go(f.frequency, throat); go(g.gain, loud.map(([u, v]) => [u, Math.max(0.001, v * vol)])); o.connect(f).connect(g).connect(out); o.start(t); o.stop(t + len + 0.02);
}
// A short plastic snap and the hollow lid behind it. The cup rings longer,
// with a second, rising pitch as the water settles.
function mini(f0, f1, len, vol, t, action) {
  const hit = (late, start, end, time, strength, type = 'sine') => {
    const at = t + late, o = ac.createOscillator(), g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(start, at);
    o.frequency.exponentialRampToValueAtTime(end, at + time * 0.44);
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(vol * strength, at + 0.0016);
    g.gain.exponentialRampToValueAtTime(0.0001, at + time);
    g.gain.linearRampToValueAtTime(0, at + time + 0.003);
    o.connect(g).connect(out); o.start(at); o.stop(at + time + 0.004);
  };
  const lid = (at, f, v) => {
    hit(at, f * 1.24, f, 0.086, v, 'triangle');
    hit(at, f * 2.15, f * 2.06, 0.038, v * 0.46);
    hit(at + 0.014, f * 0.83, f * 0.6, 0.061, v * 0.43);
  };
  if (action === 'tap') {
    hit(0, 1090, 580, 0.019, 0.62, 'triangle');
    lid(0.008, 326, 0.85);
  } else if (action === 'fail') {
    lid(0, 238, 0.82); lid(0.092, 173, 0.39);
    hit(0.026, 166, 91, 0.24, 0.56);
  } else if (action === 'buy') {
    lid(0, f0 * 0.56, 1.23);
    hit(0.006, f0 * 1.38, f0, 0.03, 0.34, 'triangle');
  } else {
    const p = Math.min(820, f0 * (action === 'coin' ? 0.5 : 0.82));
    hit(0, p, p, 0.29, 0.83);
    hit(0, p * 2.23, p * 2.19, 0.103, 0.22);
    hit(0.021, p * 0.52, p * 0.96, 0.095, 0.35);
    if (action === 'win') lid(0.009, p / 2, 0.42);
  }
}
const PACK = {
  dino(f0, f1, len, vol, t, action) {
    fieldSound(ac, out, f0, f1, len, vol, t, action);
    if (action === 'win' || action === 'high') noise('bandpass', 1200, 520, 0.24, vol * 0.31, 1, t - ac.currentTime);
  },
  mini,
  synth(f0, f1, len, vol, t) {                         // two saws and a filter that shuts behind them
    const f = ac.createBiquadFilter(), g = ac.createGain(), l = Math.max(0.16, len * 1.4); f.type = 'lowpass'; f.Q.value = 2; f.frequency.setValueAtTime(2200, t); f.frequency.exponentialRampToValueAtTime(240, t + l);
    g.gain.setValueAtTime(vol * 0.42, t); g.gain.exponentialRampToValueAtTime(0.001, t + l); f.connect(g).connect(out);
    for (const d of [-14, 14]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.detune.value = d; o.frequency.setValueAtTime(f0 * 1.5, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1 / 2), t + l); o.connect(f); o.start(t); o.stop(t + l + 0.02); }
  },
  office(f0, f1, len, vol, t) {                         // keys; and a small bell when it is good news
    if (f0 < 430) return clack(t, vol, f0);
    for (const [m, v] of [[1, 0.5], [2, 0.12]]) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = Math.min(1100, f0 * 1.04) * m; g.gain.setValueAtTime(vol * v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.5); o.connect(g).connect(out); o.start(t); o.stop(t + 0.52); }
  },
  soft(f0, f1, len, vol, t) { const o = ac.createOscillator(), g = ac.createGain(), f = Math.max(110, Math.min(700, f0 / 2)); o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(80, f * (f1 < f0 ? 0.8 : 1)), t + 0.1); g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(vol * 1.1, t + 0.012); g.gain.exponentialRampToValueAtTime(0.001, t + Math.max(0.2, len)); o.connect(g).connect(out); o.start(t); o.stop(t + Math.max(0.2, len) + 0.02); },
  vroom(f0, f1, len, vol, t) { const f = 50 + Math.min(1200, f0) * 0.12, l = Math.max(0.16, len * 1.3); sing('sawtooth', [[0, f], [0.55, f * 2.1], [1, f * 1.5]], [[0, 260], [0.55, 1100], [1, 500]], [[0, 0.05], [0.15, 1.5], [0.7, 1.15], [1, 0]], l, vol, t, 1.2); },
  horn(f0, f1, len, vol, t) { const f = 330 + Math.min(1000, f0) * 0.2, l = Math.max(0.1, len * 1.2); for (const m of [1, 1.26, 1.5]) sing('sawtooth', [[0, f * m], [0.7, f * m], [1, f * m * 0.9]], [[0, 1500], [1, 1300]], [[0, 0.05], [0.1, 0.75], [0.8, 0.7], [1, 0]], l, vol, t, 0.8); },
  bit(f0, f1, len, vol, t) { const o = ac.createOscillator(), g = ac.createGain(), n = Math.max(2, Math.round(len / 0.03)); o.type = 'square'; for (let i = 0; i < n; i++) o.frequency.setValueAtTime(f0 * (f1 / f0) ** (Math.round(i / n * 4) / 4), t + i * len / n); g.gain.setValueAtTime(vol * 0.3, t); g.gain.setValueAtTime(vol * 0.12, t + len * 0.6); g.gain.setValueAtTime(0, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len); },
  bloop(f0, f1, len, vol, t) { const f = Math.max(130, Math.min(760, f0 * 0.6)); for (const [at, k, v, l] of [[0, 1, 1, 0.13], [0.07, 1.5, 0.4, 0.08]]) { const o = ac.createOscillator(), g = ac.createGain(), s = t + at; o.frequency.setValueAtTime(f * k, s); o.frequency.exponentialRampToValueAtTime(f * k * 0.72, s + l * 0.3); o.frequency.exponentialRampToValueAtTime(f * k * 2.1, s + l); g.gain.setValueAtTime(0.001, s); g.gain.linearRampToValueAtTime(vol * v, s + 0.012); g.gain.exponentialRampToValueAtTime(0.001, s + l); o.connect(g).connect(out); o.start(s); o.stop(s + l + 0.02); } },
  pop(f0, f1, len, vol, t) { const o = ac.createOscillator(), g = ac.createGain(), f = Math.max(200, Math.min(1500, f0)); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 2.6, t + 0.06); g.gain.setValueAtTime(vol * 1.1, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.075); o.connect(g).connect(out); o.start(t); o.stop(t + 0.08); },
  mouth(f0, f1, len, vol, t) { const f = 95 + f0 * 0.22, e = 95 + f1 * 0.22, l = Math.max(0.12, len); sing('sawtooth', [[0, f], [0.5, (f + e) / 2 * 1.06], [1, e]], [[0, 320], [0.35, 780], [1, 400]], [[0, 0.02], [0.12, 1.6], [0.6, 1.1], [1, 0]], l, vol, t, 2.2); sing('sawtooth', [[0, f], [1, e]], [[0, 900], [1, 1250]], [[0, 0.01], [0.15, 0.35], [1, 0]], l, vol, t, 7); },
  sonic(f0, f1, len, vol, t) {                          // a buzz with a wobble on it, kept low enough to live with
    const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter(), w = ac.createOscillator(), d = ac.createGain(), l = Math.max(0.2, Math.min(0.5, len * 1.6)), p = 260 + Math.min(1000, f0) * 0.35;
    o.type = 'sawtooth'; o.frequency.setValueAtTime(p * 0.8, t); o.frequency.linearRampToValueAtTime(p * (f1 < f0 ? 1.05 : 1.25), t + l); w.type = 'triangle'; w.frequency.value = 27; d.gain.value = p * 0.16; w.connect(d).connect(o.frequency); f.type = 'lowpass'; f.frequency.value = 1700; f.Q.value = 3;
    g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(vol * 0.4, t + 0.02); g.gain.setValueAtTime(vol * 0.34, t + l * 0.6); g.gain.exponentialRampToValueAtTime(0.001, t + l); o.connect(f).connect(g).connect(out); for (const x of [o, w]) { x.start(t); x.stop(t + l + 0.02); }
  },
  duck(f0, f1, len, vol, t) { const f = 210 + Math.min(900, f0) * 0.28; sing('sawtooth', [[0, f * 1.12], [0.25, f], [1, f * 0.72]], [[0, 700], [0.25, 1500], [1, 900]], [[0, 0.02], [0.1, 2], [0.55, 1.5], [1, 0]], Math.min(0.2, Math.max(0.11, len)), vol, t, 4.5); },
  cat(f0, f1, len, vol, t) { const f = 420 + Math.min(1000, f0) * 0.4; sing('sawtooth', [[0, f * 0.8], [0.3, f * 1.3], [1, f * 0.72]], [[0, 700], [0.35, 2100], [1, 800]], [[0, 0.02], [0.2, 1.1], [0.6, 0.9], [1, 0]], Math.max(0.2, Math.min(0.42, len * 1.5)), vol, t, 2.6); },
};
function clack(t, vol, f0) {
  const n = Math.floor(ac.sampleRate * 0.03), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0), o = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
  o.buffer = b; f.type = 'bandpass'; f.frequency.value = 580 + f0 * 1.6 + Math.random() * 260; f.Q.value = 1.2; g.gain.value = vol * 2; o.connect(f).connect(g).connect(out); o.start(t);
}
// Every effect goes through one of these on its way out: how much of the top to take off, and how loud. Chosen by ear, from a page of pairs.
const EASE = {
  plain: { coin: { gain: 1.4 } },
  synth: { all: { cut: 2600 } }, bit: { all: { cut: 2600 }, coin: { cut: 2300 } }, cat: { coin: { cut: 1800 }, high: { cut: 1800 } },
  office: { all: { cut: 2200 }, tap: { cut: 1800, gain: 2.5 }, fail: { cut: 1800, gain: 2.2 } }, horn: { all: { cut: 2200, gain: 0.45 } }, vroom: { all: { gain: 0.71 } },
};
let easing = false; const ways = new Map();
function eased(e, play) {
  if (!e || easing || !ac || !out) return play();
  const key = `${e.cut || 0} ${e.gain || 1}`; let to = ways.get(key), main = out;
  if (!to) { ways.set(key, to = ac.createGain()); to.gain.value = e.gain || 1; if (e.cut) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = e.cut; f.Q.value = -3; to.connect(f).connect(main); } else to.connect(main); }
  easing = true; out = to; try { return play(); } finally { easing = false; out = main; }
}
const LOW_COIN = ['', 'synth', 'bit', 'cat'];               // these ring their coins an octave down
function tone(type, f0, f1, len, vol, at, action) {
  if (!ac || ac.state !== 'running' || pack === 'none') return;
  if (action === 'coin' && LOW_COIN.includes(pack)) { f0 /= 2; f1 /= 2; if (!pack) type = 'triangle'; }
  const e = EASE[pack || 'plain']; return eased(e && (e[action] || e.all), () => ring(type, f0, f1, len, vol, at, action));
}
function ring(type, f0, f1, len, vol, at, action) {
  if (PACK[pack]) return PACK[pack](f0, f1, len, vol, when(at), action);
  const t = when(at), o = ac.createOscillator(), g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + len);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + len);
  o.connect(g).connect(out);
  o.start(t); o.stop(t + len);
}
const SCALE = [0, 2, 4, 7, 9];
const pitch = n => 262 * 2 ** ((SCALE[n % 5] + 12 * Math.floor(n / 5)) / 12);

export const click = vol => tone('triangle', 420, 160, 0.05, vol, 0, 'tap');
// A long streak goes round in the middle instead of climbing out of the top.
export const note = n => { const k = n > 9 ? 5 + n % 5 : n, p = pitch(k); tone('triangle', p, p, 0.22, 0.45, 0, n > 9 ? 'high' : 'note'); };
export const thud = () => tone('sine', 180, 50, 0.25, 0.6, 0, 'fail');
export const coin = () => [0, 1, 2].forEach(i => tone('square', pitch(8 + i * 2), pitch(8 + i * 2), 0.14, 0.12, performance.now() + i * 55, 'coin'));
// Meh. A low voice with a shake in it.
export function goat() {
  if (!ac || !out) return; const len = 0.72, at = ac.currentTime, loud = [[0, 0.02]]; for (let i = 0; i <= 12; i++) loud.push([0.06 + i * 0.07, (i % 2 ? 0.55 : 1.7) * (1 - i / 22)]); loud.push([1, 0]);
  sing('sawtooth', [[0, 205], [0.15, 262], [0.7, 236], [1, 178]], [[0, 420], [0.14, 1150], [0.7, 900], [1, 520]], loud, len, 0.5, at, 2.2);
}
export const fanfare = () => [0, 2, 3, 5].forEach((n, i) => tone('triangle', pitch(n + 3), pitch(n + 3), 0.18, 0.3, performance.now() + i * 80, 'win'));
export const buySound = () => [0, 1, 2, 4].forEach((n, i) => tone('triangle', pitch(n + 5), pitch(n + 5), 0.2, 0.3, performance.now() + i * 70, 'buy'));

// Breath, splashes and splinters: noise, pushed through a filter that moves.
let fuzz = null;
function noise(type, f0, f1, len, vol, q = 1, late = 0) {
  if (!ac || ac.state !== 'running' || muted || pack === 'none') return;
  if (pack === 'dino') { if (vol <= 0.3) vol *= 1.65; type = 'bandpass'; f0 = Math.min(1250, f0 * 0.55); f1 = Math.min(970, f1 * 0.56); q = Math.min(q, 1.6); }
  if (!fuzz) { fuzz = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = fuzz.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = ac.currentTime + late, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = fuzz; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len);
  g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.02, len / 4)); g.gain.exponentialRampToValueAtTime(0.001, t + len);
  s.connect(f).connect(g).connect(out); s.start(t, Math.random() * 0.4, len + 0.02);
}
export const slash = () => eased({ gain: 1.25, cut: 2700 }, () => noise('bandpass', 900, 4200, 0.16, 0.3, 1.4));
export const splat = n => eased({ cut: 2200 }, () => { noise('lowpass', 2600 - n * 120, 260, 0.17, 0.8, 2); noise('highpass', 3500, 6500, 0.05, 0.2); tone('sine', 230 + n * 22, 90, 0.1, 0.35); });
// Things passing through.
export const crumb = () => eased({ gain: 2.3, cut: 2100 }, () => noise('bandpass', 2600 + Math.random() * 900, 1500, 0.05, 0.12, 3));
export const woosh = () => eased({ gain: 1.25, cut: 2700 }, () => noise('bandpass', 400, 1700, 0.3, 0.3, 1));
export const pop = () => tone('sine', 300, 780, 0.09, 0.4);
export const bleat = () => eased({ gain: 1.25, cut: 2100 }, () => { for (let i = 0; i < 7; i++) tone('sawtooth', 410 - i * 12 + (i % 2) * 45, 390 - i * 12, 0.075, 0.13, performance.now() + i * 62); });
export const boom = () => eased({ gain: 0.56 }, () => { tone('sine', 120, 28, 0.7, 0.9); noise('lowpass', 1900, 80, 0.8, 0.9); });
export const twang = () => { tone('sawtooth', 130, 95, 0.16, 0.12); tone('triangle', 420, 190, 0.22, 0.35); noise('bandpass', 500, 1700, 0.3, 0.28, 1.5, 0.04); };
export const crack = bank => eased({ cut: 2400, gain: 1.13 }, () => { if (bank) { for (let i = 0; i < 4; i++) noise('bandpass', 5200 - i * 700, 3000, 0.07, 0.3, 5, i * 0.03); tone('triangle', 900, 300, 0.12, 0.25); } else { noise('bandpass', 1500, 380, 0.1, 0.6, 1.2); tone('square', 170, 70, 0.05, 0.12); } });

// ---- the music you bought. It plays wherever you are; in the rhythm game it is what you tap along to ----
let track = '', quiet = false, dj = null;          // dj: what is playing by itself, and up to where it is lined up
export const bpm = () => track && !quiet ? TRACKS[track].game : 104;
export function setMusic(kind, off) {
  kind = TRACKS[kind] ? kind : '';
  if (kind === track && off === quiet) return;
  track = kind; quiet = off; stopMusic(); hush();
}
const fade = ({ bus }) => { const t = ac.currentTime; bus.gain.cancelScheduledValues(t); bus.gain.setValueAtTime(1, t); bus.gain.linearRampToValueAtTime(0, t + 0.2); setTimeout(() => bus.disconnect(), 350); };
export function stopMusic() { if (dj) { fade(dj.band); dj = null; } }
export function music(on, heat) {                   // every frame: lines up the next third of a second
  if (!on || !track || quiet || muted || !ac || ac.state !== 'running') return stopMusic();
  const now = ac.currentTime, step = 30 / TRACKS[track].game;
  dj ||= { band: makeTrack(ac, tunes, track), n: 0, at: now + 0.08 };
  if (dj.at < now - 0.3) dj.at = now + 0.05;         // the page was busy: carry on from here
  while (dj.at < now + 0.35) { dj.band.play(dj.n++, Math.max(now, dj.at), heat, true); dj.at += step; }
}

// ---- the band ----
// The two clocks are lined up once and kept lined up, or the drums would wobble.
function onBeat(at) {
  const d = ac.currentTime - performance.now() / 1000;
  gap = Math.abs(d - gap) > 0.05 ? d : Math.max(d, gap - 1e-6);
  return at / 1000 + gap - (ac.outputLatency || ac.baseLatency || 0);
}
const ready = () => { if (muted || quiet || !ac || ac.state !== 'running') return null; return band ||= track ? makeTrack(ac, tunes, track) : makeBand(ac, tunes); };
export const play = (step, at, heat) => { const b = ready(); if (b) { const t = onBeat(at); if (t > ac.currentTime) b.play(step, t, heat); } };
export function lead(step, at, perfect) {
  const b = ready();
  if (!b) return;
  const due = onBeat(at), t = Math.max(ac.currentTime, due);
  b.lead(step, t, perfect, t - due);
}
export const sour = () => ready()?.sour(ac.currentTime);
export function hush() {           // leaving the game: the band stops, including what it had lined up
  if (!band) return;
  const { bus } = band, t = ac.currentTime; band = null;
  bus.gain.setValueAtTime(1, t); bus.gain.linearRampToValueAtTime(0, t + 0.15); setTimeout(() => bus.disconnect(), 300);
}

// Log band. The player's track keeps its own lead and timing.
export function logHit(step) {
  if (pack || muted || !ac || ac.state !== 'running') return;
  tone('sine', 253, 134, .105, .24);
  for (let i = 0; i < 3; i++) noise('bandpass', 4500, 2700, .045, .091, 2, i * .029);
  if (step % 8 === 0) {
    noise('bandpass', 190, 297, .29, .21, 4);
    sing('sawtooth', [[0,92],[.18,119],[1,98]], [[0,372],[1,228]], [[0,.01],[.19,.9],[1,.01]], .25, .083, ac.currentTime);
  }
}
