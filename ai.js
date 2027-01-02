// Uppity, the assistant. There is no AI in it and it never goes online: it is a list of tricks and a great deal of confidence.
// It may rename things, move things and put a hat on you. It may never take anything you earned, and one press puts it all back.
import * as C from './core.js';
import { look } from './look.js';
import { WEAR } from './wear.js';
const list = t => t.trim().split('\n').map(l => l.trim()).filter(Boolean);
export const NAMES = Object.fromEntries(list(`
tap | finger exercise | the original
beat | noise | percussion
catch | falling math | bucket work
mine | dirt | career
flap | bird management | bushes
stack | filing | shelves
slice | meal prep | fruit violence
pins | hostage thing | plumbing
merge | adding | number dating
clans | neighbors | HOA
hole | road damage | storage
bridge | team building | commute
pills | pharmacy | wellness
blocks | packing the car | tidying
snake | long guy | hose
fling | bird shipping | returns
go | rocks | advanced rocks
park | valet | traffic
pinball | loud table | furniture
wheels | physical therapy | paperwork
match | candy audit | sorting
feed | lunch break | research
side | other screen | supervisor
doctor | my coworker | competition
calc | wrong answers | taxes
panic | do not press | the good one
crates | boxes | gambling
junk | archives | valuables
inbox | Dale | feelings
pass | homework | chores
hand | the other hand | gloves`).map(l => { const [id, ...n] = l.split(' | '); return [id, n]; }));

const REPORTS = list(`
Good news for your {game} stats. I filed that last round under practice. +{pay}
I looked at your number and rounded it up a bit. +{pay}
I read your terms and conditions. you've agreed to help a man move. +{pay} for the inconvenience
I moved our meeting to right now. +{pay} for attending
Found +{pay} under "other" in your budget
I added five stars to your performance review. +{pay}
I noticed you've tapped {taps} times. I've ordered you a glove. +{pay}
I asked your phone how you're doing. it gave me your battery. +{pay}
I started writing your memoir. so far it's {taps} taps and lunch. +{pay}
I billed the logo redesign to {game}. +{pay} in royalties
I've updated my logo in all the places you just learned to find it. +{pay}
I've included the time I spent deciding which blue. +{pay}
I reviewed {game} and gave it five stars from your account. +{pay}
I translated your game into English. +{pay}
I drew a graph of your number. it goes up, then I ran out of paper. +{pay}
I checked {game} for mistakes and added two so it'd look natural. +{pay}
I've been practicing your signature. +{pay}
I called in sick for you. you didn't say where you work, so I called several places. +{pay}
My {game} tutorial is ready. Step 1 of 83: open the game. +{pay}
I set a reminder for you to remember me. +{pay}
You're in the top 1% of players on this phone. +{pay}
I moved your most used button a little closer to the dent in the glass. +{pay}
I put all your appointments on the same day so you'll only need the one shirt. +{pay}
I made a copy of your best score in case you do better. +{pay}
I credited your fall down the mine as 62 flights of stairs. +{pay}
I put the drill under office supplies, because you use it to get through paperwork. +{pay}`);
const DALE = list(`
I answered Dale for you. he's coming Saturday
I summarized your inbox. Dale is upset about a boat. there's no boat
I told the group chat you'd bring ice
I unsubscribed you from the newsletter, and they'd like to talk about it
I replied "sounds good" to everybody. one of them was the dentist`);
const RENAMED = ['I renamed "{old}" to "{new}". it tested better', '"{old}" was confusing people, so it\'s "{new}" now', 'nobody knew what "{old}" was. I went with "{new}"', '"{new}" is what "{old}" should\'ve been called. you\'re welcome', 'I made "{old}" more accessible. look for "{new}"'];
const SORTED = ['I put your home screen in alphabetical order, by the second letter', 'your icons are sorted now. it\'s by the second letter, so give it a minute'];
const HATS = ['I put you in {hat}. it\'s for your face', 'I had a look at your outfit. you\'re wearing {hat} now', 'Based on your tap history, I\'ve equipped {hat}', '{hat} was just sitting there. now it\'s on you'];
const WRONG = ["I'll take that out of the brochure", "I've moved that answer to the examples of what to avoid", 'great catch. I\'ve done it again, but slower', 'you\'re absolutely right. here\'s another one like it', 'Thanks for the correction. Which part should I keep guessing at?', 'sorry about that. I was going by how confident I felt', 'I\'ve adjusted my confidence from 100% to 99%', 'Thanks. I\'ll cite you as a source next time', 'I hear you. I\'ve added that to a list, and then I renamed the list'];
const BACK = ["Everything's back except my logo. Legal says the old one is gone", "I've restored your layout from a screenshot I took while you were pressing undo", 'All changes undone. Please rate your undo experience', 'I put it all back. I\'ve kept a copy in my heart, which is a folder', 'done. it\'s exactly how you had it, and I\'ve got notes'];
// It starts as a star with a face. Then there's a redesign, and another. None of them can be undone, and "put everything back" doesn't try.
export const NEWS = ["I've been redesigned. The face tested as too trustworthy", "I've been redesigned again. There's an orb now, and we don't know what it does either", 'New logo. The loop stands for connection, and it took nine designers', "I've refreshed my look. The petals represent growth, mostly in the number of petals", "This is my final redesign. It has everything the other logos have"];
export const LEAVE = [
  ['are you sure', 'I just learned your name. it\'s "user"', 'stay', 'cancel'],
  ['before you go', 'would you stay for the same price', 'ok', 'still cancel'],
  ['what\'s the reason', 'please choose the one that\'s closest', 'it\'s too good', 'it renamed my phone'],
  ['one last thing', 'this button and that button do the same thing', 'keep it', 'they don\'t, though'],
  ['was it something I did', 'I\'ve attached a list of everything I did', 'aw', 'yes, that']];
