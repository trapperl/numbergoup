// The battle pass. You missed it. The countdown to the next season goes the wrong way, and looking at it doesn't help.
import * as C from './core.js';

const DAY = 864e5, FIRST = 30;
// How long until season two: thirty days when you first look, a second more every second, and a day more for each time you check.
export const wait = (p, now) => FIRST * DAY + Math.max(0, p.at ? now - p.at : 0) + Math.max(0, p.looks - 1) * DAY;
export const look = (p, now) => { if (!p.at || p.at > now) p.at = now; p.looks++; };
export const loadPass = o => { const n = v => Number.isFinite(v) && v > 0 ? Math.floor(v) : 0; return { at: n(o?.at), looks: n(o?.looks) }; };
export function makePass(el, { state, buy, sound, done, close }) {
  el.innerHTML = '<div class="top"><b>battle pass</b><button data-close>close</button></div><div class="over"><h2>season one has ended</h2><p class="missed">you missed it</p><p class="next">season two starts in</p><p class="clock"></p></div><button data-gold><b>premium pass</b><small>the same screen, in gold</small><span class="price"></span></button>';
  const $ = q => el.querySelector(q), clock = $('.clock'), two = n => String(n).padStart(2, '0');
  clock.innerHTML = ['days', 'hours', 'min', 'sec'].map(n => `<span><b></b><small>${n}</small></span>`).join(''); const digits = [...clock.querySelectorAll('b')];
  let was = '';
  const draw = () => {
    const s = state(), gold = C.owned(s, 'gold') > 0, t = Math.floor(wait(s.pass, Date.now()) / 1000), now = [Math.floor(t / 86400), two(Math.floor(t / 3600) % 24), two(Math.floor(t / 60) % 60), two(t % 60)];
    if (was !== now.join()) { was = now.join(); digits.forEach((d, i) => { d.textContent = now[i]; }); }
    el.classList.toggle('gold', gold); const g = $('[data-gold]'); g.hidden = gold; g.disabled = !C.canBuy(s, 'gold'); const price = C.isOpen(s, 'gold') ? C.short(C.cost(s, 'gold')) : 'later'; if ($('.price').textContent !== price) $('.price').textContent = price;
  };
  el.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; if ('close' in b.dataset) return close();
    if (buy()) { sound.fanfare(); done('premium members missed it first'); } draw();
  };
  return { draw, show() { look(state().pass, Date.now()); draw(); } };
}
