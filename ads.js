// The adverts in the feed. None of them are real, which puts them ahead.
import { deck } from './words.js';

const one = l => l[Math.floor(Math.random() * l.length)], im = (n, c = '') => `<img src="art/${n}.webp" class="${c}" alt="">`;
// Plain ones: [picture, name, line, dark, light, what the button says, small print]
const CARDS = [
  ['pet_duck', 'DUCK EMPIRE 4', 'only 1 in 100 ducks can solve this', '#1f8fff', '#8fe3ff'], ['crate', 'BOX', 'unbox a genuine packing slip', '#ff7a1a', '#ffd84a'],
  ['hat_crown', 'KING OF TAPS', 'only YOU can cover the king\'s shift', '#8a2be2', '#ff8ae2'], ['o_house', 'MY LITTLE MORTGAGE', 'tap to make a payment', '#1f9e4d', '#c6ff6a'], ['pet_rock', 'ROCK: ORIGINS', 'the award for participating', '#c4003e', '#ff9a6a'],
  ['pet_snail', 'SNAIL MAIL', 'free delivery by 2041', '#2b7a4b', '#b8f2a0', 'SEND IT', 'snail sold separately'], ['bus0', 'BUS SIMULATOR', 'now with a second bus', '#b45309', '#fde68a', 'WAIT FOR IT', 'you just missed one'],
  ['hat_cone', 'CONE', 'keep people out of your cone', '#c2410c', '#fed7aa', 'GET CONED', 'cones may contain road salt'], ['egg', 'EGG+', 'egg, but monthly', '#a16207', '#fef9c3', 'START FREE EGG', '$9.99 an egg after the first egg'],
  ['pet_clip', 'CLIPR', 'hey, need help scrolling past this ad?', '#334155', '#cbd5e1', 'NO THANKS (YES)', 'comes preinstalled'], ['o_bench', 'BENCH', 'sit down. you have earned it', '#4d7c0f', '#d9f99d', 'SIT', 'bench may be occupied by a man called ron'],
  ['crate', 'SACK OF GEMS', 'was $99.99. now: no', '#6d28d9', '#ddd6fe', 'TRY TO PAY', 'we have nowhere to put your money'], ['hat_crown', 'VIP PASS', 'skip to the front of this ad', '#92400e', '#fde68a', 'STAY POOR', 'free vip status includes this ad'],
  ['hat_helm_bucket', 'ENERGY REFILL', 'skip the wait and keep tapping', '#0e7490', '#a5f3fc', 'TAP ANYWAY', 'other games make you wait four hours'], ['hat_cowboy_horse', 'HORSE ARMOR', 'add horse to complete the set', '#7c2d12', '#fed7aa', 'NO', 'fits most ponies'],
  ['pet_ghost', 'GHOSTED', 'the dating app where nobody answers', '#312e81', '#a5b4fc', 'SAY HI', 'seen 9:41'], ['pizza', 'PIZZA, NOW WITH CORNERS', 'fits in a mailbox', '#b91c1c', '#fecaca', 'ORDER', 'corners cost extra'],
  ['hat_top', 'RENT A GENTLEMAN', 'he will say "indeed" at your house', '#1c1917', '#a8a29e', 'INDEED', 'monocle not included'], ['h_moon', 'MOON ESTATES', 'lakefront lots by former lake', '#0f172a', '#94a3b8', 'BUY A CRATER', 'air is a separate subscription'],
  ['pet_cat', 'CAT TRANSLATOR', '98% of it is "no"', '#4c1d95', '#ddd6fe', 'TRANSLATE', 'the other 2% is "3 am"'], ['record', 'SILENCE (DELUXE EDITION)', 'now with 4 bonus silences', '#111', '#f472b6', 'LISTEN', 'the live version is louder'],
  ['lemon', 'WHEN LIFE GIVES YOU LEMONS', 'return them. here is how', '#4d7c0f', '#fef08a', 'START A RETURN', 'life does not refund'], ['bomb', 'CALM', 'breathe in. breathe out. quickly', '#0c4a6e', '#bae6fd', 'RELAX', '00:03'],
  ['gcoin', 'COINCOIN', 'a coin you can only spend on this coin', '#78350f', '#fde047', 'BUY THE DIP', 'the dip is on the side'], ['donut', 'HOLE', 'the donut, without the distraction', '#9d174d', '#fbcfe8', 'GET HOLE', 'contains traces of donut'],
  ['h_intern', 'HIRE AN INTERN', 'unpaid with a chance of lunch', '#475569', '#e2e8f0', 'HIRE HIM', 'please. he is right behind the camera'], ['beast', 'BEAST SITTER', 'he is great with kids. do not count them', '#5b21b6', '#c4b5fd', 'BOOK TONIGHT', 'references have stopped replying'],
  ['coco', 'COCONUT PHONE', 'takes calls on speaker', '#422006', '#d6a77a', 'PREORDER', 'does not fit any pocket'], ['pane', 'WINDOW', 'see outside, from inside', '#155e75', '#cffafe', 'OPEN WINDOW', 'bug screen included'],
  ['h_farm', 'BUY MORE SHELVES', 'where would you put the other shelves?', '#7c2d12', '#fdba74', 'SHELVES', 'one bolt left over. it is always important'], ['g7', 'SEVEN: THE SEQUEL TO SIX', 'the critics are counting on it', '#831843', '#fda4af', 'WATCH', 'eight has been confirmed'],
];
// The one where the hand gets it wrong, so that you feel clever. [question, picture, [choice, what happens] x2]
const PICKS = [
  ['king\'s freezing', 'hat_crown', ['give him fire', 'too much fire'], ['give him a duck', 'the duck got his blanket']], ['get him out', 'man_sad', ['pull the pin', 'that was load-bearing'], ['pull the other pin', 'that was his hat']],
  ['she needs a house', 'o_house', ['build a wall', 'now for the other 3'], ['build a door', 'she has shut it']], ['bus brakes are out', 'bus1', ['cut the red wire', 'that was the radio'], ['ring the bell', 'next stop: pond']],
  ['he\'s late for work', 'h_intern', ['give him coffee', 'he can hear colors'], ['give him a nap', 'he has been promoted']], ['what does the cat want?', 'pet_cat', ['food', 'not that food'], ['not food', 'it was food']],
  ['loose rock ahead', 'pet_rock', ['catch it', 'missed by a mile'], ['call for backup', '"busy"']], ['which one is heavier?', 'boulder', ['a ton of rock', 'under review'], ['a ton of feathers', 'got a scale?']],
];
const PERFUME = [['a man runs.', 'a horse was here.', 'the sea. again.', 'she says his name. it is greg.', 'GREG', 'by nobody'], ['i am not me.', 'you are not you.', 'who is driving?', 'DÉBIT', 'pour homme. poor everyone'], ['water.', 'more water.', 'a chair, in the water.', 'why is the chair in the water?', 'CHAIR', 'the new fragrance. wet']];
const DRUGS = [['SCROLLEXA', 'for adults who cannot stop', 'some users report taking up hobbies they saw in videos. if a kayak arrives at your house and you live more than 30 miles from water, you may be eligible for our free roof rack. offer excludes installation.'], ['TAPITRAL', 'for restless thumb', 'tapping along to a turn signal may occur. if you hear clicking on a straight stretch of highway, check to see how long your blinker has been on.'], ['MONDAYZINE', 'turns monday into tuesday', 'may cause you to put the trash out a day early. in our study a whole block did it because one guy did it and he usually gets it right. check local pickup times.']];
const PRICES = ['$199', '$149', '$99', '$49', '$19.99', '3 easy payments of $19.99', '9 difficult payments'], TOOLS = [['hat_chef', 'THE CHOPPER', 'are you still cutting food with your FOOD?'], ['sling', 'THE DOOR-CLOSER', 'tired of standing up to close the door?'], ['plank', 'THE PLANK', 'has your floor ever been slightly too low?'], ['hat_prop', 'THE HEAD FAN', 'has your hair ever been in one place?']];
const LAW = [['DID YOU OR A LOVED ONE TAP A BUTTON?', 'you may be entitled to a number'], ['HAVE YOU BEEN HIT BY A FALLING NINE?', 'bring us the nine, we\'ll do the rest'], ['SLIPPED ON A METAPHOR?', 'we will find the banana']];
const SHOPS = [['BIG RON\'S BEDS', 'CLOSING DOWN SALE', 'our 31st year of closing down'], ['CARPET KINGDOM', 'EVERYTHING MUST GO', 'the carpet is not even attached'], ['DAVE\'S OTHER SHED', 'ONE SHED. NO QUESTIONS', 'dave is in the first shed'], ['JUST LAMPS', 'WE ALSO HAVE A CHAIR', 'the chair is not for sale']];