const PAID = ["Your plan now includes a second shade of purple for {n}", 'your plan renewed. it\'s {n} now', 'Renewed at {n}. Includes automatic renewal', 'thank you for being a loyal customer. that\'ll be {n}'];

const tally = (s, k) => { if (s.deeds) s.deeds.n[k] = (s.deeds.n[k] || 0) + 1; };
export const fresh = () => ({ on: true, names: {}, sorted: false, hat: null, put: '', bill: 0, paid: 0, shown: 0, wait: 70, news: 0, log: [] });
export function load(o) {
  const a = fresh(); if (!o || typeof o !== 'object') return a; const n = (x, most) => Number.isFinite(x) && x > 0 ? Math.min(most, Math.floor(x)) : 0;
  a.on = o.on !== false; a.sorted = o.sorted === true; a.bill = n(o.bill, 1e6); a.paid = n(o.paid, 1e6); a.shown = n(o.shown, NEWS.length); a.news = n(o.news, 9); a.wait = Number.isFinite(o.wait) ? Math.max(0, Math.min(400, o.wait)) : 70;
  for (const id in NAMES) if (o.names?.[id] === 0 || o.names?.[id] === 1) a.names[id] = o.names[id];
  const hat = k => typeof k === 'string' && WEAR.some(i => i.slot === 'hat' && i.kind === k); if (hat(o.put)) { a.put = o.put; a.hat = hat(o.hat) ? o.hat : null; }
  if (Array.isArray(o.log)) a.log = o.log.filter(l => Array.isArray(l) && typeof l[1] === 'string').slice(-12).map(l => [l[0] ? 1 : 0, l[1].slice(0, 300)]);
  return a;
}
const from = (l, r) => l[Math.min(l.length - 1, Math.floor(r() * l.length))];
const say = (s, text, you = 0) => { s.ai.log.push([you, text]); if (s.ai.log.length > 12) s.ai.log.shift(); return text; };
export const nameOf = (s, id, plain) => s.ai.on && id in s.ai.names && C.owned(s, 'ai') ? NAMES[id][s.ai.names[id]] : plain;
export const sorted = s => s.ai.on && s.ai.sorted && C.owned(s, 'ai') > 0;
export const changed = s => Object.keys(s.ai.names).length > 0 || s.ai.sorted || !!s.ai.put;
const have = (s, id) => id === 'tap' || id === 'hand' || C.owned(s, id) > 0;
let last = '';
const fresh_ = (l, r) => { let t = from(l, r); if (t === last) t = l[(l.indexOf(t) + 1) % l.length]; return last = t; };

