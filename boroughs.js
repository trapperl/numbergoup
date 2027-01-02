// Offsets of the streets from the original grid. Keep the central crossing
// clear. Zoning goes west to east, then north to south. The last number
// counts the cars crossing the map horizontally, out of forty.
export const plans = [
  ['main street', [-1.35,0,1.35], [1.25,0,-1.25], 'hhph sscc ccss phhh', 30],
  ['the narrows', [1.4,0,-1.4], [-1.4,0,1.4], 'hsch pchp phcp hcsh', 10],
  ['civic square', [-1.6,0,1.6], [-1.6,0,1.6], 'chhc spps spps chhc', 20],
  ['the spur', [1.5,-.9,.6], [-1.2,.8,-.8], 'cshh hcph shcp pshc', 25],
  ['warehouse row', [-1.4,.6,-1], [1.1,-.8,.8], 'ccss phhh hhpp sscc', 15],
  ['switchyard', [.8,0,1.5], [-1.5,0,-.8], 'phch schs hpcs hcph', 20],
  ['motor pool', [-1,0,-1], [1,0,1], 'phsh hcsc csch hshp', 35],
];

export function district(r) {
  const roll = r();
  if (roll < 1/48) return plans.at(-1);
  if (roll < .82) return plans[Math.floor(r() * (plans.length - 1))];
}

export function streets(plan, block, road) {
  const axis = shifts => [0,...shifts,0].map((shift,i) => shift + i * (block + road) + road/2);
  const across = axis(plan[1]), down = axis(plan[2]), zoning = plan[3].replaceAll(' ', '');
  const lots = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const x = across[i] + road/2, y = down[j] + road/2;
    const w = across[i+1] - across[i] - road, h = down[j+1] - down[j] - road;
    const kind = { h:'homes', s:'shops', c:'city', p:'park' }[zoning[j*4+i]];
    lots.push({ x, y, w, h, kind });
  }
  return { lots, across, down };
}

// Spread the small things around the perimeter. Leave corners clear
// so the two sidewalks don't put a hydrant on top of a walker.
export function curb(add, lot, pick, r) {
  const { x, y, w, h } = lot;
  for (let n = 0; n < 11; n++) {
    const u = (.5 + Math.floor(n/4) + .36 * (r() - .5)) / 3;
    const a = n%4 === 0 ? .34 : n%4 === 2 ? w-.34 : w*u;
    const b = n%4 === 1 ? .34 : n%4 === 3 ? h-.34 : h*u;
    add(pick(['man','cone','man','hydrant','man','bench','man']), x+a, y+b);
  }
}

export function traffic(add, plan, map, size, paint, pick, r) {
  const fleet = plan === plans.at(-1);
  for (const flat of [true,false]) {
    const lanes = flat ? map.down : map.across;
    const count = (flat ? plan[4] : 40-plan[4]) / 5;
    for (const center of lanes) for (let i = 0; i < count; i++) {
      const way = i%2, line = center + (way ? .72 : -.72) * (flat ? 1 : -1);
      const t = (i + r()*.5) * size / count, d = flat ? (way ? 0 : 2) : (way ? 1 : 3);
      add((fleet ? i < 3 : r() < .18) ? 'bus' : 'car', flat ? t : line, flat ? line : t, { d, c: pick(paint) });
    }
  }
  for (let n = 0; n < 34; n++) {
    const t = (n+.5)*size/34;
    const lanes = n%2 ? map.across : map.down;
    const line = lanes[plan[4] === 20 ? (n%4 < 2 ? 1 : 3) : 2];
    add(fleet ? 'hydrant' : n%3 ? 'cone' : 'man', n%2 ? line : t, n%2 ? t : line);
  }
}
