import * as C from './core.js';
import * as sound from './sound.js';
import { makePet, tip } from './pets.js';
import { makeFeed, pickNext } from './feed.js';
import { dressOf, settle } from './dress.js';
import { drawScreens, drawVideo } from './screens.js';
import { makePass } from './pass.js';
import { makeLoot, drop, crates } from './loot.js';
import { makeJunk, turnUp, unseen } from './junk.js';
import * as Shelf from './shelf.js';
import * as Deeds from './deeds.js';
import { makeCopies } from './copy.js';
import { makeDoor } from './door.js';
import { makeInbox, arrive, digits as every } from './inbox.js';
import * as AI from './ai.js';
import { makeGames } from './games.js';
import { makeEvents } from './events.js';
import { makeWander } from './wander.js';
import { makeArrow } from './arrow.js';
import { makeGuide, visiblePrice } from './guide.js';
import { makeGoat } from './goat.js';
import { makeRunner } from './runner.js';
import { ICONS } from './home.js';
import { paintApp, homeSheet } from './apps.js';
import { TREE, PARTS, SHOPS, PEOPLE } from './trees.js';
import { coat, coated, COATS, want, put as put3 } from './art.js';
import { you, BODY, face as front, drawYou, recall, forget, open as openPicture, crop, keep, ready as meet } from './you.js';
import { WEAR, DIPS, hatTag, setHat, SLOTS, ODD, RARE, BADGE, BUNDLES, worn, hatsOn, lenses, touch, drawTouch, sample } from './wear.js';
import { clanTime, KIND } from './clan.js';
import { makeCalc, show, KEYS } from './calc.js';
import { makeSlip } from './slip.js';
import { lie } from './ads.js';
import { MACHINES } from './machines.js';
import { look, setLook, setTheme, THEME, face, ACCENT, SKIN } from './look.js';
import { LOCAL, NEWS, ABOUT, MUTTER, ASIDE, EDGE, TAGS, STAFF, TERMS, CARRIER, SCREEN, CASE, FOOT, deck } from './words.js';
import { makeReport, bestText, clock } from './report.js';

const $ = id => document.getElementById(id);
const KEY = 'number-go-up';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

let s, stored;
try { stored = localStorage.getItem(KEY); s = C.load(stored); } catch { s = C.fresh(); }
// Two of these open at once must not write over each other: the one you touched last has the save, and the other stands still until you come back to it.
let stale = false, unsaved = false;
addEventListener('storage', e => { if (e.key === KEY && e.newValue && e.newValue !== stored) stale = true; });
const save = () => {
  if (stale) return;
  s.last = Date.now();
  try {
    // A pagehide can beat the storage event from a second tab.
    if (stored !== undefined && localStorage.getItem(KEY) !== stored) { stale = true; return; }
    const raw = JSON.stringify(s);
    localStorage.setItem(KEY, raw); stored = raw; unsaved = false;
  }
  catch {
    if (!unsaved) say("can't save here. save a copy in the shop", 9000);
    unsaved = true;
  }
  phone?.note(JSON.stringify(C.note(s, look.theme || (look.n ? 'loud' : ''))));
};
// The app has a widget. It is told the number whenever that is saved, and what you look like when you leave.
const phone = window.phone;
function pose() { if (phone) phone.me(...['', 'win'].map(m => { const c = document.createElement('canvas'); c.width = c.height = 288; drawYou(c.getContext('2d'), 144, 280, 280, m); return c.toDataURL(); })); }
function pressed() { const n = phone?.taps() || 0, got = C.pressed(s, n); if (got) { save(); say(`+${C.fmt(got)} from pressing it on the way in`, 7000); } return got; }

const stage = $('stage'), pad = $('pad'), fx = $('fx'), g = fx.getContext('2d');
let w = 0, h = 0, shown = s.total, floats = [], message = '', messageUntil = 0, padBox = { x: 0, y: 0, r: 80 };

let numWide = 0, numFor = 0, numBy = '';        // what the big number was last sized for
let welcome = 0;                    // until when the number climbs slowly, after time away
const fingers = new Map();
let doctor = false, his = false, touched = performance.now();              // is it playing itself, is this run its run, and when were you last here
let why = '', madeSeen = s.made;        // why the last zero was earned
const STREAKS = ['beat', 'catch', 'match'], RUNS = [...STREAKS, 'mine', 'sky', 'stack', 'snake', 'flap', 'slice', 'fling', 'pins', 'bridge', 'hole', 'blocks', 'park', 'go', 'pinball', 'wheels'];
let runs = {};                                  // how far the doctor got in the run you are both on
const say = (text, ms = 2200) => { message = doctor || runs[s.mode]?.base > 0 ? text.replace('. your best', '') : text; messageUntil = performance.now() + ms; };

let jolt = 0;                                                   // the number gets knocked about once things are loud
const PARTY = ['#ffffff', '#ffe600', '#ff5fe2', '#00f0ff', '#a6ff00'];
const mirrored = () => s.hand === 'mirror';                      // then left is right, for fingers and keys too
const api = {
  get s() { return s; }, sound, say, streak: 0, get squeezed() { return !$('shop').hidden; },
  release: () => { if (!fingers.size) pad.classList.remove('down'); },
  // Small tallies for the achievements. Yours only. `most` keeps the highest instead of adding up.
  tally(k, by = 1, most = false) { if (!doctor) (most ? Deeds.reach : Deeds.bump)(s, k, by); },
  // Bests are yours to set. The doctor's do not count, nor does its share of a run you took over.
  record(game, value) {
    if (doctor) { if (RUNS.includes(game)) runs[game] = C.inherit(value); return; }
    const mine = runs[game] ? C.yours(runs[game], value, STREAKS.includes(game)) : value;
    if (C.record(s, game, mine)) why = bestText(game, mine);
  },
  mult: () => C.streakMult(s, api.streak),
  pad: () => padBox,
  hit() {
    pad.classList.add('down');
    const d = C.definition(s);
    if (d > 0.08) sound.click(Math.min(0.4, d));       // silent at first, then a click grows in
    if (d > 0.3) navigator.vibrate?.(8);
    drawDefinition();
  },
  // What the player earns: surprises multiply it, and now and then a hit is lucky.
  win(amount, x, y, big) {
    const lucky = s.total >= 25 && Math.random() < C.luckyChance(s);
    if (lucky) { perkPays('luck'); sound.coin(); navigator.vibrate?.(25); }
    api.gift(amount * events.mult() * (doctor ? 0.5 : 1) * (lucky ? C.luckyPays(s) : 1), x, y, big, lucky ? 'lucky ' : '', doctor ? 'doctor' : s.mode);
    if (look.n && !calm) jolt = Math.min(1, jolt + (big || lucky ? 0.8 : 0.3));
  },
  gift(amount, x, y, big = true, word = '', from = 'luck') {
    C.earn(s, amount, from);
    if (s.mode !== 'bridge') s.seen[s.mode] = true;  // Bridge scores before the first touch. Steering clears its hint.
    if (word || big || C.definition(s) > 0.2) {
      const rim = look.theme === 'dino' && look.n && s.mode === 'tap' && !word && x === padBox.x;
      floats.push({ text: word + '+' + (amount > 0 && amount < 1 ? +amount.toFixed(2) : C.short(amount)), gold: !!word, tilt: (Math.random() - .5) * look.n, color: (!look.plain || feed.on) && C.noise(s) > 0.6 && !calm ? PARTY[Math.floor(Math.random() * PARTY.length)] : '#fff', x: rim ? x + (s.taps % 2 ? 1 : -1) * Math.min(x - 48, padBox.r * 1.22) : x + (Math.random() - .5) * (s.mode === 'tap' ? padBox.r * 1.8 : 40), y: rim ? y + padBox.r * .78 : y - 20, t: 0, big: big || !!word });
      if (floats.length > 24) floats.shift();
    }
  },
};
let { games, resize } = makeGames(api);
const arrow = makeArrow({ get: () => s.arrow, set: v => { s.arrow = v; save(); }, has: () => C.hasArrow(s), mode: () => feed.on ? 'feed' : s.mode, sound, lit: () => events.mult() > 1, got: () => { sound.fanfare(); navigator.vibrate?.([40, 60, 120]); say("something's on your forehead", 7000); } });
const freshGames = () => { ({ games, resize } = makeGames(api)); resize(w, h, s.mode); };      // nothing they had in hand is kept
api.changed = kind => { document.body.dataset.event = kind; $('banner').textContent = events?.title || ''; };
const events = makeEvents(api), wander = makeWander(api);

// ---- the second screen ----
const tiny = $('tiny'), tg = tiny.getContext('2d'), pet = makePet();
const side = $('side'), run = $('run'), rg = run.getContext('2d');
let sw = 0, sh = 0;
const runner = makeRunner((n, mine) => {
  if (mine) sound.note(n);
  return C.short(C.earn(s, C.power(s) * n * (mine ? 3 : 1) * events.mult(), 'side'));
});
const sideOn = () => C.owned(s, 'side') > 0 && !s.sideOff;
const showSide = on => { s.sideOff = !on; save(); refresh(); };
$('sidehide').onclick = () => { showSide(false); say('find it again on the home screen', 3000); };
run.addEventListener('pointerdown', e => {
  e.preventDefault(); sound.wake();
  const r = run.getBoundingClientRect();
  runner.steer(Math.floor((mirrored() ? r.right - e.clientX : e.clientX - r.left) / r.width * 3));
});
const sharp = () => { const px = THEME[worn.skin]?.px; return px ? 1 / px : Math.min(3, devicePixelRatio || 1); };      // canvas dots to a page one
function fitSide() {
  const k = sharp();
  sw = run.clientWidth; sh = run.clientHeight;
  run.width = sw * k; run.height = sh * k;
  rg.setTransform(k, 0, 0, k, 0, 0); rg.imageSmoothingEnabled = k >= 1;
}
new ResizeObserver(fitSide).observe(run);
function fitTiny() { const k = sharp(); tiny.width = tiny.clientWidth * k; tiny.height = tiny.clientHeight * k; tg.setTransform(k, 0, 0, k, 0, 0); }
new ResizeObserver(fitTiny).observe(tiny);

// ---- the button gaining definition ----
function drawDefinition() {
  const d = C.definition(s), part = (from, to) => Math.max(0, Math.min(1, (d - from) / (to - from)));
  const st = document.documentElement.style;
  st.setProperty('--d', d);
  st.setProperty('--round', 50 * part(0.02, 0.35) + '%');
  st.setProperty('--l1', part(0.15, 0.4));
  st.setProperty('--l2', part(0.3, 0.6));
  st.setProperty('--l3', part(0.5, 0.8));
  st.setProperty('--l4', part(0.7, 1));
}

// ---- the home screen, and switching games ----
// The doctor goes on, idle, off and round again. Off means off at once, and the run is yours.
const DOCTOR_SAYS = { on: 'on: the doctor always plays', idle: 'idle: the doctor plays when you stop', off: 'off: the doctor is out' };
function turnDoctor() {
  s.doctor = C.DOCTOR[(C.DOCTOR.indexOf(s.doctor) + 1) % C.DOCTOR.length];
  if (s.doctor === 'off') takeOver();
  if (s.doctor === 'on' && s.mode !== 'tap') cancelInputs();
  touched = performance.now(); save(); refresh();
  say(DOCTOR_SAYS[s.doctor], 3000);
}
$('doc').onclick = () => { sound.wake(); turnDoctor(); $('doc').blur(); };
// Shop rows and icons that are switches once bought.
// The music goes round everything you own, then off.
// The rhythm game comes with its own song. Another one can be put on while you are in there, and it stays in there.
const inBeat = () => s.mode === 'beat' && !feed.on, song = () => inBeat() ? s.beatSong || 'night' : s.wear.music || '';
const mixtape = () => WEAR.filter(i => i.slot === 'music' && (C.owned(s, i.id) || (inBeat() && i.kind === 'night')));
const playing = () => s.noMusic ? null : mixtape().find(i => i.kind === song());
function turnMusic() {
  const list = mixtape(), i = list.indexOf(playing()), then = list[i + 1];
  s.noMusic = !then; if (then && inBeat()) s.beatSong = then.kind; else if (then) s.wear.music = then.kind;
  tune(); save(); refresh(); say(then ? `now playing: ${then.name}` : 'music off', 3000);
}
function tune() {                                      // if you are in the rhythm game, it starts again at the new speed
  const was = sound.bpm(); sound.setMusic(song(), s.noMusic);
  if (was !== sound.bpm() && s.mode === 'beat' && !feed.on) games.beat.enter();
}
const SWITCH = { side: { state: () => s.sideOff ? 'off' : 'on', turn: () => showSide(s.sideOff) }, doctor: { state: () => s.doctor, turn: turnDoctor } };
const LOOK_SWITCH = Object.fromEntries(C.LOOKS.map(i => [i.id, { state: () => s.quiet || s.plain[i.look] ? 'off' : 'on', turn: () => { if (s.quiet) { bright(); delete s.plain[i.look]; } else if (s.plain[i.look]) delete s.plain[i.look]; else s.plain[i.look] = true; sound.click(0.3); save(); refresh(); } }]));
// The plain theme goes over everything, and the colors come back the way they were. Picking anything colorful ends it.
const LOUD_SLOTS = ['skin', 'num', 'touch', 'badge', 'button', 'screen'];
const bright = () => { s.quiet = false; louds = C.loud(s); dress(); };
function quieten() { sound.wake(); sound.click(0.3); if (s.quiet) bright(); else { s.quiet = true; dress(); } save(); refresh(); }
const switchOf = id => SWITCH[id] || LOOK_SWITCH[id];
// A phone, inside your phone. Widgets, then the games, then everything that is not a game.
const TOOLS = ['prestige', 'shelf', 'feed', ...Object.keys(SWITCH), 'calc', 'panic', 'crates', 'junk', 'inbox', 'ai', 'pass', 'hand'];
const app = (m, i) => `<button data-mode="${m}" data-n="${i}" style="--accent:${ACCENT[m]}">${ICONS[m]}<canvas aria-hidden="true"></canvas><em hidden></em><span>${m}</span></button>`;
$('home').innerHTML = `<i class="clouds" aria-hidden="true"><i></i><i></i><i></i></i><p><span><span id="clock"></span><i id="carrier" aria-hidden="true"></i></span><span class="bars"><i></i><i></i><i></i><i></i><b id="battery"></b></span></p>
  <div class="widgets"><button data-mode="stats"><svg viewBox="0 0 120 44" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40L14 37 28 38 42 30 56 31 70 21 84 22 98 11 120 3"/></svg><canvas hidden aria-hidden="true"></canvas><b>it went up</b></button><button data-mode="music"><i class="disc"></i><canvas hidden aria-hidden="true"></canvas><span></span></button></div>
  <div class="grid">${C.GAMES.map(app).join('')}</div><h3>not games</h3><button data-mode="you" id="stand" aria-label="you"><i class="lens" hidden></i><canvas width="240" height="280"></canvas></button><div class="grid tools">${TOOLS.map(app).join('')}</div>
  <div class="volume">${[['music', 'music'], ['sound', 'sounds']].map(([k, name]) => `<label><span>${name}<output></output></span><input type="range" min="0" max="11" step="1" data-vol="${k}"></label>`).join('')}</div><button id="quiet" hidden></button><small id="hint" aria-hidden="true"></small>`;