// One piece of help. Mostly it moves something, sometimes it only says it did.
export function help(s, r = Math.random) {
  const a = s.ai, roll = r(), apps = Object.keys(NAMES).filter(id => have(s, id) && a.names[id] !== 1), hats = WEAR.filter(i => i.slot === 'hat' && C.owned(s, i.id) && i.kind !== s.wear.hat);
  if (roll < .4 && apps.length) { const id = from(apps, r), old = nameOf(s, id, id === 'side' ? 'screen' : id); a.names[id] = id in a.names ? 1 : r() < .5 ? 0 : 1; return say(s, fresh_(RENAMED, r).replace('{old}', old).replace('{new}', NAMES[id][a.names[id]])); }
  if (roll < .5 && !a.sorted) { a.sorted = true; return say(s, from(SORTED, r)); }
  if (roll < .62 && hats.length) { const i = from(hats, r); if (!a.put || a.put !== s.wear.hat) a.hat = s.wear.hat || null; a.put = s.wear.hat = i.kind; return say(s, fresh_(HATS, r).replace('{hat}', /^(a|an|the|your|my|some|no) /i.test(i.name) ? i.name : `the ${i.name}`)); }
  if (roll < .74 && C.owned(s, 'inbox')) { s.inbox.n++; return say(s, fresh_(DALE, r)); }
  const pay = C.earn(s, Math.max(1, Math.floor(C.power(s) * 15)), 'luck'), games = C.GAMES.filter(g => have(s, g));
  return say(s, fresh_(REPORTS, r).replace('{pay}', C.short(pay)).replace('{game}', from(games, r)).replace('{taps}', C.fmt(s.taps)));
}
export function putBack(s, r = Math.random) {
  const a = s.ai; a.names = {}; a.sorted = false; if (a.put && s.wear.hat === a.put) { if (a.hat) s.wear.hat = a.hat; else delete s.wear.hat; } a.put = ''; a.hat = null; return say(s, from(BACK, r));
}
export function wrong(s, r = Math.random) { tally(s, 'wrong'); say(s, fresh_(WRONG, r)); return help(s, r); }
// The plan costs 1, then 2, then 3. It has never explained what is in it.
export function renew(s, r = Math.random) { const n = s.ai.bill + 1; if (!C.pay(s, n, 'Uppity, renewed')) return ''; s.ai.bill = n; s.ai.paid++; return say(s, from(PAID, r).replace('{n}', C.fmt(n))); }
export function leave(s) { tally(s, 'cancel'); putBack(s); s.ai.on = false; s.ai.news = 0; s.ai.log = []; }
export function comeBack(s) { s.ai.on = true; s.ai.wait = 70; return say(s, 'Welcome back. Reinstalling my suggestions'); }
// While you play it helps by itself every few minutes. Every third time it also remembers to charge you.
export function tick(s, dt, r = Math.random) {
  const a = s.ai; if (!a.on || (a.wait -= dt) > 0) return ''; a.wait = 150 + r() * 150; a.news = Math.min(9, a.news + 1); if (r() < .34) renew(s, r); return help(s, r);
}

// 0 is the star, 5 is every logo at once. A renewal comes about every eleven minutes of playing. `paid` counts from when the
// redesigns came in, so a plan that was already old starts at the star too. One redesign at a time, however long you were away.
export const logoStep = a => [2, 4, 8, 16, 30].filter(n => a.paid >= n).length;
export function redesign(s) { const a = s.ai; if (!a.on || logoStep(a) <= a.shown) return ''; a.shown++; return say(s, NEWS[a.shown - 1]); }
export function logoState(a, action = 'open') {
  if (!a.on) return 'asleep';
  if (action === 'open') return a.news ? 'caught' : 'idle';
  return { help: 'thinking', wrong: 'wrong', back: 'caught', quit: 'cancel', stay: 'pleased', restart: 'pleased' }[action] || 'idle';
}
export const reactions = {
  thinking: [3800, 'pleased'], pleased: [2500, 'idle'], caught: [3400, 'idle'], wrong: [3100, 'idle']
};

