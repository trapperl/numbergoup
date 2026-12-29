// The videos in the feed. Each is dealt fresh every time it comes round: `make` picks what is in it and gives back how to draw it, `t` seconds in.
import { want, pic as picture } from './art.js';
import { deck } from './words.js';

const TAU = Math.PI * 2, FACE = '"Archivo", Arial, sans-serif', FAT = '"Lilita One", "Archivo", Arial, sans-serif';
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = u => { u = clamp(u); return u * u * (3 - 2 * u); }, pop = u => { u = clamp(u); return u === 1 ? 1 : 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2; };
const shuffle = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const LARGER = { car_red0: 1.75, bus0: 1.2, hall: 1.7, rubble: 2.3, o_house: 1.25 };      // these have air round them
// A picture, or a plain ball until it is here.
function pic(g, name, x, y, size, turn = 0, sx = 1, sy = 1) {
  if (!(size > 0)) return; size *= LARGER[name] || 1; g.save(); g.translate(x, y); if (turn) g.rotate(turn); g.scale(sx, sy);
  if (want(name)) g.drawImage(picture(name), -size / 2, -size / 2, size, size); else { g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.arc(0, 0, size * 0.32, 0, TAU); g.fill(); } g.restore();
}
const sky = (g, w, h, a, b) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, a); s.addColorStop(1, b); g.fillStyle = s; g.fillRect(0, 0, w, h); };
function rows(g, text, wide) { const out = []; let line = ''; for (const word of String(text).split(' ')) { const next = line ? line + ' ' + word : word; if (line && g.measureText(next).width > wide) { out.push(line); line = word; } else line = next; } out.push(line); return out; }
// Words on top of the video, the way they do it: white, thick black edge. `y` is the middle of the block.
function words(g, w, text, y, size, { x = w / 2, wide = w * 0.88, color = '#fff', edge = '#000', font = FACE, weight = 800, grow = 1 } = {}) {
  g.save(); g.font = `${weight} ${size}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; const l = rows(g, text, wide); g.translate(x, y); g.scale(grow, grow);
  l.forEach((s, i) => { const at = (i - (l.length - 1) / 2) * size * 1.15; if (edge) { g.lineWidth = size * 0.26; g.strokeStyle = edge; g.strokeText(s, 0, at, wide); } g.fillStyle = color; g.fillText(s, 0, at, wide); }); g.restore();
}
const unit = (w, h) => Math.min(w, h * 0.72), type = (w, h) => clamp(unit(w, h) * 0.076, 13, 30);
const box = (g, x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const PETS = ['pet_cat', 'pet_duck', 'pet_snail', 'pet_ghost', 'pet_rock', 'pet_clip'], floor = (g, w, h, y, c) => { g.fillStyle = c; g.fillRect(0, y, w, h - y); };

const STORIES = deck([
  [['are you up'], ['always', 1], ['no i mean the number'], ['also up', 1], ['we should see other numbers'], ['how high', 1]],
  [['did you eat my sandwich'], ['define my', 1], ['it had my name on it'], ['your name is ham?', 1], ['yes'], ['that explains a lot of my calls', 1]],
  [['this is your landlord'], ['i own this house', 1], ['this is your house'], ['oh. hi', 1], ['you left the oven on'], ['i thought you liked it warm', 1]],
  [['your package is here'], ['i did not order anything', 1], ['it is asking for you'], ['asking?', 1], ['it knows your middle name'], ['leave it with the neighbor', 1]],
  [['happy birthday!!'], ['who is this', 1], ['your dentist'], ['aw', 1], ['you are 9 years overdue'], ['new phone who dis', 1]],
  [['i am outside'], ['outside what', 1], ['just generally'], ['how is it', 1], ['big. no menu'], ['come back in', 1]],
  [['mom said it is my turn'], ['your turn on what', 1], ['the family brain cell'], ['i had it all morning', 1], ['and?'], ['i made toast', 1]],
  [['we need to talk'], ['we are talking', 1], ['ok good'], ['good talk', 1], ['same time next year?'], ['i will move some things', 1]],
]);
const HACKS = deck([
  ['never lose a sock again', ['pet_rock', 'step 1: get a rock'], ['pet_rock', 'step 2: rocks do not wear socks'], ['pet_rock', 'step 3: be more like the rock']],
  ['how to open a crate', ['crate', 'step 1: find the lid'], ['crate', 'step 2: there is no lid'], ['bomb', 'step 3:']],
  ['peel an orange in seconds', ['orange', 'step 1: have an orange'], ['orange_h', 'step 2: have half an orange'], ['lemon_h', 'step 3: this is a lemon. start over']],
  ['free rent, legally', ['o_house', 'step 1: a house'], ['pet_snail', 'step 2: be a snail'], ['pet_snail', 'step 3: that was all of it']],
  ['get rid of a headache', ['h_call', 'step 1: take off the headset'], ['h_call', 'step 2: he will not take it off'], ['h_call', 'step 3: he is on until six']],
  ['turn 1 into 9', ['g1', 'step 1: a one'], ['g5', 'step 2: wait'], ['g9', 'step 3: that is called friday']],
  ['save water', ['pet_duck', 'step 1: remove the duck'], ['pet_duck', 'step 2: the duck disagrees'], ['pet_duck', 'step 3: it is his water now']],
  ['a cheaper parking space', ['car_red0', 'step 1: a car'], ['hat_cone', 'step 2: a cone'], ['hat_cone', 'step 3: sell the car. keep the cone']],
  ['make any food fancy', ['egg', 'step 1: an egg'], ['hat_top', 'step 2: a hat'], ['egg', 'step 3: forty dollars']],
]);
const MEALS = deck([
  [['pizza', 'one pizza'], ['donut', 'one donut'], ['lemon', 'a lemon, for health'], 'cookie', 'and that is how you make a cookie'],
  [['egg', 'an egg'], ['pet_duck', 'whose egg? his. he is helping'], ['hat_chef', 'the hat goes in whole'], 'pizza', 'pizza. nobody knows why'],
  [['melon', 'one melon'], ['melon_h', 'less melon'], ['bomb', 'a pinch of this'], 'rubble', 'season to taste'],
  [['coco', 'a coconut'], ['record', 'something smooth'], ['gcoin', 'about nine dollars'], 'coco_h', 'half a coconut. serves half'],
  [['g2', 'two'], ['g2', 'two more'], ['g7', 'seven, by accident'], 'g4', 'still four. trust the recipe'],
  [['apple', 'an apple'], ['apple', 'keep adding apples'], ['h_intern', 'not him'], 'apple', 'apple'],
]);
const TIERS = deck([
  ['ranking hats', ['hat_top', 'hat_chef', 'hat_party', 'hat_cowboy', 'hat_cone'], ['formal. up', 'tall. up', 'pointy. up', 'wide, but up', 'not a hat. up anyway']],
  ['ranking food', ['donut', 'pizza', 'egg', 'cookie', 'kiwi'], ['hole. up', 'round. up', 'flat. up', 'conflict of interest. up', 'fuzzy. up']],
  ['ranking my coworkers', ['h_intern', 'pet_clip', 'h_call', 'pet_rock', 'pet_ghost'], ['tries. up', 'too helpful. up', 'loud. up', 'carried the team. up', 'left in march. up']],
  ['ranking the numbers', ['g3', 'g7', 'g1', 'g9', 'g5'], ['fine. up', 'lucky. up', 'lonely. up', 'show-off. up', 'right in the middle. up']],
]);
const PODS = deck([
  ['nobody is talking about this', 'what if down', 'is just up', 'for the floor'], ['i stopped drinking water', 'and started eating it', 'it is called soup', 'you are welcome'],
  ['95 percent of people', 'are most people', 'let that sink in', 'let the sink in', 'it is cold out there'], ['sleep is just', 'a free trial', 'of the ceiling'],
  ['money cannot buy happiness', 'but have you tried', 'more of it', 'for me'], ['a chair', 'is a table', 'that believes in you'],
  ['i wake up at 4', 'so i can be tired', 'before everybody else'], ['your phone', 'has never once', 'looked up from you'], ['every email', 'is a letter', 'that gave up'],
]);
const GLOW = deck([['pet_rock', 'hat_crown', 'day 1', 'day 90', 'he bought a crown'], ['orange', 'orange_h', 'before the gym', 'after the gym', 'down 50 percent'], ['car_red0', 'bus0', 'before', 'after', 'he found people who support him'], ['rubble', 'hall', 'before', 'after', 'one coat of paint'], ['crate', 'crate', 'before', 'after', 'it is about how the crate feels'], ['egg', 'pet_duck', 'monday', 'friday', 'we are not supposed to know that']]);
const DROPS = deck([['egg', 'an egg'], ['pet_rock', 'a rock'], ['melon', 'a melon'], ['donut', 'a donut'], ['pig', 'the savings'], ['pet_cat', 'a cat (he agreed)'], ['g9', 'a nine']]);
const WILD = deck([
  ['bus0', ['here we see the bus', 'it is late. it is always late', 'soon, three will arrive at once', 'nature is not on a schedule']], ['car_red0', ['a young car, alone', 'it has smelled a parking space', 'the space is for permit holders', 'the herd moves on']],
  ['h_intern', ['the intern, in the wild', 'he has not seen the sun since may', 'listen. that is his call', '"no worries if not"']], ['h_call', ['a manager. do not make eye contact', 'he circles back', 'he always circles back']], ['train0', ['a train, far from home', 'nobody has told it', 'we will not interfere']],
]);
const DAYS = deck([
  [['4:00', 'i wake up'], ['4:01', 'i wake up the ice'], ['4:15', 'i journal: "tired"'], ['5:00', 'i thank my number'], ['5:30', 'i own a boat'], ['9:00', 'nap until friday']],
  [['7:00', 'alarm'], ['7:05', 'alarm 2: the sequel'], ['7:40', 'i am a morning person now'], ['7:41', 'that is over'], ['8:59', 'i work from home'], ['9:00', 'i am home']],
  [['6:00', 'cold shower'], ['6:01', 'warm shower'], ['7:00', 'a green drink'], ['7:02', 'it was paint'], ['8:00', 'emails'], ['8:01', 'more paint']],
]);
const SKIES = deck([[['mon', 'up'], ['tue', 'up'], ['wed', 'up, later up'], ['thu', 'ducks'], ['fri', 'up']], [['tonight', 'dark'], ['sat', 'light, eventually'], ['sun', 'sun'], ['mon', 'no'], ['tue', 'up']], [['north', 'up'], ['south', 'also up'], ['east', 'wind (mine)'], ['west', 'a western'], ['you', 'indoors']]]);
const DRAW = deck([['cookie', 'a cookie'], ['pet_cat', 'a cat'], ['bus0', 'a bus'], ['hall', 'a castle'], ['beast', 'your boss']]);
const LINES = { soap: ['the thin one was my favorite', 'my dog left the room', 'that soap had a family'], press: ['it did nothing wrong', 'do my car', 'he was two weeks from retirement'], marbles: ['the blue one is cheating', 'i am the green one', 'i bet the house on yellow'] };
export { LINES };

export const CLIPS = {
  story: { cap: ['part 1 of 94', 'part 2 is on my other account', 'read by a robot. written by a worse one'], says: ['he should leave her', 'i was watching the bottom one', 'fake. my landlord never texts', 'part 41 where'], make() {
    const talk = STORIES(), lane = shuffle([0, 1, 2]);
    return (g, w, h, t) => {
      const m = h * 0.54, s = type(w, h) * 0.86, n = Math.min(talk.length, Math.floor(t % 17 / 2) + 1); g.fillStyle = '#f3f4f8'; g.fillRect(0, 0, w, m); g.font = `600 ${s}px ${FACE}`; let y = m - s * 0.9;
      for (let i = n - 1; i >= 0 && y > 0; i--) { const [text, me] = talk[i], l = rows(g, text, w * 0.6), bw = Math.max(...l.map(x => g.measureText(x).width)) + s * 1.4, bh = l.length * s * 1.2 + s * 0.8, x = me ? w - bw - 10 : 10; y -= bh; box(g, x, y, bw, bh, s * 0.8, me ? '#2f7bff' : '#dcdfe8'); g.fillStyle = me ? '#fff' : '#14161c'; g.textAlign = 'left'; g.textBaseline = 'middle'; l.forEach((q, k) => g.fillText(q, x + s * 0.7, y + s + k * s * 1.2)); y -= s * 0.5; }
      // Underneath, so that you do not have to think: somebody running.
      g.save(); g.beginPath(); g.rect(0, m, w, h - m); g.clip(); g.translate(0, m); const H = h - m, far = H * 0.2, at = (l, z) => [w / 2 + (l - 1) * w * 0.3 * (0.12 + z), far + (H - far) * z]; sky(g, w, far + 1, '#3aa0f2', '#c9ecff'); g.fillStyle = '#a5623a'; g.fillRect(0, far, w, H);
      g.fillStyle = '#6d5548'; g.beginPath(); g.moveTo(w * 0.44, far); g.lineTo(w * 0.56, far); g.lineTo(w * 1.15, H); g.lineTo(-w * 0.15, H); g.fill(); g.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 9; i++) { const z = ((i / 9 + t * 0.55) % 1) ** 2; g.fillRect(w / 2 - w * 0.58 * (0.1 + z), far + (H - far) * z, w * 1.16 * (0.1 + z), 1 + 7 * z); }
      const beat = t * 0.45, k = Math.floor(beat), at0 = lane[k % 3], to = lane[(k + 1) % 3], move = ease((beat - k - 0.55) / 0.25), me = at0 + (to - at0) * move, z = ((beat - k) ** 2) * 1.35; if (z > 0.01 && z < 1.3) { const block = [0, 1, 2].find(l => l !== to), [x, yy] = at(block === at0 ? at0 : block, z); pic(g, 'train' + k % 3, x, yy - H * 0.2 * z, H * 0.75 * (0.08 + z)); }
      const [x, yy] = at(me, 0.72); pic(g, 'run' + Math.floor(t * 9) % 4, x, yy - H * 0.06, H * 0.5); g.restore(); g.fillStyle = '#fff'; g.fillRect(0, m - 1, w, 2);
    };
  } },
  hack: { cap: ['doctors hate this. so do carpenters', 'number 3 will be number 3', 'why did nobody tell me'], says: ['tried it. in hospital', 'step 2 changed me', 'this is just a rock', 'my mom does this'], make() {
    const [name, ...steps] = HACKS();
    return (g, w, h, t) => { const u = t % 11.5, i = Math.min(3, Math.floor(u / 2.6)), v = u - i * 2.6, s = type(w, h), m = unit(w, h); sky(g, w, h, ['#ff9a3c', '#ff6fa3', '#37c6b4', '#6a5cff'][i], '#fff1d6'); floor(g, w, h, h * 0.72, '#e8c9a0');
      if (!i) { pic(g, 'man_win', w / 2, h * 0.6, m * 0.75, Math.sin(t * 5) * 0.06); words(g, w, 'LIFE HACK', h * 0.13, s * 1.5, { font: FAT, weight: 400, color: '#ffe600' }); words(g, w, name, h * 0.29, s, { grow: pop(v * 3) }); return; }
      const [img, line] = steps[i - 1]; pic(g, img, w / 2, h * 0.55, m * 0.66 * pop(v * 3), Math.sin(t * 3) * 0.05); if (img === 'bomb' && v > 1.7) { g.fillStyle = `rgba(255,255,255,${clamp((v - 1.7) * 3)})`; g.fillRect(0, 0, w, h); } words(g, w, line, h * 0.17, s, { grow: pop(v * 4) }); };
  } },
  unbox: { cap: ['unboxing (gone small)', 'not sponsored by box', 'i have been here since tuesday'], says: ['is it a box', 'i bet it is a box', 'IT IS A BOX', 'returned mine. it was full'], make() {
    const last = deck(['pet_duck', 'gcoin', 'pet_mini', 'egg', 'g1'])();
    return (g, w, h, t) => { const u = t % 13, n = Math.floor(u / 2), v = u / 2 - n, s = type(w, h), m = unit(w, h); sky(g, w, h, '#c9d9ff', '#f4f0ff'); floor(g, w, h, h * 0.74, '#b98a5c'); const end = n >= 5, size = m * (0.8 - Math.min(n, 5) * 0.13), y = h * 0.74 - size * 0.4;
      if (!end) { const lift = ease((v - 0.55) / 0.35), shake = v < 0.5 ? Math.sin(t * 40) * 0.03 * v : 0; if (lift) pic(g, 'crate', w / 2, h * 0.74 - (size - m * 0.13) * 0.4, size - m * 0.13); g.globalAlpha = 1 - lift; pic(g, 'crate', w / 2, y - lift * h * 0.35, size * (1 + lift * 0.2), shake + lift * 0.4); g.globalAlpha = 1; }
      else pic(g, last, w / 2, h * 0.7, m * 0.16 * pop((u - 10) * 2));
      words(g, w, end ? (u > 11.3 ? 'the box said it was bigger' : 'oh') : ['so this came today', 'ok. smaller box', 'love the attention to box', 'they really thought about box', 'this is the one'][n], h * 0.16, s); };
  } },
  tier: { cap: ['i will not be taking questions', 'this took me a year', 'objectively correct'], says: ['wrong', 'finally somebody said it', 'the fourth one is a crime', 'you forgot down'], make() {
    const [name, all, why] = TIERS();
    return (g, w, h, t) => { const u = t % 13, n = Math.floor(u / 2.4), v = u / 2.4 - n, s = type(w, h); g.fillStyle = '#17181f'; g.fillRect(0, 0, w, h); words(g, w, name, h * 0.07, s, { edge: '' }); const top = h * 0.14, rh = h * 0.115, lw = rh * 1.25, tiers = [['UP', '#ff7f7f'], ['ok', '#ffbf7f'], ['hm', '#ffff7f'], ['no', '#7fff9f']];
      tiers.forEach(([k, c], i) => { box(g, 6, top + i * rh, lw - 3, rh - 3, 4, c); words(g, w, k, top + (i + 0.47) * rh, s, { x: 6 + lw / 2, edge: '', color: '#15161c' }); box(g, 6 + lw, top + i * rh, w - lw - 12, rh - 3, 4, '#262833'); }); const slot = (w - lw - 14) / 5, spot = i => [8 + lw + slot * (i + 0.5), top + rh * 0.47], size = Math.min(slot, rh) * 0.98;
      for (let i = 0; i < Math.min(n, 5); i++) pic(g, all[i], ...spot(i), size); if (n < 5) { const from = [w / 2, h * 0.76], [x, y] = spot(n), q = ease((v - 0.62) / 0.25), hover = v < 0.6 ? Math.sin(v * 9) : 0, big = unit(w, h) * 0.42; pic(g, all[n], from[0] + (x - from[0]) * q, from[1] + (y - from[1]) * q - hover * h * 0.04, big + (size - big) * q); if (v > 0.25) words(g, w, why[n], h * 0.94, s * 0.95); } else words(g, w, 'and that is everybody', h * 0.78, s); };
  } },
  cook: { cap: ['3 ingredients. 1 of them legal', 'dinner in 9 seconds', 'save this so you can forget it'], says: ['no salt??', 'my kids will eat it if it is not this', 'you can taste the video', 'i made this and it made me'], make() {
    const all = MEALS(), out = all[3], line = all[4];
    return (g, w, h, t) => { const u = t % 12, i = Math.floor(u / 2.2), v = u / 2.2 - i, s = type(w, h), m = unit(w, h), bx = w / 2, by = h * 0.72; sky(g, w, h, '#ffe7c2', '#ffd09a'); floor(g, w, h, h * 0.78, '#8e5b3a'); const mix = i === 3, done = i > 3;
      const wob = mix ? Math.sin(t * 45) * 0.05 : i < 3 && v > 0.5 && v < 0.68 ? Math.sin(v * 90) * 0.03 : 0, rim = -m * 0.12, R = m * 0.36, r = m * 0.085, REST = [[-0.14, -0.16, -0.5], [0.14, -0.17, 0.45], [0, -0.25, 0.1]];
      g.save(); g.translate(bx, by); g.rotate(wob); const deep = g.createLinearGradient(0, rim - r, 0, rim + r); deep.addColorStop(0, '#1f4e80'); deep.addColorStop(1, '#4f8dc9'); g.fillStyle = deep; g.beginPath(); g.ellipse(0, rim, R, r, 0, 0, TAU); g.fill();
      // Behind the front of the bowl and in front of the back of it: in the bowl.
      if (!done) for (let k = 0; k <= Math.min(i, 2); k++) { const [x, y, a] = REST[k], f = k < i ? 1 : clamp((v - 0.32) / 0.18) ** 2, jig = mix ? Math.sin(t * 38 + k * 2) * m * 0.02 : 0; pic(g, all[k][0], x * m * f + jig, (y * f + (h * 0.36 - by) / m * (1 - f)) * m + jig, m * (0.42 - 0.06 * f) * (k < i ? 1 : pop(v * 5)), k < i ? a : f === 1 ? a : v * 2 * (1 - f) + a * f); }
      if (mix) for (let k = 0; k < 14; k++) { const a = k * 2.4 + t * 9, q = (k / 14 + t * 1.7) % 1; g.fillStyle = ['#ff5fa2', '#ffd23f', '#7be04a'][k % 3]; g.beginPath(); g.arc(Math.cos(a) * m * 0.25 * (0.4 + q), rim - q * m * 0.5, m * 0.025, 0, TAU); g.fill(); }
      if (done) { const q = pop((u - 8.8) * 2.5); pic(g, out, 0, -m * 0.19 * q, m * 0.5 * q, Math.sin(t * 2) * 0.05); }
      const side = g.createLinearGradient(-R, 0, R, 0); side.addColorStop(0, '#5b9ad8'); side.addColorStop(0.3, '#4585c6'); side.addColorStop(1, '#28598c'); g.fillStyle = side; g.beginPath(); g.moveTo(-R, rim); g.bezierCurveTo(-R * 0.9, m * 0.22, R * 0.9, m * 0.22, R, rim); g.ellipse(0, rim, R, r, 0, 0, Math.PI); g.fill();
      g.strokeStyle = '#a9d0f2'; g.lineWidth = m * 0.014; g.beginPath(); g.ellipse(0, rim, R, r, 0, 0, Math.PI); g.stroke(); g.restore();
      words(g, w, i < 3 ? all[i][1] : mix ? 'mix until it stops asking' : line, h * 0.12, s); };
  } },
  race: { cap: ['the snail has trained for this', 'live from the kitchen floor', 'they do this for free'], says: ['RIGGED', 'my rent is on the duck', 'the rock is pacing himself', 'snail in the lead i am crying'], make() {
    const who = shuffle(PETS).slice(0, 5); if (!who.includes('pet_snail')) who[2] = 'pet_snail'; const speed = who.map(p => p === 'pet_snail' ? 0.95 : p === 'pet_rock' ? 0 : 0.6 + Math.random() * 0.2), call = ['and they are off', 'the rock has not moved', 'the leader has stopped to think', 'here comes the snail', 'HERE COMES THE SNAIL', 'photo finish: it is a nice photo'];
    if (!who.includes('pet_rock')) call[1] = 'somebody has gone the wrong way';
    return (g, w, h, t) => { const u = Math.min(1, t % 14 / 11), s = type(w, h), top = h * 0.2, rh = h * 0.75 / 5; g.fillStyle = '#2f9e52'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8553d'; g.fillRect(0, top, w, rh * 5); g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 6; i++) g.fillRect(0, top + i * rh - 1, w, 2); for (let i = 0; i < 20; i++) { g.fillStyle = i % 2 ? '#111' : '#fff'; g.fillRect(w * 0.87, top + i * rh / 4, w * 0.03, rh / 4); g.fillStyle = i % 2 ? '#fff' : '#111'; g.fillRect(w * 0.9, top + i * rh / 4, w * 0.03, rh / 4); }
      who.forEach((p, i) => { const q = p === 'pet_snail' ? u ** 2.6 * speed[i] : speed[i] * Math.min(0.72, u * 1.6 + Math.sin(u * 9 + i) * 0.05 * u) * 1.1, size = Math.min(rh * 1.05, w * 0.24); pic(g, p, w * 0.1 + q * w * 0.82, top + (i + 0.45) * rh - Math.abs(Math.sin(t * 7 + i)) * (p === 'pet_rock' || p === 'pet_snail' ? 0 : rh * 0.12), size, 0, p === 'pet_clip' ? 1 : p === 'pet_cat' ? 1 : 1); }); words(g, w, call[Math.min(5, Math.floor(u * 5.01))], h * 0.09, s); };
  } },
  pod: { cap: ['episode 611', 'he said what we were all not thinking', 'clip from a 4 hour conversation'], says: ['let him cook', 'he has never been wrong because he has never said anything', 'subscribed to the other guy', 'deep. like a hole'], make() {
    const l = PODS(), [a, b] = shuffle(['pet_rock', 'pet_duck', 'pet_ghost', 'man', 'beast', 'pet_cat', 'troop']);
    return (g, w, h, t) => { const each = 1.7, u = t % (each * l.length + 2.2), i = Math.floor(u / each), s = type(w, h) * 1.12, m = unit(w, h), on = i < l.length; sky(g, w, h, '#2a1c3a', '#0f0a18'); g.fillStyle = 'rgba(255,80,160,.5)'; g.fillRect(w * 0.12, h * 0.1, w * 0.3, 4); g.fillStyle = 'rgba(80,200,255,.5)'; g.fillRect(w * 0.6, h * 0.2, w * 0.28, 4);
      const talk = on ? Math.abs(Math.sin(t * 12)) * 0.05 : 0; pic(g, a, w * 0.29, h * 0.4, m * 0.5, 0, 1 - talk, 1 + talk); pic(g, b, w * 0.72, h * 0.42 + (on ? 0 : Math.abs(Math.sin(t * 5)) * -6), m * 0.44, !on || i % 2 ? Math.sin(t * 6) * 0.05 : 0); g.fillStyle = '#4a2f22'; g.fillRect(0, h * 0.58, w, h * 0.42);
      for (const x of [0.4, 0.6]) { g.strokeStyle = '#0c0c10'; g.lineWidth = 4; g.beginPath(); g.moveTo(w * x, h * 0.6); g.lineTo(w * x, h * 0.48); g.stroke(); box(g, w * x - m * 0.035, h * 0.4, m * 0.07, m * 0.13, m * 0.035, '#23232b'); }
      if (on) { const ws = l[i].split(' '), k = Math.min(ws.length - 1, Math.floor((u / each - i) * ws.length * 1.15)); words(g, w, l[i], h * 0.74, s, { color: '#fff' }); words(g, w, ws[k], h * 0.9, s * 1.3, { color: '#ffe600', font: FAT, weight: 400 }); } else words(g, w, 'wow', h * 0.76, s * 1.5, { font: FAT, weight: 400 }); };
  } },
  glow: { cap: ['do not give up on yourself', 'nobody believed in him. nobody was asked', 'swipe for the before before'], says: ['what is his skincare', 'he had that in him the whole time', 'i liked the first one', 'need this for my couch'], make() {
    const [a, b, la, lb, line] = GLOW(), over = b === 'hat_crown';
    return (g, w, h, t) => { const u = t % 9, q = ease((u - 2.6) / 0.8), s = type(w, h), m = unit(w, h), y = h * 0.53; g.fillStyle = '#7b818c'; g.fillRect(0, 0, w, h); pic(g, a, w / 2, y, m * 0.72); words(g, w, la, h * 0.13, s * 1.2); if (!q) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 0, w, h); words(g, w, la, h * 0.13, s * 1.2); return; }
      g.save(); g.beginPath(); g.rect(w * (1 - q), 0, w * q, h); g.clip(); sky(g, w, h, '#ff8ac2', '#ffd88a'); g.save(); g.translate(w / 2, y); g.rotate(t * 0.4); g.fillStyle = 'rgba(255,255,255,.28)'; for (let i = 0; i < 10; i++) { g.rotate(TAU / 10); g.beginPath(); g.moveTo(0, 0); g.lineTo(h, -h * 0.13); g.lineTo(h, h * 0.13); g.fill(); } g.restore(); const by = y + Math.sin(t * 4) * h * 0.012; if (over) { pic(g, a, w / 2, by, m * 0.78); pic(g, b, w / 2, by - m * 0.36, m * 0.46); } else pic(g, b, w / 2, by, m * 0.8); words(g, w, lb, h * 0.13, s * 1.2); if (u > 4.2) words(g, w, line, h * 0.88, s, { grow: pop((u - 4.2) * 3) }); g.restore(); g.fillStyle = '#fff'; if (q < 1) g.fillRect(w * (1 - q) - 2, 0, 4, h); };
  } },
  drop: { cap: ['will it survive??', 'wait until the end. there is no end', 'part 2 on my page'], says: ['WHERE IS PART 2', 'i have been waiting since 2019', 'it survived. probably', 'i will be thinking about this in the shower'], make() {
    const [img, name] = DROPS(), high = 40 + Math.floor(Math.random() * 900);
    return (g, w, h, t) => { const u = t % 11, s = type(w, h), m = unit(w, h); if (u > 7.4) { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); words(g, w, 'part 2 on my page', h * 0.42, s * 1.2, { edge: '' }); if (u > 9) words(g, w, '(there is no part 2)', h * 0.56, s * 0.85, { edge: '', color: '#9aa' }); return; }
      const slow = u > 4.6, fall = u < 2.2 ? 0 : slow ? 0.86 + (u - 4.6) / 2.8 * 0.1 : (u - 2.2) / 2.4 * 0.86; sky(g, w, h, '#5bb8ff', '#d9f2ff'); for (let i = 0; i < 6; i++) { const y = ((i / 6 - fall * 2.2) % 1 + 1) % 1; g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(w * ((i * 0.37) % 1), y * h, w * 0.16, h * 0.02, 0, 0, TAU); g.fill(); }
      if (fall > 0.7) { const y = h * (0.86 + (1 - (fall - 0.7) / 0.26) * 0.4); g.fillStyle = '#8b939f'; g.fillRect(0, y, w, h); pic(g, 'pane', w / 2, y, w * 0.95); } const zoom = slow ? 1 + (u - 4.6) * 0.09 : 1; pic(g, img, w / 2, h * (0.44 + fall * 0.2), m * 0.42 * zoom, slow ? 2.2 + (u - 4.6) * 0.12 : fall * 9 - (fall ? 0 : Math.sin(t * 3) * 0.1)); words(g, w, u < 2.2 ? `${name}, from ${high} feet` : slow ? 'watch closely' : `${Math.round(high * (1 - fall))} feet`, h * 0.13, s); if (slow) words(g, w, 'SLOW MOTION', h * 0.96, s * 0.6, { color: '#ffe600' }); };
  } },
  hill: { cap: ['pushing a rock up a hill until i go viral', 'the rock is fine. thank you for asking', 'discipline'], says: ['he is so close', 'day 1 was better', 'have you tried a smaller hill', 'one must imagine him happy'], make() {
    let day = 400 + Math.floor(Math.random() * 3000);
    return (g, w, h, t) => { const c = Math.floor(t / 8), u = t % 8, s = type(w, h), m = unit(w, h), up = u < 6 ? ease(u / 6) * 0.94 : 0.94 * (1 - ((u - 6) / 1.4) ** 2), q = clamp(up), a = -Math.atan2(h * 0.42, w * 0.84); sky(g, w, h, '#ff9d6b', '#ffe3a8'); g.fillStyle = '#5a3f63'; g.beginPath(); g.moveTo(0, h * 0.86); g.lineTo(w * 0.84, h * 0.42); g.lineTo(w, h * 0.42); g.lineTo(w, h); g.lineTo(0, h); g.fill();
      const x = w * (0.26 + q * 0.54), y = h * (0.86 - (0.26 + q * 0.54) * 0.52), r = m * 0.17, me = u < 6 ? q : 0.94 - (u - 6) * 0.05, mx = w * (0.26 + me * 0.54) - r * 1.35, my = h * (0.86 - mx / w * 0.52); pic(g, 'boulder', x, y - r * 0.9, r * 2.1, q * 9); pic(g, 'pet_snail', mx, my - r * 0.6, r * 1.6, a); words(g, w, `day ${(day + c).toLocaleString('en-US')} of pushing this up`, h * 0.13, s); if (u > 6.2) words(g, w, 'ok', my - r * 2.2, s, { x: Math.min(mx, w * 0.7) }); };
  } },
  zoom: { cap: ['keep watching the middle', 'it goes all the way in', 'i lost my keys in here'], says: ['i can hear it', 'enhance', 'there is another one in there', 'been watching for nine donuts'], make() {
    const l = shuffle(['donut', 'record', 'donut', 'h_next']), say = deck(['closer', 'go on', 'nearly there', 'it is donuts all the way down', 'do not look at the edges', 'you have come too far']); let was = -1, line = '';
    return (g, w, h, t) => { const z = t * 0.42, n = Math.floor(z), f = z - n, m = Math.max(w, h) * 1.5; g.fillStyle = '#0c0714'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { const k = 7 ** (f - i); pic(g, l[(n + i) % 4], w / 2, h / 2, m * k, t * 0.25 * ((n + i) % 2 ? 1 : -1)); } if (was !== Math.floor(t / 3)) { was = Math.floor(t / 3); line = say(); } words(g, w, line, h * 0.9, type(w, h)); };
  } },
  weather: { cap: ['back to you, me', 'dress for it', 'accuracy: yes'], says: ['it did rain ducks', 'he is always wrong about thursday', 'love the hat', 'not in my area'], make() {
    const l = SKIES(), icons = shuffle(['sweet2', 'pet_duck', 'h_moon', 'gcoin', 'egg', 'donut']);
    return (g, w, h, t) => { const s = type(w, h), m = unit(w, h), n = Math.min(5, Math.floor(t % 14 / 1.7) + 1), rh = h * 0.13; sky(g, w, h, '#12357a', '#2f7fd6'); box(g, 0, h * 0.02, w, h * 0.09, 0, '#e3261c'); words(g, w, 'WEATHER, PROBABLY', h * 0.067, s * 0.9, { edge: '' }); for (let i = 0; i < n; i++) { const y = h * 0.15 + i * rh, x = 8 - (1 - pop((t % 14 / 1.7 - i) * 3)) * w; box(g, x, y, w * 0.72, rh - 5, 8, 'rgba(255,255,255,.16)'); g.font = `800 ${s * 0.85}px ${FACE}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#ffe600'; g.fillText(l[i][0], x + 10, y + rh * 0.28); g.fillStyle = '#fff'; g.fillText(l[i][1], x + 10, y + rh * 0.65, w * 0.52); pic(g, icons[i], x + w * 0.62, y + rh * 0.45, rh * 0.75); }
      pic(g, 'h_call', w * 0.8, h * 0.79 + Math.sin(t * 6) * 3, m * 0.46, Math.sin(t * 2) * 0.05); if (n === 5) words(g, w, 'bring a coat. sell the coat', h * 0.94, s * 0.9); };
  } },
  draw: { cap: ['anyone can draw', 'easy tutorial for beginners', 'pause if i go too fast'], says: ['i am still on the circle', 'instructions unclear, bought a bus', 'you skipped a bit', 'my circle won an award'], make() {
    const [img, name] = DRAW();
    return (g, w, h, t) => { const u = t % 9.5, s = type(w, h), m = unit(w, h), r = m * 0.26, y = h * 0.55; g.fillStyle = '#fbf8ef'; g.fillRect(0, 0, w, h); g.strokeStyle = '#dbe6f2'; g.lineWidth = 1; for (let i = 0; i < h; i += 18) { g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } const q = clamp((u - 1.2) / 2.2); if (u < 5) { g.strokeStyle = '#333'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.arc(w / 2, y, r, -1.5, -1.5 + q * TAU * 1.02); g.stroke(); const a = -1.5 + q * TAU; pic(g, 'hand', w / 2 + Math.cos(a) * r + m * 0.02, y + Math.sin(a) * r - m * 0.12, m * 0.3); } else pic(g, img, w / 2, y, m * 0.85 * pop((u - 5) * 4));
      words(g, w, u < 1.2 ? `how to draw ${name}` : u < 5 ? 'step 1: a circle' : u < 7.2 ? 'step 2: the rest' : 'sign it. sell it', h * 0.13, s, { color: '#222', edge: '#fff' }); };
  } },
  npc: { cap: ['LIVE: 14 hours', 'he does not know how to stop', 'send a coin, he does the thing'], says: ['sent him my car', 'mmm coin so good', 'blink twice', 'he looked at me'], make() {
    const who = shuffle(['pet_ghost', 'pet_duck', 'beast', 'ghoul', 'man'])[0], gifts = [['gcoin', 'mm. coin. thank you coin'], ['donut', 'yes yes yes. round'], ['pet_rock', 'rock. so rock. thank you rock'], ['egg', 'gang gang. egg'], ['hat_party', 'it is my birthday. it is always my birthday'], ['lemon', 'sour. face. thank you']], l = shuffle(gifts), from = shuffle(['@soap_dad', '@thumb', '@up', '@mom', '@notanad', '@press.press']); let eyes = 200 + Math.floor(Math.random() * 900);
    return (g, w, h, t) => { const n = Math.floor(t / 2.8), v = t / 2.8 - n, [img, line] = l[n % l.length], s = type(w, h), m = unit(w, h), yes = v > 0.35; sky(g, w, h, '#ff5fb0', '#5b2bd0'); const jig = yes ? Math.floor(t * 6) % 2 ? 0.14 : -0.14 : 0; pic(g, who, w / 2, h * 0.52 - (yes ? Math.abs(jig) * m * 0.1 : 0), m * 0.8, jig); if (v < 0.4) pic(g, img, w * (1.1 - ease(v / 0.35) * 0.6), h * 0.5, m * 0.26, v * 6); box(g, 8, 8, s * 2.8, s * 1.4, 5, '#e3261c'); words(g, w, 'LIVE', 8 + s * 0.74, s * 0.85, { x: 8 + s * 1.4, edge: '' }); words(g, w, `${(eyes + Math.floor(t * 3)).toLocaleString('en-US')} watching`, 8 + s * 0.74, s * 0.72, { x: w * 0.72, wide: w * 0.5 }); words(g, w, `${from[n % 6]} sent 1`, h * 0.17, s * 0.8, { color: '#ffe600' }); if (yes) words(g, w, line, h * 0.88, s, { grow: pop((v - 0.35) * 8) }); };
  } },
  quiz: { cap: ['only 1% can find it', 'if you see it you are a genius or tired', 'test your eyes. return them after'], says: ['found it in 2 seconds', 'it is the top one', 'i see 14', 'i am the odd one'], make() {
    const img = shuffle(['pet_duck', 'pet_cat', 'egg', 'g6', 'pet_ghost', 'kiwi_h'])[0], end = deck(['there was no odd one. just you', 'answer: they are all odd', 'it left a minute ago', 'it was behind you'])();
    return (g, w, h, t) => { const u = t % 12, s = type(w, h), left = Math.max(0, 8 - Math.floor(u)); sky(g, w, h, '#17c3b2', '#227c9d'); const n = 5, k = Math.min(w * 0.9 / n, h * 0.62 / n), x0 = (w - k * n) / 2, y0 = h * 0.24; for (let i = 0; i < n * n; i++) pic(g, img, x0 + (i % n + 0.5) * k, y0 + (Math.floor(i / n) + 0.5) * k, k * 0.92, u > 8 ? Math.sin(t * 8 + i) * 0.2 : 0); words(g, w, u < 8 ? 'find the odd one out' : end, h * 0.12, s); words(g, w, left || 'time', h * 0.93, s * 1.4, { font: FAT, weight: 400, color: '#ffe600', grow: 1 + (1 - u % 1) * 0.15 }); };
  } },
  dance: { cap: ['we have been practicing since lunch', 'original audio', 'tag someone with knees'], says: ['the rock ate', 'left one is off beat', 'learned this at a funeral', 'he has no legs?? go off'], make() {
    const l = shuffle([...PETS, 'man_win', 'troop']).slice(0, 3), step = deck(['up', 'also up', 'up, but left', 'rest (up)', 'one more up', 'and hold it there forever']); let was = -1, line = '';
    return (g, w, h, t) => { const b = t * 1.9, n = Math.floor(b), v = b - n, m = unit(w, h), s = type(w, h); sky(g, w, h, ['#ff3d8b', '#7a3cff', '#1fa8ff', '#ff8a1f'][Math.floor(n / 4) % 4], '#120a24'); floor(g, w, h, h * 0.76, 'rgba(255,255,255,.14)'); l.forEach((p, i) => { const up = Math.sin(v * Math.PI), side = n % 2 ? 1 : -1; pic(g, p, w * [0.24, 0.5, 0.76][i] + side * m * 0.04, h * (i === 1 ? 0.64 : 0.55) - up * m * 0.1, m * (i === 1 ? 0.5 : 0.4), side * 0.16 * (i === 1 ? 1 : -1), 1 + (1 - up) * 0.08, 1 - (1 - up) * 0.1); }); if (was !== Math.floor(n / 4)) { was = Math.floor(n / 4); line = step(); } words(g, w, line, h * 0.15, s * 1.3, { font: FAT, weight: 400, grow: 1 + (1 - v) * 0.08 }); };
  } },
  wild: { cap: ['filmed over nine years', 'narrated by a man with a voice', 'do not feed them'], says: ['i was rooting for the bush', 'nature is so cars', 'he is so majestic', 'saw one of these downtown'], make() {
    const [img, l] = WILD(), trees = Array.from({ length: 9 }, (_, i) => [i / 8, Math.random()]);
    return (g, w, h, t) => { const each = 3.1, i = Math.min(l.length - 1, Math.floor(t % (each * l.length + 1) / each)), s = type(w, h) * 0.95, m = unit(w, h); sky(g, w, h * 0.5, '#ffc46b', '#fff0c4'); g.fillStyle = '#b79a4b'; g.fillRect(0, h * 0.45, w, h); g.fillStyle = '#8d7a38'; g.fillRect(0, h * 0.62, w, h); for (const [x, r] of trees) pic(g, r > 0.5 ? 'tree0' : 'tree1', x * w, h * (0.46 + r * 0.05), m * 0.4); const x = w * (0.5 + Math.sin(t * 0.35) * 0.16), legs = Math.abs(Math.sin(t * 4)) * h * 0.012; pic(g, img, x, h * 0.6 - legs, m * 0.66, Math.sin(t * 4) * 0.025); for (const [q, r] of trees) pic(g, 'tree1', (q * 1.3 - 0.1) * w + Math.sin(t + r * 9) * 2, h * (0.79 + r * 0.05), m * 0.36); g.fillStyle = '#000'; g.fillRect(0, 0, w, h * 0.06); g.fillRect(0, h * 0.86, w, h * 0.14); words(g, w, l[i], h * 0.92, s * 0.92, { edge: '', color: '#ffeeb0', weight: 600 }); };
  } },
  day: { cap: ['that girl. that boy. that rock', 'you have the same 24 hours as a clock', 'my realistic morning'], says: ['i am tired just reading it', 'where is lunch', 'he has a boat', 'skipped to 9:00'], make() {
    const l = DAYS(), at = ['man', 'egg', 'man_sad', 'g9', 'man_win', 'h_moon'];
    return (g, w, h, t) => { const u = t % 15.6, i = Math.min(5, Math.floor(u / 2.6)), v = u / 2.6 - i, s = type(w, h), m = unit(w, h); sky(g, w, h, ['#1b2350', '#33407c', '#c66a7e', '#ffb26b', '#7cc8ff', '#1b2350'][i], ['#3a4688', '#8a6fa8', '#ffc08a', '#ffe9b0', '#e2f5ff', '#3a4688'][i]); floor(g, w, h, h * 0.75, 'rgba(0,0,0,.18)'); pic(g, at[i], w / 2, h * 0.58, m * 0.62 * pop(v * 5), Math.sin(t * 2.4) * 0.05); words(g, w, l[i][0] + (l[i][0] === '9:00' ? '' : ' am'), h * 0.13, s * 1.5, { font: FAT, weight: 400, color: '#ffe600' }); words(g, w, l[i][1], h * 0.26, s); };
  } },
  count: { cap: ['counting to a million. no cuts', 'day 3. please do not talk to him', 'he will not be taking calls'], says: ['47', 'what about 12', 'he skipped one', 'numbers go up. this guy gets it'], make() {
    let n = 900 + Math.floor(Math.random() * 9000), last = 0, oops = 0; const why = deck(['wait. was that seven', 'where was i', 'somebody said eleven', 'i blinked']); let line = '', turn = 0;
    return (g, w, h, t) => { const s = type(w, h), m = unit(w, h), k = Math.floor(t / 0.45); if (k !== last) { last = k; if (oops > 0) { if (--oops === 0) n = 0; } else if (++turn % 20 === 0) { oops = 7; line = why(); } else n++; } sky(g, w, h, '#fff', '#c9d3e6'); floor(g, w, h, h * 0.8, '#9aa7c0'); pic(g, oops ? 'man_sad' : 'man_win', w / 2, h * 0.6, m * 0.74, oops ? 0 : Math.sin(t * 7) * 0.05); words(g, w, oops ? line : (n + 1).toLocaleString('en-US'), h * 0.17, oops ? s : s * 2, { grow: oops ? 1 : 1 + (1 - t / 0.45 % 1) * 0.08, color: oops ? '#fff' : '#ffe600' }); };
  } },
};