// How far the home screen has come: black and white, then gray with a little color, then the sunset, then the good sunset.
const step = () => s.quiet ? 1 : louds.length ? s.total >= 1e9 ? 3 : s.total >= 1e6 ? 2 : 1 : s.total >= 1e4 ? 1 : 0;
const apps = [...$('home').querySelectorAll('button')].filter(b => b.dataset.mode && b.id !== 'stand');
const LOUDER = { 0: 'nothing', 11: '11' }, showVolume = () => { for (const i of $('home').querySelectorAll('[data-vol]')) { const v = s.vol[i.dataset.vol]; i.value = v; i.style.setProperty('--level', 100 * v / i.max + '%'); put(i.parentNode.querySelector('output'), LOUDER[v] || String(v)); } };
$('home').addEventListener('input', e => { const k = e.target.dataset.vol; if (!k) return; const v = +e.target.value, was = s.vol[k]; if (v === was) return; s.vol[k] = v; if (v > was) C.earn(s, 1, 'tap'); if (s.mute) { s.mute = false; sound.setMute(false); } sound.wake(); sound.setVolume(s.vol); if (k === 'sound') sound.coin(); if (v === 11) say('it is one louder', 2500); else if (!v) say(k === 'music' ? 'the band is miming' : 'shh', 2500); showVolume(); save(); refresh(); });
const openHome = on => { if (on) { showVolume(); $('carrier').textContent = carrier(); $('hint').textContent = onScreen(); } $('home').hidden = !on; $('apps').setAttribute('aria-expanded', on); refresh(); };
// How many of a game's upgrades you could buy this minute. Phones call this a notification.
const nagging = id => C.todo(s, id).length;
// The shop is a drawer. What shows above it goes on: the button, anything the doctor is playing, the feed. Your own runs wait for you.
const live = () => !$('shop').hidden && !$('shop').classList.contains('full') && !!(feed.on || s.mode === 'tap' || always()) && ['home', 'report', 'calc', 'time', 'pass', 'loot', 'junk', 'shelf', 'inbox', 'ai', 'still', 'you', 'beyond'].every(id => $(id).hidden);
const paused = () => !$('shop').hidden || !$('home').hidden || covered();
const covered = () => !$('report').hidden || !$('calc').hidden || !$('time').hidden || !$('pass').hidden || !$('loot').hidden || !$('junk').hidden || !$('shelf').hidden || !$('inbox').hidden || !$('ai').hidden || !$('still').hidden || !$('you').hidden || !$('beyond').hidden;
$('apps').onclick = () => { sound.wake(); openHome($('home').hidden); $('apps').blur(); };
// The red number goes to what it is counting. It is small, so near it will do.
const onNumber = (e, b) => { const n = b?.querySelector('em'); if (!n || n.hidden || !e.detail) return false; if (e.target === n) return true; const q = n.getBoundingClientRect(); return Math.abs(e.clientX - q.x - q.width / 2) < 22 && Math.abs(e.clientY - q.y - q.height / 2) < 22; };
$('home').onclick = e => {
  const at = e.target.closest('button'), m = at?.dataset.mode;
  if (at?.id === 'quiet') return quieten();
  if (m && C.GAMES.includes(m) && C.hasGame(s, m) && onNumber(e, at)) { sound.wake(); sound.click(0.2); shopAt(C.todo(s, m)[0]); fromHome = true; return; }
  if (m === 'prestige') { sound.wake(); sound.click(0.2); return openDoor(true); }
  if (m === 'shelf') { sound.wake(); sound.click(0.2); return openShelf(true); }
  if (!m) return; if (m === 'you') { sound.wake(); return openYou(true); }
  sound.wake();
  const stay = m === 'stats' || m === 'hand' || m === 'music' || C.hasGame(s, m) && (SWITCH[m] || ['calc', 'panic', 'crates', 'junk', 'inbox', 'ai', 'pass'].includes(m));      // these open over the home screen, or only flip something
  if (!stay) openHome(false); else sound.click(0.2);
  if (m === 'stats') openReport(true);
  else if (m === 'hand') { s.hand = C.HANDS[(C.HANDS.indexOf(s.hand) + 1) % 3]; save(); refresh(); say({ right: 'back to your right hand', mirror: 'set up for your left hand', left: 'fine. the real left hand' }[s.hand], 4000); }
  else if (m === 'music') turnMusic();
  else if (!C.hasGame(s, m)) { shopAt(m); fromHome = true; }
  else if (GAG[m]) GAG[m]();
  else if (SWITCH[m]) SWITCH[m].turn();
  else if (m !== s.mode || feed.on) go(m);
};
// ---- the emergency button: a very ordinary clock. And a calculator that only goes one way ----
let hint = '';                                         // where the button is, the first time
function openTime(on) {
  if (on) Deeds.bump(s, 'panic'); $('time').hidden = !on; document.title = on ? 'Clock' : 'Number go up';
  if (on) { sound.hush(); sound.stopMusic(); tellTime(); $('time').focus({ preventScroll: true }); } else { $('time').blur(); say(hint || 'nobody saw anything', hint ? 5000 : 3000); hint = ''; }
}
function tellTime() {
  const now = new Date();
  put($('time').firstChild, now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s*[ap]\.?m\.?$/i, '')); put($('time').lastChild, now.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' }));
}
$('panic').onclick = () => openTime(true);
$('time').onclick = () => openTime(false);
const sums = makeCalc(); let coats = 0;
$('c-keys').innerHTML = KEYS.map(k => `<button data-k="${k}" class="${/[÷×−+=]/.test(k) ? 'op' : /[C±%]/.test(k) ? 'top' : ''}">${k}</button>`).join('');
function openCalc(on) { $('calc').hidden = !on; if (on) showSum(); else $('c-close').blur(); }
function showSum() { const t = show(sums.value); put($('c-out'), t); put($('c-line'), sums.line); $('c-out').style.fontSize = `min(var(--limit, 76px), ${520 / Math.max(6, t.length)}px)`; }
$('c-close').onclick = () => openCalc(false);
$('c-keys').onclick = e => {
  const k = e.target.closest('button')?.dataset.k; if (!k) return;
  sound.wake(); sound.click(0.2);
  coats = k === 'C' ? Math.min(8, coats + 1) : 0; $('c-out').dataset.coats = coats; $('c-out').style.setProperty('--coat', coats / 8);      // pressing clear adds a clear coat
  Deeds.reach(s, 'coats', coats);
  if (sums.press(k)) { Deeds.bump(s, 'sum'); C.earn(s, 1, 'tap'); sound.coin(); }                   // it has to go up somewhere
  showSum();
};
const pass = makePass($('pass'), { state: () => s, buy: () => C.buy(s, 'gold'), sound, close: () => openPass(false), done: text => { if (text) say(text, 4000); save(); } });
function openPass(on) { $('pass').hidden = !on; if (on) { pass.show(); $('pass').querySelector('[data-close]').focus({ preventScroll: true }); } else { document.activeElement?.blur?.(); refresh(); } }
const loot = makeLoot($('loot'), { state: () => s, sound, calm, picOf: i => picOf(i), save: () => { save(); refresh(); }, close: () => openLoot(false) });
function openLoot(on) { $('loot').hidden = !on; if (on) { if (!s.loot.opened && !crates(s.loot)) { s.loot.wood++; s.loot.keys++; save(); } loot.show(); $('loot').querySelector('[data-close]').focus({ preventScroll: true }); } else { loot.stop(); document.activeElement?.blur?.(); refresh(); } }
const junk = makeJunk($('junk'), { state: () => s, sound, calm, save: () => { save(); refresh(); }, close: () => openJunk(false) });
function openJunk(on) { $('junk').hidden = !on; if (on) { junk.show(); $('junk').querySelector('[data-close]').focus({ preventScroll: true }); } else { junk.stop(); document.activeElement?.blur?.(); refresh(); } }
const inbox = makeInbox($('inbox'), { state: () => s, sound, calm, save: () => { save(); refresh(); }, close: () => openInbox(false) });
function openInbox(on) { $('inbox').hidden = !on; if (on) { inbox.show(); $('inbox').querySelector('[data-next]').focus({ preventScroll: true }); } else { inbox.stop(); document.activeElement?.blur?.(); } refresh(); }
// The one red number that never goes down. It gets bigger, covers its icon, and then starts on the next one.
function swell(b, n) {
  const e = b.querySelector('em'), d = Math.min(9, String(n).length), z = 13 + Math.max(0, d - 2) * 4; e.style.cssText = `font-size:${z}px;line-height:${z + 8}px;height:${z + 8}px;border-radius:${z}px;padding:0 ${4 + d}px;z-index:2`;
  let x = e.offsetWidth; const w = x; for (let o = e; o && o !== $('home'); o = o.offsetParent) x += o.offsetLeft; e.style.transform = `translateX(${-Math.max(Math.min(w - 21, 46), x - $('home').clientWidth + 6)}px)`;
}
const ai = AI.makeAi($('ai'), { state: () => s, sound, calm, save: () => { save(); refresh(); }, close: () => openAi(false) });
function openAi(on) { $('ai').hidden = !on; if (on) { ai.show(); $('ai').querySelector('[data-close]').focus({ preventScroll: true }); } else document.activeElement?.blur?.(); refresh(); }
const shelf = Shelf.makeShelf($('shelf'), { state: () => s, sound, calm, save: () => { save(); refresh(); }, close: () => openShelf(false), icon: id => ICONS[id] || '', play: id => { openShelf(false); if (!$('home').hidden) openHome(false); if (id !== s.mode || feed.on) go(id); } });
const slip = makeSlip($('slip'), { state: () => s, sound, calm });
function openShelf(on) { $('shelf').hidden = !on; if (on) { shelf.show(); $('shelf').querySelector('[data-close]').focus({ preventScroll: true }); } else { document.activeElement?.blur?.(); refresh(); } }
const GAG = { ai: () => openAi(true), inbox: () => openInbox(true), junk: () => openJunk(true), crates: () => openLoot(true), feed: () => next(), calc: () => openCalc(true), panic: () => openTime(true), pass: () => openPass(true), gold: () => openPass(true) };
// ---- the feed ----
const feed = makeFeed($('bit'), {
  sound, say, calm, next: () => next(), loud: () => louds.length > 0,
  // The shopping channel sells what the cosmetics shop does, for the same money. It says otherwise.
  stock: () => { const l = C.unworn(s), near = l.filter(i => C.cost(s, i.id) < C.wallet(s) * 5); return (near.length > 2 ? near : l).map(i => i.id); },
  goods(id) { const i = C.item(id), cost = C.cost(s, id), { was, off } = lie(cost, i.rare); return { name: i.name, desc: i.desc, pic: picOf(i), kind: KINDS[i.slot] || 'nothing', price: C.short(cost), was: C.short(was), off, owned: !!C.owned(s, id), can: C.canBuy(s, id), short: C.short(Math.max(0, cost - C.wallet(s))) }; },
  buy(id) { const i = C.item(id), had = C.owned(s, id); fashion(id); if (C.owned(s, id) > had) Deeds.bump(s, 'tv'); return C.owned(s, id) > had ? (i.slot ? 'sold. it\'s on you now' : 'receipt for nothing') : ''; },
  sample: box => paintGoods(box),
  video(g, w, h, i, t) { const skin = look.skin; setLook(louds.length ? 'side' : ''); drawVideo(g, w, h, i, t); setLook(skin); },
  pay(n, e, small) {
    const r = stage.getBoundingClientRect(), got = C.earn(s, C.power(s) * n * (doctor ? 0.5 : 1), 'feed');
    const [x, y] = e?.clientX ? at(e) : [r.width * (0.35 + Math.random() * 0.3), r.height * 0.4];
    floats.push({ text: '+' + C.short(got), color: '#fff', small, x, y: y - 20, t: 0, big: n > 5 }); if (floats.length > 24) floats.shift();
  },
});
const recent = []; let swiped = -1e9, feedBot = 0;
function next() {
  let id; const turn = () => pickNext(C.GAMES.filter(g => C.hasGame(s, g)), recent, feed.on || s.mode, Math.random(), Math.random());
  do id = turn(); while (id.startsWith('channel') && !C.looked(s));          // nothing in there could be bought yet
  recent.push(id); if (recent.length > 30) recent.shift(); s.fed++; feedBot = 0; swiped = performance.now(); message = '';
  if (C.GAMES.includes(id)) go(id);
  else { if (!feed.on) { cancelInputs(); sound.hush(); } his = false; api.streak = 0; floats = []; events.moved('feed'); feed.show(id, s.fed); document.body.classList.add('bit'); dress(); }
  if (s.fed === 1) say('swipe up on the score or tap the arrows', 5000);
  if (!calm) { $('mid').classList.add('slide'); const a = stage.animate([{ transform: 'translateY(100%)' }, {}], { duration: 260, easing: 'cubic-bezier(.2,.8,.3,1)' }); a.onfinish = a.oncancel = () => $('mid').classList.remove('slide'); }
  sound.slash(); save(); refresh();
}
$('next').onclick = () => { sound.wake(); s.rest = 0; if (!$('home').hidden) openHome(false); next(); $('next').blur(); };
$('bit').addEventListener('pointerdown', e => { e.stopPropagation(); sound.wake(); touched = performance.now(); if (his) takeOver(); });
{ let from = null; const head = document.querySelector('header'); head.addEventListener('pointerdown', e => { from = [e.clientX, e.clientY]; });
  addEventListener('pointerup', e => { if (!from) return; const dx = e.clientX - from[0], dy = e.clientY - from[1]; from = null; if (C.owned(s, 'feed') && !paused() && dy < -35 && Math.abs(dy) > Math.abs(dx)) { s.rest = 0; next(); } }); addEventListener('pointercancel', () => { from = null; }); }
const visits = [];               // the last few games you went to, and when
function go(mode) {
  cancelInputs();
  visits.push([mode, performance.now()]); if (visits.length > 5) visits.shift(); if (visits.length === 5 && visits[4][1] - visits[0][1] < 60000 && new Set(visits.map(v => v[0])).size === 5 && !feed.on) Deeds.bump(s, 'five');
  if (feed.on) { feed.hide(); document.body.classList.remove('bit'); }
  s.mode = mode; his = false; runs = {}; sound.hush(); tune(); if (THEME[worn.skin]?.px) fitStage();
  api.streak = 0; floats = [];
  document.body.dataset.mode = mode;
  document.documentElement.style.setProperty('--accent', ACCENT[mode]);
  dress();
  for (const b of apps) b.setAttribute('aria-current', b.dataset.mode === mode);
  games[mode].enter();
  events.moved(mode);
}

// ---- the painting club: with that skin on, every game starts out as bare plastic, and playing it is what paints it ----
let wet = '';
function brushUp(dt) {
  coat.of = s.paint; coat.now = s.mode; if (worn.skin !== 'mini' || !look.n) return;
  const was = coated(); s.paint[s.mode] = Math.min(COATS, (s.paint[s.mode] || 0) + dt); if (sideOn() && louds.includes('side')) s.paint.side = Math.min(COATS, (s.paint.side || 0) + dt);
  if (was < 1 && coated() === 1) { sound.fanfare(); say(`${s.mode}'s all painted. leave the backs, they won't show`, 5000); }
  const now = (coated() * 100).toFixed(0) + '%'; if (now !== wet) $('pad').style.setProperty('--wet', wet = now);
}

// ---- the statement: tap the number, or its icon ----
const report = makeReport($('report'));
report.begin(s);
function openReport(on) {
  if (on && s.total < C.SHOP_AT) return;
  $('report').hidden = !on;
  if (!on) return; Deeds.bump(s, 'stats');
  $('s-date').textContent = new Date().toLocaleDateString([], { day: 'numeric', month: 'long', year: 'numeric' });
  $('report').scrollTop = 0; $('s-foot').innerHTML = Array.from({ length: 5 }, () => `<li>${foots()}</li>`).join(''); report.draw(s); $('s-close').focus({ preventScroll: true });
}
$('num').onclick = () => { if (performance.now() - swiped < 400) return; sound.wake(); openReport(true); };
$('s-close').onclick = () => { openReport(false); $('s-close').blur(); };

// ---- getting dressed: which games are loud, and whether this is one of them ----
let louds = C.loud(s), dressed = null;
function dress() {
  const now = C.loud(s), fresh = now.filter(g => !louds.includes(g));
  louds = now;
  $('tape').hidden = C.noise(s) < 0.45;
  const skin = !feed.on && now.includes(s.mode) ? s.mode : '';
  const tell = text => setTimeout(() => say(text, 5000), Math.max(0, messageUntil - performance.now()));   // after whatever is being said
  if (fresh.length) tell(skin && fresh.includes(s.mode) ? `${s.mode} has changed` : `${fresh.map(g => g === 'side' ? 'the second screen' : g).join(' and ')} ${fresh.length > 1 ? 'have' : 'has'} changed. go and see`);
  if (skin === dressed) return;
  const turned = dressed !== null && fresh.includes(skin);
  dressed = skin; setLook(skin); numFor = 0;
  document.body.dataset.skin = skin || 'quiet';
  document.body.classList.toggle('turn', turned && !calm);
  if (turned) sound.fanfare();
}
const TAPE = [
  () => 'a number near you went up', () => 'your streak misses you', () => 'you have 1 new number', () => 'limited time offer #842',
  () => `only ${C.short(10 ** C.digits(s.total) - Math.floor(s.total))} to go until another digit`, () => 'experts agree: up',
  () => 'someone you know is also doing this', () => 'you are in the top 100% of players', () => 'your free sample is still loading', () => 'new: more',
  () => `you have tapped ${C.fmt(s.taps)} times. nobody asked you to`, () => 'rate us five numbers', () => 'your free numbers are ready to collect',
  () => 'this was going to be a quick break', () => 'rent this space by the digit', () => 'today only, like yesterday',
];
// While a theme is on, half of what is said is about the town it has.
function local(lines, k) { const d = deck(lines), at = Object.fromEntries(Object.entries(LOCAL).map(([t, l]) => [t, deck(l[k])])); return () => (at[look.theme] && Math.random() < 0.5 ? at[look.theme] : d)(); }
const tapeRun = $('tape').firstElementChild, news = local(NEWS, 'news'), about = deck([...ABOUT, ...TAPE]);
// What the news has noticed about you.
const known = () => ({ time: clock(C.playTime(s)), clock: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }), day: new Date().toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase(), taps: C.fmt(s.taps), things: C.fmt(Object.values(s.own).reduce((a, b) => a + b, 0)), game: s.mode === 'clans' ? 'cash of clans' : s.mode, walk: `${C.fmt(Math.max(1, s.taps * 0.02))} meters` });
function fillTape() {
  const text = Array.from({ length: 9 }, (_, i) => i % 4 === 1 ? about()(known()) : news()).join('  •  ') + '  •  ';
  for (const el of tapeRun.children) el.textContent = text;
}
tapeRun.addEventListener('animationiteration', fillTape); fillTape();

// ---- small print. It is on nearly everything, and none of it matters ----
const club = deck(['corners only have two ways out', 'the diagonal ones don’t count as neighbors', 'the spare stones are under the table', 'try to leave yourself two gaps', 'you can take a whole group at once', 'the lid doubles as a bowl', 'the club meets every other move', 'check the corners first', 'take your time on your turn', 'a full meter takes the neighbors too']);
const tags = deck(TAGS), staff = deck(STAFF), terms = deck(TERMS), carrier = deck(CARRIER), onScreen = local(SCREEN, 'screen'), onCase = deck(CASE), foots = deck(FOOT), mutters = local(MUTTER, 'mutter');
// These boards go right out to the sides, so what would be printed up the edge is muttered instead.
const NO_EDGE = ['match', 'go', 'snake', 'catch'];
const asides = Object.fromEntries(Object.entries(ASIDE).map(([k, l]) => [k, deck(NO_EDGE.includes(k) ? [...l, ...EDGE[k].map(q => q.toLowerCase())] : l)])), edges = Object.fromEntries(Object.entries(EDGE).map(([k, l]) => [k, deck(l)]));
const several = (n, f) => Array.from({ length: n }, f).join(' ');
let refit = false; document.fonts?.addEventListener('loadingdone', () => { refit = true; numFor = 0; lastGoal = ''; });      // the lettering has arrived: measure again
const band = asides.go;
asides.go = () => look.n && look.theme === 'synth' ? band() : club();
let mutter = '', mutterIn = 6, muttered = false, edgeIn = 0, edgeFor = '';
function smallPrint(dt, busy) {
  const chatty = s.total >= 10000 && !busy;
  if ((mutterIn -= dt) <= 0) { muttered = !muttered && chatty; mutter = muttered ? (Math.random() < 0.5 && asides[s.mode] || mutters)() : ''; mutterIn = muttered ? 6 : 7 + Math.random() * 9; }
  const on = !feed.on && !NO_EDGE.includes(s.mode) && edges[s.mode] && (dressed || C.noise(s) > 0.3); $('edge1').hidden = $('edge2').hidden = !on;
  if (on && ((edgeIn -= dt) <= 0 || edgeFor !== s.mode)) { edgeIn = 14; if (edgeFor !== s.mode) $('edge1').textContent = edges[s.mode](); else $('edge1').textContent = $('edge2').textContent; $('edge2').textContent = edges[s.mode](); edgeFor = s.mode; }
}
$('stamp').textContent = onCase();

