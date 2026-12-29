// Everything the cosmetics shop sells. Prices and jokes first (no DOM, so the rules can use it), then the drawing.
// One thing is worn in each slot. None of it touches the number.
import { want, put, glow, DIP_ORDER } from './art.js';
import { look } from './look.js';
import { bend, lensOn } from './gravity.js';

export const RARE = ['common', 'rare', 'epic', 'legendary'];
const make = (slot, list) => list.map(([kind, name, desc, base, rare]) => ({ id: 'x_' + kind, slot, kind: kind.replace(/^[psmkb]_/, ''), name, desc, base, rare, layer: 0, once: true }));
// Buying a hat opens its own rack: more of the same hat, and some that are only called that. The number is the price, in hats.
const RACKS = {
  party: [['two', 'two party hats', 'now somebody else is coming', 2], ['gift', 'a present', 'it is for you. do not open it', 4], ['cake', 'birthday cake', 'you are nine figures old today', 8], ['pine', 'pineapple', 'a party for one, tropical', 15], ['sad', 'the morning after', 'it says meh. it means it', 30]],
  cone: [['corn', 'candy corn', 'the traffic cone of candy', 2], ['ice', 'dropped ice cream', 'five second rule. it has been six', 5], ['tree', 'the tree', 'up since november', 10], ['wizard', 'wizard hat', 'you shall not park', 22], ['rocket', 'rocket', 'the only hat that goes up', 60]],
  chef: [['muffin', 'muffin', 'a cupcake with a job', 2], ['pancake', 'short stack', 'the syrup is structural', 4], ['burger', 'hamburger', 'worn medium rare', 9], ['pot', 'the pasta pot', 'al dente. that is his name', 16], ['tall', 'head chef', 'the taller the hat, the smaller the food', 40]],
  cowboy: [['sheriff', 'sheriff', 'this town is big enough. plenty of parking', 2], ['bad', 'the bad guy', 'you can tell by the hat', 3], ['cow', 'cow, boy', 'we read it literally', 5], ['pink', 'bachelorette', 'it is her weekend', 8], ['gallon', 'ten gallon', 'we measured. it holds three quarts', 12], ['horse', 'horse', 'the horse has its own hat', 25]],
  helm: [['pot', 'saucepan', 'breakfast is included', 0.3], ['bucket', 'bucket', 'he can hear the ocean', 0.5], ['viking', 'viking helmet', 'they never wore the horns. you will', 2], ['roman', 'centurion', 'also good for sweeping', 4], ['coif', 'chainmail', 'it is called a coif. now you know', 9]],
  prop: [['fan', 'ceiling fan', 'has three speeds. none is flying', 2], ['mill', 'windmill', 'a giant, according to one man', 3], ['bee', 'bee', 'should not be able to fly. was not told', 6], ['heli', 'helicopter', 'hat, but it parks on the roof', 12], ['ufo', 'weather balloon', 'that is the official story', 25]],
  top: [['rabbit', 'rabbit included', 'he was in there the whole time', 2], ['snow', 'snowman hat', 'may cause dancing', 3], ['plant', 'potted cactus', 'water it once. ever', 4], ['cash', 'just the money', 'we skipped the hat', 8], ['stack', 'all your hats', 'a hat for the hat', 12]],
  crown: [['paper', 'paper crown', 'comes with fries', 0.01], ['flower', 'flower crown', 'king of a field', 2], ['tooth', 'dental crown', 'not covered by insurance', 3], ['ice', 'ice crown', 'let it, you know', 5], ['castle', 'the whole castle', 'the king is home', 10]],
};
export const WEAR = [
  ...make('hat', [
    ['party', 'party hat', 'nobody else is coming', 10000, 0],
    ['cone', 'traffic cone', 'found it like this', 80000, 0],
    ['chef', 'chef hat', 'now it can cook', 900000, 1],
    ['bucket', 'fishing hat', "dad's. he wants it back", 3000000, 1],
    ['cowboy', 'cowboy hat', 'yee. haw sold separately', 7000000, 1],
    ['helm', 'knight helmet', 'protects the number', 20000000, 2],
    ['prop', 'propeller hat', 'does not fly. we checked', 60000000, 2],
    ['top', 'top hat', 'old money. it is all your money', 500000000, 2],
    ['crown', 'crown', 'king of what, exactly', 5000000000, 3],
  ]),
  ...make('body', [
    ['b_rock', 'a rock', 'he was like this when we found him', 30000, 0],
    ['b_toast', 'toast', 'butter side out', 150000, 0],
    ['b_egg', 'egg', "don't hug him too hard", 600000, 1],
    ['b_cart', 'cartridge', "doesn't work until you blow on it", 900000, 1],
    ['b_mug', 'mug with headphones', "he can't hear you. he's got the podcast on", 1500000, 1],
    ['b_memo', 'sticky note', 'per my last sticky note', 4000000, 1],
    ['b_pickle', 'pickle', 'kind of a big dill', 10000000, 1],
    ['b_sunset', 'sunset', "you're not supposed to look right at him", 25000000, 2],
    ['b_puffer', 'blowfish', 'somebody said something about his mother', 50000000, 2],
    ['b_tire', 'tire', 'he knows a guy who can get you four', 100000000, 2],
    ['b_telly', 'old tv', 'gets three channels, and one is the weather', 200000000, 2],
    ['b_disco', 'disco ball', 'he dents easily but he will not discuss it', 600000000, 3],
    ['b_posh', 'fancy you', "he owns one gold thing and he's wearing it", 1000000000, 3],
    ['b_frame', 'gold frame', "you're the art now. stay behind the rope", 2500000000, 3],
    ['b_cash', 'bag of money', 'it cost all the money that was in it', 99999999999, 3],
  ]),
  ...make('face', [
    ['f_smile', 'customer service', 'it stops at five', 12000, 0],
    ['f_px', 'low budget', 'eleven pixels. each one is trying', 45000, 0],
    ['f_tired', 'monday', 'it is wednesday', 120000, 0],
    ['f_tache', 'a disguise', 'nobody knows it is a button', 400000, 1],
    ['f_cat', 'cat', 'it will push itself off the table', 1500000, 1],
    ['f_clown', 'clown', 'you have been playing for a while now', 5000000, 1],
    ['f_one', 'one big eye', 'good at darts. bad at stairs', 14000000, 1],
    ['f_love', 'in love', 'with the number. it is complicated', 40000000, 2],
    ['f_wait', 'buffering', 'almost a personality', 95000000, 2],
    ['f_shades', 'cool', 'has not seen anything in years', 250000000, 2],
    ['f_money', 'economist', 'can explain why it went up', 600000000, 2],
    ['f_fangs', 'vampire', 'has to be tapped before it can come in', 900000000, 2],
    ['f_crash', 'your face ran into a problem', 'and needs to restart', 2200000000, 3],
    ['f_self', 'modern portrait', 'it is you. the artist was very clear', 4500000000, 3],
    ['f_num', 'the number', 'it is all you think about', 9000000000, 3],
  ]),
  ...make('button', [
    ['egg', 'fried egg', 'sunny side up. only up', 250000, 1],
    ['donut', 'donut', 'the middle costs extra', 4000000, 1],
    ['pizza', 'pizza', 'we know what we did', 90000000, 2],
    ['record', 'vinyl record', 'it sounded better before', 2000000000, 3],
  ]),
  ...make('touch', [
    ['bubbles', 'bubbles', 'the clean kind of addiction', 20000, 0],
    ['confetti', 'confetti', 'you did it. you tapped', 300000, 1],
    ['likes', 'likes', 'finally, some approval', 3000000, 1],
    ['spanner', 'sonic spanners', "they don't work on wood. we did ask about wood", 12000000, 1],
    ['hearts', 'hearts', 'it loves you back', 25000000, 2],
    ['cash', 'cash', 'money, going away', 400000000, 2],
    ['fire', 'fire', 'this is fine', 1500000000, 3],
    ['tri', 'triangles', 'the future, as seen from 1985', 700000, 1],
    ['px', 'big pixels', 'some assembly required', 60000, 0],
    ['memo', 'sticky notes', 'they all say up', 1200000, 1],
    ['leaves', 'leaves', 'it is always autumn in here', 150000, 0],
    ['hats', 'tiny hats', 'it rains hats now', 8000000000, 3],
  ]),
  ...make('pet', [
    ['p_rock', 'pet rock', 'loyal. it has never left', 30000, 0],
    ['p_snail', 'snail', 'it is on its way', 500000, 1],
    ['p_duck', 'duck', 'follows you. asks no questions', 6000000, 1],
    ['p_clip', 'paper clip', 'it looks like you are buying a paper clip', 25000000, 2],
    ['p_cat', 'cat', 'follows you when it feels like it', 75000000, 2],
    ['p_bass', 'big dumb bass', "he's having a great time. don't ask him anything", 200000000, 2],
    ['p_ghost', 'ghost', 'it was here before you', 700000000, 2],
    ['p_mini', 'a smaller button', 'it wants to be tapped when it grows up', 6000000000, 3],
  ]),
  ...make('sound', [
    ['s_bit', '8-bit sounds', 'like it is 1987', 15000, 0],
    ['s_pop', 'bubble wrap', 'pop. pop. pop', 200000, 0],
    ['s_mouth', 'a man doing it with his mouth', 'we could not afford the real sounds', 2000000, 1],
    ['s_duck', 'quack', 'everything is a duck now', 40000000, 2],
    ['s_cat', 'meow', 'recorded without a cat', 300000000, 2],
    ['s_bloop', 'bubbles, below', "somebody's down there", 7000000, 1],
    ['s_sonic', 'sonic noise', "it's unlocking something, we just don't know what", 18000000, 1],
    ['s_synth', 'laser drums', 'every tap has big hair', 9000000, 1],
    ['s_office', 'the office', 'clicking noises, and a small bell', 800000, 1],
    ['s_soft', 'soft keys', 'for tapping in a library', 100000, 0],
    ['s_vroom', 'vroom', 'you are not driving anything', 30000000, 2],
    ['s_horn', 'air horn', 'we are sorry', 200000000, 2],
    ['s_none', 'premium silence', 'no sound at all, in high quality', 3000000000, 3],
  ]),
  ...make('music', [
    ['m_lofi', 'beats to go up to', 'low effort. high fidelity', 40000, 0],
    ['m_chip', 'insert coin', 'eight bits. you own all of them', 350000, 0],
    ['m_lift', 'the elevator', 'please hold. your number is important', 4000000, 1],
    ['m_porch', 'nothing biting', "two chords and a cooler", 40000000, 1],
    ['m_night', 'neon, at night', 'the one from beat, off the leash', 30000000, 1],
    ['m_bell', 'drift tax', 'finally, more cowbell', 120000000, 2],
    ['m_wub', 'wub', 'wub wub wub', 600000000, 2],
    ['m_dnb', 'too fast', 'your thumb cannot keep up', 2500000000, 3],
    ['m_up', 'the key change', 'it goes up. it never comes back down', 7000000000, 3],
    ['m_cage', 'four minutes, thirty-three', 'a cover. it is silent', 433000000, 3],
  ]),
  ...make('num', [
    ['comic', 'comic', 'a serious font for a serious number', 50000, 0],
    ['ice', 'ice', 'cool number', 600000, 1],
    ['rainbow', 'rainbow', 'every color, all of them yours', 12000000, 2],
    ['pixel', 'big pixels', 'all the number, none of the detail', 200000, 1],
    ['ledger', 'accounting', 'in the green. always', 2000000, 1],
    ['neon', 'neon sign', 'the number is open late', 25000000, 2],
    ['glitch', 'glitch', 'not a bug. nine figures', 150000000, 2],
    ['lava', 'lava', 'do not touch the number', 900000000, 3],
    ['gold', 'solid gold', 'it was always about this', 4000000000, 3],
  ]),
  ...make('badge', [
    ['beta', 'beta', 'nothing is your fault', 5000, 0],
    ['oneup', '1UP', 'one of them. up', 40000, 0],
    ['trial', 'trial', '30 days left. it has said that for years', 700000, 1],
    ['ad', 'ad', 'this number is sponsored', 120000, 0],
    ['pro', 'pro', 'we removed nothing', 5000000, 1],
    ['vip', 'vip', 'the i is for important', 80000000, 2],
    ['tick', 'verified', 'it is definitely a number', 1000000000, 3],
  ]),
  ...make('skin', [
    ['k_bit', '8-bit', 'fewer pixels. same number', 400000, 1],
    ['k_study', 'study hall', 'you could be studying', 1000000, 1],
    ['k_biz', 'business software', 'from across the room, this is work', 3000000, 1],
    ['k_synth', 'synthwave', 'every game is from 1985 now', 20000000, 2],
    ['k_fish', 'gone fishing', "everything's wet and nobody's talking", 45000000, 2],
    ['k_drift', 'street race', 'every game happens at night, in a car park', 90000000, 2],
    ['k_rave', 'rave', 'it is loud in here', 500000000, 3],
    ['k_art', 'modern art', 'the game is the same. the wall is better', 2000000000, 3],
  ]),
  ...make('screen', [['bw', 'premium black and white', 'it was free at the start', 10000000000, 3]]),
];
for (const [of, list] of Object.entries(RACKS)) {
  const at = WEAR.findIndex(i => i.id === 'x_' + of), main = WEAR[at];
  WEAR.splice(at + 1, 0, ...list.map(([k, name, desc, times]) => ({ ...main, id: `x_${of}_${k}`, kind: `${of}_${k}`, name, desc, of, base: main.base * times, rare: Math.min(3, main.rare + (times >= 8 ? 1 : 0)) })));
}
// What you come back with, a hat and a pet for each of the first eight times, and the ninth is a black hole. They cannot be bought, and nothing else hands them out.
const PRIZES = [
  [['blue', 'the tardi-sh', "it's the same size on the inside, and it's occupied"], ['toast', 'robot dog', "he's a good boy. he's mostly a toaster"]],
  [['brunch', 'second breakfast', 'the first one was a while ago now'], ['ring', 'plain gold ring', "keep it secret. it won't, it has legs"]],
  [['lamp', 'lamp post', 'it was in the back, behind the coats'], ['lion', 'house lion', "he isn't tame but he's housebroken"]],
  [['ears', 'logical ears', 'you find this fascinating'], ['fuzz', 'fuzzy thing', 'there was only one when we got here']],
  [['axe', 'an axe', "it's fine, he was only knocking"], ['trike', 'tricycle', "it goes up and down the hall. we don't know who's on it"]],
  [['berg', 'iceberg', 'most of it is under the hat'], ['gem', 'big blue necklace', "some old lady threw it off a boat. eighty-four years she's had it"]],
  [['squid', 'something from the pond', "you shouldn't have thrown rocks in there"], ['pony', 'pony', "he wasn't allowed in the mine"]],
  [['knob', 'doorknob', 'it came off in your hand'], ['mat', 'welcome mat', "it's trying"]],
  [['hole', 'black hole hat', 'one size fits all. all of it'], ['hole', 'black hole pet', "we don't feed him. he eats"], ['hole', 'you, a black hole', 'your face is in there somewhere']],
];
const PRIZE_SLOT = [['hat', 'x_'], ['pet', 'x_p_'], ['body', 'x_b_']];
WEAR.push(...PRIZES.flatMap((list, n) => list.map(([kind, name, desc], k) => ({ id: PRIZE_SLOT[k][1] + kind, slot: PRIZE_SLOT[k][0], kind, name, desc, base: 0, rare: 3, prize: n + 1, layer: 0, once: true }))));
export const prizes = n => WEAR.filter(i => i.prize === n);
// A whole look at once: what is in it, and what you have already is taken off the price.
export const BUNDLES = [
  ['bit', '8-bit', 'like it is 1987 again', ['k_bit', 'm_chip', 's_bit', 'pixel', 'px', 'oneup', 'b_cart']],
  ['study', 'study hall', 'beats to not study to', ['k_study', 'm_lofi', 's_soft', 'leaves', 'p_cat', 'b_mug']],
  ['biz', 'business software', 'synergy, included', ['k_biz', 'm_lift', 's_office', 'ledger', 'memo', 'trial', 'p_clip', 'b_memo']],
  ['synth', 'synthwave', 'the sun never finishes setting', ['k_synth', 'm_night', 's_synth', 'neon', 'tri', 'record', 'b_sunset']],
  ['fish', 'gone fishing', "should've been here yesterday", ['k_fish', 'm_porch', 's_bloop', 'bucket', 'bubbles', 'p_bass', 'b_puffer']],
  ['drift', 'street race', 'no cars were included', ['k_drift', 'm_bell', 's_vroom', 'glitch', 'fire', 'vip', 'b_tire']],
  ['rave', 'rave', 'drink some water', ['k_rave', 'm_wub', 's_horn', 'rainbow', 'confetti', 'b_disco']],
  ['art', 'modern art', 'your kid could make this number', ['k_art', 'm_cage', 's_none', 'top', 'bw', 'b_frame']],
].map(([id, name, desc, parts]) => ({ id, name, desc, parts: parts.map(p => 'x_' + p) }));
// The good version of a thing you already have: rendered properly, for three times the price. You can go back to the other one.
export const HD = WEAR.filter(i => !i.prize && (i.slot === 'hat' || i.slot === 'pet')).map(i => ({ id: 'hd_' + i.id, hd: i.id, name: i.name + ', hd', desc: 'the same thing. more hairs', base: i.base * 3, layer: 0, once: true })).concat({ id: 'hd_you', hd: 'you', name: 'you, hd', desc: 'the same you. shinier', base: 5000000, layer: 0, once: true });
// Dips: any hat you own, dunked in something. Each hat is dipped by itself, and every one can go back to how it came.
export const DIPS = [
  ['polka', 'polka dots', 2], ['tartan', 'tartan', 3], ['ice', 'ice', 5], ['air', 'air', 6], ['earth', 'earth', 8], ['water', 'water', 10], ['fire', 'fire', 15], ['gold', 'solid gold', 50],
];
export const DIPPED = WEAR.filter(i => i.slot === 'hat' && !i.prize).flatMap(i => DIPS.map(([k, name, times]) => ({ id: `fin_${k}_${i.kind}`, fin: k, hat: i.id, name: `${i.name}, ${name}`, desc: '', base: i.base * times, layer: 0, once: true })));
// A hat on the page: its picture, or its square on the sheet of dips.
const CLEAR = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='336' height='336'/%3E";
export const hatPic = (kind, hd, dip) => { const n = DIP_ORDER.indexOf(dip); return n < 0 ? [`art/${hd ? 'hd/' : ''}hat_${kind}.webp`, ''] : [CLEAR, `background:url(art/fin/hat_${kind}.webp) ${(n % 4 / 3 * 100).toFixed(2)}% ${Math.floor(n / 4) * 100}%/400% 200%;`]; };
export const hatTag = (kind, hd, dip, style = '', cls = '') => { const [src, bg] = hatPic(kind, hd, dip); return `<img class="ahat ${cls}" src="${src}" alt="" style="${bg}${style}">`; };
export const setHat = (im, kind, hd, dip) => { const now = `${kind} ${hd ? 1 : 0} ${dip || ''}`; if (im.dataset.hat === now) return; im.dataset.hat = now; const [src, bg] = hatPic(kind, hd, dip); im.setAttribute('src', src); im.style.cssText = bg; im.classList.add('ahat'); };
export const SLOTS = [
  ['skin', 'game skins', 'one style, on every game'],
  ['hat', 'hats', 'everyone in every game wears it'],
  ['body', 'avatars', 'somebody else to be. your face goes on all of them'],
  ['face', 'faces', 'for you. you are the button now'],
  ['button', 'buttons', 'what you tap'],
  ['touch', 'touches', 'what comes off your finger'],
  ['pet', 'pets', 'they need nothing. like you'],
  ['music', 'music', 'put one on. it plays in every game'],
  ['sound', 'sound packs', 'put one on to hear it'],
  ['num', 'number outfits', 'it deserves this'],
  ['badge', 'badges', 'so people know. what people'],
  ['screen', 'fine art', 'for collectors'],
];
export const BADGE = { beta: 'BETA', ad: 'AD', pro: 'PRO', vip: 'VIP', oneup: '1UP', trial: 'TRIAL', tick: '✓' };
// The ones that are not worn.
export const ODD = [
  { id: 'x_box', name: 'mystery box', desc: 'one cosmetic you do not have. no doubles. we are not monsters', base: 2500000, grow: 2, layer: 0, odd: true },
  { id: 'x_nothing', name: 'nothing', desc: 'exactly what it says', base: 1000, grow: 3, layer: 0, odd: true },
];

