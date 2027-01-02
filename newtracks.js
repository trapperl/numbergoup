// The songs Astra arranged. music.js picks the ones that are for sale.
// One chord per bar. Each character is an eighth, 1 = tonic, 8 = octave,
// a = tenth, - ties and . rests. In minor the dominant raises degree seven.
// I and E bookend the loop. The first four keep the lines in tools/newsongs/scores.js.
const scores = {
  galop: {
    name: 'one more lap', root: 55, minor: true, bpm: 156, tempo: [116, 204], lead: 'clarinet', order: 'I A A2 B A2 R E',
    I: ['1155', '5...5... 8...a... 7.9.7.5. 9---....'],
    A: ['11414151', '5.58.5a. 8.a.c--- b.ba8.6. 8---5... 6.68.6b. a.a8.5a. 9.a97.5. 8...8...'],
    A2: ['11416451', '5.58.5a. 8.a.c--- b.ba8.6. c---a... a.a8.6a. b.b8.6b. 9.b97.9. 8...8...'],
    B: ['33774155', 'c---a.7. a.c.a--- b---9.7. 9.b.9--- 8.a.b.8. c.a.8.5. 7.9.7.5. 9---....'],
    R: ['11414151', '5.58.5a. 8.a.c--- b.ba8.6. 8---5... 6.68.6b. a.a8.5a. 9.a97.5. 8...8...'],
    E: ['1511', '5.58.5a. 9.797.5. 8...5... 8---....'],
  },
  west: {
    name: 'the horse left', root: 52, minor: true, bpm: 122, tempo: [104, 152], lead: 'steel', order: 'I A A2 B A2 E',
    I: ['1175', '1-----.. ....5.8. 7---4... 5-----..'],
    A: ['11671371', '1.5.8--- 8.7.5--- a.8.6--- 9---7--- 1.5.8--- a.9.7--- 9.7.4.2. 1---....'],
    A2: ['11674151', '1.5.8--- a.9.8--- d.c.a--- 9.a.b--- 8.b.d.b. c---a.8. 9.7.5--- 8---....'],
    B: ['67336755', 'a---d--- b---9--- c---a--- 7.a.c--- d---a--- b.9.7--- 9---c--- 9.......'],
    E: ['1511', '1.5.8--- 9.7.5... 1...5... 8-----..'],
  },
  ska: {
    name: 'wrong bus', root: 55, minor: false, bpm: 144, tempo: [138, 150], lead: 'horn', order: 'I A A2 B R A2 E',
    I: ['1645', '....5.8. a....... ....6.8. 9.7.5...'],
    A: ['16451645', 'a.a98.5. 6---8.a. b.ba8.6. 9---.... a.a98.5. a.8.6--- 6.8.b.a. 9.7.9...'],
    A2: ['16454511', 'a.a98.5. 6---8.a. b.ba8.6. 9---.... b.a.8.6. 9.b.c.9. a.9.8--- 8.......'],
    B: ['44114455', 'd---b.8. 6.8.b--- c---a.8. 5.8.a--- d---b.8. b.a.8.6. 7.9.7.5. 9---....'],
    R: ['16451645', '5...8... 6.8.a... 6...8... 9---.... a.a98.5. a.8.6--- 6.8.b.a. 9.7.9...'],
    E: ['4511', '6.8.b.a. 9.7.5... a.98..5. 8.......'],
  },
  synth: {
    name: 'no service', root: 54, minor: true, bpm: 112, tempo: [112, 112], lead: 'silk', order: 'I A A2 B A2 E',
    I: ['1645', '5------- ....8-a- b------- 9---....'],
    A: ['16371645', '5--8--a- a--9--8- 7--a--c- b---9--- c--a--8- a--8--6- 8--b--a- 9-----..'],
    A2: ['16376711', '5--8--a- a--9--8- 7--a--c- b---9--- d--c--a- b--9--b- a--8---- 8-----..'],
    B: ['67116755', 'd------- b-----9- c---a--- 8-----.. a---d--- b-a-9--- 9---c--- 9-7-9-..'],
    E: ['6711', 'a--8--6- 9---7--- 5--8--a- 8-------'],
  },
  // The right hand keeps coming in an eighth early. Leave the last beat
  // of the stop chorus to the drummer. Close the swing a bit as it runs away.
  boogie: {
    name: 'cart return', root: 53, bpm: 148, tempo: [110, 218], lead: 'piano', order: 'I A A2 B R A2 E',
    I: ['1145', '....35.8 ....35.8 6.68.6.. 5...7.9.'],
    A: ['11411551', '.35.8.85 a---.853 .46.8.86 5---.... .35.8.8a 9.75..57 99.75.32 1---..35'],
    A2: ['11414551', '.35.8.85 a---.853 .46.8.86 a.85.3.. 66.8b.86 7-9-.757 9.75.2.5 8---....'],
    B: ['44116655', 'b--8.6.8 b.86.... a--8.5.8 a.85.... 6.8a-86. 3.68-6.. 5.79-75. 9---....'],
    R: ['11411551', '.35.8... .35.a... .46.b... a.85.... 3.58.58a 9.75..57 99.75.32 1---....'],
    E: ['4511', '6.68.68b 9.75.2.5 8...3.5. 8.......'],
  },
  // Two big beats to a bar, with the tune jumping the second one.
  jig: {
    name: 'two left feet', root: 50, steps: 12, bpm: 144, lead: 'flute', order: 'I A A2 B C A B A2 E',
    I: ['1155', '1--... 3--5-- 2-5752 5-..35'],
    A: ['15641155', '8-5385 7-5275 6-3863 4--.46 8-5385 a-5853 2-5752 5--.35'],
    A2: ['15644151', '8-5385 7-5275 6-3863 4--.46 b-68b8 a-5853 2-5725 8--...'],
    B: ['41146551', 'b-8b-8 a-5a-5 c-a85a b--..8 6-3863 7-2579 9-7525 8--.5a'],
    C: ['64416555', 'a--8-6 4--..6 8--6-4 3--..5 6-8a-8 7-59-7 5-2752 5--...'],
    E: ['4151', 'b-68b8 a-5853 2-5725 8--...'],
  },
  // Two-step. The gap between the kicks is where the sub and the
  // little sampled-sounding vowel go. The cut-up part has a bar of air.
  garage: {
    name: 'hold please', root: 48, minor: true, bpm: 132, lead: 'vowel', order: 'I A A2 B R A2 E',
    I: ['6617', '....8-a- b---8-.. ..5--8.. 9---....'],
    A: ['66176617', '..8-a.8- b--.8-.. .55--3.5 9---7... ..8-a.8- b--.a-8. .55--3.5 7---....'],
    A2: ['66173461', '..8-a.8- b--.8-.. .55--3.5 9---7... ..a-c.a- b--.8-6. .66--3.6 8---....'],
    B: ['34773641', 'c------. b---8--- 9--7--4- 7---.... a---c-a- 8---6--- 4-68--6. 5---....'],
    R: ['66176617', '..8.8.8- b...8... ..5.5.3- 9---7-.. ..8-a.8- b--.8-.. .55--3.5 ........'],
    E: ['6711', '..8-a.8- 9--.7-.. .55--3.5 8-------'],
  },
  // Tango. Low strings mark three, three, two. A straight four under the
  // legato middle eight keeps the return of the accents quite abrupt.
  tango: {
    name: 'split the bill', root: 53, minor: true, bpm: 114, lead: 'box', order: 'I A A2 B A2 E',
    I: ['1145', '1..3..5. 8---.... 6..4..1. 2--.5.7.'],
    A: ['11554451', '8..5.38- a--85... 7..5.27- 9--75... 6..4.16- 8--64.6. 7.9--725 1---....'],
    A2: ['11556451', '8..5.38- a--85... 7..5.27- 9--75... a..6.38- b--86.4. 7.9--725 8---....'],
    B: ['33776455', 'a----7-a c---a--- b----9-7 4------- 6---8-a- b---8-6- 5-7-9-c- 9---....'],
    E: ['4511', '6..4.16- 7.9--725 8..5..3. 1.......'],
  },
};

