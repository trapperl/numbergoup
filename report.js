// The statement. A number that only goes up, reported as if it were a serious matter.
import { goBest } from './goWords.js';
import * as C from './core.js';

const NAME = { tap: 'Tap', beat: 'Beat', catch: 'Catch', mine: 'Mine', flap: 'Flap', stack: 'Stack', merge: 'Merge', clans: 'Cash of clans', pills: 'Pills', snake: 'Snake', match: 'Match', slice: 'Slice', fling: 'Fling', pins: 'Pins', bridge: 'Bridge', hole: 'The hole', blocks: 'Blocks', park: 'Parking', pinball: 'Pinball', wheels: 'Okay wheels', go: 'Go', auto: 'Automatic tapping', side: 'Second screen', doctor: 'The doctor', luck: 'Surprises', sleep: 'Overnight', feed: 'The feed' };
const BEST = { beat: v => `${v} in a row`, catch: v => `${v} in a row`, match: v => `${v} in a row`, stack: v => `${v} high`, snake: v => `${v} long`, flap: v => v === 1 ? '1 gap' : `${v} gaps`, mine: v => `${v} down`, slice: v => `${v} cut`, pins: v => `level ${v}`, bridge: v => `wave ${v}`, hole: v => `${v} eaten`, blocks: v => v === 1 ? '1 row' : `${v} rows`, park: v => `level ${v} emptied`, pinball: v => `${v.toLocaleString('en-US')} on the machine`, wheels: v => `level ${v} survived`, go: goBest, fling: v => `level ${v} knocked over`, sky: v => `${v} up`, pills: v => `level ${v} cured`, clans: v => v === 1 ? '1 star' : `${v} stars`, merge: v => `${2 ** (v + 5)} tile` };
export const bestText = (game, v) => BEST[game]?.(v) || '';

export const clock = secs => {
  const m = Math.floor(secs / 60), h = Math.floor(m / 60);
  return h ? `${h} h ${m % 60} min` : m ? `${m} min` : `${Math.floor(secs)} s`;
};
// Every digit, while they still fit and still mean something.
export const full = n => n < 1e15 ? Math.floor(n).toLocaleString('en-US') : C.fmt(n);

// Points of the line as [0..1, 0..1]. All time is on a log scale, or only the last minute would show.
export function plot(points, log) {
  const f = v => log ? Math.log10(1 + v) : v;
  const x0 = points[0][0], x1 = points.at(-1)[0], y0 = log ? 0 : f(points[0][1]), y1 = f(points.at(-1)[1]);
  return points.map(([x, y]) => [(x - x0) / (x1 - x0 || 1), (f(y) - y0) / (y1 - y0 || 1)]);
}

export function makeReport(root) {
  const $ = q => root.querySelector(q);
  let range = 'session', from = null;
  const put = (el, t) => { if (el.textContent !== t) el.textContent = t; };
  for (const b of root.querySelectorAll('[data-range]')) b.onclick = () => { range = b.dataset.range; api.draw(); };
  let s;
  const api = {
    begin(state) { from = { secs: C.playTime(state), total: state.total, recent: [] }; },
    // Called now and then while playing, so the session has its own finer line.
    sample(state) {
      const now = [C.playTime(state), state.total], r = from.recent;
      if (r.length && now[0] - r.at(-1)[0] < 1) return;
      r.push(now);
      if (r.length > 400) from.recent = r.filter((_, i) => i % 2 === 0 || i === r.length - 1);
    },
    draw(state = s) {
      s = state;
      const gain = s.total - from.total, pct = from.total >= 1 ? gain / from.total * 100 : 0;
      put($('#s-head'), gain < 1 ? 'Number has not gone down' : pct >= 0.1 ? `Number is up ${pct < 10 ? pct.toFixed(1) : C.fmt(pct)}% this session` : 'Number is up this session');
      const text = full(s.total);
      put($('#s-total'), text);
      $('#s-total').style.fontSize = `min(56px, ${(92 / Math.max(6, text.length * 0.6)).toFixed(2)}cqw)`;
      put($('#s-gain'), `▲ ${full(gain)} since you sat down`);
      for (const b of root.querySelectorAll('[data-range]')) b.setAttribute('aria-pressed', b.dataset.range === range);

      const end = [C.playTime(s), s.total], all = range === 'all';
      const pts = all ? [...s.hist, end] : [[from.secs, from.total], ...from.recent, end];
      const svg = $('#s-chart'), w = svg.clientWidth || 340, h = svg.clientHeight || 170;
      const line = plot(pts, all).map(([x, y]) => [x * (w - 10), h - 8 - y * (h - 20)]), [ex, ey] = line.at(-1);
      const d = 'M' + line.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L');
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      svg.innerHTML = `<path class="fill" d="${d}V${h}H0z"/><path class="line" d="${d}"/><circle cx="${ex}" cy="${ey}" r="4.5"/>`;
      put($('#s-from'), all ? (s.hist.length && s.hist[0][1] > 0 ? 'when records began' : 'the first tap') : 'when you sat down');
      put($('#s-scale'), all ? 'log scale' : '');

      const rate = C.idleRate(s), facts = [
        ['Available to spend', full(C.wallet(s))],
        ['Spent on improvements', full(s.spent)],
        ['Zeros held', `${C.fmt(s.zeros)} of ${C.fmt(s.made)} earned`],
        ['Income without touching it', `${rate < 100 ? +rate.toFixed(1) : C.fmt(rate)} a second`],
        ['Taps', C.fmt(s.taps)],
        ...(s.again ? [['Times started again', C.fmt(s.again)], ['Position held', C.titleAt(s.again)], ['Reason given', 'None']] : []),
        ...(s.coin.n > 0 || C.cards(s) ? [['Numbercoin held', C.tiny(s.coin.n)], ['Numbercoin explained', 'No']] : []),
        ['Time invested', clock(end[0])],
        ['Time returned', 'None'],
        ['Largest fall on record', '0'],
      ];
      const html = facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
      if ($('#s-facts').innerHTML !== html) $('#s-facts').innerHTML = html;

      const known = Object.values(s.from).reduce((a, b) => a + b, 0), early = Math.max(0, s.total - known);
      const rows = C.SOURCES.filter(k => s.from[k] || s.best[k]).map(k => [NAME[k], bestText(k, s.best[k] || 0) && s.best[k] ? bestText(k, s.best[k]) : '', s.from[k] || 0]).sort((a, b) => b[2] - a[2]);
      if (early > s.total * 0.001 && early >= 1) rows.push(['Before records began', '', early]);
      const top = Math.max(1, ...rows.map(r => r[2]));
      const table = rows.map(([n, b, v]) => {
        const share = v / (s.total || 1) * 100;
        return `<tr><th scope="row">${n}${b ? `<small>best ${b}</small>` : ''}<i style="width:${(v / top * 100).toFixed(1)}%"></i></th><td>${C.short(v)}</td><td>${share && share < 0.1 ? '<0.1' : share.toFixed(1)}%</td></tr>`;
      }).join('').replaceAll('<0.1%', '&lt;0.1%');
      if ($('#s-rows').innerHTML !== table) $('#s-rows').innerHTML = table;
    },
  };
  return api;
}