// ---- the shop button says when something new comes within reach ----
// `told` holds what has been seen in the shop. Spend the money and it may be mentioned again later.
let told = new Set(), offer = '';
function remind() {
  const now = C.offers(s).filter(id => !feed.on || !C.item(id).tree);
  if (!$('shop').hidden) {
    const keepBeat = !s.taught.game && !told.has('beat') && now.includes('beat') && !visiblePrice(rowOf('beat'));
    told = new Set(now);
    if (keepBeat) told.delete('beat');   // even on general, the first game can be below the fold
  }
  for (const id of told) if (!now.includes(id)) told.delete(id);
  const news = now.filter(id => !told.has(id));                  // a new game first, then what makes the next one come sooner, then the rest
  offer = news.findLast(id => C.item(id).game) || C.bargain(s) || news.at(-1) || '';
  if (choosing && C.canBuy(s, choosing) && !(feed.on && C.item(choosing).tree)) return void (offer = choosing);      // don't swap it while there are two prices up
  if (C.canPrestige(s) && s.knocked <= s.again && $('beyond').hidden) offer = 'door';      // until you have been to look
}
let foundTimer = 0;
function shopAt(id) {                                  // opens the shop at one thing, and lights it up so you can see which
  openShop(true, tabOf(C.item(id)));
  const it = rows.find(b => b.dataset.id === id);
  for (const b of rows) b.classList.remove('found');
  it.scrollIntoView({ block: 'center' }); it.classList.add('found');
  clearTimeout(foundTimer); foundTimer = setTimeout(() => it.classList.remove('found'), 4000);
}

// ---- what your upgrades are doing for you ----
// Each lights up when it pays. Tap one to have it explained; otherwise the line under the number takes turns.
const perkBox = $('perks'), PERKS = ['finger', 'auto', 'luck', 'double', 'streak', 'sleep'];
perkBox.innerHTML = PERKS.map(id => `<button data-perk="${id}" hidden>${id === 'double' ? '' : ICONS[id]}<span></span></button>`).join('');
const perkEls = Object.fromEntries([...perkBox.children].map(b => [b.dataset.perk, b]));
let perkNow = null;
function showPerks() {
  const list = C.perks(s);
  perkBox.hidden = !list.length;
  perkNow = list.length ? list[Math.floor(performance.now() / 6000) % list.length] : null;
  for (const id of PERKS) {
    const p = list.find(p => p.id === id), el = perkEls[id];
    el.hidden = !p;
    if (!p) continue;
    put(el.lastChild, p.value); el.setAttribute('aria-label', p.text);
    el.classList.toggle('lit', id === 'streak' && api.streak >= 3);
  }
}
function perkPays(id, ms = 900) {
  if (calm || perkEls[id].hidden) return;
  perkEls[id].animate([{ color: '#ffd400', opacity: 1, transform: 'scale(1.25)' }, { color: '#ffd400', opacity: 1, transform: 'none', offset: 0.7 }, {}], { duration: ms, easing: 'ease-out' });
}
perkBox.onclick = e => {
  const id = e.target.closest('button')?.dataset.perk, p = C.perks(s).find(p => p.id === id);
  if (!p) return;
  sound.wake(); say(p.text, 4000); perkPays(id); e.target.closest('button').blur();
};

// ---- shop ----
const fine = i => (i.slot === 'hat' || i.slot === 'pet') && C.isHd(s, i.id) ? 'hd/' : '';
const picOf = i => i.slot === 'hat' ? hatTag(i.kind, fine(i), s.dip[i.id]) : i.slot === 'button' ? `<img src="art/${i.kind}.webp" alt="">` : i.slot === 'touch' ? `<canvas width="240" height="144" data-kind="${i.kind}"></canvas>`
  : i.slot === 'pet' ? `<img src="art/${fine(i)}pet_${i.kind}.webp" alt="">` : i.slot === 'sound' ? `<i class="wave w-${i.kind}">${'<u></u>'.repeat(9)}</i>`
  : i.slot === 'skin' ? `<i class="scene t-${i.kind}"></i>`
  : i.slot === 'music' ? `<i class="disc d-${i.kind}"></i>`
  : i.slot === 'face' ? `<canvas width="168" height="168" data-face="${i.kind}"></canvas>`
  : i.slot === 'body' ? `<canvas width="240" height="240" data-body="${i.kind}"></canvas>`
  : i.slot === 'num' ? `<span class="fit fit-${i.kind}">1,234</span>` : i.slot === 'badge' ? `<i class="badge b-${i.kind}">${BADGE[i.kind]}</i>` : i.slot === 'screen' ? '<i class="half"></i>' : i.id === 'x_box' ? '<img src="art/crate.webp" alt="">' : '<i class="none"></i>';
const KINDS = { body: 'avatar', face: 'face', skin: 'skin', music: 'song', sound: 'sounds', num: 'number', touch: 'touch', badge: 'badge', pet: 'pet', button: 'button', hat: 'hat', screen: 'art' };
const museum = C.item('hd_x_k_dino');
const both = i => i.id === museum.hd ? `<div class="cell">${card(i)}<button data-hd="${i.id}" class="r${i.rare}" hidden><b>${museum.name}</b><small>${museum.desc}</small><span></span></button></div>`
  : i.prize || i.only ? card(i) : i.slot === 'hat' || i.slot === 'pet' ? `<div class="cell">${card(i)}<button data-hd="${i.id}" class="r${i.rare}" hidden><img loading="lazy" src="art/hd/${i.slot}_${i.kind}.webp" alt=""><span></span></button></div>` : card(i);
const rackOf = i => i.slot ? WEAR.filter(o => o.of === i.kind && o.slot === i.slot) : [];
const card = i => `<button data-x="${i.id}" class="r${i.rare ?? 0}"><span class="pic">${picOf(i)}${rackOf(i).length ? `<i class="more" hidden>+${rackOf(i).length} more</i>` : ''}</span><b>${i.name}</b>${i.slot ? `<em>${i.prize ? 'prestige' : RARE[i.rare]}</em>` : ''}<small>${i.desc}</small><span class="price"></span></button>`;
const rack = i => rackOf(i).length ? `<div class="rack" data-of="${i.kind}" hidden><h4>${i.name}: the rest<small></small></h4><div class="cards">${rackOf(i).map(both).join('')}</div></div>` : '';
const WARDROBE = `<div id="wardrobe" hidden><div id="fit"><div class="mini"></div><div class="say"><b>your collection</b><p class="fitnum">1,234,567<i class="badge" hidden></i></p><small></small></div></div>
  <button id="deal"><span class="when"><em>deal</em><i></i></span><span class="pic"></span><span class="tx"><b></b><small></small></span><span class="price"></span></button>
  <section><h3>bundles<small>a whole personality, 40% off</small></h3><div id="bundles">${BUNDLES.map(b => `<button data-b="${b.id}" class="t-${b.id}"><b>${b.name}</b><small>${b.desc}</small><span class="in">${b.parts.map(id => { const i = C.item(id); return `<i data-part="${id}">${KINDS[i.slot]}: ${i.name}</i>`; }).join('')}</span><span class="price"></span></button>`).join('')}</div></section>
  <section><h3>surprises<small>and the lack of them</small></h3><div class="cards">${ODD.map(card).join('')}<button data-gag class="r3"><span class="pic"><img src="art/crate.webp" alt=""></span><b>starter pack</b><em>best value</em><small>real money only</small><span class="price"><s>$199.99</s>$99.99</span></button></div></section>
  ${SLOTS.map(([slot, name, note]) => `<section><h3>${name}<small>${note}</small></h3><div class="cards">${slot === 'skin' ? '<button data-quiet class="r0"><span class="pic"><i class="scene t-plain"></i></span><b>plain</b><em>always free</em><small>one color, and it\'s black. the rest will keep</small><span class="price"></span></button>' : ''}${slot === 'face' ? '<button data-photo class="r0"><span class="pic"><canvas width="168" height="168"></canvas></span><b>your own</b><em>one of a kind</em><small>a picture of you, or of anyone who said yes</small><span class="price"></span></button>' : ''}${WEAR.filter(i => i.slot === slot && !i.of).map(i => both(i) + rack(i)).join('')}</div></section>`).join('')}</div>`;
// Lists in one screen: the shop, the cosmetics, and the upgrades of the game you are in (if it has any).
const row = i => `<button data-id="${i.id}"><span class="ic"></span><span class="tx"><strong><b></b><em></em><mark></mark></strong><small></small><q aria-hidden="true"></q></span><i class="coin" hidden>0</i><span class="price"></span></button>`;
// First in a game's own shop: its graphics. They used to be sold under the hats, and nobody ever got that far down.
const LOOKING = game => C.LOOKS.filter(i => i.look === game).map(i => `<section class="tree looks" data-tree="${game}" data-part="look"><h3>graphics</h3>${row(i)}</section>`).join('') + (game === 'pinball' ? TABLES_ROW : '');
// Every skin has a pinball machine of its own, so they're all lined up here. Picking one puts its skin on.
const TABLE_OF = ['old', ...WEAR.filter(i => i.slot === 'skin' && MACHINES[i.kind]).map(i => i.kind)];
const TABLES_ROW = `<section class="tree" data-tree="pinball" data-part="tables"><h3>machines</h3><p id="tables-say"></p><div id="tables">${TABLE_OF.map(k => `<button data-table="${k}"><img loading="lazy" src="art/table_${k}.webp" alt=""><b>${MACHINES[k].name.toLowerCase()}</b><small>${k === 'old' ? 'no skin' : `${C.item('x_k_' + k).name} skin`}</small><span class="price"></span></button>`).join('')}</div></section>`;
function setTable(k) {
  sound.wake(); if (s.quiet) bright(); const id = 'x_k_' + k;
  if (k === 'old') delete s.wear.skin; else if (s.wear.skin === k) return; else if (!C.wear(s, id)) { if (!C.buy(s, id)) return; sound.buySound(); navigator.vibrate?.(30); }
  sound.click(0.3); save(); refresh();
}
function showTables() {
  const on = C.loud(s).includes('pinball') || s.quiet && !s.plain.pinball && C.owned(s, 'c_pinball') > 0, has = C.owned(s, 'c_pinball') > 0;
  put($('tables-say'), on ? 'every skin has its own. picking one changes the skin on every game' : has ? 'your pinball graphics are off. turn them on and these come back' : 'every skin has its own. you need pinball graphics to see them');
  for (const b of $('tables').children) { const k = b.dataset.table, id = 'x_k_' + k, own = k === 'old' || C.owned(s, id) > 0, now = !s.quiet && (s.wear.skin || 'old') === k; b.disabled = !on || !own && !C.canBuy(s, id); b.classList.toggle('on', on && now); b.setAttribute('aria-pressed', on && now); put(b.querySelector('.price'), on && now ? 'playing' : own ? 'play this one' : C.short(C.cost(s, id))); }
}
$('items').innerHTML = '<div id="level"><p><b></b><small></small></p><u><i></i></u></div>' +
  WARDROBE + C.SHELVES.map(g => `<section class="layer ${g.id}"><h3>${g.name}<small>${g.note}</small></h3>${g.items.filter(i => !PARTS[i.look]).map(row).join('')}</section>`).join('') +
  Object.entries(PARTS).map(([game, parts]) => LOOKING(game) + parts.map(([part, name]) => `<section class="tree" data-tree="${game}" data-part="${part}"><h3>${name}</h3>${part === 'up' ? '<div id="coin"><p><b></b><span></span></p><svg aria-hidden="true" preserveAspectRatio="none"><path/></svg><small></small><button id="cash">cash in</button></div>' : ''}${TREE.filter(i => i.tree === game && i.part === part).map(row).join('')}</section>`).join('')).join('');
