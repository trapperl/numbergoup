// A gate train and the giant that goes with it. A dot leaves a lane
// open, a minus has room to dodge, numbers are multiples of a blue gate.
// Each giant covers the same ground in a full cycle of four beats.
export const marches = [
  ['double time', '11.21.-.11', [1.7,.3,1.7,.3]],
  ['long weekend', '3..3..-.11', [.1,.1,1.9,1.9]],
  ['stagger', '1.-.12.211', [1.5,.4,.6,1.5]],
  ['the toll', '1111.-.4..', [.45,.6,.95,2]],
  ['rush', '2.-.2.-.22', [1.9,1.4,.6,.1]],
  ['sevens', '7...-.1...', [0,0,0,4]],
];

export function formation(wave, rare) {
  if (rare && wave === 2) return marches.at(-1);
  if (wave < 2 || wave % 4 === 0) return;
  return marches[(wave - 2) % (marches.length - 1)];
}

export function advance(b, march, elapsed) {
  if (!march) return 1;
  const beat = Math.floor(elapsed / .7) % 4;
  // A slow step across the lane before the charge.
  b.x = .28 * Math.sin(elapsed * Math.PI / 1.4 + (march[2][0] > 1 ? Math.PI : 0));
  return march[2][beat];
}
