// Bottom-up silhouettes. No buried holes and no line already complete.
export const footings = [
  ['loading ramp', '3322110000'],
  ['forklift', '2200000220'],
  ['tunnel', '2220022222'],
  ['podium', '0011221100'],
  ['comb', '2020202000'],
  ['the chair', '4111100000'],
  ['pockets', '1100110011'],
  ['skyline', '0123012011'],
];

export function footing(b, shape) {
  if (!shape) return;
  const heights = shape[1];
  for (let x = 0; x < heights.length; x++)
    for (let y = 1; y <= +heights[x]; y++) b[b.length - y * heights.length + x] = 1 + (Math.floor(x / 2) + y) % 7;
}

// Levels 2 to 9. The colors cycle together. Each layout has exactly
// as many germs as the random bottle it replaces.
export const bottles = [
  ['check mark', '......2. .....2.. 0...1... .0.1.... ..0.....'],
  ['night shift', '0......2 .0....2. ..0..2.. ...11... ....1...'],
  ['bookends', '1......0 1......0 2......1 2......1 00....2.'],
  ['steps', '......22 ....110. ..001... 221..... 02......'],
  ['bullseye', '..121... .0...2.. .1.2.0.. .0...2.. ..121... ...00...'],
  ['two piers', '.1....0. .2....1. .02..12. .21..00. .00..22. ...0....'],
  ['hourglass', '001.122. .2...1.. ..2.1... ...0.... ..1.2... .1...2.. 22...00.'],
  ['teeth', '.2.0.1.2 .1.2.0.1 .1.0.2.1 .0.1.0.2 ..11220.'],
];

export function culture(b, shape, shift) {
  const cells = shape[1].replaceAll(' ', '');
  for (let i = 0; i < cells.length; i++) if (cells[i] !== '.') b[b.length - cells.length + i] = { c: (+cells[i] + shift) % 3, germ: true };
  return b;
}

// Small groups of tables. Positions count out from the middle aisle.
// Keep the whole starting row and all four wraparound edges clear.
export const furniture = [
  ['booths', [[-3,-3,2,1],[1,-3,2,1],[-3,3,2,1],[1,3,2,1]]],
  ['aisles', [[-2,-4,1,3],[1,2,1,3]]],
  ['banquet', [[-3,-2,5,1],[-1,2,4,1]]],
  ['four top', [[-2,-4,2,2],[0,3,2,2]]],
  ['elbows', [[-3,-3,3,1],[-3,-2,1,1],[0,3,3,1],[2,2,1,1]]],
  ['bar stools', [[-3,-2,1,1],[0,-2,1,1],[2,-2,1,1],[-2,2,1,1],[1,2,1,1]]],
];

export function tables(shape, cols, rows) {
  const seats = new Set();
  if (shape && cols >= 8 && rows >= 10) for (const [x,y,w,h] of shape[1])
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) {
      const a = (cols >> 1) + x + i, b = (rows >> 1) + y + j;
      if (a > 0 && a < cols - 1 && b > 0 && b < rows - 1) seats.add(a + b * cols);
    }
  return seats;
}

export function drawTables(g, seats, ox, oy, cell, cols, loud) {
  if (!seats.size) return;
  g.save();
  g.translate(ox, oy);
  g.scale(cell, cell);
  g.lineWidth = .045;
  g.strokeStyle = loud ? '#f9e2b9' : '#aaa';
  for (const i of seats) {
    const x = i % cols, y = Math.floor(i / cols);
    g.fillStyle = loud ? '#402e27' : '#222';
    g.beginPath();
    g.roundRect(x+.04, y+.08, .92, .87, .12);
    g.fill();
    g.stroke();
    g.fillStyle = loud ? '#906342' : '#555';
    g.beginPath();
    g.roundRect(x+.11, y+.14, .78, .62, .07);
    g.fill();
    g.fillStyle = loud ? "#dcaf85" : "#aaa";
    for (const a of [.21,.79]) for (const b of [.25,.65]) g.fillRect(x+a-.035,y+b-.035,.07,.07);
  }
  g.restore();
}

// How the newest story slides on its bearings before the next one
// lands. The pattern always comes back to center on a perfect build.
export const setbacks = [
  ['fire escape', '>>>.<<<.'],
  ['bay windows', '>.<.<.>.'],
  ['zigzag', '><><<>'],
  ['clock tower', '....>>..<<'],
  ['stairwell', '>.>.>.<<<'],
];
export function slideFloor(style, high, w) {
  if (!style || high < 5) return 0;
  const line = style[1], step = line[(high - 5) % line.length];
  return Math.min(19, w * .12) * (step === '>' ? 1 : step === '<' ? -1 : 0);
}
