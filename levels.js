import { parking, shafts, forts, roads, openings } from './encore.js';
// In save order. The makers read one entry at a time and own all mutable state.
// A letter marks the left or top cell. Upper case takes three spaces.
// r, v, l, u point right, down, left, up. # is a cone.
export const lots = [
  ['open house', 'uuuu |||| l-r-'],
  ['two lines', 'r-r-r- ...... l-l-l-'],
  ['cross traffic', 'r-r-u r-r-| r-r-v r-r-|'],
  ['bus stop', '.vvv. .|||. uR--u |l-.|'],
  ['merge left', 'vvl-l- ||l-l- vvl-l- ||l-l- l-l-l-'],
  ['roundabout', 'r-r-u u...| |.#.v u...| |l-l-'],
  ['zipper', 'r-v.. ..|l- .r-v. .u.|. .|r-. ..l-.'],
  ['field trip', 'VVVVVV |||||| |||||| L--L--'],
  ['in the way', 'vvvvvv |||||| l-l-l- vvvvvv ||||||'],
  ['reserved', 'r-vr- u#|#u |.v.| v#|#v |l-.|'],
  ['four corners', 'r-r-vv u...|| |.#.vv u.#.|| |..... l-l-l-'],
  ['express lane', 'r-r-r-U r-r-r-| r-r-r-| L--l-l- uul-l-. ||l-l-.'],
  ['the median', 'uvl-.vv ||l-.|| l-l-l-. uvl-#vv ||l-#|| .r-r-r-'],
  ['drive through', 'vv.#.uu ||.#.|| r-r-r-u v...#.| |.#...u r-r-r-| vv.#.uu ||.#.||'],
  ['windmill', 'r-r-vvv vu..||| ||..R-- L--#R-- R--.vvv vuu.||| |||r-r-'],
  ['compact only', 'r-vu u.|| |r-u u..| |r-.'],
  ['loading dock', '.vvvvv. .|||||. .R--r-v .R--r-| .R--r-v .vvvvv| .|||||.'],
  ['valet', 'Vvuvl- ||||u. |l-.|. vvl-l- ||ul-. vv|v.. ||u|u. l-|.|.'],
  ['carpool', '.v.u.v. .|.|.|. l-L--l- r-R--r- .v.u.v. .|.|.|.'],
  ['the toll', 'uur-.uv ||r-.|| L--#R-- r-uv.u. uu||.|. ||.r-..'],
  ['fishbone', '...U... r-.|r-. .r-|r-. l-L--l- .l-vl-. l-.|l-. ...v... ...|...'],
  ['exit ramp', 'r-r-vvv ul-u||| |l-|v.. vL--|l- |l-l-.. r-r-v.. vuuu|r- ||||...'],
  ['overflow', 'l-l-vl- uul-|.. ||ul-.. uu|ul-u ||.|..| uul-l-u ||r-..| l-.....'],
  ['bus only', 'VVVVVV |||||| |||||| L--L-- L--L-- VVVVVV |||||| ||||||'],
  ['the lot next door', 'r-v.r-v u.|.u.| |r-.|r- r-v.r-v u.|.u.| |r-.|r-'],
  ['pinwheel', 'l-R--vv uuR--|| ||vvvl- u#|||v. |l-v.|. uv.|... ||l-L--'],
  ['staff parking', 'vvvvuu. ||||||. r-vvr-. r-||r-v vr-r-u| |r-..|. r-r-uu. ....||.'],
  ['the moat', 'l-R--vv u....|| |.r-u.v u.u.|.| |.|l-.v u.....| |l-l-l-'],
  ['parallel', 'uuvl- |||l- r-v.. r-|u. r-v|. r-|u. r-v|. r-|u. r-.|.'],
  ['lost ticket', 'l-uvvu. u.||||. |uul-l- .||.... r-r-vuu uu..||| ||uv... uu||vl- ||..|..'],
  ['rush hour', 'r-r-uuu uu..||| ||uul-. uu||u.. ||l-|l- r-vvr-. uu||r-u ||r-..|'],
  ['one space', 'r-r-r-u ur-r-v| |ul-u|v u|v.|v| |u|l-|v u|l-r-| |l-l-l-'],
  ['no parking', 'vl-l-uv |u#v.|| v|.|l-v |l-l-#| vul-l-v ||l-..| vul-l-v ||l-..|'],
  ['meter maid', 'vuvuuv |||||| l-l-l- VUVUuv |||||| ||||uv r-r-|| vuvuuv ||||||'],
  ['compact spiral', 'r-r-vv ul-u|| |uv|v. u||u|. |l-|vv ul-.|| |.....'],
  ['the arrow', '...u... ..u|u.. .u|u|u. u|u|u|u |.|.|.| ..uuu.. ..|||..'],
  ['stacked', 'R--r-vu uuL--|| ||l-uv. ur-v||u |r-|..| r-R--vu uuR--|| ||r-u.. ....|..'],
  ['gridlock', 'r-vr-vv u.|u.|| |r-|r-v r-vr-v| u.|u.|v |r-|r-| r-r-r-v uuvuuv| ||||||.'],
  ['last bus', '..uvu.. ..|||.. r-r-r-v r-r-r-| l-L--l- uul-l-v ||l-l-| ..uvu.. ..|||..'],
  ['closing time', 'R--r-vv uL--v|| |ur-|.v U|u.vv| |u|#||V ||r-r-| vR--v.| |l-.|l- l-l-L--'],
  ...parking,
];