// ---- drawing ----
const TAU = Math.PI * 2;
export const worn = {};                  // slot: kind, dip: what the hat has been dipped in, and hd: { slot: 'hd/' } for what is worn in the good version. main.js keeps it up to date
export const model = slot => { const low = `${slot}_${worn[slot]}`, dip = slot === 'hat' && worn.dip && `fin/hat_${worn.hat}`, good = worn.hd?.[slot] ? 'hd/' + low : ''; if (dip && want(dip)) return `${dip}_${worn.dip}`; return good && want(good) ? good : low; };      // the plain one stands in until the good one is here
const HAT_AT = k => Math.sqrt(1 - (0.6 * k) ** 2) * 0.93 + 0.62 * k;       // how far above the middle of a head the hat's picture goes
// A hat on a round head at x, y. `a` is how far the head leans, `k` how big the hat is for it.
export function hat(g, x, y, r, a = 0, k = 1, pull = true) {
  const n = worn.hat && model('hat');
  if (!n || !(r > 0) || !want(n)) return;
  g.save(); g.translate(x, y); g.rotate(a); { const at = -HAT_AT(k) * r, size = 2.7 * k * r; if (worn.hat === 'hole' && pull) bend(g, 0, at - size * 0.1, size * 0.33, size * 0.95); put(g, n, 0, at, size); } g.restore();
}
// Where hats go on the button, in shares of its width: x, y, radius of the head. A cookie has eighteen heads.
const CHUNKS = [[260, 84, 33], [445, 101, 29], [112, 171, 37], [355, 179, 32], [186, 221, 37], [260, 246, 36], [483, 215, 40], [395, 270, 33], [89, 314, 28], [319, 324, 26], [542, 336, 39], [445, 360, 35], [201, 388, 38], [266, 416, 36], [135, 464, 40], [349, 467, 37], [470, 485, 43], [285, 538, 37]].map(c => c.map(v => v / 640));
const PEPPERONI = [[262, 124], [355, 173], [138, 178], [205, 205], [240, 244], [333, 280], [151, 298], [258, 357]].map(([x, y]) => [x / 480, y / 480, 0.076]);
const HEADS = { cookie: CHUNKS, pizza: PEPPERONI, egg: [[0.53, 0.47, 0.17]], record: [[0.5, 0.5, 0.16]] };
// The themes' own buttons: a hat for every hole, every nut and every color.
const THEMED = { study: [[0.38, 0.38], [0.62, 0.38], [0.38, 0.62], [0.62, 0.62]].map(p => [...p, 0.058]), drift: [0, 1, 2, 3, 4].map(i => [0.5 + Math.sin(i * TAU / 5) * 0.14, 0.5 - Math.cos(i * TAU / 5) * 0.14, 0.045]),
  art: [[-0.62, 0.02], [-0.42, 0.48], [0.08, 0.66], [0.55, 0.42], [0.7, -0.04], [-0.42, -0.48], [0.02, 0.08]].map(([x, y]) => [0.5 + x / 2.16, 0.5 - y / 2.16, 0.075]) };
