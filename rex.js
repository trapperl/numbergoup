// A pair of square cells per camera, far side first. Offsets and span are
// in shares of the *wearer's* sprite, projected by tools/blender/themes/rexfit.py.
import { pic, want, DIP_ORDER } from './art.js';
import { look } from './look.js';

const views = {
  ghoul: [0, 0.166731, -0.279960, 0.360250],
  beast: [1, 0.143503, -0.235216, 0.516624],
  rest: [2, 0.265625, -0.112942, 0.503187],
  man0: [3, 0.313263, -0.294993, 0.235308],
  mans: [4, 0.313263, 0.006424, 0.266418],
  k_bird: [5, 0.206244, -0.054675, 0.281450],
  bird: [6, 0.180345, -0.033727, 0.423454],
  run0: [7, 0.267429, -0.384723, 0.205069],
  bass: [8, .118, -.127, .88],
  side: [8, .038, -.089, 1],
  manw: [3, 0.313263, -0.383139, 0.235308],
  beast1: [1, 0.143503, -0.234889, 0.516624],
};

// Most wardrobes share a right-facing bird between flap and fling.
// Fit the profile to its head, independently of wings and tail.
const birds = {
  fish: [8, .178, -.066, .81], art: [8, .237, -.202, .402],
  study: [8, .13, -.142, .87], bit: [8, .14, -.12, .925],
  rave: [8, .183, -.219, .49], synth: [8, .191, -.365, .31],
  biz: [8, .14, -.192, .72], drift: [8, .03, -.143, .93],
  mini: [8, .183, -.142, .646],
};

// Each call paints the wearer exactly once. Return true if that also
// takes care of the hat. Never flash the frontal skull while loading.
export function profile(g, worn, view, x, y, size, draw, tilt = 0, facing = 1) {
  if (worn.hat !== 'rex' || !view) { draw(); return false; }
  const file = DIP_ORDER.includes(worn.dip) ? 'rex_side_' + worn.dip : worn.hd?.hat ? 'hd/rex_side' : 'rex_side';
  const sheet = want(file) ? pic(file) : want('rex_side') && pic('rex_side');
  if (!sheet) { draw(); return true; }
  let fit = views[view];
  if (view === 'flap' || view === 'fling') {
    if (look.theme === 'dino') fit = view === 'flap' ? views.k_bird : views.bird;
    else if (view === 'fling' && !look.theme) fit = [8, .042, -.345, .52];
    else if (view === 'fling' && look.theme === 'study') fit = [8, .02, -.325, .52];
    else fit = birds[look.theme] || [8, .03, -.13, 1.15];
  }
  const [i, dx, dy, scale] = fit, cell = sheet.width / 6, width = size * scale;
  function layer(side) {
    g.save(); g.translate(x, y); g.rotate(tilt); g.scale(facing, 1);
    g.drawImage(sheet, (i % 3 * 2 + side) * cell, Math.floor(i / 3) * cell, cell, cell,
      size * dx - width / 2, size * dy - width / 2, width, width);
    g.restore();
  }
  layer(0);
  draw();
  layer(1);
  return true;
}