// Caves are six units across. Each bin lists its left and right walls,
// which end to pull, then the contents and floor height from top to bottom.
// The order is for hints and the doctor. A few rooms reuse the old hardware.
const gold = 'gold', lava = 'lava', water = 'water', rock = 'rock';
const bin = (x, end, side, ...floors) => ({ x, end, side, floors });
const left = (...f) => bin(.45, 2.35, -1, ...f);
const right = (...f) => bin(3.65, 5.55, 1, ...f);
const middle = (...f) => bin(2, 4, -1, ...f);
const land = m => [[0, 6.6, m - .7, 8], [m + .7, 8, 6, 6.6]];

// A delivery chute, a basin with a removable floor, and the side drain.
const basin = [[0, 3.1, 2, 4.35], [6, 3.1, 4, 4.35], [2, 4.35, 2, 5.5], [4, 4.35, 4, 5.5]];
const plug = [1.4, 5.5, 4.1, 5.5];
const drain = [[2, 2.1, 2, 4.2], [4, 2.1, 4, 3.55], [4, 4.95, 4, 6.25], [4, 6.25, 6, 6.25]];
const valve = [4, 3, 4, 5], ramp = [1.4, 3.95, 4, 4.95];
const pen = [[0, 5.25, 3.3, 5.25], [3.3, 5.25, 3.3, 5.9], [6, 6.65, 2.1, 8], [0, 7.2, .6, 8]];
const gate = [3.3, 5.35, 3.3, 7.65];
const guard = { man: 1.35, beast: 4.65, ground: pen };
const lid = [5.85, 5.25, 3.25, 5.25];