// One sheet, six independent pieces. The only moving elements live in
// reserved space above the reply, or in two small slots in a full chat.
function emblem(el, calm) {
  const talk = el.querySelector('.talk'), top = el.querySelector('.top'), leave = el.querySelector('.leave');
  const logo = '<span class="seal" aria-hidden="true"><i class="outline"></i><i class="up-petals"></i><i class="weave"></i><i class="orb"></i><i class="gleam"></i><i class="spinner"></i><b class="star"></b></span>';
  const room = document.createElement('div');
  room.className = 'studio';
  room.setAttribute('aria-hidden', 'true');
  room.innerHTML = `<div class="wander"><div class="aim"><div class="float"><div class="answer">${logo}</div></div></div></div>`;
  const seal = room.querySelector('.seal');
  for (let i = 0; i < 6; i++) {
    const glint = document.createElement('i');
    glint.className = 'up-flare';
    glint.style.setProperty('--angle', (i * 137 + 22) + 'deg');
    glint.style.animationDelay = -i * .37 + 's';
    seal.append(glint);
  }
  let remaining = 0, started, timer, covered = false;
  function resume() {
    if (!remaining || covered) return;
    started = performance.now();
    timer = setTimeout(() => show(reactions[el.dataset.mood][1]), remaining);
  }
  function show(mood) {
    clearTimeout(timer);
    el.dataset.mood = mood;
    remaining = reactions[mood]?.[0] || 0;
    resume();
  }
  function pause() {
    const hidden = document.hidden || el.hidden || !!document.querySelector('#time:not([hidden]), #still:not([hidden]), #report:not([hidden]), #you:not([hidden]), #beyond:not([hidden])');
    if (covered === hidden) return;
    covered = hidden;
    el.classList.toggle('paused', hidden);
    if (!hidden) return resume();
    clearTimeout(timer);
    if (remaining) remaining = Math.max(1, remaining - (performance.now() - started));
  }
  document.addEventListener('visibilitychange', pause);
  const observer = new MutationObserver(pause);
  for (const page of document.querySelectorAll('#ai, #time, #still, #report, #you, #beyond')) observer.observe(page, { attributeFilter: ['hidden'] });

  // Move the tail and the artwork together. A mirrored page already reverses x.
  const point = b => {
    const x = b ? (b.offsetLeft + b.offsetWidth / 2) / el.clientWidth - .5 : 0;
    el.style.setProperty('--reach', Math.min(7, Math.max(-7, x * 27)) + '%');
    el.style.setProperty('--lean', (x * 19) + 'deg');
  };
  if (!calm) {
    for (const type of ['pointerover', 'pointerdown', 'focusin']) el.addEventListener(type, e => {
      const b = e.target.closest('button');
      if (b && (type !== 'focusin' || !b.hasAttribute('data-close'))) point(b);
    });
    for (const type of ['pointerout', 'pointercancel', 'focusout']) el.addEventListener(type, () => point(null));
  }

  function place() {
    if (el.hidden || !leave.hidden) return;
    // Measure the lines, not the number of characters. A wide typeface or
    // an imported transcript can exhaust the space even on the second turn.
    const lines = [...talk.querySelectorAll('p')], last = lines.at(-1);
    if (!last) return;
    const long = lines.length > 4 || lines.reduce((h, p) => h + p.offsetHeight + 9, 24) > talk.clientHeight - 156;
    if (long) {
      room.remove();
      if (!top.querySelector('.seal')) top.insertAdjacentHTML('afterbegin', logo);
      if (!last.querySelector('.seal')) last.insertAdjacentHTML('beforeend', logo);
    } else {
      top.querySelector('.seal')?.remove();
      last.querySelector('.seal')?.remove();
      if (last.previousSibling !== room) last.before(room);
    }
    el.classList.toggle('compact', long);
    talk.scrollTop = talk.scrollHeight;
  }
  new ResizeObserver(place).observe(talk);
  return (a, action, step = -1) => {
    if (action === 'open') {
      const material = look.plain ? 'line' : look.theme || 'glass';
      el.dataset.material = material;
      const level = look.plain ? Math.max(1, a.shown) : a.shown, star = !level;
      el.style.setProperty('--film', `url("art/uppity/${star ? 'star' : material}.${look.plain ? 'svg' : 'webp'}")`);
      if (star && look.theme) el.style.setProperty('--hat', `url("art/uppity/star_${look.museum ? 'dino_museum' : look.theme}.webp")`); else el.style.removeProperty('--hat');
      el.dataset.level = level;
    }
    // Start at the user’s line, slide toward undo when something changed,
    // then settle above the answer. The tail shares that entire translation.
    el.style.setProperty('--topic', changed({ ai: a }) ? '-6%' : '0%');
    point(null);
    if (step >= 0) {
      if (room.parentNode !== leave) leave.prepend(room);
      room.style.setProperty('--grow', .962 + step * .039);
      [...room.querySelectorAll('.up-flare')].forEach((g, i) => g.hidden = i > step + 1);
    } else {
      room.style.removeProperty('--grow');
      place();
    }
    show(logoState(a, action));
    pause();
  };
}

