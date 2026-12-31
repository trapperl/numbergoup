// The store receipt. It lists what you bought today. From the third day you shop it charges you for the paper, which takes more paper.
// All of that goes in the store's own column: nothing on here ever touches your number. Rules first, then the page.
import { short, tiny } from './core.js';
export const CAP = 40, SCALE = 7, LABEL = 14;                          // lines kept in full, and the days things get worse
export const newSlip = () => ({ day: '', days: 0, n: 0, sum: 0, lines: [] });
export function loadSlip(o) {
  const k = newSlip(), num = (x, d = 0) => Number.isFinite(x) && x > 0 ? x : d; if (!o || typeof o !== 'object') return k;
  if (typeof o.day === 'string') k.day = o.day.slice(0, 40); k.days = Math.floor(num(o.days)); k.n = Math.floor(num(o.n)); k.sum = num(o.sum);
  if (Array.isArray(o.lines)) k.lines = o.lines.filter(l => Array.isArray(l) && typeof l[0] === 'string').slice(-CAP).map(l => [l[0].slice(0, 80), num(l[1]), l[2] ? 1 : 0]); return k;
}
export function ring(slip, name, price, zero = false, day = new Date().toDateString()) {
  if (slip.day !== day) Object.assign(slip, { day, days: slip.days + 1, n: 0, sum: 0, lines: [] });
  slip.n++; slip.sum += price; slip.lines.push([name, price, zero ? 1 : 0]); if (slip.lines.length > CAP) slip.lines.shift();
}
// The paper: a quarter of an inch for each line, and three for the top and bottom. Every line about paper is a line.
const inch = n => `${+n.toFixed(2)} in.`, oz = n => `${n < 0.01 ? 'under 0.01' : n.toFixed(2)} oz`;
export function paper(slip, weigh = false) {
  if (slip.days < 3) return []; const much = weigh && slip.days >= SCALE ? n => oz(n * 0.031) : inch, first = 3 + slip.lines.length * 0.25, l = [['paper', much(first)], ['paper for the line above', much(0.25)]];
  const more = ['paper for the line about the line', 'paper, additional', 'paper for "paper, additional"', 'see above', 'paper used to say "see above"', 'blank line, for readability', 'paper for the blank line', 'larger subtotal box, to fit the paper', 'staple', 'tape, where we ran out and started a new roll', 'the new roll'];
  for (let i = 0; i < Math.min(more.length, slip.days - 3 + 1); i++) l.push([more[i], more[i] === 'staple' ? '1' : more[i] === 'the new roll' ? much(960) : much(0.25)]);
  if (weigh && slip.days >= SCALE) l.push(['ink', oz(0.004 * l.length)], ['thumb, on scale', oz(0.8)]);
  return l;
}
export function makeSlip(el, { state, sound, calm }) {
  let open = false, weigh = false, was = ''; const safe = t => t.replace(/[<&]/g, c => c === '<' ? '&lt;' : '&amp;');
  function draw() {
    const k = state().slip; el.hidden = !k.n; if (!k.n) { was = ''; return; }
    const copy = paper(k, weigh), row = (a, b, c = '') => `<p class="${c}"><span>${safe(a)}</span><b>${b}</b></p>`, cut = k.n - k.lines.length;
    const html = `<button data-tab aria-expanded="${open}">${open ? 'tear here' : `receipt, ${k.n} ${k.n === 1 ? 'thing' : 'things'}`}</button>` + (!open ? '' : `<div class="roll"><h4>THE GENERAL STORE</h4><p class="mid">${safe(k.day)}<br>register 1 of 1 · cashier: you</p>
      ${cut ? row(`${cut} earlier ${cut === 1 ? 'thing' : 'things'}`, '') : ''}${k.lines.map(([a, b, z]) => row(a + (z ? ' (0 off)' : ''), b < 1000 ? tiny(b) : short(b))).join('')}${row('total', short(k.sum), 'sum')}
      ${copy.length ? `<h5>STORE COPY</h5><p class="mid">you don't pay for these. somebody has to</p>${copy.map(([a, b]) => row(a, b)).join('')}` : ''}${k.days >= SCALE ? `<button data-scale>${weigh ? 'go back to inches' : 'put it on the scale'}</button>` : ''}
      <p class="mid">returns within 30 days, in the original number</p><i class="bars"></i>
      ${k.days >= LABEL ? `<div class="ship"><h5>RETURN LABEL</h5><p>TO: the paper company</p><p>CONTENTS: paper, 1 truckload</p><p>WEIGHT: ask the truck</p><div class="up">${[...'THIS SIDE UP'].map(c => `<span>${c === ' ' ? '&nbsp;' : c}</span>`).join('')}</div><p>please keep this label for your records</p></div>` : ''}</div>`);
    if (html !== was) { was = html; el.innerHTML = html; }
  }
  el.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; if ('scale' in b.dataset) { weigh = !weigh; sound.thud(); return draw(); }
    open = !open; weigh = false; open ? sound.woosh() : sound.crack(); draw(); const roll = el.querySelector('.roll'); if (roll && !calm) roll.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: Math.min(1400, 300 + roll.offsetHeight * 0.5), easing: 'steps(18)' }); el.firstChild.focus({ preventScroll: true });
  };
  return { draw, shut() { open = weigh = false; } };
}