function spots(base) {                    // x, y, width, lean
  const heads = HEADS[base]; if (!worn.hat) return [];
  if (base === 'face') return [[0.5, 0.5 - HAT_AT(0.9) * 0.5, 1.215, 0]];
  const many = base === 'cookie' && THEMED[look.theme]; if (many) return many.map(([x, y, r], i) => [x, y - r * 1.05, r * 3.5, (i * 47) % 25 - 12]);
  if (base === 'cookie' && (look.theme || worn.hat === 'hole')) return [[0.5, 0.5 - HAT_AT(0.8) * 0.46, 1.0, 0]];       // a bobber, a coin or a smile has one head
  if (!heads) return [[0.56, 0.5 - HAT_AT(0.7) / 2, 0.945, 9]];
  return heads.map(([x, y, r], i) => [x, y - r * 1.05, r * (heads.length > 1 ? 3.5 : 2.6), heads.length > 1 ? (i * 47) % 25 - 12 : 6]);
}
export const hatsOn = base => spots(base).map(([x, y, size, a]) => (worn.hat === 'hole' ? `<i class="lens" style="left:${(x * 100).toFixed(1)}%;top:${((y - size * 0.1) * 100).toFixed(1)}%;width:${(size * 190).toFixed(1)}%"></i>` : '') + hatTag(worn.hat, worn.hd?.hat, worn.dip, `left:${(x * 100).toFixed(1)}%;top:${(y * 100).toFixed(1)}%;width:${(size * 100).toFixed(1)}%;rotate:${a}deg`)).join('');           // as html, to lie over the button
// Scenery is painted in front of the button, so it needs a hole the shape of the button and its hat. Round ones cut their own (`round`).
const flat = base => ['donut', 'pizza', 'egg', 'record'].includes(base) && want(base);
export const round = (g, p) => { if (!flat(document.body.dataset.button)) g.arc(p.x, p.y, p.r * 1.03, 0, TAU, true); };
export function buttonHole(g, p) {
  const base = document.body.dataset.button || 'cookie', n = worn.hat && model('hat'), wide = p.r * 2 * (base === 'face' ? 1 : 1.14), k = document.getElementById('pad').classList.contains('down') ? 0.94 : 1;
  g.save(); g.globalCompositeOperation = 'destination-out'; g.translate(p.x, p.y); g.scale(k, k);
  if (flat(base)) put(g, base, 0, 0, wide);
  if (n && want(n)) for (const [x, y, size, a] of spots(base)) { const l = size * wide; g.save(); g.translate((x - 0.5) * wide + l / 2, (y - 0.5) * wide + l / 2); g.rotate(a * Math.PI / 180); put(g, n, -l / 2, -l / 2, l); g.restore(); }      // turned about the same point as the page turns it
  g.restore();
}

