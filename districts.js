// Picture assignments only. The original kind still controls movement, size, points and growth.
// Rows of art/districts.webp, in the order used by tools/blender/districts.py.
export const pictures = [
  'pigeon scoop cup rat crab ball bucket helmet',
  'flower barrel toolbox pretzel coneDog soda buoy melon',
  'potty tire umbrella balloons barricade pump bin mailbox',
  'fountain gazebo picnic hotdog fir pond duck cart',
  'clock burger donut globe hotel office cinema bank',
  'bounce tent wheel slide roundabout bell popcorn rocket',
  'tank crane roller tipper frame mixer pipes shovel',
  'ship light sand guard pool palm deck board',
  'bow tube wash monster flags van taxi truck',
].join(' ').split(' ');
const cell = Object.fromEntries(pictures.map((name, i) => [name, i]));
const block = (ground, lots, middle, curb, walkers) => ({
  ground, lots: lots.split(' '), middle: middle.split(' '), curb: curb.split(' '), walkers: walkers.split(' '),
});
const areas = {
  downtown: block('#dad1c5', 'clock burger office hotel donut globe cinema bank', 'mailbox bin hotdog potty', 'cup scoop pretzel coneDog soda', 'pigeon rat'),
  park: block('#9bd276', 'fountain gazebo pond duck picnic fir hotdog cart', 'fir picnic cart duck umbrella balloons', 'flower melon cup scoop pretzel', 'pigeon ball'),
  dealer: block('#b5c7d2', 'bow monster wash tube pump taxi van tire', 'pump flags tire bin barricade', 'cup toolbox soda barrel', 'rat pigeon'),
  fair: block('#a0d9ae', 'bounce tent wheel roundabout slide popcorn bell hotdog', 'balloons popcorn slide cart umbrella', 'scoop pretzel soda coneDog', 'ball pigeon'),
  site: block('#e1b982', 'tank crane mixer shovel frame roller tipper pipes', 'barricade potty pipes bin', 'helmet barrel toolbox cup', 'rat pigeon'),
  beach: block('#f6db96', 'ship light sand guard pool palm deck van', 'umbrella deck board palm hotdog', 'buoy scoop bucket soda melon', 'crab ball'),
};
const outer = ['park', 'dealer', 'beach', 'park', 'fair', 'dealer', 'site', 'downtown', 'beach', 'park', 'site', 'fair'];
const center = ['downtown', 'beach', 'site', 'fair'];
// Flat surfaces for each wardrobe. The curb and lane paint come from its palette.
export const paving = {
  fish: ['#376983', '#e5ca96'], study: ['#906969', '#dfbfa7'], bit: ['#465780', '#93b4ce'],
  biz: ['#686d7e', '#b4b9c6'], synth: ['#392552', '#213858'], drift: ['#393d49', '#777f8c'],
  rave: ['#29173f', '#533675'], art: ['#5c6274', '#dcccb4'],
};

const cycle = (names, start) => () => names[start++ % names.length];

// Draw from the phases already rolled by makeTown. Never advance its random stream.
// A packed block has eight tree plots and four benches instead of four large lots.
export function decorate(list, plots) {
  let inner = Math.floor(list[0].a * center.length / 9);
  const edge = Math.floor(list[3].a * outer.length / 9);
  const grounds = [], rosters = {};
  // Give the park and dealer a full-size lot before filling the denser blocks.
  const outskirts = outer.slice(edge).concat(outer.slice(0, edge));
  const full = plots.filter(p => !p.city && !p.packed).sort((a, b) => list[a.first].a - list[b.first].a);
  for (const [i, area] of ['park', 'dealer'].entries()) {
    if (full[i]) {
      full[i].area = area;
      outskirts.splice(outskirts.indexOf(area), 1);
    }
  }
  for (const { first, city, end, packed, area: fixed } of plots) {
    const area = fixed || (city ? center[inner++ % center.length] : outskirts.shift());
    const { ground, lots, middle, curb, walkers } = areas[area];
    grounds.push(ground);
    const roll = Math.floor(list[first + 1].a * 100);
    // Use the whole local roster before repeating a landmark. On the next
    // lap switch the order so a third block gets a different layout too.
    const queue = rosters[area] ||= { start: roll % lots.length, used: 0 };
    // Keep a small curb prop from looking like a second copy of a large lot.
    const mid = cycle(packed ? middle : middle.filter(n => !lots.includes(n)), roll);
    const small = cycle(curb, roll), walker = cycle(walkers, roll);
    const trinket = cycle(['o_lot0', 'o_lot1'], roll);
    const prop = cycle(['o_lot2', 'o_lot3'], roll);
    const landmark = cycle(['o_lot4', 'o_lot5'], roll);
    for (let i = first; i < end; i++) {
      const o = list[i];
      let name;
      if (o.k === 'man') {
        if (o.a < 5) name = walker();
      } else if (o.k === 'cone' || o.k === 'hydrant') {
        if (o.a < 7.6) name = small();
        if (o.a < 5) o.local = trinket();
      } else if (o.k === 'bench' || o.k === 'tree') {
        if (o.a < 7) name = mid();
        if (o.a < 5) o.local = prop();
      } else {
        const turn = queue.used++ % (lots.length * 2);
        const slot = turn < lots.length ? turn : turn + 2;
        name = lots[(queue.start + slot) % lots.length];
        if ((i - first + roll) % 2 === 0) o.local = landmark();
      }
      o.cell = cell[name];
    }
  }
  // Only the horizontal lanes use the side views.
  for (const o of list) {
    if (o.d === 0 || o.d === 2) {
      if (o.a < 4.5) o.cell = cell[o.k === 'bus' ? 'truck' : o.a < 2.25 ? 'taxi' : 'van'];
    } else if (o.k === 'cone' && o.cell === undefined && o.a < 3) o.cell = cell.barrel;
  }
  if (list[0].a < .3) list[plots.find(p => p.city).first].cell = cell.rocket;
  return grounds;
}

// Each cell has the same clear margin. Keep the steps between the original size classes.
const width = { man: .89, cone: .96, hydrant: 1.04, bench: 1.49, tree: 1.73, car: 2.32,
  bus: 2.96, house: 2.65, shop: 2.95, flats: 3.18, tower: 3.72 };
export function drawLot(g, sheet, o, scale) {
  const w = width[o.k] * scale;
  if (o.d === 2) g.scale(-1, 1);
  g.drawImage(sheet, o.cell % 8 * 192, Math.floor(o.cell / 8) * 192, 192, 192,
    -w / 2, -w * (o.d === undefined ? .56 : .5), w, w);
}

// The old themed sheets center the footprint. Our pieces center the silhouette.
// The miniatures have wider bases and less padding than the other themes.
const building = { house: 3.2, shop: 3.62, flats: 4.48, tower: 5.35 };
const miniature = { house: 2.87, shop: 3.1, flats: 3.6, tower: 4.14 };
export function drawLocal(g, image, o, scale, mini) {
  const w = (o.local ? width : mini ? miniature : building)[o.k] * scale;
  const y = o.local ? .56 : o.k === 'tower' || o.k === 'flats' ? .4 : .47;
  g.drawImage(image, -w / 2, -w * y, w, w);
}
