// The feed: you do not choose, you get the next one. Between the games come small things that want nothing much from you.
// What comes next is worked out first, no DOM in it; then the small things themselves.
import { look } from './look.js';
import { CLIPS, LINES } from './clips.js';
import { ADCAP, makeAd, makeChannel } from './ads.js';
import { LOCAL, COMMENTS as MORE, HANDLES, LOADS as SLOW, POLLS as ASK, deck } from './words.js';
// The satisfying ones, rendered in Blender (tools/blender). Real video files, fetched only when they come round.
export const FILMS = {
  chop: { cap: ['why\'s it crunchy in the middle', 'still the same melon', 'day 41 of cutting this melon'], says: ['that one was not a melon', 'who grew this', 'where is it all going', 'my doctor said more fruit', 'the purple one stained my cutting board', 'leave some for the rest of us'] },
  pour: { cap: ['pure luck. first try', 'we just poured them in', 'they had no idea either'], says: ['now do 10', 'i would\'ve rolled a 6', 'fake. i can see gravity', 'all mine hit the stove', 'one of them is in the wrong place', 'it was always going to be 9'] },
  silk: { cap: ['is this your melon', 'my prom dress was this fabric', 'how to wrap a melon for a wedding'], says: ['where did the first melon go', 'do my landlord', 'the wool one needs a wash', 'it was a car the whole time', 'yo do the marble one again', 'please put it back'] },
  squish: { who: '@bath.tests', cap: ['how many fit in a tub', 'testing the family pack', 'same pressure as last time'], says: ['can you do this with quarters', 'the squeaks must be unreal', 'i got mine by the dozen', 'try a whole bar of soap', 'does the water stay inside', 'that’s how they ship them'] },
  flaps: { who: '@gate.12', cap: ['breakfast departures', 'now boarding by the dozen', 'allow two minutes for a change'], says: ['i miss these boards', 'can i get mine over easy', 'gate 4 still says toast', 'that’s a lot of little hinges', 'can you hear it from the parking lot', 'i’d like the last one on rye'] },
  inkpad: { who: '@wet.type', cap: ['one coat should do it', 'mixing the colors right on the roller', 'can i get this in a gallon'], says: ['i’d stop halfway', 'do a whole alphabet', 'my walls still have the tape on', 'where do you buy the little rollers', 'i need the purple for a bike', 'can you do my house number'] },
  switchback: { who: '@small.ramps', cap: ['six feet of track in a two-foot box', 'the slope’s about nine degrees', 'qualifying heats for marbles'], says: ['i’m following the red one', 'my stairs need those bumpers', 'who’s keeping time', 'which lane is the express', 'my dentist has one of these', 'run a grape through it'] },
  torsion: { who: '@desk.engineering', cap: ['37 coats of nail polish', 'this holds one sheet of paper', 'setting the blinds to half open'], says: ['can you put a light in it', 'i counted 36 twice', 'which screw adjusts the speed', 'these would sell at the airport', 'i’m trying to pause it straight', 'i need this in a stairwell'] },
  icing: { who: '@corner.piece', cap: ['a level teaspoon of frosting', 'makes twelve if you’re careful', 'leave room for the fruit'], says: ['how big is the bag', 'i’d take a bowl of just the middle', 'do you twist from the top', 'i’ve been using a sandwich bag', 'that’s a breakfast serving', 'can i get the striped part by the yard'] },
  inlay: { who: '@quarter.inch', cap: ['five cuts from the scrap pile', 'dry fit before the glue', 'it’s a coaster if you make it small enough'], says: ['show the sawdust', 'how do you get the middle one out', 'that’s the floor at my old dentist', 'what bit did you use', 'i’d keep the cutouts', 'please sell the plans for the jig'] },
  familiar: { who: '@one.hair.brush', cap: ['thinned the paint with pond water', 'how i do the eyes', 'one turn including the base'], says: ['i’m still on the first boot', 'what size brush for the spots', 'does he come with the mushrooms', 'i’d play a whole army of those', 'that hat takes up two squares', 'how long between coats'] },
};
export const BITS = ['soap', 'press', 'marbles', ...Object.keys(FILMS), 'wrap', 'cookies', 'loading', 'poll', ...Object.keys(CLIPS), 'ad', 'ad2', 'ad3', 'ad4', 'ad5', 'ad6', 'channel', 'channel2'];       // six chances of an advert, dealt from one pack