let tab = '';
const tabOf = i => i.tree || (i.look ? PARTS[i.look] ? i.look : 'looks' : '');
const cards = [...$('items').querySelectorAll('.cards [data-x]')], racks = [...$('items').querySelectorAll('.rack')], hds = [...$('items').querySelectorAll('[data-hd]')];
let ranked = null;                 // a rank just reached, told in its own row
const layers = [...$('items').querySelectorAll('.layer')], trees = [...$('items').querySelectorAll('.tree')], rows = [...$('items').querySelectorAll('[data-id]')];
const RANK_COLOR = ['#e09a5f', '#cfd4dc', '#ffc928', '#8fe3ff', '#ff9ecb'];
const put = (el, text) => { if (el && el.textContent !== text) el.textContent = text; };
const mainTree = () => feed.on ? '' : s.mode;           // what the shop opens at: the shop of the game you are in
const general = () => C.depth(s) > 0 || feed.on;        // the general store opens a little later
function setTab(to) {
  painted = 0;
  if (tab !== to) putBack(); resetErase(); slip.shut();
  $('terms').textContent = several(7, terms); for (const b of rows) if (tabOf(C.item(b.dataset.id)) === to) b.querySelector('q').textContent = (PEOPLE.has(b.dataset.id) ? staff : tags)();
  tab = to; $('shop').dataset.tab = to || 'shop'; $('shop').scrollTop = 0; refresh();
}
let whose = '';                                         // the game whose shop the first tab is
const openShop = (on, to = mainTree()) => {
  if (on) whose = to && to !== 'looks' ? to : mainTree();
  $('shop').hidden = !on; fromHome = on && !$('home').hidden; document.body.classList.toggle('drawer', on); if (on) lip(tall);
  if (on) { if (!live()) cancelInputs(); copies.show(); setTab(to); }
  if (!$('home').hidden) openHome(false);
  if (on) { refresh(); $('close').focus({ preventScroll: true }); }
  else { if (!feed.on) { const g = games[s.mode]; g.up?.(); if (s.mode === 'beat') g.enter(); else g.back?.(); } $('open').blur(); resetErase(); putBack(); }
};
let fromHome = false;                                  // an icon you do not own yet sent you to the shop
function leaveShop() { const home = fromHome; openShop(false); if (home) openHome(true); }
$('open').onclick = () => { sound.wake(); openShop(true); };
$('close').onclick = () => leaveShop();
// The handle: up for all of it, down for less, further down for none. A tap goes between the two.
let tall = false, pull = null;
function lip(full) { tall = full; $('shop').classList.toggle('full', full); $('shop').style.translate = ''; }
const grab = $('grab');
// Touch release moves the sheet before the browser sends a click to the row now under the finger.
grab.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
grab.onpointerdown = e => { e.preventDefault(); grab.setPointerCapture(e.pointerId); pull = { y: e.clientY, dy: 0 }; sound.wake(); };
grab.onpointermove = e => { if (!pull) return; pull.dy = e.clientY - pull.y; $('shop').style.translate = `0 ${Math.max(tall ? 0 : -60, pull.dy)}px`; };
grab.onpointerup = () => { if (!pull) return; const to = settle(tall, pull.dy); pull = null; $('shop').style.translate = ''; sound.click(0.2); if (to === 'shut') leaveShop(); else lip(to === 'full'); };
grab.onpointercancel = () => { pull = null; $('shop').style.translate = ''; };
grab.onclick = e => { if (!e.detail) lip(!tall); };                  // from a keyboard
// Touching the game puts the drawer away, except the button, which you may go on pressing.
$('mid').addEventListener('pointerdown', e => { if ($('shop').hidden || (s.mode === 'tap' && !feed.on && !e.target.closest('#side'))) return; e.stopPropagation(); e.preventDefault(); sound.wake(); leaveShop(); }, true);
$('jump').onclick = e => {
  const k = e.target.closest('button')?.dataset.jump; if (!k) return; sound.wake(); sound.click(0.2); const box = $('shop'), shelf = $('items').querySelector('.layer.' + k); if (!shelf) return;
  const to = k === 'games' && [...shelf.querySelectorAll('[data-id]')].find(b => !b.hidden && !C.owned(s, b.dataset.id)) || shelf, top = box.querySelector('.top').offsetHeight; box.scrollTo({ top: box.scrollTop + to.getBoundingClientRect().top - box.getBoundingClientRect().top - top - (to === shelf ? 14 : 30), behavior: calm ? 'auto' : 'smooth' });
};
$('tabs').onclick = e => { const b = e.target.closest('button'); if (b) { sound.wake(); sound.click(0.2); setTab(b.dataset.tab); } };
$('items').onclick = e => {
  const pack = e.target.closest('[data-b]')?.dataset.b; if (pack) return picked ? putBack() : wholeLook(BUNDLES.find(b => b.id === pack));
  const wet = e.target.closest('[data-dip]')?.dataset.dip; if (wet !== undefined) return picked ? putBack() : dunk(wet);
  const hd = e.target.closest('[data-hd]')?.dataset.hd; if (hd) return picked ? putBack() : upgrade(hd);
  const table = e.target.closest('[data-table]')?.dataset.table; if (table) return picked ? putBack() : setTable(table);
  if (e.target.closest('[data-quiet]')) return picked ? putBack() : quieten();
  if (e.target.closest('[data-photo]')) return picked ? putBack() : openYou(true);
  const gag = e.target.closest('[data-gag]'); if (gag) return refuse(gag);
  const x = e.target.closest('[data-x]')?.dataset.x;
  if (x) return picked ? putBack() : fashion(x);
  if (e.target.id === 'cash') return cash();
  const id = e.target.closest('button')?.dataset.id;
  if (!id) return;
  if (switchOf(id) && C.owned(s, id) && !picked) { sound.wake(); switchOf(id).turn(); return; }
  if (performance.now() - coinAt < 90) return;         // that was the token, not the row
  if (picked) return place(id);
  if (GAG[id] && C.owned(s, id)) { sound.wake(); if (id === 'feed') openShop(false); return GAG[id](); }
  if (C.item(id).game && C.owned(s, id)) { sound.wake(); openShop(false); if (id !== s.mode || feed.on) go(id); return; }
  if (asked === id) return putBack();
  if (s.cuts[id] || C.hintZero(s, id, performance.now() / 1000 - hinted)) return ask(id);
  purchase(id);
};
// `quick` is the button at the bottom: it buys and leaves you where you are.
function purchase(id, quick) {
  const had = C.rank(s, id), could = C.canCut(s, id);
  if (!C.buy(s, id)) return;
  if (C.item(id).look && s.quiet) bright();
  putBack(); if (could) nag(); else goat.hide();
  sound.wake(); save(); refresh();
  guide.bought(id); const now = C.rank(s, id);
  if (now > had) {
    const item = C.item(id);
    ranked = { id, text: `${C.RANKS[now - 1]}. ${item.perk}` }; refresh();
    clearTimeout(rankTimer); rankTimer = setTimeout(() => { ranked = null; refresh(); }, 3500);
    if (quick) say(`${item.name} is ${C.RANKS[now - 1]}. ${item.perk}`, 4000);
    sound.fanfare(); navigator.vibrate?.(40);
  } else sound.buySound();
  const it = C.item(id);
  if (it.said) {
    ranked = { id, text: it.said }; refresh();
    clearTimeout(rankTimer); rankTimer = setTimeout(() => { ranked = null; refresh(); }, 5000);
  }
  if (id === 'm_up') { games.mine.enter(); setTimeout(() => say('drag up at the surface to drill skyward', 6000), 0); }
  if (GAG[id]) {                                       // straight to it, however you bought it
    if (id === 'feed') openShop(false); GAG[id]();
    if (id === 'panic') hint = 'red button up top. quick, look busy'; if (id === 'feed') say('tap the arrows or swipe up on the score', 5000); return;
  }
  if (quick) {
    if (it.said) return say(it.said, 4000);
    if (it.game) { say(`${id} is on your home screen. ${C.owned(s, 'c_' + id) || !C.isOpen(s, 'c_' + id) ? '' : 'graphics sold separately'}`.trim(), 5000); if (!calm) $('apps').animate([{ transform: 'scale(1.25)' }, {}], { duration: 350, iterations: 4 }); }
    else if (now === had) say(`bought ${it.name}`, 3000);
    if (id === 'doctor') { touched = performance.now(); say('the doctor is in. stop playing and it takes over', 4000); }
    return;
  }
  if (id === 'doctor') { openShop(false); touched = -1e9; say('the doctor is in. touch the game to take over', 4000); }
  if (it.look) { openShop(false); if (it.look !== 'side' && it.look !== s.mode) go(it.look); return; }      // straight there, to see what it does
  if (id === 'screens') { openShop(false); if (s.sideOff) showSide(true); say(['now there are three', 'four screens. sports bar mode', 'five. he is enjoying it', 'six. watch the corner', 'seven screens. squint a bit', 'eight. that one is this game'][C.owned(s, id) - 1], 4000); return; }
  if (id === 'side') { openShop(false); say('now you can watch two things at once', 4000); }
  if (C.GAMES.includes(id)) { openShop(false); go(id); if ((!games[id].hint || s.seen[id]) && C.isOpen(s, 'c_' + id) && !C.owned(s, 'c_' + id)) say('graphics sold separately', 4000); }
}
// ---- numbercoin ----
const ticks = []; let tickIn = 0;
{ const past = { coin: { ...s.coin } }; for (let i = 0; i < 60; i++) { ticks.unshift(past.coin.x); C.coinStep(past, Math.random(), Math.random()); } }   // it was up to something before you looked
function market(dt) {                                   // goes on whatever you are doing, like the real ones
  C.runCards(s, dt);
  if ((tickIn -= dt) > 0) return;
  tickIn = 1; C.coinStep(s, Math.random(), Math.random());
  ticks.push(s.coin.x); if (ticks.length > 60) ticks.shift();
}
function cash() {
  const n = s.coin.n, at = s.coin.x, got = C.cashIn(s);
  if (!got) return; if (n >= 1) { if (at < 0.35) Deeds.bump(s, 'low'); if (at > 5) Deeds.bump(s, 'high'); }
  sound.wake(); sound.fanfare(); navigator.vibrate?.(40); save(); refresh();
  say(`${C.tiny(n)} numbercoin became ${C.short(got)}`, 4000);
}
function showCoin() {
  const c = s.coin, up = ticks.length > 1 && c.x >= ticks[0], box = $('coin'), worth = C.coinWorth(s), rate = C.coinRate(s), top = Math.max(...ticks, 0.2);
  put(box.querySelector('b'), `${C.tiny(c.n)} numbercoin`);
  put(box.querySelector('span'), `${C.short(worth)} each`);
  box.classList.toggle('falling', !up);
  const change = ticks.length > 1 ? Math.round((c.x / ticks[0] - 1) * 100) : 0;
  put(box.querySelector('small'), c.off ? 'the cards are too hot. they stopped to cool down' : C.tooMany(s) ? `heat ${Math.round(c.heat * 100)}%. more fans would help` : change < -30 ? `down ${-change}% this minute. number is fine` : `${change < 0 ? 'down' : 'up'} ${Math.abs(change)}% this minute${rate ? `. cards mine ${+(rate * 60).toFixed(1)} a minute` : ''}`);
  put($('cash'), c.n > 0 ? `cash in for ${C.short(c.n * worth)}` : 'none to cash in'); $('cash').disabled = !(c.n > 0);
  box.querySelector('svg').setAttribute('viewBox', '0 0 59 40');
  box.querySelector('path').setAttribute('d', ticks.map((x, i) => `${i ? 'L' : 'M'}${i + 60 - ticks.length} ${(38 - x / top * 34).toFixed(1)}`).join(''));
}

// ---- cosmetics ----
// Puts what you are wearing on the page. The games draw their own hats.
const baseOf = mode => mode && mode !== 'tap' ? '' : s.faceOn ? 'face' : !s.quiet && s.wear.button || (louds.includes('tap') ? 'cookie' : '');
const fill = (el, html) => { if (el.dataset.is !== html) { el.dataset.is = html; el.innerHTML = html; } };
let wearing = '', trying = {};                        // trying: what is on in front of the mirror and not paid for
function wearIt() {
  const on = { ...s.wear, ...trying }, now = JSON.stringify([on, s.mode, song(), s.noMusic, louds.includes('tap'), louds.length > 0, s.photo, s.faceOn, s.low, s.dip, s.own.hd_you, s.own[museum.id], s.quiet]);
  if (now === wearing) return;
  wearing = now; numFor = 0;
  for (const [slot] of SLOTS) worn[slot] = s.quiet && LOUD_SLOTS.includes(slot) ? '' : on[slot] || '';
  worn.dip = worn.hat ? s.dip['x_' + worn.hat] || '' : '';
  worn.hd = Object.fromEntries(['hat', 'pet'].map(k => [k, worn[k] && fine(WEAR.find(i => i.slot === k && i.kind === worn[k]))]));
  const exhibit = worn.skin === 'dino' && C.isHd(s, museum.hd);
  if (look.museum !== exhibit) {
    document.body.toggleAttribute('data-museum', exhibit);
    $('tables').querySelector('[data-table=dino] img').src = exhibit ? 'art/table_dino_museum.webp' : 'art/table_dino.webp';
  }
  if (look.museum !== exhibit || (document.body.dataset.theme || '') !== worn.skin) {
    refit = true;
    if (worn.skin) document.body.dataset.theme = worn.skin; else delete document.body.dataset.theme;
    setTheme(worn.skin, exhibit); fitStage(); fitSide(); fitTiny();
  }
  tune(); sound.setPack(worn.sound); document.body.dataset.button = s.faceOn ? 'face' : worn.button; Object.assign(you, { on: !!shot || s.photo && trying.face === undefined, nice: louds.length > 0 || s.quiet, hd: C.isHd(s, 'you'), body: worn.body }); meet(worn.body); document.body.dataset.hat = worn.hat; $('bw').hidden = !worn.screen;
  // Keep the cell background, unit and stars in the theme's colors.
  $('num').firstElementChild.className = worn.num && 'fit fit-' + worn.num;
  $('badge').hidden = !worn.badge; $('badge').className = 'badge b-' + worn.badge; put($('badge'), BADGE[worn.badge] || '');
  fill(pad.querySelector('.hats'), s.mode === 'tap' ? hatsOn(baseOf('tap')) : ''); if (worn.hat === 'hole') lenses(pad);      // the other games draw it
}
// A stored choice can be hidden by plain mode, a photo or the current music setting.
// Selecting it again should reveal it instead of toggling it off.
const hiddenChoice = i => s.quiet && LOUD_SLOTS.includes(i.slot) || i.slot === 'face' && s.photo ||
  i.slot === 'button' && s.faceOn || i.slot === 'music' && (s.noMusic || song() !== i.kind);
