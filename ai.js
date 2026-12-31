// Uppity, the assistant. There is no AI in it and it never goes online: it is a list of tricks and a great deal of confidence.
// It may rename things, move things and put a hat on you. It may never take anything you earned, and one press puts it all back.
import * as C from './core.js';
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
const WRONG = ['great catch. I\'ve done it again, but slower', 'you\'re absolutely right. here\'s another one like it', 'Thanks for the correction. Which part should I keep guessing at?', 'sorry about that. I was going by how confident I felt', 'I\'ve adjusted my confidence from 100% to 99%', 'Thanks. I\'ll cite you as a source next time', 'I hear you. I\'ve added that to a list, and then I renamed the list'];
const BACK = ['All changes undone. Please rate your undo experience', 'I put it all back. I\'ve kept a copy in my heart, which is a folder', 'done. it\'s exactly how you had it, and I\'ve got notes'];
export const LEAVE = [
  ['are you sure', 'I just learned your name. it\'s "user"', 'stay', 'cancel'],
  ['before you go', 'would you stay for the same price', 'ok', 'still cancel'],
  ['what\'s the reason', 'please choose the one that\'s closest', 'it\'s too good', 'it renamed my phone'],
  ['one last thing', 'this button and that button do the same thing', 'keep it', 'they don\'t, though'],
  ['was it something I did', 'I\'ve attached a list of everything I did', 'aw', 'yes, that']];
const PAID = ['your plan renewed. it\'s {n} now', 'Renewed at {n}. Includes automatic renewal', 'thank you for being a loyal customer. that\'ll be {n}'];

export const fresh = () => ({ on: true, names: {}, sorted: false, hat: null, put: '', bill: 0, wait: 70, news: 0, log: [] });
export function load(o) {
  const a = fresh(); if (!o || typeof o !== 'object') return a; const n = (x, most) => Number.isFinite(x) && x > 0 ? Math.min(most, Math.floor(x)) : 0;
  a.on = o.on !== false; a.sorted = o.sorted === true; a.bill = n(o.bill, 1e6); a.news = n(o.news, 9); a.wait = Number.isFinite(o.wait) ? Math.max(0, Math.min(400, o.wait)) : 70;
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
  if (roll < .62 && hats.length) { const i = from(hats, r); if (!a.put) a.hat = s.wear.hat || null; a.put = s.wear.hat = i.kind; return say(s, fresh_(HATS, r).replace('{hat}', /^(a|an|the|your|my|some|no) /i.test(i.name) ? i.name : `the ${i.name}`)); }
  if (roll < .74 && C.owned(s, 'inbox')) { s.inbox.n++; return say(s, fresh_(DALE, r)); }
  const pay = C.earn(s, Math.max(1, Math.floor(C.power(s) * 15)), 'luck'), games = C.GAMES.filter(g => have(s, g));
  return say(s, fresh_(REPORTS, r).replace('{pay}', C.short(pay)).replace('{game}', from(games, r)).replace('{taps}', C.fmt(s.taps)));
}
export function putBack(s, r = Math.random) {
  const a = s.ai; a.names = {}; a.sorted = false; if (a.put && s.wear.hat === a.put) { if (a.hat) s.wear.hat = a.hat; else delete s.wear.hat; } a.put = ''; a.hat = null; return say(s, from(BACK, r));
}
export function wrong(s, r = Math.random) { say(s, fresh_(WRONG, r)); return help(s, r); }
// The plan costs 1, then 2, then 3. It has never explained what is in it.
export function renew(s, r = Math.random) { const n = s.ai.bill + 1; if (!C.pay(s, n, 'Uppity, renewed')) return ''; s.ai.bill = n; return say(s, from(PAID, r).replace('{n}', C.fmt(n))); }
export function leave(s) { putBack(s); s.ai.on = false; s.ai.news = 0; s.ai.log = []; }
export function comeBack(s) { s.ai.on = true; s.ai.wait = 70; return say(s, 'Welcome back. Reinstalling my suggestions'); }
// While you play it helps by itself every few minutes. Every third time it also remembers to charge you.
export function tick(s, dt, r = Math.random) {
  const a = s.ai; if (!a.on || (a.wait -= dt) > 0) return ''; a.wait = 150 + r() * 150; a.news = Math.min(9, a.news + 1); if (r() < .34) renew(s, r); return help(s, r);
}

// ---- the page ----
export function makeAi(el, { state, sound, calm, save, close }) {
  el.innerHTML = `<div class="top"><p><b>Uppity</b><small></small></p><button data-close>close</button></div><div class="talk" aria-live="polite"></div>
  <div class="do"><button data-help>help me</button><button data-wrong>that's wrong</button><button data-back>put everything back</button><button data-quit>cancel my plan</button></div>
  <div class="leave" hidden><h3></h3><p></p><button data-stay></button><button data-go></button></div>`;
  const $ = q => el.querySelector(q), put = (e, t) => { if (e.textContent !== t) e.textContent = t; }; let step = -1;
  function draw(fresh = 0) {
    const s = state(), a = s.ai, t = $('.talk'); t.replaceChildren(...a.log.map(([you, text]) => { const p = document.createElement('p'); p.textContent = text; if (you) p.className = 'you'; return p; }));
    if (!calm) for (const p of [...t.children].slice(t.children.length - fresh)) p.animate([{ transform: 'translateY(14px)', opacity: 0 }, {}], { duration: 200, easing: 'ease-out' });
    t.scrollTop = t.scrollHeight; put($('small'), a.on ? a.bill ? `your assistant. the ${C.fmt(a.bill)} plan` : 'your assistant. free trial' : 'canceled'); $('[data-back]').disabled = !changed(s);
    put($('[data-help]'), a.on ? 'help me' : 'start again'); for (const k of ['wrong', 'back', 'quit']) $(`[data-${k}]`).hidden = !a.on;
  }
  function ask(n) { step = n; $('.leave').hidden = n < 0; if (n < 0) return; const [a, b, c, d] = LEAVE[n]; put($('h3'), a); put($('.leave p'), b); put($('[data-stay]'), c); put($('[data-go]'), d); }
  function act(you, f) { const s = state(), n = s.ai.log.length; say(s, you, 1); f(s); sound.pop(); save(); draw(Math.max(2, s.ai.log.length - n)); }
  el.onclick = e => {
    const b = e.target.closest('button'), k = b && Object.keys(b.dataset)[0]; if (!k) return; const s = state(); if (k === 'close') return close();
    if (k === 'help') return s.ai.on ? act('help me', help) : act('ok, start again', comeBack); if (k === 'wrong') return act('that\'s wrong', wrong); if (k === 'back') return act('put everything back', putBack);
    sound.click(.25); if (k === 'quit') return ask(0); if (k === 'stay') { ask(-1); say(s, 'I knew it'); save(); return draw(1); }
    if (step < LEAVE.length - 1) return ask(step + 1); ask(-1); leave(s); say(s, 'Plan canceled. Was canceling easy?'); save(); draw(1);
  };
  return { back: () => step >= 0 && (ask(-1), true), show() { const s = state(); s.ai.news = 0; if (!s.ai.log.length) say(s, 'hi, I\'m Uppity, your assistant. I\'ve already started'); ask(-1); save(); draw(1); } };
}