// A short second part, strictly in written rests. Each entry is the
// bar number within its phrase followed by the answer, flush right.
const replies = {
  galop: { A: { 3: '358', 7: '35' }, A2: { 3: '853', 7: '53' }, B: { 7: '5725' } },
  west: { A: { 7: '5-31' }, A2: { 7: '385.' }, B: { 7: '5.7.9..' } },
  ska: { I: { 1: '386.' }, A: { 3: '5.79' }, A2: { 3: '975.', 7: '3585.' }, R: { 3: '257.' } },
  synth: { A: { 7: '75' }, A2: { 7: '53' }, B: { 3: '35', 7: '57' } },
  boogie: { A: { 3: '358.' }, B: { 1: '468.', 3: '358.', 7: '579.' } },
  jig: { A2: { 7: '531' }, C: { 7: '257' } },
  garage: { A: { 3: '4.7', 7: '9-74' }, B: { 3: '4.79', 7: '3.58' }, A2: { 7: '5-3.' } },
  tango: { A: { 1: '358', 3: '257', 7: '3.5.' }, B: { 7: '5.27' } },
};

// Harmonic levels above the fundamental, attack in ms, remaining level at
// release, initial pitch scoop in cents. Only the upper partials darken.
const colors = {
  clarinet: [[.055,.38,.035,.13,.012,.05], 12,.81, 7],
  steel:    [[.44,.16,.055,.105,.068,.03,.035], 3,.32, 14],
  horn:     [[.34,.23,.135,.095,.058,.038], 19,.84, 32],
  silk:     [[.37,.29,.18,.16,.12,.09,.06], 22,.78, 9],
  piano:    [[.34,.15,.09,.05,.04,.025], 4,.39, 0],
  flute:    [[.22,.09,.04,.015], 13,.87, 15],
  vowel:    [[.12,.32,.16,.049,.02], 11,.72, 27],
  box:      [[.42,.14,.23,.08,.03,.04], 17,.86, 5],
  reed:     [[.13,.22,.04,.07], 26,.8, 13],
  mute:     [[.44,.25,.08,.23,.1,.06], 3,.075, 0],
  organ:    [[.58,.16,.27], 8,.84, 0],
  pad:      [[.26,.14,.10,.05], 168,.81, 0],
  bass:     [[.34,.14,.082,.045,.028,.022], 7,.54, 0],
  sub:      [[.29,.13,.09,.04], 10,.85, 0],
};
const waves = new WeakMap();
const hz = m => 440 * 2 ** ((m - 69) / 12);
function note(k, voice, m, t, len, v, pan = 0, room = .14) {
  const ac = k.bus.context, [partials, attack, sustain, scoop] = colors[voice];
  if (!waves.has(ac)) waves.set(ac, {});
  const bank = waves.get(ac);
  bank[voice] ??= ac.createPeriodicWave(new Float32Array(2 + partials.length),
    Float32Array.of(0, 1, ...partials), { disableNormalization: true });
  const o = ac.createOscillator(), g = ac.createGain(), p = ac.createStereoPanner();
  const f = hz(m), end = t + len, peak = t + Math.min(attack / 1000, len * .28);
  o.setPeriodicWave(bank[voice]);
  o.frequency.value = f;
  if (scoop) {
    o.detune.setValueAtTime(-scoop, t);
    o.detune.linearRampToValueAtTime(0, t + Math.min(.052, len * .29));
    // A held wind note starts straight and only then has vibrato.
    if (len > .35) {
      o.detune.setValueAtTime(0, t + .19);
      for (let j = 0; t + .24 + j * .092 < end; j++) {
        o.detune.linearRampToValueAtTime((j % 2 ? -1 : 1) * Math.min(9, 3 + 2 * j), t + .24 + j * .092);
      }
    }
  }
  const filter = ac.createBiquadFilter(), bass = voice === 'bass' || voice === 'sub';
  filter.Q.value = -.8;
  filter.frequency.setValueAtTime(bass ? 700 : 2550, t);
  filter.frequency.exponentialRampToValueAtTime(bass ? 310 : Math.max(2 * f, sustain < .3 ? 570 : 1280), t + len * .74);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, peak);
  g.gain.exponentialRampToValueAtTime(v * sustain, end - Math.min(.085, .24 * len));
  g.gain.linearRampToValueAtTime(0, end);
  p.pan.value = pan;
  o.connect(filter).connect(g).connect(p).connect(k.duck);
  if (room) p.connect(k.gain(room, k.hall));
  o.start(t); o.stop(end + .002);
}