// About half and half, taking turns more often than not, and nothing you have only just seen.
export function pickNext(games, recent, now, r1, r2) {
  const all = [...games, ...BITS], wasBit = BITS.includes(recent.at(-1) ?? now), keep = Math.floor(all.length * 0.5), seen = recent.slice(-keep);
  const from = list => { const l = list.filter(x => x !== now && x !== recent.at(-1)), fresh = l.filter(x => !seen.includes(x)); return fresh.length ? fresh : l; };
  const g = from(games), b = from(BITS), list = g.length && r1 < (wasBit ? 0.7 : 0.35) ? g : b;
  return list[Math.min(list.length - 1, Math.floor(r2 * list.length))];
}

const pick = l => l[Math.floor(Math.random() * l.length)];
const POLLS = [...ASK, ['is the number going up?', 'yes'], ['which way is best?', 'up'], ['should there be more?', 'more'], ['how are you today?', '7'], ['who is winning?', 'number'], ['how long have you been here?', 'a minute']];
const JARS = ['necessary', 'unnecessary', 'chocolate chip', 'the ones that follow you', 'cookies about cookies', 'crumbs'];
const LOADS = ['loading numbers', 'unpacking the numbers', 'loading the loading bar', 'counting the numbers', 'nearly', 'nearly nearly'];
const COMMENTS = [...MORE, 'number go up', 'first', 'why am i still here', 'my phone is at 3%', 'the soap one is better', 'part 2?', 'who is watching this at work', 'up', 'i came here from the soap', 'this healed something', 'is this a game', 'ok one more'];
const WHO = [...HANDLES, '@up', '@button.official', '@soap_dad', '@number_facts', '@notanad', '@press.press', '@thumb', '@just.one.more'];