export const caves = [
  ['first pull', 'one'],
  ['hot side', 'two'],
  ['top shelf', 'over'],
  ['both pockets', '10', [left(gold, 16, 2.4), right(gold, 16, 4.2)]],
  ['middle seat', '02', [bin(.45, 1.9, -1, gold, 12, 3), bin(2.25, 3.75, 1, lava, 16, 4.4), bin(4.1, 5.55, 1, gold, 12, 3)]],
  ['loose gravel', '1', [right(rock, 6, 3.8), left(gold, 24, 3.8)], { man: 4.45 }],
  ['the basement', '21', [middle(rock, 6, 2, gold, 24, 3.9)], { pins: [[4.6, 5.45, 1.9, 5.45]], walls: [[2, 3.9, 2, 5.45], [4, 3.9, 4, 5.45]] }],
  ['switchback', '0', [left(gold, 22, 1.85)], { walls: [[0, 2.3, 3.3, 3.75], [6, 4, 2.6, 5.65]], man: 1.65 }],
  ['change tray', '20', [left(gold, 24, 2), right(lava, 18, 2)], { walls: basin, pins: [plug] }],
  ['two stories', '103', [left(gold, 16, 2, null, 0, 4.4), right(lava, 16, 2, gold, 16, 4.4)]],
  ['rinse', '10', [middle(gold, 25, 2.2, water, 30, 4.6)]],
  ['steam', '021', [left(water, 28, 2.1), right(gold, 24, 2.8)], { walls: [[0, 2.7, 2.2, 4.25], [2.2, 4.25, 2.2, 5.35], [4.2, 4.1, 4.2, 5.35], [6, 3.4, 4.2, 4.1]], pins: [[1.65, 5.35, 4.25, 5.35]], fill: [[lava, 2.4, 4.5, 1.6, 12]] }],
  ['cold first', '120', [middle(gold, 26, 2.1, water, 28, 3.8, lava, 12, 5.6)]],
  ['side tap', 'water'],
  ['dry cleaning', '1', [left(water, 30, 2.1, gold, 24, 4.1), right(lava, 28, 3.3)]],
  ['hot sandwich', '1302', [bin(.45, 1.85, -1, gold, 16, 2.1), bin(4.15, 5.55, 1, water, 24, 2.4), bin(2.3, 3.7, -1, gold, 16, 3.7)], { walls: basin, pins: [plug], fill: [[lava, 2.15, 4.5, 1.7, 16]] }],
  ['the reserve', '1023', [right(gold, 14, 2.2), left(water, 24, 1.85, lava, 12, 3.6, gold, 14, 5.25)], { walls: [[6, 2.95, 3, 4.75]] }],
  ['two faucets', '0132', [bin(.45, 1.75, -1, water, 14, 1.9), bin(4.25, 5.55, 1, water, 14, 1.9), middle(gold, 24, 3.1)], { walls: basin, pins: [plug], fill: [[lava, 2.15, 4.5, 1.7, 20]] }],
  ['rain delay', '2', [left(water, 26, 2.4), right(water, 26, 2.4), bin(2.45, 3.55, -1, gold, 18, 4.3)], { walls: [[0, 3.25, 1.8, 4.7], [6, 3.25, 4.2, 4.7]] }],
  ['the drain', 'drain'],
  ['rock slide', '120', [middle(gold, 24, 2.1)], { walls: drain, pins: [valve, ramp], fill: [[rock, 2.2, 2.45, 1.6, 4]] }],
  ['small print', '1', [bin(.45, 1.9, -1, gold, 8, 2.4), bin(2.2, 3.8, 1, gold, 28, 3.7), bin(4.1, 5.55, 1, lava, 14, 2.4)], { walls: [[0, 3.1, 1.95, 3.1], [1.95, 3.1, 1.95, 2.45]] }],
  ['two deposits', '2310', [bin(2, 4, 1, gold, 14, 2.1), bin(.4, 1.7, -1, gold, 14, 2.95)], { walls: drain, pins: [valve, ramp], fill: [[lava, 2.2, 2.6, 1.6, 15]] }],
  ['keep the change', '102', [left(gold, 22, 2), right(gold, 12, 2.6)], { walls: [[0, 2.85, 2.45, 4.2], [6, 3.15, 3.55, 4.2]], pins: [[1.75, 4.2, 3.65, 4.2]] }],
  ['watchdog', 'roast'],
  ['falling rocks', 'beast'],
  ['service door', '012', [right(rock, 5, 2.5), left(gold, 24, 2.6)], { ...guard, ground: [[0, 3, 3.35, 5.1], [3.35, 5.1, 3.35, 5.9], ...pen.slice(2)], pins: [[3.35, 5.2, 3.35, 7.7]] }],
  ['guard duty', '203', [right(rock, 6, 2.25), left(lava, 16, 3.2)], { ...guard, pins: [lid, gate], ground: pen.slice(1), walls: [[3.65, 2.25, 3.65, 5.25], [5.55, 2.25, 5.55, 5.25]], fill: [[gold, 3.8, 3.5, 1.55, 16]] }],
  ['separate checks', '2103', [left(gold, 13, 3.35), right(rock, 6, 2.4, gold, 14, 4.65)], { ...guard, ground: pen.slice(1), pins: [gate] }],
  ['room service', '0', [left(gold, 28, 2.2), right(lava, 16, 2.3, rock, 6, 4.4)], { ...guard, ground: [[3.3, 4.6, 3.3, 5.9], [3.3, 7.6, 6, 7.6], [0, 6.75, .65, 8]], pins: [gate] }],
  ['half a pot', '2013', [left(gold, 14, 2.1), right(gold, 14, 2.3, rock, 6, 4.6)], { ...guard, ground: [[0, 2.8, 2.45, 4.4], ...pen.slice(1)], pins: [gate] }],
  ['bath time', '1230', [right(gold, 24, 2, water, 20, 3.5, rock, 4, 5.25)], { ...guard, pins: [gate] }],
  ['fire exit', '231', [bin(.45, 1.65, -1, lava, 12, 2.85), bin(2, 4, 1, gold, 24, 2.1)], { walls: drain, pins: [valve, ramp], fill: [[rock, 2.2, 2.45, 1.6, 4]] }],
  ['upstairs', '03', [left(gold, 14, 2.3), right(lava, 16, 1.8, rock, 4, 3.6, gold, 14, 5.4)], { walls: [[0, 3.4, 2.65, 4.3]] }],
  ['landslide', '20', [left(gold, 26, 2), right(rock, 6, 2)], { walls: [[0, 2.6, 2.7, 4], [6, 2.6, 3.3, 4]], pins: [[1.7, 4, 3.4, 4]] }],
  ['head office', '1', [bin(.45, 1.8, -1, rock, 4, 2.5), bin(2.25, 3.75, 1, gold, 24, 4), bin(4.2, 5.55, 1, lava, 12, 2.5)], { walls: [[0, 3.15, 2, 4.8], [6, 3.15, 4, 4.8]] }],
  ['backwash', '1230', [left(gold, 22, 2), right(water, 30, 2)], { walls: [...basin.slice(0, 2), [2, 4.35, 2, 5.95], [4, 4.35, 4, 5.95]], pins: [[4.55, 4.4, 1.95, 4.4], [1.45, 5.95, 4, 5.95]], fill: [[lava, 2.2, 4.8, 1.6, 14]] }],
  ['night shift', '21304', [right(gold, 22, 1.95, lava, 10, 3.55, rock, 4, 5.15), left(water, 32, 2.1)], { ...guard, ground: [[0, 2.8, 3.1, 5.4], [3.1, 5.4, 3.1, 6], ...pen.slice(2)], pins: [[3.1, 5.5, 3.1, 7.65]] }],
  ['the deep end', '2301', [bin(.45, 1.75, -1, gold, 16, 2.25), bin(4.25, 5.55, 1, gold, 16, 2.25), middle(water, 28, 2.8)], { walls: [[0, 3, 2, 4.75], [6, 3, 4, 4.75], [2, 4.75, 2, 5.85], [4, 4.75, 4, 5.85]], pins: [[4.6, 5.85, 1.9, 5.85]], fill: [[lava, 2.2, 4.85, 1.6, 15]] }],
  ['closing costs', '423015', [left(gold, 14, 2.45), right(gold, 14, 1.45, water, 20, 2.9, lava, 8, 4.05, rock, 4, 5.55)], { ...guard, ground: [[0, 3.15, 2.4, 4.5], ...pen.slice(1)], pins: [gate] }],
  ...shafts({ bin, left, right, middle, gold, rock, lava, water, basin, plug, drain, valve, ramp, guard, gate, pen }),
];