const fold = (m, lo) => lo + ((m - lo) % 12 + 12) % 12;
const answers = { galop: 'horn', west: 'flute', ska: 'organ', synth: 'piano',
  boogie: 'horn', jig: 'mute', garage: 'organ', tango: 'piano' };
function solo(k, b, m, t, len, v) {
  const { id, part, lead, full } = b, middle = part === 'B';
  const voice = middle ? ({ west: 'horn', jig: 'box', galop: 'reed', boogie: 'horn',
    tango: 'reed', garage: 'silk' }[id] || lead) : part === 'R' && id === 'ska' ? 'organ' : lead;
  const room = id === 'west' ? .32 : id === 'synth' ? .31 : .19;
  const pluck = voice === 'piano' || voice === 'steel';
  note(k, voice, m, t, len, v * (pluck ? 1.38 : 1.09), -.045, room);
  if (voice === 'flute' || voice === 'clarinet' || voice === 'box')
    k.hiss(t, .069, v * .19, 'bandpass', 1350, k.duck);
  if (voice === 'steel') {
    k.hiss(t, .024, v * .35, 'bandpass', 2140, k.duck);
    // Short return from the far wall, gated inside this note.
    if (len > .33) note(k, 'mute', m, t + .115, len - .115, v * .30, .69, .30);
  }
  if (voice === 'silk') {
    k.synth({ m, t, len, type: 'sawtooth', attack: .031, spread: 3, wide: .87,
      vol: v * .30, from: 2050, to: 860, out: k.duck });
  }
  if (m >= 65 && (voice === 'silk' || (full && len > .36 && id !== 'west')))
    note(k, 'reed', m - 12, t + .006, len * .88, v * .28, .19, .11);
}