// Each: what it says underneath, and `make`, which fills the box and gives back what it does as time goes by (`tick`) and what the doctor would press (`bot`).
const usual = deck([...SLOW, ...LOADS]), there = Object.fromEntries(Object.entries(LOCAL).map(([t, l]) => [t, deck(l.loads)])), loads = () => (there[look.theme] && Math.random() < 0.5 ? there[look.theme] : usual)();
const KIND = {
  soap: { cap: 'wait for it', film: 0 }, press: { cap: 'he had it coming', film: 1 }, marbles: { cap: 'they all go in. every time', film: 4 },
  ad: { get cap() { return ADCAP(); }, make: (box, io) => makeAd(box, io) },
  wrap: { cap: 'pop \'em all before dad wakes up', drag: true, make(box, io) {
    let left = 0, again = 0; const fill = () => { const n = 5, size = box.clientWidth / n, rows = Math.max(3, Math.floor(box.clientHeight / size)); left = n * rows; box.innerHTML = `<div class="sheet">${'<button aria-label="bubble"></button>'.repeat(left)}</div>`; }; fill();
    const pop = (el, e) => { if (!el || el.disabled || !box.contains(el) || el.tagName !== 'BUTTON') return; el.disabled = true; el.style.setProperty('--r', Math.random() * 360 + 'deg'); io.sound.click(0.35 + Math.random() * 0.3); navigator.vibrate?.(12); io.pay(1, e, true); if (!--left) { io.pay(15, e); io.sound.fanfare(); io.say('best part of the package'); again = 1.2; } };
    const under = e => pop(document.elementFromPoint(e.clientX, e.clientY)?.closest('.sheet button'), e);
    box.onpointerdown = e => { if (e.target.hasPointerCapture?.(e.pointerId)) e.target.releasePointerCapture(e.pointerId); under(e); }; box.onpointermove = e => { if (e.buttons) under(e); }; box.onclick = e => { if (!e.detail) pop(e.target, null); };
    return { tick(dt) { if (again > 0 && (again -= dt) <= 0) fill(); }, bot() { pop(pick([...box.querySelectorAll('.sheet button:not(:disabled)')]), null); } };
  } },
  cookies: { cap: 'we value your number', make(box, io) {
    let told = 412, on = 0;
    box.innerHTML = `<div class="ask"><h4>we value your number</h4><p>we and our <b>${told}</b> partners would like some cookies.</p>${JARS.map((j, i) => `<button class="jar" role="switch" aria-checked="${i % 2 === 0}"><span>${j}</span><i></i></button>`).join('')}<div class="two"><button class="all">accept all</button><button class="more">accept more</button></div></div>`;
    const yes = (n, e) => { told += n; box.querySelector('b').textContent = told.toLocaleString('en-US'); for (const j of box.querySelectorAll('.jar')) j.setAttribute('aria-checked', true); io.pay(6, e); io.sound.coin(); io.say(++on > 1 ? 'you had already accepted. thank you' : 'thank you. they have all been told'); };
    box.onclick = e => { const j = e.target.closest('.jar'); if (e.target.closest('.all')) return yes(88, e); if (e.target.closest('.more')) return yes(1200, e); if (!j) return;
      if (j.getAttribute('aria-checked') === 'true') { j.setAttribute('aria-checked', false); io.sound.click(0.2); setTimeout(() => { if (!j.isConnected || j.getAttribute('aria-checked') !== 'false') return; j.setAttribute('aria-checked', true); io.say('no'); }, 420); } else { j.setAttribute('aria-checked', true); io.pay(1, e); io.sound.click(0.3); } };
    return { tick() {}, bot() { (box.querySelector('.jar[aria-checked=false]') || pick([...box.querySelectorAll('.two button')])).click(); } };
  } },
  loading: { cap: 'satisfying', make(box, io) {
    box.innerHTML = '<div class="load"><p></p><u><i></i></u><output>0%</output></div>'; let at = 0, held = 0, rest = 0, paid = 0, n = 0, step = -1, said = ''; const word = k => { if (k !== step) { step = k; said = loads(); } return said; }; const [p, i, o] = ['p', 'i', 'output'].map(q => box.querySelector(q));
    const push = v => { at = Math.min(at < 99 ? 99 : 100, at + v); };
    box.onclick = e => { if (rest) return; push(1.5); io.pay(1, e); io.sound.click(0.25); };
    return { tick(dt) {
      if (rest) { rest -= dt; if (rest <= 0) { rest = 0; at = held = paid = 0; n++; box.classList.remove('full'); } return; }
      if (at < 99) push(dt * (6 + 22 * Math.abs(Math.sin(at * 0.09)))); else if ((held += dt) > 3) at = 100;
      while (paid + 10 <= at) { paid += 10; io.pay(1, null, true); }
      p.textContent = at >= 100 ? pick(['loaded on hotel wifi', '100% and change', '4 pixels loaded']) : at >= 99 ? 'nearly nearly' : word(Math.floor(at / 22)); i.style.width = at + '%'; o.textContent = Math.floor(at) + '%';
      if (at >= 100) { rest = 3; io.pay(12, null); io.sound.fanfare(); box.classList.add('full'); }
    }, bot() { box.click(); } };
  } },
  poll: { cap: 'have your say', make(box, io) {
    const [q, a] = pick(POLLS); let votes = 1000000 + Math.floor(Math.random() * 8e6), mine = 0; box.innerHTML = `<div class="ask"><h4>${q}</h4><button class="vote"><i></i><span>${a}</span><b></b></button><p>${votes.toLocaleString('en-US')} votes</p></div>`;
    const show = t => { box.querySelector('p').textContent = `${votes.toLocaleString('en-US')} votes${t}`; };
    box.querySelector('.vote').onclick = e => { votes++; mine++; box.classList.add('voted'); box.querySelector('b').textContent = '100%'; io.pay(mine > 1 ? 1 : 8, e); io.sound[mine > 1 ? 'click' : 'coin'](0.3); show(mine === 1 ? '. it was close' : mine < 5 ? '. you voted again' : '. democracy'); };
    return { tick(dt) { if (Math.random() < dt * 3) { votes += Math.ceil(Math.random() * 9); if (!mine) show(''); } }, bot() { box.querySelector('.vote').click(); } };
  } },
};

for (const [id, c] of Object.entries(CLIPS)) KIND[id] = { cap: c.cap, says: c.says, clip: c.make };
for (const [id, l] of Object.entries(LINES)) KIND[id].says = l;
for (const [id, f] of Object.entries(FILMS)) KIND[id] = { ...f, movie: id };
for (const n of [2, 3, 4, 5, 6]) KIND['ad' + n] = KIND.ad;
KIND.channel = KIND.channel2 = { cap: ['number shopping network', 'LIVE until morning', 'this is a real shop. sorry'], make: makeChannel };
const isVideo = k => k.film !== undefined || !!k.clip || !!k.movie;

// A film stops by itself when nobody has asked for the next moment of it: the shop is up, or the page is busy.
function makeFilm(box, id) {
  const v = document.createElement('video'); let last = performance.now(), asked = 0;
  v.muted = v.loop = v.playsInline = true; v.setAttribute('muted', ''); v.setAttribute('aria-hidden', 'true'); v.disablePictureInPicture = true; v.preload = 'auto'; v.poster = `art/film_${id}.webp`; v.src = `art/film_${id}.mp4`; box.append(v);
  v.ontimeupdate = () => { if (performance.now() - last > 600) v.pause(); };
  const go = () => { asked = performance.now(); v.play()?.catch(() => {}); };         // a phone saving its battery says no, and shows the still
  v.onclick = go; return { tick() { last = performance.now(); if (v.paused && last - asked > 1000) go(); }, stop() { v.pause(); v.removeAttribute('src'); v.load(); } };
}