export function cave(index) {
  const [name, order, bins, extra = {}] = caves[index];
  if (!bins) return order;
  const { man = 3, beast = null, ground = land(man) } = extra;
  const pins = [], walls = [...ground, ...(extra.walls || [])], fill = [...(extra.fill || [])];
  for (const { x, end, side, floors } of bins) {
    const h = floors.at(-1);
    walls.push([x, .25, x, h], [end, .25, end, h]);
    for (let i = 0; i < floors.length; i += 3) {
      const [k, n, y] = floors.slice(i, i + 3);
      pins.push(side < 0 ? [x - .36, y, end + .05, y] : [end + .36, y, x - .05, y]);
      if (n) {
        const w = end - x - .3, d = k === rock ? .55 : .265;
        const rows = Math.ceil(n / Math.max(1, Math.floor(w / (d * 1.01))));
        fill.push([k, x + .15, y - rows * d - .23, w, n]);
      }
    }
  }
  pins.push(...(extra.pins || []));
  return { name, man, beast, pins, solve: [...order].map(Number), fill,
    walls: [...walls, [0, 0, 0, 8], [6, 0, 6, 8], [0, 8, 6, 8]] };
}

// Fling pieces are placed by center x and height of the bottom edge.
// A room is one story (1.44 posts and a .36 roof). Nothing is welded.
const pig = (x, y = 0) => ({ k: 'bank', x, y: -y - .46 });
const box = (k, x, base, w, h) => ({ k, x, y: -base - h / 2, w, h });
const glass = 'pane', wood = 'plank', iron = 'beam';
const crate = (x, y = 0) => box('crate', x, y, .8, .8);
const post = (x, y = 0, k = wood, h = 1.44) => box(k, x, y, .36, h);
const deck = (x, y, w, k = wood) => box(k, x, y, w, .36);
const room = (x, y, legs, roof = wood, inside = true) => [
  post(x - .72, y, legs), post(x + .72, y, legs), deck(x, y + 1.44, 1.8, roof),
  ...(inside ? [pig(x, y)] : []),
];
const pile = (x, count, y = 0) => Array.from({ length: count }, (_, i) => crate(x, y + i * .8));
const pair = (x, y = 0) => [pig(x - .58, y), pig(x + .58, y)];
const pier = (x, y, k, height) => [post(x - .65, y, k, height), post(x + .65, y, k, height)];
export const towers = [
  ['window seat', [...room(8.2, 0, glass, glass)]],
  ['pedestal', [...pile(7.5, 2), pig(7.5, 1.6)]],
  ['in a row', [pig(5.9), pig(8.45)]],
  ['upstairs', [...room(7.85, 0, wood), pig(7.85, 1.8)]],
  ['one long table', [post(5.5, 0, glass), post(8.75), deck(7.125, 1.44, 3.7), ...pair(7.1), pig(7.15, 1.8)]],
  ['out for delivery', [crate(5.4), crate(6.25), crate(7.1), crate(7.95), ...pair(6.7, .8)]],
  ['skylight', [...room(7.85, 0, wood), ...room(7.85, 1.8, glass, glass), crate(7.85, 3.6)]],
  ['the fence', [post(5.25, 0, iron, 1.8), ...pair(7.8)]],
  ['single file', [post(5, 0, glass, 2.5), post(6.1, 0, wood, 2.3), post(7.2, 0, glass, 2), pig(8.6)]],
  ['bookends', [...room(5.75, 0, glass), ...room(8.35, 0, wood), deck(7.05, 1.8, 4.4, iron), pig(7.05, 2.16)]],
  ['walk up', [pig(5), crate(6.45), pig(6.45, .8), ...pile(8.05, 3), pig(8.05, 2.4)]],
  ['ground lease', [...room(7.55, 0, glass, wood, false), ...room(7.55, 1.8, iron), ...pair(7.55, 3.6)]],
  ['the high road', [...pier(7.3, 0, iron, 2.55), deck(7.3, 2.55, 2.35), ...pair(7.3, 2.91), pig(7.3)]],
  ['glass house', [...room(6.1, 0, glass, glass), ...room(8.15, 0, glass, glass), ...room(7.125, 1.8, glass, glass)]],
  ['one left over', [...pile(5.3, 3), pig(5.3, 2.4), ...room(7.95, 0, wood, iron), pig(7.95, 1.8)]],
  ['drawbridge', [crate(5.15), crate(7.8), deck(6.7, .8, 3.7, iron), ...pair(6.5, 1.16), pig(8.98)]],
  ['the penthouse', [...room(8, 0, wood, wood, false), ...room(8, 1.8, glass), ...room(8, 3.6, wood, glass), pig(8, 5.4)]],
  ['carport', [crate(5), crate(8.95), post(5, .8, glass), post(8.95, .8, glass), deck(7, 2.24, 4.35), pig(5.97), pig(7), pig(8.03)]],
  ['split level', [...room(5.8, 0, iron, glass), pig(5.8, 1.8), ...room(8.3, 0, glass), ...room(8.3, 1.8, wood)]],
  ['coin slot', [...pile(5.7, 2), ...pile(8.25, 2), deck(6.975, 1.6, 3.5), pig(7), post(6.3, 1.96, glass, 2), post(7.7, 1.96, glass, 2), pig(7, 1.96)]],
  ['on stilts', [...pier(7, 0, iron, 3.6), deck(7, 3.6, 3.6, iron), pig(5.75, 3.96), pig(8.25, 3.96), crate(7, 3.96)]],
  ['double parked', [...room(6, 0, wood), ...room(8.1, 0, iron, glass), ...room(7.05, 1.8, wood), pig(7.05, 3.6)]],
  ['freight', [...pile(5, 2), ...pile(5.85, 3), ...pile(6.7, 4), pig(8), pig(6.7, 3.2)]],
  ['bandstand', [post(5, 0, glass, 2), post(7, 0, wood, 2), post(9, 0, iron, 2), deck(7, 2, 4.42), pig(6), pig(8), ...pair(7, 2.36)]],
  ['glass elevator', [...room(7.3, 0, glass, glass), ...room(7.3, 1.8, glass, glass), ...room(7.3, 3.6, glass, glass)]],
  ['balcony', [...pier(7.6, 0, wood, 1.8), deck(7.3, 1.8, 3.65, iron), pig(5.95, 2.16), ...room(8, 2.16, glass), pig(7.6)]],
  ['back stairs', [...room(5.7, 0, iron, iron, false), ...room(5.7, 1.8, wood), pig(5.7, 3.6), ...pile(7.4, 2), pig(7.4, 1.6), pig(8.75)]],
  ['the overpass', [post(5, 0, iron, 2.9), post(8.9, 0, iron, 2.9), deck(6.95, 2.9, 4.4), ...room(6.95, 3.26, glass), ...pair(6.95), pig(6.95, 5.06)]],
  ['the showroom', [crate(5.1), crate(6.35), crate(7.6), crate(8.85), ...[5.1, 6.35, 7.6, 8.85].map(x => pig(x, .8))]],
  ['bank holiday', [...room(5.85, 0, glass, iron), ...room(8.25, 0, wood, iron), deck(7.05, 1.8, 4.3, glass), ...room(7.05, 2.16, wood), ...pair(7.05, 3.96)]],
  ...forts({ pig, post, deck, room, pile, pair, pier, glass, wood, iron }),
];

