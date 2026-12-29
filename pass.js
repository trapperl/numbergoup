// The battle pass: a hundred levels of nothing. Rules first, no DOM in them, then the page.
import * as C from './core.js';

export const LEVELS = 100, SECS = 40;       // seconds of playing a level takes
const SORT = ['nothing', 'a smaller nothing', 'nothing, but shiny', 'an empty box', 'the box the box came in', 'a coupon for nothing', 'nothing. rare', 'air', 'half of something. the empty half', 'a participation nothing', 'nothing (left)', 'nothing (right)', 'exclusive nothing', 'a preview of level 100', 'nothing, signed', 'an apology', 'nothing in your size', 'the idea of a reward', 'nothing, early access', 'a very long wait', 'nothing. epic', 'a skin for your nothing', 'a loading screen', 'nothing. do not sell this one'];
export const prize = n => n === LEVELS ? 'season two' : n === 99 ? 'level 100, nearly' : n === 69 ? 'nothing. nice' : n === 50 ? 'half way to nothing' : n % 25 === 0 ? 'legendary nothing' : SORT[(n * 7) % SORT.length];
export const level = p => Math.min(LEVELS, Math.floor(p.xp / SECS));
export const ready = p => level(p) - p.got.length;
export const season = p => ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][p.season - 1] || String(p.season);
export function claim(p, n, gold) {
  if (!(n >= 1 && n <= level(p)) || p.got.includes(n)) return false;
  p.got.push(n); p.n += gold ? 2 : 1;
  if (p.got.length === LEVELS) { p.season++; p.xp = 0; p.got = []; }        // well done. again
  return true;
}
export function makePass(el, { state, buy, sound, done, close }) {
  el.innerHTML = '<div class="top"><p><small></small><b></b></p><button data-close>close</button></div><div class="bar"><p><b></b><span></span></p><u><i></i></u></div><button data-gold><b>premium pass</b><small>the same nothing, in gold</small><span class="price"></span></button><div id="p-list"></div><p class="end">the season ends when it feels like it</p>';
  const $ = q => el.querySelector(q), list = $('#p-list'), put = (e, t) => { if (e.textContent !== t) e.textContent = t; };
  list.innerHTML = Array.from({ length: LEVELS }, (_, i) => `<button data-n="${i + 1}"><i>${i + 1}</i><span>${prize(i + 1)}</span><em></em></button>`).join('');
  const rows = [...list.children];
  const draw = () => {
    const s = state(), p = s.pass, l = level(p), gold = C.owned(s, 'gold') > 0; el.classList.toggle('gold', gold);
    put($('.top small'), `battle pass, season ${season(p)}`); put($('.top b'), p.n ? `${p.n} nothing${p.n > 1 ? 's' : ''} so far` : '100 levels of nothing');
    put($('.bar b'), `level ${l}`); put($('.bar span'), l >= LEVELS ? 'claim the rest to finish' : `${Math.ceil(SECS - p.xp % SECS)}s of playing to level ${l + 1}`); $('.bar i').style.width = (l >= LEVELS ? 100 : p.xp % SECS / SECS * 100) + '%';
    const g = $('[data-gold]'); g.hidden = gold; g.disabled = !C.canBuy(s, 'gold'); put(g.querySelector('.price'), C.isOpen(s, 'gold') ? C.short(C.cost(s, 'gold')) : 'later');
    rows.forEach((b, i) => { const n = i + 1, got = p.got.includes(n), can = n <= l && !got; b.disabled = !can; b.className = got ? 'got' : can ? 'can' : ''; put(b.lastChild, got ? gold ? 'got ×2' : 'got it' : can ? 'claim' : 'locked'); });
  };
  el.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; if ('close' in b.dataset) return close();
    const s = state(), p = s.pass, was = p.season;
    if ('gold' in b.dataset) { if (buy()) { sound.fanfare(); done('you now get twice as much nothing'); } }
    else if (claim(p, +b.dataset.n, C.owned(s, 'gold') > 0)) { navigator.vibrate?.(15); if (p.season > was) { sound.fanfare(); done(`season ${season(p)}. you are level 0 again. well done`); el.scrollTop = 0; } else { sound.coin(); done(''); b.animate?.([{ transform: 'scale(1.04)' }, {}], 200); } }
    draw();
  };
  return { draw, show() { draw(); const p = state().pass, next = rows.find(b => b.className === 'can') || rows[Math.min(LEVELS - 1, level(p))]; el.scrollTop = 0; if (level(p) > 4) next.scrollIntoView({ block: 'center' }); } };
}