// Written bass figures. 0,1,2 are root, third and fifth, 3 the octave,
// v the fifth folded down, 6 the boogie sixth, x an approach to the next root.
// Each row has the head, second chorus, bridge and turn back to the head.
const figures = {
  galop:  ['0--.....2--.....','0--...1.2--...1.','0-----..v---1-2.','0--.1-2.3---2-1.'],
  west:   ['0-----..v---..2.','0---..1.2----.1.','0-------3---2---','0---2-1.0---..x.'],
  ska:    ['0--.1--.2--.3-2.','0--.2-3.2--.1--.','0----.2.3--.2--.','0--.1--.2-1.0-x.'],
  synth:  ['0-3.0-2.0-3.0-1.','0-3.2-3.0-3.1-2.','0------.2---3--.','0-3.0-1.2-3.2-1.'],
  boogie: ['0-1.2-6.3-6.2-1.','0---1-2.3---6-2.','0---1---2---6---','0---1-2.3---2-x.'],
  jig:    ['0---..2---..','0---1.2---1.','0-----3---2.','0---2.3-2-1.'],
  garage: ['0----..2..3--.2.','0----..2--..1--.','0-------..2----.','0--.3..2..1--.2.'],
  tango:  ['0---..2---..1--.','0---..1---..2--.','0---v---0---1---','0---..2---..v-x.'],
};
function bassLine({ k, n, t, S }, b, feel) {
  const { id, chord: [low, r, a, f], i, part, size } = b;
  const which = part === 'B' || part === 'C' ? 2 : i % 4 === 3 ? 3 : +(b.full || i % 4 === 2);
  const spare = b.start || b.stop;
  let line = figures[id][which];
  // At trailer speed the left hand moves into quarters, keeping the
  // rocking walk under the short notes without chasing every one.
  if (id === 'boogie' && S < .093) line = i%2 ? '0---2---6---2---' : '0---1---2---6---';
  if (id === 'galop' && S < .086) line = '0--.....2--.....';
  if (id === 'garage' && part === 'R') line = '0-------..2----.';
  if (spare) line = '0---..' + (b.start ? '..2---..' : '');
  if (b.last) line = id === 'ska' || id === 'tango' ? '0--' : '0---------';
  if (b.turn) line = line.slice(0, size - 4);
  if (id === 'galop' && !b.last && !spare) line = line.replaceAll('--.....','---....');
  const c = line[n];
  if (!c || '.-'.includes(c)) return;
  const x = b.approach;
  const notes = { 0: low, 1: low + a - r, 2: low + f - r, 3: low + 12,
    v: low < 37 ? low + 7 : low - 5, 6: low + (b.c === 5 ? 7 : 9), x };
  const count = 1 + line.slice(n + 1).match(/^-*/)[0].length;
  const len = (count - .10 + (id === 'boogie' && count <= 2 ? (n%4 ? -1 : 1)*Math.min(.61,S*4.7) : 0)) * S * (id === 'galop' ? .88 : .98);
  note(k, id === 'garage' || id === 'synth' ? 'sub' : 'bass', notes[c], t + .004, len,
    (id === 'garage' ? .29 : .247) * feel * (n ? .91 : 1), 0, 0);
}