// `io` is what the page lends it: pay, say, sound, next, whether things are in colour yet, and how to draw a video.
export function makeFeed(el, io) {
  let on = '', it = null, film = null, reel = null, says = null, life = 0, second = 0, likes = 0, liked = 0, talk = 0, cv = null, start = null, cap = '';
  el.innerHTML = '<div class="box"></div><div class="foot"><i class="said" aria-hidden="true"></i><p><b></b><span></span></p><button class="like" aria-label="like"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 27C4 19 5 9 11 8c3 0 4 2 5 4 1-2 2-4 5-4 6 1 7 11-5 19z" fill="currentColor"/></svg><span></span></button></div>';
  const comment = deck(COMMENTS), $ = q => el.querySelector(q), like = $('.like'), said = $('.said'), count = () => { like.lastChild.textContent = likes < 1000 ? likes : (likes / 1000).toFixed(1) + 'k'; };
  like.onclick = e => { likes++; if (++liked === 1) io.say('liked for life'); like.classList.add('on'); count(); io.pay(1, e); io.sound.click(0.3); if (!io.calm) like.animate?.([{ transform: 'scale(1.3)' }, {}], 200); };
  el.addEventListener('pointerdown', e => { start = KIND[on]?.drag && $('.box').contains(e.target) ? null : [e.clientX, e.clientY]; });
  el.addEventListener('pointerup', e => { if (!start) return; const dy = e.clientY - start[1], dx = e.clientX - start[0]; start = null; if (dy < -50 && Math.abs(dy) > Math.abs(dx)) io.next(); });
  el.addEventListener('pointercancel', () => { start = null; });
  return {
    get on() { return on; },
    // `seen` is how many things have gone by: the more, the more there is on it.
    show(id, seen) {
      on = id; life = second = liked = 0; talk = 3; el.hidden = false; el.dataset.bit = KIND[id] === KIND.ad ? 'ad' : KIND[id] === KIND.channel ? 'channel' : id; el.classList.toggle('loud', io.loud());
      const old = $('.box'), box = document.createElement('div'); box.className = 'box'; old.replaceWith(box); said.textContent = ''; said.hidden = seen < 14 || !isVideo(KIND[id]); says = KIND[id].says && deck(KIND[id].says); { const c = KIND[id].cap; cap = Array.isArray(c) ? pick(c) : c; }       // never over something you could press
      $('.foot b').textContent = KIND[id].who ?? pick(WHO); $('.foot p span').textContent = cap + (seen > 24 ? '  #up #number #fyp #up' : ''); like.hidden = seen < 5; like.classList.remove('on'); likes = 200 + Math.floor(Math.random() * 90000); count();
      film?.stop(); film = null; reel = null; const watch = { tick() {}, bot() { if (!like.hidden) like.click(); } }; if (KIND[id].movie) { cv = null; film = makeFilm(box, id); it = { ...watch, tick: film.tick }; } else if (isVideo(KIND[id])) { reel = KIND[id].clip?.() || null; cv = document.createElement('canvas'); box.append(cv); it = watch; } else { cv = null; it = KIND[id].make(box, io); }
    },
    hide() { film?.stop(); film = null; on = ''; it = cv = reel = null; el.hidden = true; $('.box').textContent = ''; },
    tick(dt) {
      if (!on) return; const now = on; life += dt; it.tick(dt); if (on !== now) return;
      if ((cv || film) && (second += dt) >= 1) { second -= 1; io.pay(1, null, true); }                       // watching counts
      if (!said.hidden && (talk -= dt) < 0) { talk = 2.4 + Math.random() * 2; said.textContent = (says && Math.random() < 0.45 ? says : comment)(); if (!io.calm) said.animate?.([{ transform: 'translateY(12px)', opacity: 0 }, {}], 220); }
    },
    draw(dt) {
      if (!cv) return; const k = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
      if (cv.width !== Math.round(w * k) || cv.height !== Math.round(h * k)) { cv.width = Math.round(w * k); cv.height = Math.round(h * k); }
      const g = cv.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); if (reel) { g.imageSmoothingQuality = 'high'; reel(g, w, h, life); } else io.video(g, w, h, KIND[on].film, life);
    },
    bot() { it?.bot(); },
  };
}