// ---- the page ----
export function makeAi(el, { state, sound, calm, save, close }) {
  el.innerHTML = `<div class="top"><p><b>Uppity</b><small></small></p><button data-close>close</button></div><div class="talk" aria-live="polite"></div>
  <div class="do"><button data-help>help me</button><button data-wrong>that's wrong</button><button data-back>put everything back</button><button data-quit>cancel my plan</button></div>
  <div class="leave" hidden><h3></h3><p></p><button data-stay></button><button data-go></button></div>`;
  const $ = q => el.querySelector(q), put = (e, t) => { if (e.textContent !== t) e.textContent = t; }; let step = -1;
  const mark = emblem(el, calm);
  function draw(action, fresh = 1) {
    const s = state(), a = s.ai, t = $('.talk');
    t.replaceChildren(...a.log.map(([you, text]) => {
      const p = document.createElement('p');
      p.textContent = text;
      if (you) p.className = 'you';
      return p;
    }));
    if (!calm) for (const p of [...t.children].slice(-fresh)) p.classList.add('new');
    put($('small'), a.on ? a.bill ? `your assistant. the ${C.fmt(a.bill)} plan` : 'your assistant. free trial' : 'canceled');
    $('[data-back]').disabled = !changed(s);
    put($('[data-help]'), a.on ? 'help me' : 'start again');
    for (const k of ['wrong', 'back', 'quit']) $(`[data-${k}]`).hidden = !a.on;
    mark(a, action);
  }
  function ask(n) {
    step = n;
    $('.leave').hidden = n < 0;
    for (const e of [$('.top'), $('.talk'), $('.do')]) e.inert = n >= 0;
    if (n >= 0) {
      const [a, b, c, d] = LEAVE[n];
      put($('h3'), a); put($('.leave p'), b); put($('[data-stay]'), c); put($('[data-go]'), d);
    }
    mark(state().ai, n < 0 ? 'idle' : 'quit', n);
  }
  function act(action, you, f) {
    const s = state();
    say(s, you, 1); f(s); sound.pop(); save();
    draw(action, f === wrong ? 3 : 2);
  }
  el.onclick = e => {
    const b = e.target.closest('button'), k = b && Object.keys(b.dataset)[0];
    if (!k) return;
    const s = state();
    if (k === 'close') return close();
    if (k === 'help') return s.ai.on ? act(k, 'help me', help) : act('restart', 'ok, start again', comeBack);
    if (k === 'wrong') return act(k, "that's wrong", wrong);
    if (k === 'back') return act(k, 'put everything back', putBack);
    sound.click(.25);
    if (k === 'quit') return ask(0);
    if (k === 'stay') { if (step === LEAVE.length - 1) tally(s, 'stayed'); ask(-1); say(s, 'I knew it'); save(); return draw(k); }
    if (step < LEAVE.length - 1) return ask(step + 1);
    ask(-1); leave(s); say(s, 'Plan canceled. Was canceling easy?'); save(); draw(k);
  };
  return { back: () => step >= 0 && (ask(-1), true), show() {
    const s = state();
    if (!s.ai.log.length) say(s, "hi, I'm Uppity, your assistant. I've already started");
    if (step >= 0) ask(-1);
    redesign(s); draw('open');
    s.ai.news = 0; save();
  } };
}