// ---- what comes off your finger ----
const HATS = ['party', 'cone', 'chef', 'cowboy', 'helm', 'prop', 'top', 'crown'], LOUD = ['#ff3f8e', '#ffd23f', '#35c9ff', '#7be04a', '#a45cff'];
const BIT = {
  bubbles: { up: 70, r: 11, paint(g, r) { g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1.5; g.fillStyle = 'rgba(150,215,255,.22)'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-r * 0.35, -r * 0.4, r * 0.2, 0, TAU); g.fill(); } },
  confetti: { up: 170, fall: 420, r: 7, turn: 9, paint(g, r, b) { g.fillStyle = LOUD[b.i % 5]; g.scale(1, Math.cos(b.t * 14 + b.i)); g.fillRect(-r, -r * 0.55, r * 2, r * 1.1); } },
  likes: { up: 110, r: 13, paint(g, r) { g.fillStyle = '#1f7bff'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.fillStyle = '#fff'; const u = r / 13; g.beginPath(); g.roundRect(-7 * u, -1 * u, 3.4 * u, 8 * u, u); g.fill(); g.beginPath(); g.moveTo(-2.6 * u, 7 * u); g.lineTo(-2.6 * u, -1 * u); g.lineTo(0.4 * u, -7.5 * u); g.quadraticCurveTo(3.4 * u, -7.5 * u, 2.2 * u, -2 * u); g.lineTo(6.6 * u, -2 * u); g.quadraticCurveTo(8 * u, -1 * u, 7 * u, 2 * u); g.lineTo(5.4 * u, 7 * u); g.closePath(); g.fill(); } },
  hearts: { up: 95, r: 12, paint(g, r, b) { g.fillStyle = b.i % 3 ? '#ff3b6b' : '#ff9cc0'; g.beginPath(); g.moveTo(0, r * 0.95); g.bezierCurveTo(-r * 1.6, -r * 0.1, -r * 0.8, -r * 1.25, 0, -r * 0.4); g.bezierCurveTo(r * 0.8, -r * 1.25, r * 1.6, -r * 0.1, 0, r * 0.95); g.fill(); } },
  cash: { up: 130, fall: 300, r: 14, turn: 4, paint(g, r, b) { g.scale(1, 0.55 + 0.45 * Math.cos(b.t * 9 + b.i)); g.fillStyle = '#2f9e4f'; g.fillRect(-r, -r * 0.52, r * 2, r * 1.04); g.strokeStyle = '#d9ffd0'; g.lineWidth = 1.2; g.strokeRect(-r * 0.86, -r * 0.4, r * 1.72, r * 0.8); g.fillStyle = '#d9ffd0'; g.font = `700 ${r * 0.9}px Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', 0, r * 0.04); } },
  fire: { up: 120, r: 17, lit: true, paint(g, r, b) { glow(g, 0, 0, r * (1.25 - b.t), b.t < 0.3 ? '255,225,110' : b.t < 0.6 ? '255,130,30' : '200,40,20', 0.9); } },
  tri: { up: 120, r: 11, turn: 3, lit: true, paint(g, r, b) { g.strokeStyle = b.i % 2 ? '#ff2fd0' : '#5ff4ff'; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < 3; i++) g.lineTo(Math.sin(i * TAU / 3) * r, -Math.cos(i * TAU / 3) * r); g.closePath(); g.globalAlpha *= 0.4; g.lineWidth = 6; g.stroke(); g.globalAlpha /= 0.4; g.lineWidth = 2; g.stroke(); } },
  px: { up: 170, fall: 420, r: 8, paint(g, r, b) { g.rotate(-b.a); g.fillStyle = LOUD[b.i % 5]; const q = Math.round(r); g.fillRect(-q, -q, q * 2, q * 2); } },
  memo: { up: 90, fall: 210, r: 11, turn: 2, paint(g, r, b) { g.fillStyle = ['#ffe45c', '#ffb3d1', '#a8e6ff'][b.i % 3]; g.fillRect(-r, -r, r * 2, r * 2); g.strokeStyle = '#333'; g.lineWidth = r * 0.18; g.beginPath(); g.moveTo(0, r * 0.6); g.lineTo(0, -r * 0.55); g.moveTo(-r * 0.45, -r * 0.1); g.lineTo(0, -r * 0.6); g.lineTo(r * 0.45, -r * 0.1); g.stroke(); } },
  leaves: { up: 45, fall: 90, r: 11, turn: 3, paint(g, r, b) { g.fillStyle = ['#e07b2c', '#c9482b', '#e8b03a'][b.i % 3]; g.scale(1, 0.4 + 0.6 * Math.abs(Math.cos(b.t * 5 + b.i))); g.beginPath(); g.moveTo(-r, 0); g.quadraticCurveTo(0, -r * 1.1, r, 0); g.quadraticCurveTo(0, r * 1.1, -r, 0); g.fill(); g.strokeStyle = 'rgba(60,20,0,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-r * 1.3, 0); g.lineTo(r * 0.7, 0); g.stroke(); } },
  spanner: { up: 190, fall: 330, r: 21, turn: 5, paint(g, r, b) { if (want('spanner')) put(g, 'spanner', 0, 0, r * 2.6); const u = Math.sin(b.t * 60 + b.i); g.globalCompositeOperation = 'lighter'; glow(g, 0, -r * 0.92, r * (0.42 + 0.14 * u), b.i % 3 ? '70,210,255' : '110,255,150', 0.6); } },
  hats: { up: 190, fall: 460, r: 15, turn: 4, paint(g, r, b) { const n = 'hat_' + HATS[b.i % HATS.length]; if (want(n)) put(g, n, 0, 0, r * 2.7); } },
};
let bits = [], count = 0;
export function touch(x, y, many = 5) {
  const k = BIT[worn.touch]; if (!k) return;
  for (let i = 0; i < many; i++) bits.push({ k, i: count++, x: x + (Math.random() - 0.5) * 22, y: y + (Math.random() - 0.5) * 22, vx: (Math.random() - 0.5) * 130, vy: -k.up * (0.6 + Math.random() * 0.8), a: k.turn ? Math.random() * TAU : (Math.random() - 0.5) * 0.5, s: 0.7 + Math.random() * 0.6, t: 0 });
  if (bits.length > 90) bits = bits.slice(-90);
}
const paintBit = (g, b) => { g.save(); g.translate(b.x, b.y); g.rotate(b.a); if (b.k.lit) g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, (1 - b.t) * 2.5); b.k.paint(g, b.k.r * b.s, b); g.restore(); };
export function drawTouch(g, dt, calm) {
  bits = bits.filter(b => (b.t += dt * 1.15) < 1);
  for (const b of bits) { if (!calm) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += (b.k.fall || 0) * dt; b.a += (b.k.turn || 0) * dt * (b.i % 2 ? 1 : -1); } paintBit(g, b); }
}
// A still picture of one, for its card.
export function sample(g, w, h, kind) {
  const k = BIT[kind]; g.clearRect(0, 0, w, h);
  [[0.2, 0.62, 1], [0.36, 0.3, 0.8], [0.52, 0.66, 1.15], [0.68, 0.32, 0.95], [0.83, 0.6, 0.75]].forEach(([x, y, s], i) => paintBit(g, { k, i, x: x * w, y: y * h, a: (i - 2) * 0.2, s: s * 1.15, t: k.lit ? i * 0.12 : 0 }));
}
// The round windows around a black hole have to know how big they are, so they are set going once they are on the page.
export const lenses = root => { for (const l of root.querySelectorAll('.lens')) if (l.offsetWidth) lensOn(l, l.offsetWidth, 0.17); };