// Wheels. Numbers are clear stretches. Each named section starts where
// the last one ends. The first twelve units and the finish are always flat.
// h = hill, s = change of elevation, j = jump, c = trail of coins.
// Hazards are points on the track, so their approaches can vary independently.
export const routes = [
  ['learner permit', '5 c4 h14/1 13 c3 h13/1.4 12 s14/2 12'],
  ['yard work', '8 rake 18 c4 s14/2 10 rake 12 h15/1.5 12'],
  ['box spring', '8 spring 24 s14/-2 9 spring 21 c4 15'],
  ['rumble strip', '8 h4/.45 h4/.45 h4/.45 18 c5 h5/.6 h5/.6 h5/.6 h5/.6 18 s14/3 10'],
  ['road ends', '10 j2.75 18 h14/1.4 16 j3.25 15'],
  ['green lights', '5 c4 s14/3 5 b14 10 c5 s16/4 8 b16 14'],
  ['piano lessons', '9 weight/4 22 c4 12 weight/11.8 17 s15/3 15 weight/3 10'],
  ['clearance', '7 spring 5 rake 17 h12/1.6 9 spring 5 rake 5 rake 20 j3 11'],
  ['crossing guard', '11 ball 19 c5 s16/2 12 h15/1.6 16 b12 10'],
  ['ski jump', '5 s18/5 6 j4.5 8 s13/-2 8 c4 h20/2.5 20'],
  ['wood shop', '12 saw 19 c5 s14/-2 12 saw 15 h14/1.7 16 saw 16'],
  ['three lanes', '7 j3 8 j3.75 8 j4.5 16 c5 s18/3 12'],
  ['free samples', '10 rake 8 rake 8 rake 8 rake 8 rake 8 rake 15 c6 h16/1.8 17'],
  ['the underpass', '10 s14/4 10 weight/4 15 saw 14 s14/-4 10 c4 h12/1 11 j3.75 13'],
  ['double time', '12 ball 29 ball 22 s12/2 14 c4 h12/1.6 12 s12/2 12'],
  ['cushioned ride', '7 spring 6 saw 18 spring 6 rake 18 spring 6 saw 18 c6 s18/4 14'],
  ['moving day', '10 weight/11.8 19 weight/3 15 j4 13 weight/4 15 c5 10 rake 14 s14/2 12'],
  ['stairwell', '6 s9/2 h4/.55 h4/.55 8 s9/2 h4/.55 h4/.55 9 j4 10 s9/2 h4/.55 h4/.55 12 saw 18'],
  ['detour', '7 b14 6 j4.75 16 h12/2.2 14 ball 18 c6 s16/3 10 j3.75 13'],
  ['road test', '10 rake 14 s14/3 5 j4 12 weight/4 18 ball 20 spring 6 saw 18 j4.75 14'],
  ...roads,
];

// Go openings. x is yours, o is theirs. Leave the two soundcheck
// intersections free and keep every group alive even with the upgrade.
export const gigs = [
  ['corner seat', 'ox... ..... ..... ..... .....'],
  ['a pair', '..oox ..x.. ..... ..... .....'],
  ['get out', '...o.. ..oxo. ...... ...... ...x.. ......'],
  ['the cut', '...... ..xo.. .x..o. .x..o. ..ox.. ......'],
  ['one gap each', 'ox.... ...... ...... ...... .....o .....x'],
  ['balcony', '...... ..o.o. ...... .x.x.. ...... ......'],
  ['diagonals', '...x... ..xoo.. ....... ..oox.. ...x... ....... .......'],
  ['the stairs', '....... ...x... ..x.o.. ..ox... .ox.... .x..... .......'],
  ['sound booth', '....... ..ooo.. ..o.o.. ..ooo.. ..xxx.. ....... .......'],
  ['front row', '...o... ...x... ..xoo.. ox...xo ..oox.. ...x... ...o...'],
  ...openings,
];
