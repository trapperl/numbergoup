// Prestige: a black room with a door in it. How far open it is, is how close you are. It says what is through there before you go.
import * as C from './core.js';
import { prizes } from './wear.js';
import { makeHole } from './gravity.js';

// 0 to 1, and how far open that is, 0 to 5. The number grows by multiplying, so the door goes by how many digits are left.
export const near = s => { const p = C.climbed(s) / (C.prestigeAt(s) - s.floor); return C.canPrestige(s) ? 1 : p > 0 ? Math.max(0, Math.min(0.99, 1 + Math.log10(p) / 4)) : 0; };
export const ajar = s => C.canPrestige(s) ? 5 : [0.01, 0.35, 0.65, 0.85].filter(a => near(s) >= a).length;
// A different one each time. The last is a black hole, and nothing gets past that, so it is the only one from then on. What it says is under it.
export const DOORS = { box: "it can go to any point in time, and it's still late", burrow: 'low clearance for wizards', wardrobe: "there's a draft, and it smells like pine", ship: 'it does its own whoosh', axe: "we've asked him to try the handle", raft: "there's room for two. we measured", stone: "it's a riddle. the answer is push", plain: "slam twice to latch", hole: "one way only, get your stuff out first" };
// What it says instead once you've put your hand on it.
const SURE = ["the movers need to know if the moon's coming apart", 'please fold the long numbers before coming through', 'we saved your height on the other side of the frame', 'the man with the hand truck will meet you by the new boosts', "if you're bringing the lion we'll need the freight elevator", "the hinges are on this side so we can take them with us"];
export const which = n => Object.keys(DOORS)[Math.min(n, Object.keys(DOORS).length - 1)];

export function makeDoor(el, { state, sound, calm, close, through }) {
  let sure = 0, was = '', going = 0, fell = 0, sky = null, paint = null, rough = 1, beat = 0, last = 0, slow = 0, loop = 0;
  const $ = q => el.querySelector(q);
  // The black hole is drawn live. The closer you are to it the closer it is, and going through is falling in.
  function turn(now) {
    loop = 0; if (el.hidden || !el.classList.contains('hole') || !$('.way')) return;
    const s = state(), dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now; if (!calm) beat += dt;
    if (dt > 0.045 && !going) { if (++slow > 12 && rough > 0.35) { rough *= 0.75; slow = 0; } } else slow = Math.max(0, slow - 1);         // an older phone gets it a little blurrier, not slower
    const W = Math.round(el.clientWidth * rough), H = Math.round(el.clientHeight * rough); if (sky.width !== W || sky.height !== H) { sky.width = W; sky.height = H; }
    const way = $('.way').getBoundingClientRect(), box = el.getBoundingClientRect(), can = C.canPrestige(s), fall = going ? Math.min(1, (now - fell) / 1700) : 0, breath = Math.sin(beat * (can ? 2.4 : 1.1));
    const far = 40 - 39.2 * fall ** 1.6, wide = can ? 0.52 - 0.025 * breath : 1.5 - 0.85 * near(s) - 0.02 * breath;
    paint({ t: beat + 30, far, tip: 0.13 + 0.3 * fall, roll: -0.16 + fall * 0.9, bright: can ? 1.15 + 0.25 * breath : 0.5 + 0.4 * near(s) + 0.08 * breath, stars: 1, span: wide * far, reach: 9, y: 1 - (way.top + way.height / 2 - box.top) / box.height * (1 - fall) - 0.5 * fall });
    if (!calm || going) loop = requestAnimationFrame(turn);
  }
  function draw() {
    if (going) return;
    const s = state(), can = C.canPrestige(s), n = s.again, got = prizes(n + 1), pay = C.PRESTIGE.pay;
    const html = `<div class="head"><b>prestige ${n + 1}</b><button data-close>close</button></div>
      <button class="way" data-go aria-label="the door" ${can ? '' : 'disabled'}><i class="light"></i><i class="door" style="background-image:url(art/door_${which(n)}.webp);background-position-x:${ajar(s) * 20}%"></i></button>
      <p class="says">${sure ? SURE[n % SURE.length] : DOORS[which(n)]}</p>
      <div class="get"><b>×${pay}<small>${n ? 'this time' : 'on everything'}</small></b>${got.map(i => `<span><img src="art/${i.slot === 'body' ? 'me' : i.slot}_${i.kind}.webp" alt=""><small>${i.name}</small></span>`).join('')}</div>
      <dl class="terms"><dt>you get</dt><dd>${n ? `×${pay ** (n + 1) < 100 ? +(pay ** (n + 1)).toFixed(1) : C.fmt(pay ** (n + 1))} altogether, and` : `×${pay} on everything, and`} more boosts in the shop</dd><dt>you keep</dt><dd>your number, games, cosmetics, zeros and best scores</dd><dt>you lose</dt><dd>unspent points, boosts, game upgrades, crew, extra screens, insomnia and doctor</dd></dl>
      <div class="do">${sure ? '<button data-no>not yet</button>' : ''}<button data-go ${can ? '' : 'disabled'}>${!can ? `opens at ${C.short(C.prestigeAt(s))}` : sure ? 'yes, go' : 'go through'}</button></div>`;
    if (html !== was) { was = html; el.innerHTML = html; el.classList.toggle('open', can); }
    const hole = which(n) === 'hole'; if (hole && !sky) { sky = document.createElement('canvas'); sky.className = 'sky'; paint = makeHole(sky, 130); }
    el.classList.toggle('hole', hole && !!paint); if (hole && paint) { if (sky.parentNode !== el) el.prepend(sky); if (!loop) { last = 0; loop = requestAnimationFrame(turn); } }
  }
  el.onclick = e => {
    const b = e.target.closest('button'); if (!b || going) return; sound.wake();
    if ('close' in b.dataset) return close();
    if ('no' in b.dataset) { sure = 0; sound.click(0.3); return draw(); }
    if (!sure) { sure = performance.now(); sound.thud(); return draw(); }
    if (performance.now() - sure < 600) return;                   // a double tap is not an answer
    const go = () => { going = sure = 0; el.classList.remove('going'); if (!el.hidden && C.prestige(state())) through(prizes(state().again)); };
    if (calm) return go();
    fell = performance.now(); el.classList.add('going'); sound.thud(); going = setTimeout(go, el.classList.contains('hole') ? 1750 : 900);
  };
  return { stop() { clearTimeout(going); going = sure = 0; el.classList.remove('going'); }, show() { const s = state(); sure = 0; was = ''; if (C.canPrestige(s)) s.knocked = s.again + 1; draw(); }, tick: draw };
}