const hiddenPart = b => b.parts.some(id => hiddenChoice(C.item(id)));
function wholeLook(b) {
  sound.wake();
  if ((C.bundleOn(s, b) && hiddenPart(b)) || C.wearBundle(s, b)) sound.click(0.3);
  else if (C.buyBundle(s, b)) { sound.fanfare(); navigator.vibrate?.(40); } else return;
  if (C.bundleOn(s, b)) {
    s.noMusic = false;
    if (inBeat()) s.beatSong = s.wear.music;
    if (b.parts.some(id => C.item(id).slot === 'button')) s.faceOn = false;
    if (s.quiet) bright();
  } else if (inBeat() && b.parts.includes('x_m_' + s.beatSong)) s.beatSong = '';
  save(); refresh();
}
let boxed = null, painted = 0;                     // what the last mystery box had in it
// Racks open and close as hats change. The card under your finger stays where it is.
function steady(id, run) {
  const el = $('items').querySelector(`.cards [data-x=${id}]`), was = el?.getBoundingClientRect().top; run();
  if (!el || !el.offsetHeight) return;
  let box = el.parentElement; while (box && !(box.scrollHeight > box.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(box).overflowY))) box = box.parentElement;
  (box || document.scrollingElement).scrollTop += el.getBoundingClientRect().top - was;
}
function upgrade(id) {
  sound.wake(); const had = C.owned(s, 'hd_' + id); if (!C.swapHd(s, id)) return;
  if (id === museum.hd && s.quiet) bright();
  if (had) sound.click(0.3); else { sound.fanfare(); navigator.vibrate?.(40); }
  save(); steady(id, refresh); if (!calm) $('items').querySelector(`.cards [data-x=${id}] .pic`)?.animate([{ transform: 'scale(1.18)' }, {}], { duration: 260, easing: 'ease-out' });
}
// What the hat you have on can be dipped in, under its card.
const dips = document.createElement('div'); dips.className = 'dips'; dips.hidden = true;
dips.innerHTML = `<h4><span></span><small></small></h4><div>${[['', 'as it came'], ...DIPS].map(([k, name]) => `<button data-dip="${k}"><img alt=""><b>${name}</b><span></span></button>`).join('')}</div>`;
function showDips() {
  const i = WEAR.find(i => i.slot === 'hat' && i.kind === s.wear.hat && C.owned(s, i.id)); dips.hidden = !i || !!i.prize || !!i.only; if (dips.hidden) return;
  const cell = $('items').querySelector(`.cards [data-x=${i.id}]`).parentElement; if (cell.nextElementSibling !== dips) cell.after(dips);
  const now = s.dip[i.id] || '', got = DIPS.filter(([k]) => C.owned(s, `fin_${k}_${i.kind}`)).length;
  put(dips.querySelector('h4 span'), `dip ${/^(the|a) /.test(i.name) ? '' : 'the '}${i.name}`); put(dips.querySelector('small'), `${got} of ${DIPS.length}`);
  for (const b of dips.querySelectorAll('button')) {
    const k = b.dataset.dip, id = `fin_${k}_${i.kind}`, own = !k || C.owned(s, id) > 0;
    setHat(b.querySelector('img'), i.kind, C.isHd(s, i.id), k);
    b.disabled = !own && !C.canBuy(s, id); b.classList.toggle('on', k === now); b.classList.toggle('own', own); b.setAttribute('aria-pressed', k === now);
    put(b.querySelector('span'), k === now ? 'wearing' : own ? 'put on' : C.short(C.cost(s, id)));
  }
}
function dunk(k) {
  sound.wake(); const i = WEAR.find(i => i.slot === 'hat' && i.kind === s.wear.hat); if (!i) return;
  const had = !k || C.owned(s, `fin_${k}_${i.kind}`) > 0; if (!C.dip(s, i.id, k)) return;
  if (had) sound.click(0.3); else { sound.fanfare(); navigator.vibrate?.(40); }
  save(); refresh(); if (!calm) for (const el of [$('fit').querySelector('.mini'), $('items').querySelector(`.cards [data-x=${i.id}] .pic`)]) el?.animate([{ transform: 'scale(1.18)' }, {}], { duration: 260, easing: 'ease-out' });
}
// ---- you: what you look like, and whose face it is ----
const yo = q => $('you').querySelector(q);
let previousPhoto = null, shot = null, where = { x: 0.5, y: 0.5, zoom: 1 }, hold = null, cheer = 0;
function openYou(on) {
  if (!on && shot) { you.photo = previousPhoto; you.on = s.photo; }
  previousPhoto = null;
  $('you').hidden = !on; shot = null; hold = null; trying = {}; if (on) { $('you').scrollTop = 0; cheer = performance.now() + 900; showYou(); rails(); } else { save(); showWardrobe(); refresh(); }
}
function showYou(note = '') {
  const own = !!you.photo;
  yo('.note').textContent = note || (shot ? 'drag to line up your picture' : s.photo ? 'save copies include your picture' : 'you got up and left');
  yo('label').hidden = !shot; yo('[data-done]').hidden = !shot; yo('[data-pick]').textContent = shot ? 'a different picture' : own ? 'change the picture' : 'use a picture of you'; yo('[data-bin]').hidden = !own || !!shot;
  yo('.opts').hidden = !!shot; yo('.which').hidden = !!shot || !C.looked(s); for (const r of RAILS) r.el.hidden = !!shot || r.list.length < 2;
  const more = WEAR.filter(i => RAILS.some(r => r.slot === i.slot) && !i.prize && !C.owned(s, i.id)).length;
  yo('[data-shop]').textContent = more ? `${more} more ${more === 1 ? 'thing' : 'things'} to wear in the shop` : 'you have everything, and this is how you look'; yo('[data-shop]').hidden = !C.looked(s);
  yo('[data-big]').setAttribute('aria-pressed', s.faceOn); yo('[data-big]').textContent = s.faceOn ? 'take it off the big button' : 'put it on the big button too';
  const hd = yo('[data-youhd]'), had = C.owned(s, 'hd_you') > 0; hd.hidden = !C.looked(s) || !!s.wear.body; hd.textContent = had ? C.isHd(s, 'you') ? 'swap to janky' : 'swap to hd' : `hd version: ${C.short(C.cost(s, 'hd_you'))}`; hd.disabled = !had && !C.canBuy(s, 'hd_you');
}
// Three rails of clothes. Whatever is first in sight is what you have on. What you do not own you can try on, until you leave.
const RAILS = [['hat', 'hat', 'no hat'], ['body', 'outfit', 'the first one'], ['face', 'face', 'plain']].map(([slot, name, none]) => {
  const el = document.createElement('div'); el.className = 'rail'; el.innerHTML = `<p><b>${name}</b><span></span><button data-get="${slot}"></button></p><div tabindex="-1"></div>`; yo('.rails').append(el);
  const r = { slot, none, el, row: el.lastChild, list: [], at: 0 }; r.row.addEventListener('scroll', () => slide(r), { passive: true }); return r;
});
let mineOnly = false;
const tile = r => (r.row.firstChild?.offsetWidth || 104) + 10, thingOn = r => r.slot === 'face' && s.photo && trying.face === undefined ? 'photo' : (trying[r.slot] ?? s.wear[r.slot]) || '';
function rails() {
  yo('.which').hidden = !!shot || !C.looked(s); for (const b of yo('.which').children) b.setAttribute('aria-pressed', (b.dataset.which === 'mine') === mineOnly);
  for (const r of RAILS) {
    const all = WEAR.filter(i => i.slot === r.slot), has = all.filter(i => C.owned(s, i.id)), rest = C.looked(s) && !mineOnly ? all.filter(i => !i.prize && !i.of && !C.owned(s, i.id)).sort((a, b) => a.base - b.base) : [];
    if (rest.length || !mineOnly && C.looked(s)) for (const i of all) if (i.of && !C.owned(s, i.id)) { const n = rest.findLastIndex(o => o.kind === i.of || o.of === i.of); if (n < 0) rest.splice(rest.findIndex(o => !C.owned(s, 'x_' + o.of)) < 0 ? rest.length : rest.findIndex(o => !C.owned(s, 'x_' + o.of)), 0, i); else rest.splice(n + 1, 0, i); }      // next to the hat it is a kind of
    r.list = [{ kind: '', name: r.none }, ...(r.slot === 'face' && you.photo ? [{ kind: 'photo', name: 'you' }] : []), ...has, ...rest];
    fill(r.row, r.list.map((i, n) => `<button data-rail="${r.slot}" data-n="${n}" aria-label="${i.name}">${r.slot === 'hat' ? i.kind ? hatTag(i.kind, fine(i), s.dip[i.id]) : '<i class="none"></i>' : `<canvas width="140" height="140" data-${r.slot}="${i.kind}"></canvas>`}</button>`).join(''));
    r.at = Math.max(0, r.list.findIndex(i => i.kind === thingOn(r))); r.el.hidden = !!shot || r.list.length < 2; r.row.scrollLeft = r.at * tile(r); label(r);
  }
}
function label(r) {
  const i = r.list[r.at], own = !i.id || C.owned(s, i.id) > 0, b = r.el.querySelector('[data-get]'); put(r.el.querySelector('span'), i.name); b.hidden = own; if (!own) { const first = i.of && !C.owned(s, 'x_' + i.of); put(b, first ? `needs the ${C.item('x_' + i.of).name.replace(/^(the|a) /, '')}` : `buy: ${C.short(C.cost(s, i.id))}`); b.disabled = first || !C.canBuy(s, i.id); }
  [...r.row.children].forEach((c, n) => { c.setAttribute('aria-pressed', n === r.at); c.classList.toggle('not', !!r.list[n].id && !C.owned(s, r.list[n].id)); });
}
let keepIn = 0;
function slide(r) {
  const n = Math.max(0, Math.min(r.list.length - 1, Math.round(r.row.scrollLeft / tile(r)))); if (n === r.at || r.el.hidden || $('you').hidden) return;
  r.at = n; const { id, kind } = r.list[n]; delete trying[r.slot];
  if (id && !C.owned(s, id)) trying[r.slot] = kind; else if (r.slot === 'face') { const c = cheer; useFace(kind); cheer = c; } else if (kind) s.wear[r.slot] = kind; else delete s.wear[r.slot];
  label(r); wearIt(); sound.click(0.15); clearTimeout(keepIn); keepIn = setTimeout(() => { save(); refresh(); if (!$('you').hidden) showYou(); }, 300);
}
// Only what can be seen on a rail is drawn.
const paintRails = () => { for (const r of RAILS) slide(r); for (const r of RAILS) if (!r.el.hidden && r.slot !== 'hat') { const m = r.row.scrollLeft / tile(r); [...r.row.children].forEach((c, n) => { if (n > m - 1 && n < m + 3) (r.slot === 'face' ? paintFaces : paintBodies)(c); }); } };
// The pet that is a black hole goes over the whole screen, and what is behind it bends.
const drift = document.createElement('i'); drift.id = 'drift'; drift.hidden = true; drift.innerHTML = '<i class="lens"></i><img src="data:," alt="">'; $('home').parentNode.append(drift);
function roam(dt) {
  const on = worn.pet === 'hole' && $('beyond').hidden; if (drift.hidden === on) { drift.hidden = !on; if (on) { drift.lastChild.src = 'art/pet_hole.webp'; lenses(drift); } } if (!on) return;
  const box = drift.parentNode; pet.step(calm ? dt / 3 : dt, box.clientWidth, box.clientHeight); pet.disk(drift); drift.style.transform = `translate(${pet.x.toFixed(1)}px, ${pet.y.toFixed(1)}px)`;
}
function paintFaces(root) { for (const c of root.querySelectorAll('canvas[data-face]')) { const g = c.getContext('2d'), r = c.width / 2; g.clearRect(0, 0, r * 2, r * 2); g.fillStyle = '#8b8f98'; g.beginPath(); g.arc(r, r, r, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(r, r, r * 0.88, 0, 7); g.fill(); front(g, r, r, r * 0.84, '', c.dataset.face === 'now' ? undefined : c.dataset.face === 'photo' && !you.photo ? '' : c.dataset.face); } }
const paintBodies = root => { for (const c of root.querySelectorAll('canvas[data-body]')) { const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); drawYou(g, c.width / 2, c.height * 0.985, c.width * (worn.hat ? 0.85 - (BODY[c.dataset.body] || 0) * 0.17 : 0.96), '', 0, c.dataset.body); } };
const yours = (c, mood = '', size = 0.86) => { const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); drawYou(g, c.width / 2, c.height * 0.97, c.width * size, mood); };
const paintGoods = root => { paintFaces(root); paintBodies(root); for (const c of root.querySelectorAll('.pic canvas[data-kind]')) { const g = c.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); sample(g, 120, 72, c.dataset.kind); } };
function frameYou(now) {                               // everything that shows you outside of a game
  you.number = C.short(s.total);
  if (!$('you').hidden) { yours(yo('.big'), shot ? '' : now < cheer ? 'win' : ''); paintRails(); }
  else if (!$('home').hidden) { const l = $('stand').firstChild; l.hidden = you.body !== 'hole' && worn.hat !== 'hole'; l.classList.toggle('up', you.body !== 'hole'); if (!l.hidden) lenses($('stand')); } if (!$('home').hidden && $('you').hidden) yours($('stand').lastChild, !calm && now % 9000 < 900 ? 'win' : '', 0.92);
  else if (!$('shop').hidden && tab === 'looks') { paintFaces($('shop')); paintBodies($('shop')); const c = $('items').querySelector('[data-photo] canvas'), g = c.getContext('2d'); g.clearRect(0, 0, 168, 168); if (you.photo) { g.fillStyle = '#fff'; g.beginPath(); g.arc(84, 84, 84, 0, 7); g.fill(); front(g, 84, 84, 76, '', 'photo'); } else { g.fillStyle = '#fff'; g.beginPath(); g.arc(84, 84, 84, 0, 7); g.fill(); g.fillStyle = '#9aa0ab'; g.beginPath(); g.arc(84, 68, 28, 0, 7); g.fill(); g.beginPath(); g.arc(84, 152, 50, 3.5, 5.93); g.fill(); } }
  if (!$('loot').hidden) paintGoods($('loot'));
  if (feed.on.startsWith('channel')) paintGoods($('bit'));           // their pictures may still be on the way
  if (s.faceOn && s.mode === 'tap') { const c = pad.querySelector('.front'), g = c.getContext('2d'); g.clearRect(0, 0, 480, 480); front(g, 240, 240, 236); }
}
const useFace = f => { if (f === 'photo') s.photo = true; else { s.photo = false; if (f) s.wear.face = f; else delete s.wear.face; } cheer = performance.now() + 700; };
$('you').onclick = async e => {
  const b = e.target.closest('button'); if (!b) return; sound.wake(); const d = b.dataset;
  if (d.close !== undefined) return openYou(false);
  if (d.pick !== undefined) return yo('input[type=file]').click();
  if (d.done !== undefined) { shot = null; useFace('photo'); if (keep()) sound.fanfare(); else { save(); refresh(); showYou('no room to save it. it\'ll last until you leave'); return rails(); } }
  else if (d.bin !== undefined) { forget(); s.photo = false; sound.click(0.3); save(); refresh(); showYou('photo removed from the game'); return rails(); }
  else if (d.which) { mineOnly = d.which === 'mine'; trying = {}; sound.click(0.3); wearIt(); rails(); return; }
  else if (d.rail) { const r = RAILS.find(r => r.slot === d.rail); r.row.scrollTo({ left: d.n * tile(r), behavior: calm ? 'auto' : 'smooth' }); return; }
  else if (d.get) { const r = RAILS.find(r => r.slot === d.get), { id } = r.list[r.at]; delete trying[d.get]; const had = C.owned(s, id); fashion(id); if (C.owned(s, id) > had) cheer = performance.now() + 900; else trying[d.get] = r.list[r.at].kind; label(r); }
  else if (d.big !== undefined) { s.faceOn = !s.faceOn; sound.click(0.3); }
  else if (d.youhd !== undefined) { const had = C.owned(s, 'hd_you'); if (!C.swapHd(s, 'you')) return; if (had) sound.click(0.3); else sound.fanfare(); cheer = performance.now() + 900; }
  else if (d.shop !== undefined) { openYou(false); if (!$('home').hidden) { openHome(false); fromHome = true; } if ($('shop').hidden) { const f = fromHome; openShop(true); fromHome = f; } setTab('looks'); $('items').querySelector('[data-photo]').scrollIntoView({ block: 'center' }); return; }
  save(); refresh(); showYou(); if (d.done !== undefined || d.youhd !== undefined) rails();
};
yo('input[type=file]').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    const image = await openPicture(f);
    if ($('you').hidden) return;
    if (!shot) previousPhoto = you.photo;
    shot = image;
  } catch { return showYou('can\'t open that image. try another'); }
  where = { x: 0.5, y: Math.min(0.5, 0.42 * Math.max(1, shot.width / shot.height)), zoom: 1 }; yo('input[type=range]').value = 1; delete trying.face; you.on = true; crop(shot, where); showYou();
};
yo('input[type=range]').oninput = e => { if (!shot) return; where.zoom = +e.target.value; crop(shot, where); };
yo('.big').onpointerdown = e => { if (!shot) { cheer = performance.now() + 700; sound.wake(); sound.coin(); return; } yo('.big').setPointerCapture(e.pointerId); hold = { x: e.clientX, y: e.clientY }; };
yo('.big').onpointermove = e => { if (!hold || !shot) return; const wide = yo('.big').getBoundingClientRect().width * 0.86 * 0.413, side = Math.min(shot.width, shot.height) / where.zoom, flip = mirrored() ? -1 : 1; where.x -= flip * (e.clientX - hold.x) / wide * side / shot.width; where.y -= (e.clientY - hold.y) / wide * side / shot.height; hold = { x: e.clientX, y: e.clientY }; crop(shot, where); };
yo('.big').onpointerup = yo('.big').onpointercancel = () => { hold = null; };
recall().then(there => { if (s.photo && !there) { s.photo = false; } refresh(); });
const REFUSED = ['we do not take money', 'no. keep it', 'there is nowhere to put it', 'sir, this is a number', 'we never charged for that', 'buy a sandwich'];
let offered = 0;
function refuse(b) { sound.wake(); sound.click(0.3); put(b.querySelector('small'), 'nothing in here costs real money. nothing ever will'); put(b.querySelector('.price'), REFUSED[offered++ % REFUSED.length]); }
function fashion(id) {
  sound.wake();
  let i = C.item(id);
  if (i.slot && ((s.wear[i.slot] === i.kind && hiddenChoice(i)) || C.wear(s, id))) sound.click(0.3);
  else if (id === 'x_box') { const got = C.openBox(s, Math.random()); if (!got) return; i = C.item(got); boxed = { id: got, until: performance.now() + 7000 }; sound.fanfare(); navigator.vibrate?.(40); }
  else if (C.buy(s, id)) sound.buySound();
  else return;
  if (i.slot === 'face') s.photo = false;
  if (i.slot === 'button') s.faceOn = false;
  if (s.quiet && LOUD_SLOTS.includes(i.slot)) bright();
  if (i.slot === 'music') { s.noMusic = false; if (inBeat()) s.beatSong = s.wear.music === i.kind ? i.kind : ''; }
  save(); if (i.slot === 'hat') steady(id, refresh); else refresh(); if (i.slot === 'sound') { sound.thud(); setTimeout(() => sound.coin(), 260); }
  if (!calm) for (const el of [$('fit').querySelector('.mini'), $('items').querySelector(`.cards [data-x=${id}] .pic`)]) el?.animate([{ transform: 'scale(1.18)' }, {}], { duration: 260, easing: 'ease-out' });
}
function showWardrobe() {
  const now = performance.now(), have = WEAR.filter(i => C.owned(s, i.id)).length, all = WEAR.filter(i => !i.prize || C.owned(s, i.id)).length, fit = $('fit'), base = baseOf();
  fit.querySelector('.mini').dataset.base = base; fill(fit.querySelector('.mini'), (base === 'face' ? '<canvas width="168" height="168" data-face="now"></canvas>' : '') + hatsOn(base)); if (worn.hat === 'hole') lenses(fit); fit.classList.toggle('tall', !!s.wear.hat && ['', 'donut'].includes(base)); fit.classList.toggle('bw', !!s.wear.screen);
  const n = fit.querySelector('.fitnum'); n.className = 'fitnum' + (s.wear.num ? ' fit fit-' + s.wear.num : '');
  const b = fit.querySelector('.badge'); b.hidden = !s.wear.badge; b.className = 'badge b-' + s.wear.badge; put(b, BADGE[s.wear.badge] || '');
  put(fit.querySelector('small'), have === all ? 'you have all of them. it changed nothing' : `${have} of ${all} collected${hds.some(b => b.classList.contains('has')) ? `, ${hds.filter(b => b.classList.contains('has')).length} in hd` : ''}`);
  const d = s.deal && C.item(s.deal.id), deal = $('deal'); deal.hidden = !d;
  if (d) {
    const left = Math.max(0, Math.ceil((s.deal.until - Date.now()) / 1000)), gone = C.owned(s, d.id) > 0;
    deal.className = 'r' + d.rare; deal.dataset.x = d.id; deal.disabled = !gone && !C.canBuy(s, d.id);
    fill(deal.querySelector('.pic'), picOf(d)); put(deal.querySelector('b'), d.name);
    put(deal.querySelector('.when i'), `${gone ? 'next deal' : 'ends'} in ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`); put(deal.querySelector('small'), gone ? 'there is always one' : 'then there is another one');
    fill(deal.querySelector('.price'), gone ? 'sold to you' : `<s>${C.short(d.base * 9)}</s>${C.short(C.cost(s, d.id))}`);
  }
  for (const b of BUNDLES) {
    const el = $('bundles').querySelector(`[data-b=${b.id}]`), left = C.missing(s, b).length, on = C.bundleOn(s, b) && !hiddenPart(b);
    el.disabled = left > 0 && !C.canBundle(s, b); el.classList.toggle('on', on); el.setAttribute('aria-pressed', on);
    for (const i of el.querySelectorAll('[data-part]')) i.classList.toggle('have', C.owned(s, i.dataset.part) > 0);
    fill(el.querySelector('.price'), on ? 'wearing' : !left ? 'put it all on' : `<s>${C.short(C.bundleList(s, b))}</s> ${C.short(C.bundleCost(s, b))}`);
  }
  if (boxed && now > boxed.until) boxed = null;
  const family = WEAR.find(i => i.slot === 'hat' && i.kind === s.wear.hat);
  for (const r of racks) {
    const list = WEAR.filter(i => i.of === r.dataset.of), open = !!family && (family.of || family.kind) === r.dataset.of && C.owned(s, 'x_' + r.dataset.of) > 0;
    r.hidden = !open; put(r.querySelector('small'), `${list.filter(i => C.owned(s, i.id)).length} of ${list.length}`);
    $('items').querySelector(`.cards [data-x=x_${r.dataset.of}] .more`).hidden = open || !C.owned(s, 'x_' + r.dataset.of);
  }
  for (const c of cards) {
    const i = C.item(c.dataset.x), own = C.owned(s, i.id), on = i.slot && s.wear[i.slot] === i.kind && !hiddenChoice(i), out = C.soldOut(s, i.id), box = i.id === 'x_box';
    c.hidden = !!i.prize && !own; c.classList.toggle('own', !!i.slot && !!own); c.classList.toggle('on', !!on);
    if (i.slot) c.setAttribute('aria-pressed', !!on);
    c.disabled = i.slot && own ? false : !C.canBuy(s, i.id);
    if (box) { fill(c.querySelector('.pic'), picOf(boxed ? C.item(boxed.id) : i)); c.classList.toggle('won', !!boxed); }
    put(c.querySelector('small'), box && boxed ? `you got: ${C.item(boxed.id).name}. it is already on` : box && out ? 'empty. you have everything' : i.id === 'x_nothing' && own ? `you have ${C.fmt(own)} of it` : i.desc);
    put(c.querySelector('.price'), on ? 'wearing' : own && i.slot ? 'put on' : out ? 'sold out' : C.short(C.cost(s, i.id)));
  }
  showDips();
  for (const b of hds) {
    const id = b.dataset.hd, i = C.item(id), has = C.owned(s, 'hd_' + id) > 0, wet = s.dip[id], on = C.isHd(s, id) && !wet, im = b.querySelector('img'), at = v => `art/${v ? 'hd/' : ''}${i.slot}_${i.kind}.webp`, show = (el, src) => { if (el.getAttribute('src') !== src) el.setAttribute('src', src); };
    b.hidden = !C.owned(s, id); if (b.hidden) continue;
    if (im) {
      show(im, at(!on));
      const main = b.previousElementSibling.querySelector('.pic img');
      if (i.slot === 'hat') setHat(main, i.kind, on, wet); else show(main, at(on));
    }
    b.disabled = !has && !C.canBuy(s, 'hd_' + id); b.classList.toggle('has', has);
    put(b.querySelector('span'), has ? (on ? 'swap to janky' : 'swap to hd') : `hd version: ${C.short(C.cost(s, 'hd_' + id))}`);
  }
  const hush_ = $('items').querySelector('[data-quiet]'); hush_.classList.toggle('on', s.quiet); hush_.classList.add('own'); hush_.setAttribute('aria-pressed', s.quiet); put(hush_.querySelector('.price'), s.quiet ? 'wearing' : 'put on');
  const mine_ = $('items').querySelector('[data-photo]'); mine_.classList.toggle('on', s.photo); mine_.classList.toggle('own', !!you.photo); put(mine_.querySelector('.price'), s.photo ? 'wearing' : you.photo ? 'put on' : 'free');
  if (painted++ < 25) for (const c of $('items').querySelectorAll('.pic canvas[data-kind]')) { const g = c.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); sample(g, 120, 72, c.dataset.kind); }
}

// The hand that shows a new player round. If they'd never have bought the first game, the button falls out of the way and there it is.
const guide = makeGuide({ state: () => s, say, calm, save: () => save(), sound,
  view: () => { const shop = !$('shop').hidden, home = !$('home').hidden; return { offer: $('now').hidden ? '' : offer, can: $('open').classList.contains('can'), shop, home, zero: shop && s.zeros > 0 && !Object.keys(s.cuts).length, mode: feed.on ? 'feed' : s.mode, busy: covered() || shop && home || picked || !!asked }; },
  give() {
    const there = () => { if (s.mode !== 'tap' || feed.on || paused()) return; C.liftZero(s, 'beat'); s.own.beat = 1; save(); go('beat'); sound.fanfare(); say('here, have a game. tap when the ring lands', 9000); refresh(); };
    sound.thud(); if (calm) return there(); pad.animate([{ transform: 'none' }, { transform: 'translateY(-24px)', offset: 0.25 }, { transform: `translateY(${innerHeight}px) rotate(50deg)` }], { duration: 700, easing: 'ease-in' }).onfinish = there;
  } });