const cards = deck(CARDS), picks = deck(PICKS), scents = deck(PERFUME), drugs = deck(DRUGS), tools = deck(TOOLS), laws = deck(LAW), locals = deck(SHOPS);
const THANKS = deck(['you are already playing', 'it is installed. it was always installed', 'bonus ad unlocked', 'your name\'s on the mailing list', 'your interest has been noted, and sold', 'check spam for your first 14 welcome emails', 'added to a basket somewhere', '100% of our customers picked that']);
// Each fills `el` and gives back what it does with time, and what the doctor would press. The green button is always there: it is the point.
const get = (text = 'PLAY NOW') => `<button class="get">${text}</button>`;
export const SPOTS = {
  card(el, io, tint) { const [img, name, line, a, b, go, small] = cards(); tint(a, b); el.innerHTML = `${im(img)}<h4>${name}</h4><p>${line}</p>${get(go)}<small>${small || 'gameplay sold separately'}</small>`; },
  pick(el, io, tint) {
    const [q, img, ...two] = picks(); tint('#14532d', '#86efac'); let done = false, shown = 0; el.innerHTML = `<h4>${q}</h4>${im(img)}<p class="fate">can YOU do better?</p><div class="pair">${two.map(([t]) => `<button>${t}</button>`).join('')}</div>${im('hand', 'ghost')}${get('TRY AGAIN')}`; const fate = el.querySelector('.fate'), hand = el.querySelector('.ghost'), b = [...el.querySelectorAll('.pair button')];
    b.forEach((x, i) => { x.onclick = e => { if (!done) { done = true; io.pay(5, e); } else io.pay(1, e); io.sound.thud(); hand.hidden = true; fate.textContent = two[i][1]; if (!io.calm) el.querySelector('img').animate?.([{ transform: 'rotate(-14deg)' }, { transform: 'rotate(14deg)' }, {}], 300); }; });
    return { tick(dt) { if (done || io.calm) return; shown += dt; hand.style.translate = `${Math.sin(shown * 1.8) * 60}px ${Math.abs(Math.cos(shown * 3)) * 8}px`; }, bot() { one(b).click(); } };
  },
  wheel(el, io, tint) {
    const l = ['10% off', 'a hug', 'debt', '11% off', 'ron', 'JACKPOT']; tint('#7f1d1d', '#fca5a5'); let at = 0, busy = false; el.innerHTML = `<h4>SPIN TO WIN</h4><div class="wheel"><i>${l.map((t, i) => `<b style="rotate:${i * 60}deg">${t}</b>`).join('')}</i></div><p>everybody wins something</p>${get('SPIN')}`; const i = el.querySelector('i'), p = el.querySelector('p');
    let left = 0; const spin = e => { if (busy) return; busy = true; left = 2.5; at += 1440 + 57 - (at % 360); i.style.rotate = `${at}deg`; io.sound.click(0.3); io.pay(2, e); p.textContent = 'come on, come on'; };
    return { get: spin, tick(dt) { if (busy && (left -= dt) <= 0) { busy = false; p.textContent = one(['aw, you won a hug', 'c\'mon, spin it for me', 'you won: another spin', 'out of hugs till the truck comes']); io.sound.coin(); } }, bot: () => spin() };
  },
  winner(el, io, tint) {
    tint('#1d4ed8', '#fde047'); let n = 999990 + Math.floor(Math.random() * 8), t = 0; el.classList.add('flash'); el.innerHTML = `<h4>CONGRATULATIONS</h4><p>you are visitor number</p><output></output><p class="fate">wait for it</p>${get('CLAIM')}<small>the prize is being visitor number</small>`; const o = el.querySelector('output'), f = el.querySelector('.fate'), show = () => { o.textContent = n.toLocaleString('en-US'); }; show();
    return { tick(dt) { t += dt; if (t > 0.9) { t = 0; n++; show(); f.textContent = n < 1000000 ? 'so close' : n === 1000000 ? 'that one was somebody else' : 'you just missed it'; } } };
  },
  scent(el, io, tint) {
    const l = scents(); tint('#000', '#3f3f46'); let i = 0, t = 0; el.classList.add('chic'); el.innerHTML = `<p class="fate">${l[0]}</p>${get('smell the screen')}<small>also available as a candle, a car and a mood</small>`; const p = el.querySelector('.fate');
    return { tick(dt) { t += dt; if (t > (i >= l.length - 2 ? 3 : 1.9)) { t = 0; i = (i + 1) % l.length; p.textContent = l[i]; p.classList.toggle('name', i === l.length - 2); if (!io.calm) p.animate?.([{ opacity: 0 }, {}], 700); } } };
  },
  drug(el, io, tint) { const [name, line, bad] = drugs(); tint('#9adbe6', '#f3feff'); el.classList.add('pale'); el.innerHTML = `${im('man_win')}<h4>${name}</h4><p>${line}</p>${get('ASK YOUR DOCTOR')}<div class="fast"><span>${bad} ${bad}</span></div>`; },
  sell(el, io, tint) {
    const [img, name, line] = tools(); tint('#7c2d12', '#fef3c7'); let t = 0, i = -1, n = 1; el.innerHTML = `<p class="fate">${line}</p><div class="heap">${im(img)}</div><h4>${name}</h4><s></s><strong>&nbsp;</strong>${get('CALL NOW')}`; const f = el.querySelector('.fate'), s = el.querySelector('s'), b = el.querySelector('strong'), heap = el.querySelector('.heap');
    return { tick(dt) { t += dt; if (t < 1.7) return; t = 0; if (i < PRICES.length - 1) { i++; s.textContent = i ? PRICES[i - 1] : ''; b.textContent = PRICES[i]; if (i % 2 === 1 && n < 5) { n++; heap.insertAdjacentHTML('beforeend', im(img)); f.textContent = 'BUT WAIT. THERE IS MORE'; } else f.textContent = one(['do not call yet', 'are you calling? stop calling', 'we will throw in the thrower', 'all calls go to my sister after 8']); } } };
  },
  law(el, io, tint) { const [q, line] = laws(); tint('#1e293b', '#fbbf24'); el.innerHTML = `<h4>${q}</h4>${im(one(['h_call', 'pet_rock', 'man_win']))}<p>${line}</p><strong>1-800-NUMBER-UP</strong>${get('SUE SOMEBODY')}<small>filmed in an actual courthouse parking lot</small>`; },
  local(el, io, tint) { const [name, big, line] = locals(); tint('#b91c1c', '#facc15'); el.classList.add('flash'); el.innerHTML = `<h4>${name}</h4><strong class="shout">${big}</strong>${im(one(['o_shop', 'camp', 'hat_cowboy']))}<p>${line}</p>${get('COME ON DOWN')}<small>down is a figure of speech. up</small>`; },
  singles(el, io, tint) { tint('#9d174d', '#fda4af'); const l = [['g3', 'three, 3'], ['g7', 'seven, 7'], ['g9', 'nine, 9'], ['g4', 'four, 4']]; el.innerHTML = `<h4>HOT SINGLE DIGITS IN YOUR AREA</h4><div class="heap four">${l.map(([n, t]) => `<span>${im(n)}<b>${t}</b></span>`).join('')}</div><p>nine wants to be more than a digit</p>${get('CARRY THE ONE')}<small>all digits are over 0</small>`; },
  sponsor(el, io, tint) { tint('#1f2937', '#9ca3af'); let fed = 0; el.innerHTML = `${im('pet_rock')}<h4>THIS IS KEVIN</h4><p class="fate">for just 3 numbers a month you can help us move kevin out of the driveway before it snows</p>${get('SPONSOR KEVIN')}<small>includes a wallet photo of kevin</small>`; return { get(e) { io.pay(2, e); io.sound.coin(); el.querySelector('.fate').textContent = one(['thanks for the gravel', 'that\'s one coat of wax', 'see the stripe? that\'s quartz', `kevin's got ${++fed + 1} sponsors and a ride`]); } }; },
  block(el, io, tint) { tint('#065f46', '#a7f3d0'); let n = 1; el.innerHTML = `${im('hat_cone')}<h4>TIRED OF ADS?</h4><p class="fate">watch this ad for our ad blocker</p>${get('BLOCK ADS')}<small>this ad was brought to you by ads</small>`; return { get(e) { io.pay(2, e); io.sound.click(0.3); el.querySelector('.fate').textContent = `ads blocked: 0. ads watched: ${++n}`; } }; },
  plan(el, io, tint) {
    tint('#312e81', '#c7d2fe'); let k = 1; el.innerHTML = `<h4>CHOOSE YOUR PLAN</h4><div class="plans">${[['free', '$0', 'ads'], ['plus', '$9', 'nicer ads'], ['pro', '$29', 'pro ads']].map(([a, b, c], i) => `<button aria-pressed="${i === 1}"><b>${a}</b><strong>${b}</strong><span>${c}</span></button>`).join('')}</div><p class="fate">most popular with us</p>${get('START TRIAL')}<small>cancel any time between 3:00 and 3:01</small>`; const b = [...el.querySelectorAll('.plans button')], f = el.querySelector('.fate'), set = i => { k = i; b.forEach((x, j) => x.setAttribute('aria-pressed', j === i)); };
    b.forEach((x, i) => { x.onclick = e => { io.pay(1, e); io.sound.click(0.2); if (i === 0) { set(0); f.textContent = 'are you sure? we had plans'; setTimeout(() => { set(2); f.textContent = 'we fixed it for you'; }, 700); } else { set(i); f.textContent = i === 2 ? 'very professional' : 'most popular with us'; } }; }); return { bot() { b[(k + 1) % 3].click(); } };
  },
  sequel(el, io, tint) { tint('#000', '#525252'); let n = 2; el.innerHTML = `<i class="disc"></i><h4>NUMBER GO UP 2</h4><p class="fate">now with a second loading screen</p>${get('PREORDER')}<small>from the makers of the thing you are doing</small>`; return { get(e) { io.pay(2, e); n++; el.querySelector('h4').textContent = `NUMBER GO UP ${n}`; el.querySelector('.fate').textContent = one(['the original cast needed work', 'the button has a brother', 'now in up-o-vision', 'it was a prequel the whole time', 'the sequel with the original bugs']); io.sound.coin(); } }; },
  review(el, io, tint) {
    tint('#0f766e', '#99f6e4'); const l = [['★★★★★', 'i missed carpool again', 'a mom'], ['★★★★★', 'smooth click', 'reviewer of buttons'], ['★☆☆☆☆', 'number went up. wanted sideways', 'greg'], ['★★★★★', 'i use this on cloudy nights', 'an astronomer'], ['★★★★☆', 'would be five but i dropped my phone in soup', 'soup owner'], ['★★★★★', 'i was paid to say', 'paid'], ['★★★★★', 'Travis. dinner\'s in the microwave under a bowl', 'dad']]; const next = deck(l); let t = 9; el.innerHTML = `<h4>PEOPLE ARE TALKING</h4><blockquote><b></b><p></p><cite></cite></blockquote>${get('JOIN THEM')}<small>reviews sorted by star size</small>`; const [b, p, c] = ['b', 'blockquote p', 'cite'].map(q => el.querySelector(q));
    return { tick(dt) { t += dt; if (t > 2.6) { t = 0; const [x, y, z] = next(); b.textContent = x; p.textContent = y; c.textContent = z; } } };
  },
  robot(el, io, tint) {
    tint('#1e3a8a', '#dbeafe'); const ask = deck([['select all the ducks', 'pet_duck', 'pet_rock'], ['select all the buses', 'bus0', 'donut'], ['select everything that is up', 'g9', 'g8'], ['select the unpaid bills', 'man_sad', 'egg']])(); let n = 0; const all = Array.from({ length: 6 }, () => Math.random() < 0.5 ? 1 : 2); el.innerHTML = `<h4>${ask[0]}</h4><div class="grid">${all.map((k, i) => `<button aria-label="picture ${i + 1}">${im(ask[k])}</button>`).join('')}</div><p class="fate">to prove you are not a robot</p>${get('VERIFY')}`; const b = [...el.querySelectorAll('.grid button')];
    b.forEach(x => { x.onclick = e => { x.classList.toggle('on'); io.pay(1, e); io.sound.click(0.25); }; }); return { get(e) { io.pay(3, e); io.sound.coin(); el.querySelector('.fate').textContent = ['a robot would say that', 'you missed a square behind the button', 'fine. you are 40% robot', 'the robots would like to meet you'][n++ % 4]; }, bot() { one(b).click(); } };
  },
};
const spots = deck([...Object.keys(SPOTS), 'card', 'card', 'card', 'pick']);       // the plain ones come round more often
const ways = deck(['lie', 'up', 'flee', 'sure', 'plain']), crosses = deck(['fell', 'times', 'grew']);
export const ADCAP = deck(['paid for by my uncle', 'local ad · cash deal', 'this message was paid for with ducks', 'promoted, but still on the same salary', 'based on an accidental click', 'because you looked at a spoon once', 'because your phone heard you sigh', 'ad 1 of approximately 1']);
// The advert, and the two ways out of it: the cross, which is a picture, and the skip button, which has its own ideas.
export function makeAd(box, io, which) {
  const way = ways(), cross = crosses(); let left = 5, open = false, gone = 0, tries = 0;
  box.innerHTML = '<div class="spot"></div><button class="x" aria-label="trick times sign">×</button><button class="skip" disabled></button>'; const el = box.querySelector('.spot'), skip = box.querySelector('.skip'), it = SPOTS[which || spots()](el, io, (a, b) => { box.style.setProperty('--a', a); box.style.setProperty('--b', b); }) || {};
  const show = () => { skip.disabled = !open; if (!tries) skip.textContent = open ? 'skip ad ›' : way === 'up' ? `skip in ${Math.min(9, 5 + Math.floor(gone))}` : `skip in ${Math.max(1, Math.ceil(left))}`; }; show();
  box.querySelector('.x').onclick = e => { const x = e.currentTarget; if (cross === 'times') { io.say('that\'s a times sign. you got ×2'); io.pay(2, e); io.sound.coin(); } else if (cross === 'grew') { x.classList.add('grew'); io.say('jumbo ×'); io.sound.click(0.3); } else { x.classList.add('fell'); io.say('that was part of the picture'); io.sound.thud(); } };
  el.querySelector('.get').onclick = e => { if (it.get) return it.get(e); io.pay(1, e); io.say(THANKS()); io.sound.click(0.3); };
  skip.onclick = e => { if (!tries++ && way === 'flee') { skip.classList.add('ran'); skip.textContent = 'ok, ok ›'; io.sound.slash?.(); return; } if (tries === 1 && way === 'sure') { skip.textContent = 'are you sure? ›'; io.sound.click(0.2); return; } io.pay(10, e); io.sound.coin(); io.next(); };
  return { tick(dt) { it.tick?.(dt); if (open) return; left -= dt; gone += dt; if (way === 'lie' && left <= 0.6 && gone < 5) { left = 3; io.say('sorry. a bit more'); } if (left <= 0) open = true; show(); }, bot() { if (it.bot) it.bot(); else el.querySelector('.get').click(); } };
}