// Positions are sixteenths. Alternate kicks on odd bars. The jig has
// twelve positions, with the bodhrán turning over halfway through.
const beats = {
  galop:  [[0,8], [0,8], [4,12], [2,6,10,14]],
  west:   [[0,8], [0,8,14], [4,12], [2,6,10,14]],
  ska:    [[4,12], [4,10,12], [4,12], [2,6,10,14]],
  synth:  [[0,4,8,12], [0,4,8,12], [4,12], [2,6,10,14]],
  boogie: [[0,8], [0,6,8], [4,12], [0,4,6,8,12,14]],
  jig:    [[0,6], [0,6,10], [6], [2,4,8,10]],
  garage: [[0,7,10], [0,6,11], [4,12], [2,5,6,9,10,14,15]],
  tango:  [[0,6,12], [0,6,12], [12], [3,9,14]],
};
function drums({ k, n, S, heat }, b, t, feel) {
  const { id, i, part, size, start, stop, turn, last } = b;
  const [even, odd, back, hats] = beats[id], big = id === 'synth' || id === 'garage';
  const rim = id === 'ska' || id === 'tango', bridge = part === 'B';
  const kick = v => {
    k.thump(t, big ? 168 : 142, big ? 52 : 62, .039, big ? .32 : .22, v * .58, k.drums);
    k.thump(t, 262, 99, .028, .079, v * .20, k.drums);
    k.hiss(t,.032,v * .21,'bandpass',1280,k.drums);
    if (big) {
      k.duck.gain.setValueAtTime(.66,t);
      k.duck.gain.linearRampToValueAtTime(1,t + S * 1.57);
    }
  };
  const snare = (at, v) => {
    const send = [[k.gate, big ? .56 : .15]];
    if (['boogie','ska','garage','west','galop'].includes(id)) {
      // A tight skin with a short pitch drop. Keep the stick separate
      // from the gated noise, especially in gaps in the melody.
      const f = hz(fold(b.chord[1], id === 'ska' ? 60 : 50));
      k.thump(at, f*1.12, f, .011, rim ? .084 : .118, .192*v, k.drums);
    } else k.thump(at, rim ? 462 : 230, rim ? 390 : 166, .04, rim ? .067 : .147, .26*v, k.drums, send);
    k.hiss(at, rim ? .087 : .185, .4*v, 'bandpass', big ? 1970 : 1620, k.drums, send);
    k.hiss(at+.009, .09, .24*v, 'bandpass', 2890, k.drums);
    if (big) for (const dt of [.014,.025]) k.hiss(at+dt,.093,.23*v,'bandpass',1240,k.drums,send);
  };
  if (turn && n >= size - 4) {
    const j = n + 4 - size;
    if (id === 'tango' || (bridge && j > 1)) return;
    if (big || id === 'jig' || (i === 7 && !bridge && id === 'west')) {
      if (j === 1 && !big) return;
      const f = [191,159,131,95][j];
      k.thump(t, f*1.44, f, .049, .224, .36 + j*.05, k.drums, [[k.gate,.23]]);
      k.hiss(t,.056,.11,'bandpass',1160,k.drums);
    } else if (j !== 1 || part === 'I') snare(t, [.7,.36,.56,.97][j]);
    return;
  }
  if (last || stop || start) {
    if (!n && !start) { kick(.92); if (last || id === 'boogie') snare(t+.008,.69); }
    if (n === 8 && start && id === 'ska') snare(t,.71);
    if (id !== 'west' || !start) return;
  }
  if (id === 'west' && (!bridge || i >= 4) && n % 4 !== 1) {
    const v = n % 4 === 0 ? .16 : .086;
    k.thump(t, n%4 ? 324 : 182, n%4 ? 299 : 164, .008,.069, v, k.drums, [[k.hall,.23]]);
    k.hiss(t,.054,v*.86,'bandpass',955,k.drums);
  }
  if (start) return;
  const half = bridge && i < 4 && id !== 'jig', kicks = half ? [0] : i%2 ? odd : even;
  if (kicks.includes(n) || (id === 'ska' && b.full && !n)) kick(feel*(n%4 ? .68 : .9));
  if ((half ? [8] : back).includes(n)) snare(t + (big ? .003 : .009), feel*(id === 'jig' ? .46 : .9));
  else if (heat === 2 && i%2 && (n === 7 || n === 15) && ['ska','garage','boogie'].includes(id)) snare(t,.22);
  if (heat && hats.includes(n) && !half) {
    const open = i%2 && n === size-2;
    k.hiss(t, open ? .166 : .062, (open ? .135 : .089)*feel, 'bandpass', big ? 5510 : 4220, k.drums);
  }
  if (!n && !i && b.full) k.hiss(t,.68,.17,'bandpass',4600,k.drums,[[k.hall,.27]]);
}