let nowAt = -Infinity, nowId = '';            // a second tap must not buy whatever comes up next, unless it is more of the same
$('now').onclick = e => {
  $('now').blur();
  if (!offer || performance.now() - nowAt < (offer === nowId ? 60 : 700)) return;
  if (offer === 'door') { sound.wake(); if (!$('shop').hidden) openShop(false); return openDoor(true); }
  const both = choosing === offer;
  if (both && performance.now() - nowAt < 500) return;       // still tapping from before there was a choice
  nowAt = performance.now(); nowId = offer; sound.wake();
  if (!both && C.hintZero(s, offer, nowAt / 1000 - hinted)) { choose(offer); nag(true); say(`${C.item(offer).name}: use a zero on it?`, 6000); sound.click(0.25); return refresh(); }
  if (both) { choose(''); if (!e.target.closest('em')) C.cutPrice(s, offer); }
  purchase(offer, true); remind(); refresh(); showPerks();
};

// ---- zeros as tokens: carry one onto a price, and it stays there until you move it or buy the thing ----
// Drag it, or press it and then press where it goes. Buying asks first, since that is when the zero is gone.
let picked = false, over = '', asked = '', coinAt = -1e9, hinted = -1e9, choosing = '', chooseTimer = 0, nagged = -1e9;
const goat = makeGoat({ sound, calm, small: () => s.mode !== 'tap' || feed.on, stop() { s.hush = true; choose(''); save(); refresh(); } });
function nag(now) { const t = performance.now(); if (!now && t - nagged < 45000) return; const words = C.nagZeros(s, Math.random, now); if (words) { nagged = t; Deeds.bump(s, 'nag'); goat.nag(words); } }
const hintDone = id => { if (!C.item(id).game) hinted = performance.now() / 1000; };
// The button at the bottom becomes two prices for a bit. Left alone, it goes back to how it was.
function choose(id) { choosing = id; clearTimeout(chooseTimer); if (id) { hintDone(id); chooseTimer = setTimeout(() => { choose(''); refresh(); }, 9000); } }
const askBox = document.createElement('div');
askBox.id = 'ask';
askBox.innerHTML = '<p></p><button data-yes></button><button data-no></button>';
const rowOf = id => rows.find(b => b.dataset.id === id);
function putBack() { picked = false; over = asked = ''; askBox.remove(); refresh(); }
function place(id) {
  const ok = C.cutPrice(s, id);
  putBack();
  if (!ok) return;
  sound.wake(); sound.coin(); navigator.vibrate?.(30); save();
  if (!calm) for (const el of [rowOf(id).lastChild, rowOf(id).querySelector('.coin')]) el.animate([{ transform: 'scale(1.4)' }, {}], { duration: 350, easing: 'ease-out' });
}
function ask(id) {
  picked = false; over = ''; asked = id;
  const can = C.canBuy(s, id), hint = !s.cuts[id];
  put(askBox.firstChild, can ? `buy it for ${C.short(C.cost(s, id))}? that uses up the zero` : `${C.short(C.cost(s, id) - C.wallet(s))} to go. take the zero back?`);
  askBox.dataset.does = can ? 'buy' : 'lift';
  put(askBox.children[1], can ? 'spend it' : 'take it back'); put(askBox.children[2], can ? 'not yet' : 'leave it');
  if (hint) { hintDone(id); nag(true); askBox.dataset.does = 'hint'; put(askBox.firstChild, 'you have a zero. want to use it on this?'); put(askBox.children[1], `use a zero: ${C.tiny(C.withZero(s, id))}`); put(askBox.children[2], `full price: ${C.tiny(C.cost(s, id))}`); }
  rowOf(id).after(askBox);
  sound.click(0.25); refresh();
  askBox.scrollIntoView({ block: 'nearest' });
}
askBox.onclick = e => {
  if (e.target.matches('[data-no]')) { const id = asked, full = askBox.dataset.does === 'hint'; putBack(); if (full) purchase(id); return; }
  if (!e.target.matches('[data-yes]')) return;
  const id = asked, does = askBox.dataset.does;
  sound.wake(); putBack();
  if (does === 'buy' || does === 'hint' && C.cutPrice(s, id)) purchase(id);
  else if (does === 'lift') { C.liftZero(s, id); Deeds.bump(s, 'lift'); sound.click(0.3); }
  save(); refresh();
};
const token = $('token');
let ghost = null, drag = null;
const aim = (x, y) => {
  const el = document.elementFromPoint(x, y), id = el?.closest('#items [data-id]')?.dataset.id || '';
  return id && C.canCut(s, id) ? id : '';
};
function carry() {                                     // runs while dragging: moves the token, and the list near its edges
  if (!drag?.moved) return;
  const lift = drag.touch ? 36 : 0, x = drag.x, y = drag.y - lift, box = $('shop').getBoundingClientRect(), top = $('tray').getBoundingClientRect().bottom;
  ghost.style.transform = `translate(${mirrored() ? innerWidth - x : x}px, ${y}px) translate(-50%, -50%)`;
  if (y > box.bottom - 80) $('shop').scrollTop += 9; else if (drag.out && y > top - 10 && y < top + 30) $('shop').scrollTop -= 9;
  drag.out ||= y > top + 90;                           // not on the way out of the tray
  const now = aim(x, y);
  if (now !== over) { over = now; refresh(); }
  requestAnimationFrame(carry);
}
$('shop').addEventListener('pointerdown', e => {
  const coin = e.target.closest('.coin'), from = coin?.closest('[data-id]').dataset.id;
  if (drag) return;     // only the finger that picked up the zero can move it
  if (!coin && (!e.target.closest('#token') || s.zeros < 1)) return;
  e.preventDefault(); sound.wake();
  if (coin) coinAt = performance.now();
  $('shop').setPointerCapture(e.pointerId);
  drag = { from, id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, touch: e.pointerType !== 'mouse', moved: false, out: !!coin };
});
addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  drag.x = e.clientX; drag.y = e.clientY;
  if (drag.moved || Math.hypot(drag.x - drag.x0, drag.y - drag.y0) < 7) return;
  drag.moved = true; askBox.remove(); asked = ''; picked = true;
  if (drag.from) C.liftZero(s, drag.from);
  ghost = document.createElement('i'); ghost.id = 'ghost'; ghost.textContent = '0'; document.body.append(ghost);
  sound.click(0.2); refresh(); carry();
});
for (const kind of ['pointerup', 'pointercancel']) addEventListener(kind, e => {
  if (!drag || e.pointerId !== drag.id) return;
  const d = drag; drag = null; ghost?.remove(); ghost = null;
  if (d.from) coinAt = performance.now();
  if (kind === 'pointercancel') { if (d.moved && d.from) C.cutPrice(s, d.from); putBack(); }     // interrupted: as it was
  else if (d.moved) { over = aim(e.clientX, e.clientY - (d.touch ? 36 : 0)); if (over) place(over); else { if (d.from) Deeds.bump(s, 'lift'); putBack(); save(); } }                        // let go anywhere else: back in the tray
  else if (d.from) { C.liftZero(s, d.from); Deeds.bump(s, 'lift'); save(); askBox.remove(); asked = ''; picked = true; refresh(); }
  else if (picked || asked) putBack();
  else { picked = true; refresh(); if (!d.from) missed(); }
});
token.onclick = e => { if (!e.detail && s.zeros > 0) { if (picked) putBack(); else { picked = true; refresh(); } } };   // from a keyboard
// "10,000" for the button, "15 high" for a game
const goalText = mode => mode === 'pinball' ? `${C.goal(s, mode).toLocaleString('en-US')} points` : ['pills', 'fling', 'pins', 'park', 'wheels'].includes(mode) ? `level ${C.goal(s, mode)}` : mode === 'tap' ? C.short(C.goal(s, 'tap')) : bestText(mode, C.goal(s, mode));
// Told to stop, the goat comes back when you tap a zero, up there or in the shop.
const missed = () => { if (!s.hush) return false; s.hush = false; save(); goat.nag('you called?', true); return true; };
$('zeros').onclick = () => {
  sound.wake(); $('zeros').blur(); if (missed()) return; const shop = !$('shop').hidden && s.zeros > 0;
  if (shop && !calm) token.animate([{}, { transform: 'translateY(-9px) scale(1.15)' }, {}], { duration: 320, iterations: 3, easing: 'ease-in-out' });
  say(shop ? 'drag the yellow 0 onto a price' : `takes a 0 off a price. next one at ${goalText(s.mode)}`, 6000);
};
$('tray').querySelector('p').onclick = () => $('zeros').onclick();
// ---- a copy of the save, to keep somewhere else ----
const copies = makeCopies($('copies'), { saved: () => Deeds.bump(s, 'copy'), state: () => s, sound, phone, face: () => { try { return localStorage.getItem('number-go-up-face') || ''; } catch { return ''; } },
  use() { stale = true; location.reload(); } });      // nothing may save over it on the way out
let armed = false, rankTimer = 0;
const resetErase = () => { if (armed) Deeds.bump(s, 'cold'); armed = false; $('erase').textContent = 'start over from zero'; };
$('erase').onclick = () => {
  if (!armed) { armed = true; $('erase').textContent = 'tap again to erase everything'; return; }
  armed = false; const { mute, hand, vol } = s; sound.setMusic('', false);
  forget(); s = C.fresh(); s.vol = vol; s.mute = mute; s.hand = hand; shown = 0; message = ''; madeSeen = 0; events.reset(); wander.reset(); freshGames();
  report.begin(s); told.clear(); save(); openShop(false); go('tap'); drawDefinition(); refresh();
};
// ---- the door: starting again ----
const beyond = makeDoor($('beyond'), { state: () => s, sound, calm, close: () => openDoor(false), through(got) {
  if (his) takeOver(); madeSeen = s.made; told.clear(); save(); $('beyond').hidden = true; $('home').hidden = true; $('apps').setAttribute('aria-expanded', false); refresh(); showPerks();
  sound.boom(); setTimeout(() => sound.fanfare(), 500); navigator.vibrate?.([40, 60, 120]);
  say(`you're ${/^[aeiou]/.test(C.titleAt(s.again)) ? 'an' : 'a'} ${C.titleAt(s.again)} now${got.length ? '. look in cosmetics' : ''}`, 8000);
  for (let i = 0; i < 9; i++) floats.push({ text: '★', gold: true, big: true, x: w * (0.1 + 0.1 * i), y: h * (0.55 + 0.1 * Math.sin(i * 2)), t: -0.1 * i });
} });
function openDoor(on) { if (!on) { beyond.stop(); Deeds.bump(s, 'door'); } $('beyond').hidden = !on; if (on) { beyond.show(); save(); $('beyond').querySelector('[data-close]').focus({ preventScroll: true }); } else document.activeElement?.blur?.(); remind(); refresh(); }
// ---- enough ----
function showEnough() {
  const b = $('enough'), can = C.hasEnough(s); b.hidden = !!tab; if (tab) return;
  b.disabled = !can; put(b.querySelector('.price'), C.short(C.enoughCost(s)));
  put(b.querySelector('small'), can ? 'oh. go on then' : s.rest > 60 ? 'almost there. don\'t tap' : s.rest > 15 ? 'watch the price drop as you wait' : s.had ? `you had it${s.had > 1 ? ` ${s.had} times` : ''}. then you tapped` : 'you are so close');
}
function openStill(on) {
  $('still').hidden = !on;
  if (on) { s.had++; sound.hush(); $('still').querySelector('button').focus({ preventScroll: true }); }
  else { s.rest = 0; C.earn(s, 1, 'tap'); sound.click(0.3); document.activeElement?.blur?.(); say('number go up', 4000); }
  save(); refresh();
}
$('enough').onclick = () => { if (C.hasEnough(s)) { sound.wake(); openStill(true); } };
$('still').querySelector('button').onclick = () => { sound.wake(); openStill(false); };
addEventListener('pointerdown', e => { if ($('mid').contains(e.target) && !$('home').contains(e.target)) s.rest = 0; }, true);
// With music to turn off there is a stop on the way: sound on, no music, sound off.
$('mute').onclick = () => { if (!s.mute && playing()) { s.noMusic = true; tune(); $('mute').blur(); return refresh(); } if (s.mute) s.noMusic = false; s.mute = !s.mute; tune(); sound.setMute(s.mute); $('mute').blur(); refresh(); };

