// A space is already mined out. Nothing changes how the drill moves
// or how the battery works. Only spaces in the original plan get scenery.
export const rooms = [
  ['station', ['##...##', '#     #', '       ', '6     7', '==   ==', '23.#.32']],
  ['gallery', ['#..4..#', '.  #  .', '  6#5  ', '   #   ', '9  .  +', '#-...-#']],
  ['vault', ['.#####.', '.#   #.', '.8   8.', '.#   #.', '.#6+6#.', '..#-#..']],
  ['shaft', ['.4   4.', '##   ##', '       ', '6  9  6', '##   ##', '.3   3.']],
];

export function findRoom(best, lift, r) {
  if (!(best >= 15)) return null;
  const roll = r();
  if (roll >= 4 / 48) return null;
  const [name, map] = rooms[Math.floor(roll * 48)];
  return { name, map, top: lift + 14 + Math.floor(r() * 18) };
}

const types = { ' ': 'air', '#': 'rock', '=': 'rock', '.': 'dirt', '+': 'battery', '-': 'minus' };
export function seam(place, row, lamp) {
  const plan = place?.map[row - place.top];
  if (!plan) return null;
  return [...plan].map(c => types[c] ? { k: types[c] } : { k: 'ore', n: Math.min(9, +c + lamp) });
}

export function recess(g, place, row, col, x, y, size, loud) {
  const i = row - place.top;
  if (place.map[i]?.[col] !== ' ') return;
  g.save();
  g.translate(x, y);
  g.scale(size, size);
  const bar = (x,y,w,h,c) => { g.fillStyle = c; g.fillRect(x,y,w,h); };
  const circle = (x,y,r,c) => {
    g.beginPath(); g.arc(x,y,r,0,2*Math.PI); g.fillStyle = c; g.fill();
  };
  const wall = loud ? '#302d30' : '#1c1c1c', rim = loud ? '#9b8462' : '#777';
  const steel = loud ? '#66626a' : '#444', light = loud ? '#f7ce7a' : '#bbb';
  bar(0,0,1.015,1.015,wall);
  if (place.name === 'station') {
    for (let j = 0; j < 3; j++) {
      bar(0,j/3,1,.01,steel);
      bar((j%2 ? .25 : .75),j/3,.012,.33,steel);
    }
    if (i === 1) {
      bar(0,0,1,.16,rim);
      if (col === 3) {
        circle(.5,.52,.384,steel); circle(.5,.52,.32,light);
        bar(.47,.29,.06,.26,wall); bar(.48,.49,.2,.06,wall);
      }
    }
    if ((col === 1 || col === 5) && i < 4) {
      bar(.35,0,.3,1,rim); bar(.55,0,.1,1,steel);
      if (i === 1) bar(.2,.1,.6,.18,rim);
    }
    if (i === 2 && (col === 2 || col === 4)) {
      bar(.48,0,.04,.23,steel);
      bar(.33,.2,.34,.07,rim);
      bar(.37,.27,.26,.05,light);
    }
    if (i === 3) {
      if (col === 2 || col === 4) {
        bar(.12,.07,.76,.2,rim); bar(.08,.32,.84,.08,rim);
        for (const a of [.18,.74]) bar(a,.4,.07,.15,steel);
      }
      for (const a of [.05,.53]) bar(a,.55,.23,.45,steel);
      for (const b of [.61,.86]) bar(0,b,1,.064,rim);
    }
  } else if (place.name === 'gallery') {
    if (i > 1) {
      const water = loud ? '#14556a' : '#383838', foam = loud ? '#7ecace' : '#999';
      bar(0,i === 2 ? .56 : 0,1.02,1.01 - (i === 2 ? .56 : 0),water);
      if (i === 2) bar(0,.55,1,.04,foam);
      else {
        circle(.3,.34,.065,foam); circle(.3,.34,.044,water);
        circle(.46,.18,.03,foam);
      }
    }
  } else if (place.name === 'vault') {
    if (i === 2 && col === 3) {
      circle(.5,.5,.46,rim); circle(.5,.5,.39,wall);
      g.translate(.5,.5);
      for (let j=0;j<6;j++) { g.rotate(Math.PI/3); bar(-.04,0,.08,.41,rim); }
      circle(0,0,.15,light);
    } else {
      for (const b of [.04,.54]) { bar(.04,b,.92,.42,steel); bar(.35,b+.17,.3,.07,rim); }
    }
  } else {
    if (col === 3) {
      for (const a of [.13,.78]) bar(a,0,.09,1,steel);
      for (const b of [.14,.47,.8]) bar(.15,b,.7,.055,rim);
    } else if (col === 2 || col === 4) {
      const a = col === 2 ? .16 : .84;
      bar(a-.045,0,.09,1,steel);
      bar(a-.02,0,.025,1,rim);
      if (i % 2) circle(a,.5,.12,rim);
    } else {
      bar(0,.74,1,.13,steel);
      bar(0,.74,1,.03,rim);
    }
  }
  g.restore();
}