// The shopping channel: one real thing from the cosmetics shop at a time, and then the show is over. The hurry is made up, and so is the discount: you pay what the shop
// charges. The better the thing is, the bigger the lie, from common to legendary.
export const OFF = [50, 75, 90, 99];
export const lie = (cost, rare = 0) => ({ was: cost * 100 / (100 - OFF[rare]), off: `${OFF[rare]}% off` });
export const SHOW = 5;
const HOSTS = deck(['h_call', 'pet_duck', 'pet_rock', 'man_win', 'pet_cat', 'troop', 'beast', 'pet_ghost']), BURST = deck(['last chance again', 'only 1 left (of each)', 'as seen here', 'new-ish', 'wow, apparently', 'doctors own it']);
const PITCH = deck(['i keep mine out for when my sister comes over', 'lou? that decimal right?', "it's never been that price. legal says i have to tell you", 'we made up the discount right here on live tv', 'i gave my mom one last year and she still has the box', 'spin it around for the folks eating dinner', 'let me get a shoe in here for scale', 'we have a caller. caller, are you breathing?', 'i saw one at the flea market for twice this', 'honey, you already paid the electric bill', 'zoom in. closer, right there', 'i am not allowed to leave until these are gone', 'picture your name on the card in big gold letters', 'works with a denim jacket', 'just the one per customer. my producer\'s keeping the sample', 'they said i was mad to sell this. then they took my keys']);
const TAPE = 'phone lines open till the bowling starts  •  also available in our shop  •  studio lights may affect color  •  please turn your tv down when you call  •  greg from ohio, your wife is on line two  •  ';
export function makeChannel(box, io) {
  const stock = io.stock(), next = stock.length && deck(stock), most = Math.min(SHOW, stock.length), got = []; let nth = 0, over = false, id = '', left = 20, talk = 0, seen = 20000 + Math.floor(Math.random() * 40000), sold = 0;
  box.innerHTML = `<div class="show"><em>LIVE</em><u></u><div class="pic"></div><i class="burst"></i><img class="host" src="art/${HOSTS()}.webp" alt=""><q></q></div><div class="desk"><h4></h4><p></p><div class="cost"><s></s><b></b><strong></strong><span></span></div><div class="two"><button class="buy"></button><button class="nah">next</button></div></div><div class="ticker" aria-hidden="true"><span>${TAPE}${TAPE}</span></div>`;
  const $ = q => box.querySelector(q), price = () => { const g = io.goods(id), b = $('.buy'); if (!sold && $('strong').textContent !== g.price) { $('s').textContent = g.was; $('strong').textContent = g.price; }
    b.disabled = !!sold || !g.can; b.textContent = sold || g.owned ? 'sold to you' : g.can ? 'buy it now' : `${g.short} short`; };
  const show = () => { if (nth >= most) return bye(); nth++; id = next(); sold = 0; left = 20; const g = io.goods(id); $('.pic').innerHTML = g.pic; io.sample(box); $('h4').textContent = g.name; $('.desk p').textContent = `${g.kind}. ${g.desc}`; $('s').textContent = g.was; $('.cost b').textContent = g.off; $('strong').textContent = g.price; $('.burst').textContent = BURST(); $('q').textContent = PITCH(); talk = 5; price(); if (!io.calm) $('.pic').animate?.([{ transform: 'scale(.4) rotate(-20deg)' }, { transform: 'scale(1.1)' }, {}], 380); };
  const bye = () => {
    over = true; id = ''; $('.pic').innerHTML = `<img src="art/${HOSTS()}.webp" alt="">`; $('.host').hidden = $('.cost').hidden = $('.nah').hidden = true; $('em').textContent = 'OFF AIR'; $('u').hidden = true; $('.burst').textContent = most ? 'bye now' : 'sold out';
    $('q').textContent = !most ? "you've got our entire catalog, even the stuff i modeled" : got.length >= most ? "that's the whole van. i'm walking home" : got.length ? "i'd stay, but the next show needs the table" : 'five years of drama school';
    $('h4').textContent = most ? "that's our show" : 'nothing left to sell'; $('.desk p').textContent = !most ? 'we looked in the back and everything' : !got.length ? 'no purchases today, greg from ohio gets to keep his record' : got.length === 1 ? `you bought the ${got[0]}. it was that or sleep` : `you bought ${got.length} things and can only remember the ${got[0]}`;
    const b = $('.buy'); b.disabled = false; b.textContent = 'back to the feed';
  };
  $('.nah').onclick = () => { io.sound.click(0.3); show(); };
  $('.buy').onclick = () => { if (over) { io.sound.click(0.3); return io.next(); } if (sold) return; const { name, can, price: current } = io.goods(id);
    if (!can || current !== $('strong').textContent) return price();
    const said = io.buy(id); if (!said) return; got.push(name); sold = 3.5; price(); $('q').textContent = said; talk = 9; io.sound.fanfare(); };
  show();
  return { tick(dt) {
    if (over) return;
    if (sold) { sold -= dt; if (sold <= 0) return show(); } else { left -= dt; if (left <= -3) return show(); price(); }
    if ((talk -= dt) <= 0) { talk = 5; $('q').textContent = PITCH(); } if (Math.random() < dt * 2) seen += Math.ceil(Math.random() * 9);
    const put = (q, t) => { const e = $(q); if (e.textContent !== t) e.textContent = t; }; put('u', `${nth} of ${most}, ${seen.toLocaleString('en-US')} watching`); put('.cost span', sold ? 'no returns' : left > 0 ? `ends in ${Math.ceil(left)}` : 'one more minute');
  }, bot() { if (!io.calm) $('.host').animate?.([{ transform: 'rotate(-9deg)' }, { transform: 'rotate(9deg)' }, {}], 300); } };       // the doctor does not spend your money
}
