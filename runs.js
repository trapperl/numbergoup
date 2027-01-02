// One short phrase, then back to the generator. Pick once per phrase,
// so a player who recognizes the start can anticipate the next move.
const pick = (a, r) => a[Math.floor(r() * a.length)];

// Letters are lanes, capitals close both other lanes, lower case leaves
// an escape. A dash hands one row back to the generator.
export const lanes = [
  ['switchback', 'AbC-bAbC'],
  ['express', 'AAa-bCcC'],
  ['weave', 'bAb-BcBc'],
  ['long jump', 'aAcCa-Cc'],
  ['off ramp', 'bbB-AbCc'],
  ['passing', 'cBa-aBcB'],
];
export function slalom(r) {
  let path = '', rows = 0;
  return () => {
    if (++rows % 12 === 7) path = pick(lanes, r)[1];
    if (!path) return null;
    const ch = path[0];
    path = path.slice(1);
    if (ch === '-') return null;
    return { open: 'abc'.indexOf(ch.toLowerCase()), two: ch === ch.toUpperCase() };
  };
}

// Center of each gap, as a fraction of the available travel.
export const flights = [
  ['staircase', [8,6,4,2,1,4]],
  ['underpass', [4,7,9,9,6,3]],
  ['saw', [2,7,3,8,4,9]],
  ['terraces', [3,3,6,6,9,9]],
  ['chimney', [7,8,4,1,2,3]],
  ['skimming', [5,4,5,6,5,4]],
];
export const rain = [
  ['rake', [1,2,3,4,5,6,7,8,9]],
  ['funnel', [1,9,2,8,3,7,4,6,5]],
  ['ricochet', [5,3,1,3,5,7,9,7,5]],
  ['columns', [2,2,2,5,5,5,8,8,8]],
  ['the splits', [5,6,4,7,3,8,2,9,1]],
  ['braid', [2,5,8,7,4,1,3,6,9]],
];

export function phrase(book, r) {
  let step = 0, notes;
  return () => {
    if (!notes || step === notes.length) {
      step = 0;
      notes = pick(book, r)[1];
    }
    return notes[step++] / 10;
  };
}

// From launch x to the crest at x, height, and seconds between fruit.
// Leave the number, kind and value of pieces up to the usual roll.
export const arcs = [
  ['fan', .44,.56, .29,.71, .75,.75, .04],
  ['stair', .17,.83, .17,.83, .55,.9, .14],
  ['fuse', .82,.18, .78,.22, .68,.68, .26],
  ['crossing', .18,.82, .55,.45, .86,.56, .08],
  ['lift', .37,.63, .45,.55, .92,.5, .16],
  ['curtain', .22,.78, .18,.82, .86,.86, .18],
];
export function volley(group, W, H, gravity, r) {
  const n = group.filter(o => o.f).length;
  if (n < 2) return;
  const [, a,b,c,d,h,k,delay] = pick(arcs, r);
  // On a bomb wave reserve the outside lane all the way up.
  const lane = t => group.length === n ? t : .05 + .67 * t;
  for (const [i, o] of group.entries()) {
    const fraction = i / (n - 1);
    const crest = o.f ? h + (k - h) * fraction : .48;
    o.in = o.f ? i * delay : .16;
    o.vy = -Math.sqrt(2 * gravity * H * crest);
    o.x = W * (o.f ? lane(a + (b - a) * fraction) : .88);
    o.vx = o.f ? (W * lane(c + (d - c) * fraction) - o.x) * gravity / -o.vy : 0;
  }
}