const needs = i => { const [[where, far]] = Object.entries(i.at); if (where === 'total') return `${i.desc}. opens when you've made ${C.short(far)}`; return ['fling', 'pins', 'park', 'pills', 'go', 'wheels'].includes(where) ? `clear level ${far} first` : `get ${bestText(where, far)} first`; };
// Everyone tapping for you, under the button.
const CREW = TREE.filter(i => i.rate);
function showCrew() {
  const here = s.mode === 'tap' && !feed.on ? CREW.filter(i => C.owned(s, i.id)) : [], wide = louds.includes('tap');
  $('crew').hidden = !here.length;
  fill($('crew'), here.map((i, n) => `<span style="--n:${n}"><i>${wide ? `<img src="art/${worn.skin === 'dino' ? 'w_dino_crew' : 'h_' + i.id.slice(2)}.webp" alt="">${worn.hat && n < 2 && here[n].rate < 9 ? hatTag(worn.hat, worn.hd.hat, worn.dip, '', 'hat') : ''}` : ICONS[i.id]}</i>${C.fmt(C.owned(s, i.id))}</span>`).join(''));
}
function refresh() {
  wearIt();
  const sunset = !$('home').hidden && step() >= 2;
  if (document.body.classList.contains('sunset') !== sunset) {
    document.body.classList.toggle('sunset', sunset);
    numFor = 0;
  }
  const purse = C.fmt(C.wallet(s)) + ' to spend';
  const brief = `${C.wallet(s) < 1e5 ? C.fmt(C.wallet(s)) : C.tiny(C.wallet(s))} to spend`;       // where there is less room
  const mine = mainTree(), many = general() || C.looked(s); put($('purse'), brief); put($('purse2'), many ? brief.replace(' to spend', '') : purse); $('purse2').title = purse;
  $('purse').hidden = !!offer; $('now').hidden = !offer;
  if (offer === 'door') { put($('now').firstChild, 'prestige'); put($('now').lastChild, `×${C.PRESTIGE.pay}`); }
  if (choosing && (choosing !== offer || !s.zeros)) choose('');
  const two = !!choosing; document.body.classList.toggle('choosing', two); $('now').children[1].hidden = !two;
  if (two) { put($('now').firstChild, 'use a zero'); put($('now').lastChild, C.tiny(C.withZero(s, offer))); put($('now').querySelector('em b'), C.tiny(C.cost(s, offer))); }
  else if (offer && offer !== 'door') {
    const item = C.item(offer);
    put($('now').firstChild, look.plain && !sunset && !feed.on && item.game ? `game · ${item.name}` : item.name);
    put($('now').lastChild, `buy: ${C.tiny(C.cost(s, offer))}`);
  }
  document.body.classList.toggle('lefty', s.hand === 'left');
  document.documentElement.classList.toggle('mirror', mirrored());
  side.hidden = !sideOn(); tiny.hidden = !C.owned(s, 'screens'); side.classList.toggle('many', !tiny.hidden); side.dataset.n = C.owned(s, 'screens');
  document.body.classList.toggle('side', sideOn());
  $('zeros').hidden = $('tray').hidden = !s.made;
  $('zeros').textContent = s.zeros === 1 ? '1 zero' : `${C.fmt(s.zeros)} zeros`;
  token.disabled = s.zeros < 1;
  token.setAttribute('aria-pressed', picked);
  const cuts = rows.some(b => tabOf(C.item(b.dataset.id)) === tab && C.canCut(s, b.dataset.id)), held = picked && s.zeros > 0 && cuts;
  put($('tray').querySelector('b'), held ? '' : $('zeros').textContent);     // holding one, the words say what it does
  put($('tray').querySelector('small'), s.zeros < 1 ? Object.keys(s.cuts).length ? 'drag it off to move it' : `next one at ${goalText('tap')}` : !cuts ? tab === 'looks' ? 'not for cosmetics' : 'nothing to use one on' : held ? drag ? 'drop it on a price to take a 0 off' : 'pick a price to take a 0 off' : 'drag onto a price');
  $('stars').hidden = !s.again; put($('stars'), s.again > 5 ? `★×${s.again}` : '★'.repeat(s.again));
  $('open').hidden = s.total < C.SHOP_AT;
  $('open').classList.toggle('can', [...TREE.filter(i => i.tree === mine && !i.joke), ...C.ITEMS].some(i => C.canBuy(s, i.id)));
  $('mute').hidden = C.definition(s) < 0.1;
  $('mute').textContent = s.mute ? 'sound off' : s.noMusic && mixtape().length ? 'no music' : 'sound on';
  $('panic').hidden = !C.owned(s, 'panic'); document.body.classList.toggle('panics', !$('panic').hidden);
  showCrew(); if (!$('time').hidden) tellTime(); if (!$('pass').hidden) pass.draw();
  $('next').hidden = !C.owned(s, 'feed');
  $('doc').hidden = !C.owned(s, 'doctor');
  $('doc').dataset.state = s.doctor;
  put($('doc'), 'doctor ' + s.doctor);
  $('apps').hidden = !apps.some(b => C.owned(s, b.dataset.mode));
  if (!$('home').hidden) {
    $('clock').textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    put($('battery'), `${100 + C.digits(s.total)}%`);
    const lit = louds.length > 0; { const h = $('home'), k = String(step()); h.classList.toggle('lit', lit); h.classList.toggle('pointing', !s.taught.icon && C.GAMES.some(id => id !== 'tap' && C.hasGame(s, id))); if (h.dataset.step !== k) h.dataset.step = k; }
    $('quiet').hidden = !C.looked(s); $('quiet').setAttribute('aria-pressed', s.quiet); put($('quiet'), s.quiet ? 'bring the colors back' : 'too much? go plain');
    $('home').classList.toggle('covered', covered() || !$('shop').hidden || document.hidden);
    const sort = AI.sorted(s), sheet = homeSheet(worn.skin);
    for (const b of apps) {
      const id = b.dataset.mode;
      if (id === 'stats' || id === 'music') {
        const icon = b.querySelector('canvas');
        icon.hidden = !sheet || step() < 2;
        if (!icon.hidden && b.dataset.done !== sheet && paintApp(icon, id, worn.skin, 0, false, sheet)) b.dataset.done = sheet;
        if (id === 'stats') continue;
      }
      if (id === 'music') { const on = playing(); b.hidden = !mixtape().length; b.firstChild.className = `disc d-${on?.kind || 'none'}`; b.classList.toggle('on', !!on); put(b.lastChild, on ? `music\n${on.name}` : 'music off'); continue; }
      const tool = TOOLS.includes(id), have = id === 'tap' || id === 'hand' || id === 'prestige' || id === 'shelf' || C.owned(s, id) > 0, name = have ? AI.nameOf(s, id, id === 'side' ? 'screen' : id === 'ai' ? 'uppity' : id === 'shelf' ? 'trophies' : id) : id === 'side' ? 'screen' : id;
      b.style.order = sort ? name.toLowerCase().charCodeAt(1) : '';
      const can = !have && C.canBuy(s, id), loud = have && (tool && id !== 'side' ? step() > 1 : louds.includes(id)), art = (loud ? 'x' : 'o') + worn.skin + sheet + (worn.skin === 'mini' ? Math.round(coated(id) * 8) : '');
      b.hidden = id === 'shelf' ? !Shelf.won(s).length && !((s.taught.done || s.taught.icon) && Deeds.count(s) > 2) : id === 'prestige' ? !s.again && C.depth(s) < 2 : !have && C.opensAt(C.item(id)) > s.total;
      b.classList.toggle('locked', !have); b.classList.toggle('can', can); b.classList.toggle('mine', have);
      if (have && !b.hidden && b.dataset.done !== art && paintApp(b.querySelector('canvas'), id, worn.skin, +b.dataset.n, !loud, sheet)) b.dataset.done = art;
      const n = have && !b.hidden ? id === 'prestige' ? +C.canPrestige(s) : id === 'crates' ? crates(s.loot) : id === 'junk' ? unseen(s.junk) : id === 'shelf' ? Shelf.unseen(s) + Deeds.fresh(s) : id === 'inbox' ? s.inbox.n : id === 'ai' ? s.ai.news : tool ? 0 : nagging(id) : 0, badge = b.querySelector('em'); badge.hidden = !n; if (id === 'inbox') { if (n && badge.textContent !== every(n)) { put(badge, every(n)); swell(b, n); } } else put(badge, String(n));
      put(b.lastChild, id === 'prestige' ? `${name}\n${C.canPrestige(s) ? 'now' : C.short(C.prestigeAt(s))}` : !have ? `${name}\n${can ? 'buy now' : C.short(C.cost(s, id))}` : id === 'hand' && !(s.ai.on && 'hand' in s.ai.names) ? { right: 'right hand', mirror: 'left hand', left: 'real left hand' }[s.hand] : SWITCH[id] ? `${name} ${SWITCH[id].state()}` : name);
    }
  }
  if (!$('beyond').hidden) beyond.tick();
  if (!$('loot').hidden) loot.draw();
  if (!$('junk').hidden) junk.draw();
  if (!$('you').hidden && !shot) {
    for (const r of RAILS) if (!r.el.hidden && trying[r.slot]) label(r);
    if (!yo('[data-youhd]').hidden && !C.owned(s, 'hd_you')) yo('[data-youhd]').disabled = !C.canBuy(s, 'hd_you');
  }
  if ($('shop').hidden) return;
  const first = $('tabs').firstElementChild, fresh = C.offers(s).map(id => tabOf(C.item(id)));
  first.dataset.tab = whose || 'none'; put(first, whose === 'tap' ? 'button' : whose); if (whose !== mine && C.todo(s, whose).length) fresh.push(whose);
  $('tabs').hidden = !many; $('shop').querySelector('h2').hidden = many;
  for (const b of $('tabs').children) { const to = b.dataset.tab; b.hidden = to === 'looks' ? !C.looked(s) : to ? !whose : !general(); b.classList.toggle('new', to !== tab && fresh.includes(to)); b.setAttribute('aria-pressed', b.dataset.tab === tab); }
  $('erase').hidden = !!tab; if (tab) $('slip').hidden = true; else slip.draw();
  $('copies').hidden = general() ? !!tab : tab !== 'tap'; showEnough();
  $('shop').classList.toggle('dressed', !!tab && louds.includes(tab) && !worn.skin);
  const wears = dressOf(tab, louds.includes(tab), worn.skin), key = wears ? JSON.stringify(wears) : ''; $('shop').classList.toggle('painted', !!wears);
  if ($('shop').dataset.key !== key) { $('shop').dataset.key = key; for (const k of ['--sheet', '--sink', '--card', '--buy', '--on-buy', '--face', '--heavy', '--size']) if (wears) $('shop').style.setProperty(k, wears[k]); else $('shop').style.removeProperty(k); }
  const sign = tab ? SHOPS[tab] : ['the general store', 'everything in here works everywhere'];
  $('sign').hidden = !sign; if (sign) { put($('sign').firstChild, sign[0]); put($('sign').lastChild, sign[1]); $('sign').style.setProperty('--door', wears ? 'var(--sink)' : tab ? ACCENT[tab] : '#fff'); $('sign').firstChild.style.fontFamily = !wears && tab && louds.includes(tab) ? SKIN[tab].font : ''; }
  for (const el of layers) el.hidden = tab !== (el.classList.contains('looks') ? 'looks' : '');
  $('jump').hidden = !!tab || layers.filter(l => !l.hidden && !l.classList.contains('looks')).length < 2;
  $('wardrobe').hidden = tab !== 'looks'; if (tab === 'looks') showWardrobe();
  const shut = part => part === 'look' ? !C.isOpen(s, 'c_' + tab) && !C.owned(s, 'c_' + tab) : part === 'tables' ? !C.looked(s) : part === 'up' && !C.owned(s, 'm_up') || !TREE.some(i => i.tree === tab && i.part === part && (i.at.total || 0) <= s.total * 40);
  for (const el of trees) el.hidden = el.dataset.tree !== tab || shut(el.dataset.part);
  if (tab === 'pinball') showTables();
  if (tab === 'mine' && C.owned(s, 'm_up')) showCoin();
  // What is open sells. The next thing on each shelf is named, so you can look forward to it. Past that, one row of question marks a shelf.
  const deep = C.depth(s), soon = C.LAYERS[deep + 1];
  $('level').hidden = general() ? !!tab : tab !== 'tap'; $('level').className = 'l' + deep;
  put($('level').querySelector('b'), C.LAYERS[deep].name);
  put($('level').querySelector('small'), soon ? `next: ${soon.name}, at ${C.short(soon.at)}` : 'that is everything');
  $('level').querySelector('u').hidden = !soon;
  if (general() && !tab) { put($('sign').querySelector('small'), C.LAYERS[deep].name); $('level').hidden = !soon; }
  if (soon) $('level').querySelector('i').style.width = Math.min(100, s.total / soon.at * 100) + '%';
  const hiddenIn = Object.fromEntries(C.SHELVES.map(g => [g.id, g.items.filter(i => C.opensAt(i) > s.total && !C.owned(s, i.id)).slice(1)]));
  for (const b of rows) {
    const id = b.dataset.id, item = C.item(id), n = C.owned(s, id);
    if (tabOf(item) !== tab) continue;
    const unknown = !item.tree && Object.values(hiddenIn).find(l => l.includes(item)), secret = !!unknown, open = C.isOpen(s, id), money = item.tree || PARTS[item.look] ? C.tiny : C.short, done = C.soldOut(s, id), can = picked && C.canCut(s, id), sale = !done && (s.cuts[id] || can);
    b.classList.toggle('cuttable', can); b.classList.toggle('over', over === id); b.classList.toggle('cut', !!s.cuts[id]); b.classList.toggle('poor', !!s.cuts[id] && !C.canBuy(s, id));
    b.querySelector('.coin').hidden = !s.cuts[id];
    const r = C.rank(s, id), next = C.nextRank(s, id), mark = b.querySelector('mark'), ic = b.querySelector('.ic');
    b.classList.toggle('secret', secret);
    b.hidden = (secret && unknown[0] !== item) || (item.at?.total || 0) > s.total * 40 || (!!item.look && !C.hasGame(s, item.look));
    const play = (item.game || GAG[id]) && n > 0; b.classList.toggle('play', !!play);
    b.classList.toggle('done', done);
    const flip = switchOf(id) && n > 0;      // bought switches stay pressable, to turn them on and off
    b.classList.toggle('off', !!flip && switchOf(id).state() === 'off');
    b.disabled = picked ? !can : s.cuts[id] || play ? false : !flip && !C.canBuy(s, id);
    const icon = secret ? 'secret' : id;
    if (ic.dataset.icon !== icon) { ic.dataset.icon = icon; ic.innerHTML = ICONS[icon]; }
    b.style.setProperty('--part', (next ? next.part * 100 : r ? 100 : 0) + '%');
    b.style.setProperty('--next', RANK_COLOR[Math.min(r, 4)]);
    put(b.querySelector('b'), secret ? '???' : item.name);
    b.classList.toggle('closed', !open);
    put(b.querySelector('em'), item.max ? `${n} of ${Math.max(n, item.max)}` : item.game && !secret && !item.name.includes(id) ? id : n && !item.once ? `${C.fmt(n)} bought` : '');
    mark.textContent = mark.className = r ? C.RANKS[r - 1] : '';
    // One line each: what it does, and once you own some, what the next rank brings.
    b.classList.toggle('up', ranked?.id === id);
    const shut = !open && !secret && !done && !play && !flip;       // can't be bought yet, however much you have
    b.classList.toggle('shut', shut);
    put(b.querySelector('small'), (ranked?.id === id ? ranked.text : done && C.STOCK[id] ? 'that was the last one. more come in when you prestige' : item.each && open ? C.describe(s, id) : id === 'sleep' && n ? C.perks(s).find(p => p.id === id).text.replace('insomnia: ', '') : secret ? unknown.length > 1 ? `and ${unknown.length - 1} more` : '' : item.tree && (!open || !n || !item.ranks) ? open ? C.describe(s, id) : needs(item) : !open && item.needs && C.opensAt(item) <= s.total ? `${item.desc}. get the ${C.item(item.needs).name} first` : !open ? `${item.desc}. opens when you've made ${C.short(C.opensAt(item))}` : !n || item.once ? item.desc : next ? `${next.need} more for ${next.name}: ${item.perk}` : `top rank. ${item.desc}`) + (shut ? `, then it costs ${money(C.cost(s, id))}` : ''));
    const price = shut ? 'locked' : done && C.STOCK[id] ? 'sold out' : done && item.max ? 'all of them' : flip ? switchOf(id).state() : play ? GAG[id] ? 'open' : 'play' : done ? 'bought' : (sale ? `<s>${money(C.listPrice(s, id))}</s>` : '') + money(sale ? Math.floor(C.listPrice(s, id) / 10) : C.cost(s, id));
    if (b.lastChild.innerHTML !== price) b.lastChild.innerHTML = price;
  }
}

// ---- input ----
// You carry on from where the doctor was. True when this touch is the one that took over, and should do no more than that.
function takeOver() {
  touched = performance.now(); if (!his) return false;
  doctor = his = false; games[s.mode].up?.();
  if (s.mode !== 'tap') say('your turn');
  return ['stack', 'beat'].includes(s.mode);           // where a touch at the wrong moment would cost you
}
// Switched on, the doctor keeps playing whatever you touch. The button and the surprises are still yours to tap.
const always = () => s.doctor === 'on' && C.owned(s, 'doctor') > 0;
const handsOff = () => say('the doctor has it. idle or off lets you play', 2500);
// Seconds of nobody touching anything before the doctor steps in. Longer where people stop to think.
const PATIENCE = { clans: 20, fling: 10, merge: 15, match: 12, pins: 8, go: 15 };
const at = e => { const r = stage.getBoundingClientRect(); return [mirrored() ? r.right - e.clientX : e.clientX - r.left, e.clientY - r.top]; };
stage.addEventListener('pointerdown', e => {
  const his = always(); touch(...at(e)); pet.call(...at(e));
  const took = !his && takeOver();
  sound.wake();
  { const who = wander.kind; if (wander.poke(...at(e))) Deeds.bump(s, 'by.' + who); }
  if (events.down(...at(e))) { e.preventDefault(); return; }
  if (took) { e.preventDefault(); return; }
  if (his && s.mode !== 'tap') { e.preventDefault(); return handsOff(); }
  if (s.mode === 'tap' && !e.target.closest('#pad')) return;
  e.preventDefault();
  const game = games[s.mode];
  // A second finger can use another flipper or pedal, but can't steal a drag.
  if (game.move && !['pinball', 'wheels'].includes(s.mode) && fingers.size) return;
  fingers.set(e.pointerId, game);
  game.down(...at(e), performance.now(), e.pointerId);
});
// Keep a fast swipe on the field from swallowing the next tap on a menu button.
stage.addEventListener('touchmove', e => { if (fingers.size && e.cancelable) e.preventDefault(); }, { passive: false });
let sprinkled = 0;
addEventListener('pointermove', e => { if (worn.pet && !paused() && stage.contains(e.target)) pet.call(...at(e)); if (e.buttons && !paused() && worn.touch && stage.contains(e.target) && performance.now() - sprinkled > 30) { sprinkled = performance.now(); touch(...at(e), 1); } if (e.buttons && !always() && !paused() && fingers.get(e.pointerId) === games[s.mode]) games[s.mode].move?.(...at(e), performance.now(), e.pointerId); });
function releaseFinger(id, cancel) {
  const game = fingers.get(id);
  if (!fingers.delete(id)) return;
  touched = performance.now();
  if (!fingers.size) pad.classList.remove('down');
  if (game !== games[s.mode] || (s.mode === 'tap' && fingers.size)) return;
  if (cancel && game.cancel) game.cancel(id);
  else game.up?.(id);
}
// A page or focus change can swallow the eventual up event.
function cancelInputs() {
  for (const id of fingers.keys()) releaseFinger(id, true);
  games[s.mode].leave?.();
  pad.classList.remove('down');
}
addEventListener('blur', cancelInputs);
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => {
  releaseFinger(e.pointerId, t === 'pointercancel' || paused());
  sound.wake();
});
addEventListener('contextmenu', e => e.preventDefault());

const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
// Leave the top page first. The statement can be opened from the half-height shop.
function dismiss() {
  if (!$('time').hidden) return openTime(false);
  if (!$('still').hidden) return openStill(false);
  if (!$('beyond').hidden) return openDoor(false);
  if (!$('you').hidden) return openYou(false);
  if (!$('calc').hidden) return openCalc(false);
  if (!$('pass').hidden) return openPass(false);
  if (!$('loot').hidden) return openLoot(false);
  if (!$('ai').hidden) return ai.back() || openAi(false);
  if (!$('inbox').hidden) return openInbox(false);
  if (!$('shelf').hidden) return openShelf(false);
  if (!$('junk').hidden) return junk.shut() || openJunk(false);
  if (!$('report').hidden) return openReport(false);
  if (picked || asked) return putBack();
  if (!$('shop').hidden) return leaveShop();
  if (!$('home').hidden) return openHome(false);
  if (feed.on) { go(s.mode); refresh(); }
}

// One temporary history entry while browsing. At the game, Back belongs to the browser.
let returning = false;
function syncBack() {
  if (returning) return;
  const page = paused() || feed.on;
  if (page && !history.state?.numberMenu) history.pushState({ numberMenu: true }, '');
  else if (!page && history.state?.numberMenu) { returning = true; history.back(); }
}
const pages = new MutationObserver(syncBack);
for (const el of document.querySelectorAll('body > section, #time, #home, #shop, #bit')) pages.observe(el, { attributes: true, attributeFilter: ['hidden'] });
addEventListener('popstate', () => {
  if (!returning && !history.state?.numberMenu) dismiss();
  returning = false;
  syncBack();
});
syncBack();

addEventListener('keydown', e => {
  if (ARROWS[e.key] || e.key === ' ' && e.target === document.body) Deeds.reach(s, 'keys', 1);
  if (!$('time').hidden) return openTime(false);
  if (e.key === 'Escape') {
    if (paused()) return dismiss();
    if (C.owned(s, 'panic')) return openTime(true);
    if (feed.on) return dismiss();
  }
  if (paused()) return;
  if (e.key === 'n' && C.owned(s, 'feed')) { s.rest = 0; if (!$('home').hidden) openHome(false); return next(); }
  if (feed.on) { s.rest = 0; touched = performance.now(); return; }
  if (ARROWS[e.key] || e.key === ' ' || e.key === 'Enter') s.rest = 0;
  if (sideOn() && /^[ad]$/i.test(e.key)) { runner.steer(runner.lane + ((e.key.toLowerCase() === 'a') !== mirrored() ? -1 : 1)); return; }
  if (always() && s.mode !== 'tap') { if (ARROWS[e.key] || e.key === ' ') { e.preventDefault(); handsOff(); } return; }
  if ((ARROWS[e.key] || e.key === ' ' || e.key === 'Enter' && (e.target === document.body || e.target === pad)) && takeOver()) { e.preventDefault(); return; }
  if (ARROWS[e.key]) { const [dx, dy] = ARROWS[e.key]; games[s.mode].turn?.(mirrored() ? -dx : dx, dy); e.preventDefault(); return; }
  if (e.key !== ' ' && e.key !== 'Enter') return;
  if (e.target !== document.body && e.target !== pad) return;
  e.preventDefault();
  if (games[s.mode].fire) { if (!e.repeat) { sound.wake(); games[s.mode].fire(); } return; }
  if (e.repeat || !['tap', 'beat', 'stack', 'flap'].includes(s.mode)) return;
  sound.wake();
  if (games[s.mode].usesPad) fingers.set(e.key, games[s.mode]);
  games[s.mode].down(padBox.x, padBox.y - padBox.r, performance.now());
});
addEventListener('keyup', e => releaseFinger(e.key, false));