// A light left/right spread, leaving the center to the bass and soloist.
// Drop a close harmony note under a passing tone.
function comp({ k, n, S, heat }, b, t, feel) {
  const { chord: [,r,a,f], part, id, size, full, start, stop, last, turn } = b;
  const left = size - n, middle = part === 'B';
  const voicing = [r, a, f].map(m => fold(m, 55)).sort((a,b) => a-b);
  const strum = (voice, steps, v, spread = .47) => {
    const length = Math.min(steps, left - .18);
    const lead = b.notes.slice(n >> 1, Math.ceil((n + length)/2));
    voicing.forEach((m,j) => {
      if (lead.some(p => Math.abs(m-p) <= 2 && m !== p)) return;
      const offset = voice === 'pad' ? 0 : j * .006;
      note(k, voice, m, t + offset, length*S - offset, v*feel, [spread,-spread,spread*.68][j], .19);
    });
  };
  const pick = (voice, m, len, v, pan) =>
    note(k, voice, fold(m,55), t, S*Math.min(left-.18,len), v*feel, pan,.18);
  if (last || stop) {
    if (!n) strum(id === 'synth' ? 'pad' : 'piano', last && !['ska','boogie','tango'].includes(id) ? 11 : 2.7, .112);
    return;
  }
  if (turn && left <= 4) return;
  switch (id) {
    case 'galop':
      if (n%8 === 4 && !start) strum('box', middle ? 2.65 : 1.9, .058);
      if (n%8 === 0 && !start) pick('reed',n ? f : r,6.7,.059,-.53);
      if (full && S > .084 && n%8 === 0) pick('mute', n ? f : r, 2.4, .092, -.49);
      break;
    case 'west':
      if (!n && !middle && !start) {
        // Bow the fifth under the hoofbeats as the guitar dies away.
        note(k,'pad',fold(f,53),t,15.6*S,.067,-.45,.22);
      }
      if (n%4 === 0 && !start) strum('mute', n%8 ? 2.5 : 1.86, n%8 ? .056 : .034);
      if (!n && middle) strum('pad', 15, .036, .87);
      if (n%4 === 2 && (heat === 1 || start)) pick('steel', [r,f,a,f][n >> 2],1.84,.074,.57);
      break;
    case 'ska':
      if (n%4 === 2) strum('mute',1.54,.095,.79);
      if (n%8 === 0 && !start) pick('organ', n ? f : r,7.85,.065,-.57);
      if ((full || part === 'R') && n%8 === 3) pick('organ', b.i%2 ? a : f,.87,.056,-.57);
      break;
    case 'synth':
      if (!n) strum('pad', turn ? 11.6 : 15.68, .043, .9);
      if (!middle && n%2 === 0 && (heat || n%4)) {
        pick('piano',[r,f,a,f,r,a,f,a][n >> 1],1.84,.084,n%4 ? .58 : -.62);
      }
      break;
    case 'boogie':
      if (n%8 === 4) strum('piano',2.7,.081);
      if (n%8 === 0 && !start) pick('piano',n ? f : r,7.78,.119,-.51);
      if (full && S > .094 && n%8 === 6) pick('mute', n===6 ? a : f,1.69,.104,.63);
      if (middle && !n) strum('organ',5.7,.044);
      break;
    case 'jig':
      if (n%6 === 4) strum('mute',1.84,.071);
      if (!n && (middle || part === 'C')) pick('pad',r,11.7,.095,.55);
      if (full && n%6 === 0) pick('piano',n ? f : r,3.6,.108,-.44);
      break;
    case 'garage':
      if (!n && (middle || start)) strum('pad',15.72,.047,.85);
      if (!n && !middle && !start) pick('pad', f,15.79,part === 'R' ? .084 : .077,-.66);
      if (part !== 'R' && (b.i%2 ? [2,7,13] : [3,9,14]).includes(n)) strum('piano',2.35,.064,.84);
      if (n === 6 && part === 'A2' && b.i%2) pick('vowel',f,.95,.045,-.69);
      break;
    case 'tango':
      if ((middle ? !(n%4) : [0,6,12].includes(n))) strum(middle ? 'mute' : 'piano',3.3,.095);
      if (n === 10 && !middle && heat) pick('mute',f,1.46,.104,-.66);
      break;
  }
}

