// The way in: a hand that points at one thing at a time, when it matters. It never takes a tap. Ignore it for long enough and it does it for you.
// Rules first (no DOM), then the hand.
import * as C from './core.js';
export const STEPS = ['buy', 'got', 'shop', 'inside', 'game', 'home', 'icon', 'feed', 'zero'];
export const PATIENCE = 40, GIFT_AT = 250;            // taps at the button while it points. And how many before the first game is on the house
export const newTaught = () => ({});
// A save from before there was a hand: whoever has bought something knows how.
export function loadTaught(raw, own) {
  if (!raw || typeof raw !== 'object') return Object.keys(own).length ? Object.fromEntries(STEPS.map(k => [k, 1])) : {};
  return Object.fromEntries([...STEPS, 'helped', 'done'].filter(k => raw[k]).map(k => [k, 1]));
}
const playing = s => C.GAMES.some(g => g !== 'tap' && C.hasGame(s, g));
// Ways of having worked it out without being told.
export function learn(s) {
  const t = s.taught; if (Object.keys(s.own).length) t.buy = 1;
  if (Object.keys(s.cuts).length) t.zero = 1;
  if (playing(s)) t.got = t.shop = t.inside = t.game = 1;
}
// What to point at now. v: { offer, can (there is something to buy in the shop), zero (you hold one and have none on a price), shop, home, mode, busy (something else is open) }
export function step(s, v) {
  const t = s.taught; learn(s); if (v.busy) return '';
  if (v.shop) return !t.inside && v.can ? 'inside' : !t.zero && v.zero ? 'zero' : '';
  if (v.home) return !t.icon && playing(s) ? 'icon' : '';
  if (v.mode === 'tap') {
    if (!t.buy) return v.offer ? 'buy' : '';
    if (!t.got) return 'got';
    if (!t.game && !playing(s) && v.offer === 'beat') return 'game';
    if (!t.shop) return v.can ? 'shop' : '';
  }
  if (playing(s) && !t.home) return 'home';
  return C.owned(s, 'feed') && !t.feed ? 'feed' : '';
}
// The first game, for somebody who was never going to buy it.
export const gift = s => !!s.taught.helped && s.taps >= GIFT_AT && C.isOpen(s, 'beat') && !playing(s);

// A price behind the drawer header or below the fold hasn't been shown yet.
export function visiblePrice(row) {
  const price = row.querySelector('.price'), r = price.getBoundingClientRect();
  if (r.height && r.bottom <= innerHeight && r.top >= document.querySelector('#shop .top').getBoundingClientRect().bottom) return price;
}