// ---- size ----
function fitStage() {
  refit = true;
  const k = s.mode !== 'feed' && worn.skin ? Math.min(3, devicePixelRatio || 1) : sharp();                  // slice is made of cubes already
  w = stage.clientWidth; h = stage.clientHeight;
  fx.width = w * k; fx.height = h * k;
  g.setTransform(k, 0, 0, k, 0, 0); g.imageSmoothingEnabled = k >= 1;
  padBox = { x: w / 2, y: h / 2, r: pad.offsetWidth / 2 };
  resize(w, h, s.mode);
}
const ro = new ResizeObserver(fitStage);
ro.observe(stage); ro.observe(pad);

// ---- the fingers that tap for you, one for each bought (up to a full circle) ----
// Only a picture: the earning itself is steady and happens in frame().
const FINGERS = 14;
let pokeIn = 1, poker = 0, pokes = [], spin = 0;
function autoFingers(dt) {
  const own = C.owned(s, 'auto');
  if (!own || s.mode !== 'tap') return;
  const n = Math.min(FINGERS, own), perSec = Math.min(5, own * 0.5);
  if (!calm) spin += dt * 0.12;
  if ((pokeIn -= dt) <= 0) {
    pokeIn = 1 / perSec;
    poker = (poker + 1) % n; pokes[poker] = 1;
    const a = spin + poker / n * Math.PI * 2 - Math.PI / 2, d = padBox.r * 1.5;
    floats.push({ text: '+' + C.short(C.autoRate(s) / perSec), small: true, x: padBox.x + Math.cos(a) * d, y: padBox.y + Math.sin(a) * d, t: 0 });
    if (floats.length > 24) floats.shift();
    pad.classList.add('down'); setTimeout(() => pad.classList.remove('down'), 90);
  }
  for (let i = 0; i < n; i++) {
    const p = pokes[i] = Math.max(0, (pokes[i] || 0) - dt * 4);
    g.save();
    g.translate(padBox.x, padBox.y);
    g.rotate(spin + i / n * Math.PI * 2);
    g.translate(0, -(padBox.r * 1.2 + 6 - p * padBox.r * 0.3));
    if (look.n && want('tap')) { g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 5; put3(g, look.theme === 'dino' && i % 2 ? 'track' : 'hand', 0, -18, 44); g.restore(); continue; }
    g.fillStyle = '#fff'; g.fillRect(-1.5, -20, 3, 22);      // a hammer, like a typewriter's
    g.beginPath(); g.arc(0, 0, 4.5, 0, Math.PI * 2); g.fill();
    g.restore();
  }
}

// ---- loop ----
const num = $('num'), line = $('line'), streak = $('streak');
let lastGoal = '';
function showGoal(game) {
  const goal = goalText(game.goal || s.mode), run = api.streak > 2 && s.mode !== 'pills';
  const text = run ? `${api.streak} in a row, ×${api.mult().toFixed(1)} · next zero at ${goal}` : `${goal.startsWith('level') ? 'clear' : 'reach'} ${goal}, get a zero`;
  const key = [s.mode, look.skin, look.theme, w, text].join('/');
  if (key === lastGoal) return;
  lastGoal = key;
  put(streak, text);
  streak.style.fontSize = streak.style.whiteSpace = '';
  streak.style.top = s.mode === 'pills' && w < 400 ? '0' : '';
  if (look.plain) return;   // Court reserves two lines
  streak.style.whiteSpace = 'nowrap';
  const width = () => Math.min(w, streak.clientWidth);
  if (run && streak.scrollWidth > width()) put(streak, text.replace(' in a row,', ''));
  if (s.mode === 'catch' && width() < 200 && streak.scrollWidth > width()) {
    // The two counters above the game already show the streak and best.
    put(streak, (run ? `×${api.mult().toFixed(1)} · ` : '') + 'zero at ' + goal.split(' ')[0]);
  }
  if (streak.scrollWidth > width()) streak.style.fontSize = Math.floor(parseFloat(getComputedStyle(streak).fontSize) * .97 * width() / streak.scrollWidth) + 'px';
}
const FIT = { comic: 1.02, pixel: 1.42, ledger: 1 };            // number outfits with lettering of their own, and how wide it is
let then = performance.now(), slow = 0, tipIn = 6;                  // tipIn: until the binder clip speaks again
// Whatever goes wrong in one frame, there is always a next one. A video that breaks is swiped away; a game that keeps breaking starts over.
let faults = 0, faultAt = 0; const told_of = new Set();
function frame(now) {
  requestAnimationFrame(frame);
  if (stale) return;
  try { beat(now); } catch (e) { mend(e, now); }
}
function mend(e, now) {
  if (!told_of.has(String(e))) { told_of.add(String(e)); if (typeof reportError === 'function') reportError(e); else console.error(e); }
  faults = now - faultAt < 2000 ? faults + 1 : 1; faultAt = now;
  try {
    setLook(dressed || ''); fitStage();                           // a clean canvas: it may have stopped halfway through a drawing
    if (feed.on) next(); else if (faults % 30 === 0) { events.reset(); floats = []; freshGames(); games[s.mode].enter(); }
  } catch { /* the next frame has another go */ }
}
function beat(now) {
  const dt = Math.min(0.1, Math.max(0, (now - then) / 1000)); then = now;
  const shut = paused(), open = shut && !live(), game = games[s.mode], bit = !!feed.on;
  if (open) {
    sound.hush();
    // A drawer opened by another finger mustn't launch a held shot on return.
    for (const id of fingers.keys()) releaseFinger(id, true);
  }
  goat.tick(dt);
  sound.music((bit || s.mode !== 'beat' || open) && !document.hidden && $('time').hidden && $('still').hidden, 2);
  market(dt); s.rest += dt;
  if (C.owned(s, 'clans')) for (const b of clanTime(s.clan, dt)) if (s.mode === 'clans') { say(`${KIND[b.k].name} is ready`); sound.coin(); }
  C.earn(s, C.idleRate(s) * dt, 'auto');
  if (!open) { if (!bit) s.time[s.mode] = (s.time[s.mode] || 0) + dt; if (C.owned(s, 'crates')) { const fell = drop(s, dt); if (fell) { say(fell, 4000); sound.thud(); refresh(); } } if (C.owned(s, 'inbox') && arrive(s, dt)) refresh(); if (C.owned(s, 'ai')) { const did = AI.tick(s, dt); if (did) { say(`Uppity: ${did}`, 6000); refresh(); } } if (C.owned(s, 'junk')) { const got = turnUp(s, dt); if (got) { say(got, 4000); sound.pop(); refresh(); } } }
  if (!open) dress();
  jolt = Math.max(0, jolt - dt * 3);
  if (s.made > madeSeen) {
    const n = s.made - madeSeen; madeSeen = s.made;
    floats.push({ text: n === 1 ? '+1 zero' : `+${n} zeros`, zero: true, gold: true, big: true, x: w / 2, y: h * 0.2, t: -0.6 });
    if (now > welcome + 4500) say(s.taught.zero ? `${why || C.digits(s.total) + ' digits'}: you get ${n === 1 ? 'a zero' : n + ' zeros'}` : `you get ${n === 1 ? 'a zero. it takes' : n + ' zeros. each takes'} a 0 off a price in the shop`, s.taught.zero ? 3000 : 6000);
    why = ''; sound.coin(); refresh();
  }
  if (shut || (!bit && !doctor && game.busy)) touched = now;      // reading a menu, or waiting for the game, is not being away
  const on = !open && (always() || !fingers.size && C.owned(s, 'doctor') > 0 && s.doctor === 'idle' && now - touched > (PATIENCE[s.mode] || 4) * 1000);
  if (doctor && !on && !bit) game.up?.();
  doctor = on;
  document.body.classList.toggle('doctor', doctor);
  if (doctor) his = true;
  if (bit) { if (!open) { feed.tick(dt); if (doctor && (feedBot += dt) > 0.8) { feedBot = 0; feed.bot(); } feed.draw(dt); } }
  else { if (doctor) game.bot(dt, performance.now()); if (!open) { game.tick(dt, performance.now()); events.tick(dt, w, h); brushUp(dt); } }

  const gap = s.total - shown;
  shown = gap < 2 || calm ? s.total : shown + gap * Math.min(1, dt * (now < welcome ? 1.6 : 14));      // slower when it is worth watching
  const p = C.parts(shown), spinning = events.kind === 'roll' && !calm;
  const roll = (text, keep) => spinning ? text.replace(/\d/g, (d, i) => i || !keep ? Math.floor(Math.random() * 10) : d) : text;
  put($('main'), roll(p.main, true)); put($('tail'), roll(p.tail, false)); put($('unit'), p.unit);
  const wide = p.main.length + p.tail.length * 0.5;
  const beside = $('unit').textContent + $('stars').textContent;                     // what shares the line with it
  if (wide !== numWide || innerWidth !== numFor || beside !== numBy) {
    numWide = wide; numFor = innerWidth; numBy = beside;
    const plain = look.plain && !worn.num && !bit && !document.body.classList.contains('sunset');
    const most = (plain ? (p.unit ? 44 : 52) : (p.unit ? 40 : 46)) * (FIT[worn.num] ? 1 : Math.max(1, look.scale));
    num.style.fontSize = Math.min(most, (Math.min(innerWidth, 520) * 0.94 - 8 - ($('unit').offsetWidth + $('stars').offsetWidth + $('badge').offsetWidth) * 1.05) / (Math.max(1, wide) * 0.76 * (FIT[worn.num] || look.wide))) + 'px';
    // Fallback fonts can be wider than the theme's. Measure only when the format changes.
    const room = num.clientWidth - (worn.skin === 'biz' && innerWidth > 370 ? 52 : 0);
    const excess = [...num.children].reduce((n, el) => n + (el.offsetWidth ? el.offsetWidth + 8 : 0), -8) - room;
    if (excess > 0) {
      const digits = $('main').offsetWidth + $('tail').offsetWidth;
      num.style.fontSize = Math.max(12, parseFloat(num.style.fontSize) * (1 - (excess + 4) / digits)) + 'px';
    }
  }
  num.style.transform = jolt > 0.02 ? `rotate(${(Math.sin(now / 28) * jolt * 2.5).toFixed(2)}deg) scale(${(1 + jolt * 0.07).toFixed(3)})` : '';
  const words = now < messageUntil ? message : open && !$('shop').hidden ? 'made so far' : events.kind && !bit ? events.title : doctor ? always() ? 'the doctor is playing' : 'doctor playing. touch to take over' : !bit && (!look.plain || $('home').hidden || step() >= 2) && !s.seen[s.mode] && game.hint ? LOCAL[look.theme]?.hint[s.mode] || game.hint : perkNow ? perkNow.text : mutter;
  if (refit || line.textContent !== words) { refit = false;                  // always one line: a second would push the game down and restart it
    line.textContent = words; line.style.fontSize = '';
    if (line.scrollWidth > line.clientWidth) {
      const style = getComputedStyle(line), scale = parseFloat(style.textSizeAdjust) / 100 || 1;
      line.style.fontSize = Math.floor(parseFloat(style.fontSize) / scale * 0.96 * line.clientWidth / line.scrollWidth * 10) / 10 + 'px';
    }
  }
  line.classList.toggle('mutter', !!mutter && words === mutter);
  line.classList.toggle('event', !!events.kind && words === events.title);
  // The next goal is always in view, behind the streak when there is one.
  streak.hidden = shut || bit || (s.mode === 'tap' && !s.made);
  if (!streak.hidden) showGoal(game);

  if (sideOn() && sw) { if (!open) runner.tick(calm ? dt / 2 : dt); const skin = look.skin; setLook(louds.includes('side') ? 'side' : ''); coat.now = 'side'; runner.draw(rg, sw, sh); coat.now = s.mode; if (!tiny.hidden) drawScreens(tg, tiny.clientWidth, tiny.clientHeight, C.owned(s, 'screens'), open || calm ? 0 : dt, C.tiny(s.total)); setLook(skin); }
  smallPrint(dt, open || doctor);
  g.clearRect(0, 0, w, h); coat.of = s.paint; coat.now = s.mode;
  if (look.theme === 'dino') look.seconds = C.playTime(s);
  if (!bit) game.draw(g, w, h, performance.now());
  if (!open && !bit) autoFingers(dt);
  if (worn.pet === 'clip' && !open && !bit && !events.kind && now > messageUntil && (tipIn -= dt) <= 0) { tipIn = 25 + Math.random() * 20; say(tip(s.mode), 4500); }
  roam(dt); if (worn.pet && worn.pet !== 'hole') {
    if (!open) pet.step(calm ? dt / 2 : dt, w, s.mode === 'clans' ? h - 56 : h);       // clear of the row of troops
    const over = s.mode === 'match' || s.mode === 'go' || ['merge', 'mine'].includes(s.mode) && pet.y < h - 90; pet.thin += ((over ? 0.4 : 1) - pet.thin) * Math.min(1, dt * 6); pet.draw(g, now);      // see-through over numbers you have to read
  }
  frameYou(now);
  if (!bit) { if (!open && !events.kind) wander.tick(dt, w, h, s.mode); wander.draw(g); events.draw(g); }
  guide.tick(performance.now()); arrow.step(dt); drawTouch(g, dt, calm);
  floats = floats.filter(f => (f.t += dt * 1.4) < 1);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const f of floats) {
    g.globalAlpha = f.t < 0 ? 1 : 1 - f.t * f.t;
    g.font = face((f.big ? 30 : f.small ? 15 : 21) * (1 + look.n * 0.2), 100);
    f.x = Math.max(g.measureText(f.text).width / 2 + 6, Math.min(w - g.measureText(f.text).width / 2 - 6, f.x));
    const y = f.y - (calm ? 0 : f.t * 90);
    g.save(); g.translate(f.x, y); g.rotate(calm ? 0 : f.tilt || 0);
    g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = '#000';
    g.strokeText(f.text, 0, 0); g.fillStyle = f.gold && (!look.plain || bit || f.zero) ? '#ffd400' : f.color || '#fff'; g.fillText(f.text, 0, 0); g.restore();
  }
  g.globalAlpha = 1;

  if ((slow += dt) > 0.2) { deeds(slow, open); slow = 0; if (!open) { const t = Shelf.news(s); if (t) { say(t, 6000); sound.coin(); save(); } } if (C.looked(s)) C.turnDeal(s, Date.now(), Math.random()); C.chart(s); report.sample(s); remind(); refresh(); showPerks(); if (!$('report').hidden) report.draw(s); }
}

// ---- achievements: looked for five times a second, and said when there's a moment to say it ----
let newDeeds = [];
function deeds(dt, open) {
  const c = s.deeds.n, add = k => { c[k] = (c[k] || 0) + dt; };
  if (['rock', 'snail'].includes(worn.pet) && !open) add(worn.pet); if (s.quiet && !open) add('quiet'); if (mirrored() && !open) add('mirror'); if (!$('still').hidden) add('still');
  newDeeds.push(...Deeds.earned(s)); if (!newDeeds.length || open || !(s.taught.done || s.taught.icon) || performance.now() < messageUntil) return;
  say(Deeds.tellOf(newDeeds), 6000); newDeeds = []; sound.coin(); save();
}

// ---- coming and going ----
function back() {
  const away = s.last ? (Date.now() - s.last) / 1000 : 0, got = C.comeBack(s, Date.now());
  pressed();
  Deeds.reach(s, 'away', away);
  if (!got || away < 20) return;           // paid either way, but only worth mentioning after a while
  welcome = performance.now() + 2500;               // let them watch the number climb
  showPerks(); perkPays('sleep', 6000); sound.coin();
  say(`insomnia: +${C.fmt(got)} ${away > C.AWAY_CAP ? `for the first ${C.AWAY_CAP / 3600} hours away` : `in ${clock(away)} away`}`, 7000);
}
// Coming back to a page that was left open while you played on another: carry on from there.
function catchUp() {
  if (!stale || document.hidden) return;
  let raw;
  try { raw = localStorage.getItem(KEY); } catch { return; }
  // Neither an old confirmation nor an old avatar may be applied to the new save.
  while (paused()) dismiss();
  ghost?.remove(); drag = ghost = null; choose(''); newDeeds = []; boxed = null;
  stored = raw; s = C.load(raw); you.photo = null; recall().then(() => refresh());
  stale = false; then = touched = performance.now(); shown = s.total; madeSeen = s.made; told.clear(); sound.setMute(s.mute); sound.setVolume(s.vol); events.reset(); wander.reset(); freshGames(); report.begin(s);
  openShop(false); go(s.mode); drawDefinition(); back(); save(); refresh();
}
for (const e of ['pointerdown', 'keydown', 'focus']) addEventListener(e, catchUp, true);
document.addEventListener('visibilitychange', () => { sound.setMute(document.hidden || s.mute); if (document.hidden) { cancelInputs(); $('home').classList.add('covered'); save(); pose(); sound.hush(); sound.stopMusic(); } else { then = performance.now(); if (stale) catchUp(); else back(); } });
addEventListener('pagehide', save);
setInterval(() => { if (!document.hidden) save(); }, 3000);

sound.setMute(s.mute); sound.setVolume(s.vol);
back();
drawDefinition(); go(s.mode); refresh(); save();
requestAnimationFrame(frame);