function arrange(id, score) {
  const { root, minor, bpm, tempo = [bpm,bpm], lead, steps = 16 } = score;
  const scale = minor ? [0,2,3,5,7,8,10] : [0,2,4,5,7,9,11];
  const bars = [];
  for (const part of score.order.split(' ')) {
    const [changes, music] = score[part], lines = music.split(' ');
    if (changes.length !== lines.length) throw Error(id + ' missing bar');
    for (const [i,line] of lines.entries()) {
      const c = +changes[i];
      const pitch = d => root + scale[(d-1)%7] + Math.floor((d-1)/7)*12 + (minor && c===5 && d%7===0 ? 1 : 0);
      const up = [c,c+2,c+4].map(pitch);
      const chord = [fold(up[0], id === 'garage' || id === 'synth' ? 30 : 33), ...up];
      const answer = (replies[id]?.[part]?.[i] || '').padStart(steps/2,'.');
      if (line.length !== steps/2 || [...answer].some((p,j) => p!=='.' && line[j]!=='.'))
        throw Error(id + ' check ' + part + i);
      const notes = [];
      for (const p of line) notes.push(p === '-' ? notes.at(-1) : p === '.' ? null : pitch(parseInt(p,16)));
      const last = part === 'E' && i === lines.length-1;
      bars.push({ id, chord, c, part, i, size: steps, line, answer, notes, pitch, lead, last,
        start: part === 'I' && i < 2, full: part === 'A2' || part === 'R' || part === 'E',
        turn: !last && i === lines.length-1,
        stop: (part === 'R' && i < 4 && (id === 'boogie' || id === 'ska')) ||
          (part === 'B' && i === 7 && id === 'west') || (part === 'E' && i === 2 && id === 'ska') });
    }
  }
  bars.forEach((b,j) => {
    const near = fold(bars[(j+1)%bars.length].chord[0], b.chord[0]-6);
    const step = near > b.chord[0] ? -1 : 1;
    b.approach = near + step;
    if (!scale.includes(fold(b.approach-root,0))) b.approach += step;
  });
  const at = bar => bars[bar % bars.length];
  const pace = bpm > 130 ? 2 : 1;      // the rhythm game taps along at half speed to the quick ones
  return {
    name: score.name, bpm, game: bpm / pace, tempo, steps, chords: bars.map(b => b.chord),
    play(args) {
      const { k, n, S, bar, heat } = args, b = at(bar), i = n >> 1;
      const feel = 1 + .055*Math.sin(79*bar+17*n);
      // Shuffle the eighths in the boogie. In garage only the sixteenths drag.
      const shuffle = id === 'boogie' ? Math.min(.61, S*4.7) : 0;
      const lag = n%4 >= 2 ? S*shuffle : 0;
      const t = args.t + lag + (id === 'garage' && n%2 ? .24*S : 0);
      const delay = .0035 * (1 + Math.cos(7*n+bar*31));
      drums(args, b, t, feel);
      bassLine({ ...args, t }, b, feel);
      comp(args, b, t + delay, feel);
      if (n%2) return;
      const reply = b.line[i] === '.', line = reply ? b.answer : b.line;
      if ('.-'.includes(line[i])) return;
      const count = 1 + line.slice(i+1).match(/^-*/)[0].length;
      const span = S * (count*2 + (count%2 ? (n%4 ? -shuffle : shuffle) : 0));
      const clipped = ['galop','ska','tango'].includes(id);
      const len = span*(count > 1 ? .958 : clipped ? .79 : .93);
      const m = b.pitch(parseInt(line[i],16));
      if (reply) note(k,answers[id],fold(m,55),t+delay,len,.148*feel,.41,.23);
      else solo(k,b,m,t+delay,len, .222*feel*(n%4 ? .94 : 1.03)*(heat ? 1 : .91));
    },
    tap(k, step, t, good, bar, chord, key, left) {
      const b = at(bar), i = step * pace % (steps/2), m = b.notes[i] || chord[1+i%3];
      // Follow ties. A late tap gets only the time left before the change.
      const len = Math.min(left, (good ? 23 : 15)/bpm);
      note(k, lead, m > 74 ? m-12 : m, t, len, good ? .251 : .174, .09, .06);
    },
  };
}
export const newTracks = Object.fromEntries(Object.entries(scores).map(([id,s]) => [id,arrange(id,s)]));