// io: state(), view(), say(text, ms), sound, calm, give() the gift, save()
export function makeGuide(io) {
  const el = document.createElement('div'); el.id = 'guide'; el.hidden = true; el.innerHTML = `<i><img src="art/hand.webp" alt=""><b>0</b></i><p role="status"></p>`; document.documentElement.append(el);     // not in the body, which can be back to front
  const hand = el.firstChild, box = el.lastChild, $ = q => document.querySelector(q);
  hand.style.transformOrigin = '24px 59px';     // turn around the fingertip, clear of the shop's close button
  let on = '', since = 0, taps = 0, fed = 0, rest = 0, last = '', pressing = 0;
  const seen = q => [...document.querySelectorAll(q)].find(n => n.offsetWidth);
  const WHERE = { buy: () => seen('#now'), got: () => seen('#pad'), shop: () => seen('#open'), inside: () => priceInView(C.canBuy), game: () => seen('#now'), home: () => seen('#apps'), icon: () => [...document.querySelectorAll('#home [data-mode]')].find(b => b.offsetWidth && b.dataset.mode !== 'tap' && C.GAMES.includes(b.dataset.mode) && C.hasGame(io.state(), b.dataset.mode)), feed: () => seen('#next'), zero: () => onto() && seen('#token') };
  function priceInView(can) {
    for (const row of document.querySelectorAll('#items [data-id]')) {
      if (!row.offsetWidth || !can(io.state(), row.dataset.id)) continue;
      const price = visiblePrice(row); if (price) return price;
    }
  }
  const onto = () => priceInView(C.canCut);
  const got = () => last === 'auto' ? 'now it taps on its own' : `every tap counts for ${C.fmt(C.power(io.state()))} now`;
  const SAYS = { buy: () => 'hey, look down here. you can buy this', got: () => (io.state().taught.helped ? "ok, i got it for you. " : "that's what you bought. ") + got(), shop: () => "there's more in the shop", inside: () => 'tap a price to buy. the bottom bar\'s a shortcut', game: () => "this one's a whole other game", home: () => 'your games are on the home screen', icon: () => "tap an icon to play", feed: () => "the feed picks what comes next", zero: () => 'drag a zero onto a price to knock off a 0' };
  function end(k = on) { if (k) { io.state().taught[k] = 1; io.save(); } on = ''; el.hidden = true; pressing = 0; rest = performance.now() + (k === 'buy' ? 300 : 1800); }
  function press() {
    const k = on, it = WHERE[k](); if (!it || pressing) return; pressing = 1; io.state().taught.helped = 1; hand.classList.add('press');
    setTimeout(() => { hand.classList.remove('press'); pressing = 0; if (on !== k) return; const to = WHERE[k](); to?.click(); }, io.calm ? 0 : 420);
  }
  function place(it, v) {
    const W = innerWidth, q = it.getBoundingClientRect(), back = document.documentElement.classList.contains('mirror'), r = { x: back ? W - q.right : q.x, y: q.y, width: q.width }, mid = Math.max(26, Math.min(W - 26, on === 'buy' || on === 'game' ? r.x + r.width * .7 : r.x + r.width / 2)), top = on === 'inside' || on === 'icon' ? r.y + 6 : r.y + (on === 'got' ? 14 : 8);
    let hx = mid, hy = top; hand.classList.toggle('holds', on === 'zero');
    if (on === 'zero' && !io.calm) {                    // carries one over, again and again
      const to = onto().getBoundingClientRect(), t = (performance.now() - since) % 2600 / 2600, go = Math.max(0, Math.min(1, (t - .15) / .5)), e = go * go * (3 - 2 * go), tx = to.x + to.width / 2;
      hx += ((back ? W - tx : tx) - mid) * e; hy += (to.y - q.y) * e; hand.style.opacity = Math.min(1, t * 12, (1 - t) * 8);
    } else hand.style.opacity = '';
    hand.style.transform = `translate(${hx - 24}px, ${hy - 59}px)` + (on === 'zero' ? ' rotate(-45deg)' : '');
    const shop = (on === 'inside' || on === 'zero') && $('#shop').getBoundingClientRect(), y = shop ? Math.max(shop.y - 8, 40) : top - 66, w = box.offsetWidth;
    if (on === 'icon' && y - box.offsetHeight < $('#home').getBoundingClientRect().top) { el.hidden = true; return; }
    // Keep just the hand when the drawer leaves no room for words above it.
    const pad = shop && v.mode === 'tap' && $('#pad').getBoundingClientRect();
    box.style.visibility = shop && shop.y < box.offsetHeight + 8 + (pad ? pad.bottom + pad.height * .1 : 0) ? 'hidden' : '';
    box.style.transform = `translate(${Math.max(8, Math.min(W - w - 8, mid - w / 2))}px, ${y - box.offsetHeight}px)`;
  }
  return {
    bought(id) { last = id; if (on && on !== 'got') end(); },
    tick(now) {
      const s = io.state(), v = io.view();
      if (on) {
        if (step(s, v) !== on) { const k = on; if (k === 'shop' ? v.shop : k === 'inside' ? !v.shop : k === 'home' ? v.home : k === 'icon' ? !v.home : k === 'buy' || k === 'game' ? s.taught[k] : false) end(k); else { on = ''; el.hidden = true; } return; }      // did it, or something got in the way
        const it = WHERE[on](); if (!it) { el.hidden = true; return; } el.hidden = false;
        if (!box.hidden && v.mode !== 'tap' && !v.home && !v.shop) { box.hidden = true; io.say(SAYS[on](), 6000); }      // a game opened under it
        place(it, v);
        const n = s.taps - taps, t = now - since; if (on === 'feed' && s.fed > fed) return end();
        if (on === 'got' && (t > 5500 || n > 25 && t > 2500)) end();
        else if ((on === 'buy' || on === 'game') && n >= PATIENCE) press();
        else if (on === 'shop' && n >= PATIENCE * 1.5) end();                                  // opening it on them would be rude
        else if ((on === 'home' || on === 'feed') && t > 20000 || on === 'zero' && t > 16000) end();
        return;
      }
      if (now < rest) return;
      if (!v.busy && !v.shop && !v.home && v.mode === 'tap' && gift(s)) { rest = now + 14000; return io.give(); }
      const k = step(s, v); if (!k || !WHERE[k]()) return;
      if (k === 'got' && !last) { s.taught.got = 1; return; }
      on = k; since = now; taps = s.taps; fed = s.fed; const quiet = v.mode !== 'tap' && !v.home && !v.shop;      // in the middle of a game the words go up top, out of the way
      box.textContent = SAYS[k](); box.hidden = quiet; if (quiet) io.say(SAYS[k](), 6000); el.hidden = false; place(WHERE[k](), v);
    },
    get on() { return on; },
  };
}
