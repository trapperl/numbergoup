// The mark. All four elements, on any hats, and it turns up on your forehead. Nothing says how you got it.
// It can be peeled off and put on anything else. Dropped on you, or on nothing, it goes back to your forehead.
import { you, mark } from './you.js';
const STILL = matchMedia('(prefers-reduced-motion: reduce)'), BOX = 200;
// What it can be stuck to, by the name it will be found under next time.
const NAMES = ['data-id', 'data-x', 'data-hd', 'data-dip', 'data-b', 'data-mode', 'data-app', 'data-tab', 'data-c'];
export function nameOf(el) {
  const it = el?.closest?.('button, #num, #pad, #crew, #tape, [data-id], [data-x]'); if (!it || it.id === 'arrow') return '';
  if (it.id) return '#' + it.id;
  const a = NAMES.find(n => it.getAttribute(n)), home = it.closest('section[id], nav[id]')?.id; return a ? `${home ? `#${home} ` : ''}[${a}="${CSS.escape(it.getAttribute(a))}"]` : '';
}
// api: get() where it is (nothing: on you), set(where), has(), mode(), lit() while everything pays more, got() the moment you get it, sound
export function makeArrow(api) {
  const el = document.createElement('button'); el.id = 'arrow'; el.hidden = true; el.setAttribute('aria-label', 'an arrow'); el.innerHTML = `<canvas width="${BOX}" height="${BOX}"></canvas>`; document.documentElement.append(el);     // not in the body, which can be back to front
  const g = el.firstChild.getContext('2d'), $ = q => document.querySelector(q), last = { x: innerWidth / 2, y: innerHeight / 2, size: 60 }, at = { ...last };
  let held = null, look = 0, spot = null, flare = 0, t = 0, had = null, show = 0, news = false;
  const under = (x, y) => document.elementsFromPoint(x, y).find(n => n !== el && !el.contains(n));
  const shows = (it, x, y) => { const top = under(x, y); return !!top && (it === top || it.contains(top) || top.contains(it) && top !== document.documentElement && top !== document.body); };
  const onYou = n => !!n?.closest?.('#stand, #you .big');
  // Where your forehead is, if the whole of you is on the page: the middle of the picture, and a quarter of the way down it.
  function forehead() {
    const it = [$('#you .big'), $('#stand canvas')].find(e => e?.offsetWidth); if (!it) return null;
    const r = it.getBoundingClientRect(), big = it.closest('#you'); if (!big && !$('#you').hidden) return null;
    const x = r.left + r.width / 2, w = r.width * (big ? 0.86 : 0.92), y = r.top + r.height * 0.97 - w * 0.476 - w * 0.222 * 0.93 * 0.58; return shows(it, x, y) ? [x, y, w * 0.222 * 0.93] : null;
  }
  function anchor() {                                      // the middle of it and how big, or null when there is nowhere to be seen
    const s = api.get(); if (!s) return forehead();
    if (s.at !== undefined) { if (s.at !== api.mode()) return null; const st = $('#stage'), r = st.getBoundingClientRect(), x = r.left + s.x * r.width, y = r.top + s.y * r.height; return shows(st, x, y) ? [x, y, 46] : null; }
    let it = null; try { it = [...document.querySelectorAll(s.on)].find(e => e.offsetWidth); } catch { /* not a name any more */ } if (!it) return null;
    const pic = !it.id && it.querySelector('img, canvas, .ic, .pic, svg'), r = (pic?.offsetWidth ? pic : it).getBoundingClientRect(), short = Math.min(r.width, r.height), x = r.left + r.width / 2, y = r.top + (r.height - short) / 2 + short * (short > 60 ? 0.32 : 0.5);
    // Anything with a word on it, or too small to share, gets it on the top corner, so it can still be read.
    if (it.id !== 'pad' && (short <= 60 || !pic && it.textContent.trim())) { const words = document.createRange(); words.selectNodeContents(it); const text = words.getBoundingClientRect(), q = it.matches('button') || !text.width ? r : text, cx = Math.min(innerWidth - 14, q.right - 7), cy = q.top + 6; return shows(it, cx, cy) || shows(it, x, y) ? [cx, cy, 24] : null; }
    return shows(it, x, y) ? [x, y, Math.max(24, Math.min(110, short * 0.56))] : null;
  }
  // What is under it still works: a tap goes straight through.
  const pass = (to, type, e, Kind = PointerEvent) => to?.dispatchEvent(new Kind(type, { bubbles: true, cancelable: true, clientX: e.clientX, clientY: e.clientY, pointerId: e.pointerId, pointerType: e.pointerType, isPrimary: e.isPrimary, button: 0, buttons: type === 'pointerdown' ? 1 : 0 }));
  el.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); api.sound.wake(); const to = under(e.clientX, e.clientY); held = { x: e.clientX, y: e.clientY, id: e.pointerId, to, moved: false }; pass(to, 'pointerdown', e); try { el.setPointerCapture(e.pointerId); } catch { /* already up */ } };
  el.onpointermove = e => { if (!held || e.pointerId !== held.id) return; if (!held.moved && Math.hypot(e.clientX - held.x, e.clientY - held.y) > 12) { held.moved = true; pass(held.to, 'pointercancel', e); api.sound.click(0.3); } if (held.moved) { at.x = e.clientX; at.y = e.clientY - 34; at.size = 54; } };      // above the thumb, so you can see it
  el.onpointerup = e => {
    if (!held || e.pointerId !== held.id) return; const { moved, to } = held; held = null; if (!moved) { flare = Math.max(flare, 0.6); pass(to, 'pointerup', e); pass(to, 'click', e, MouseEvent); return; }
    const n = under(at.x, at.y), stage = $('#stage'), r = stage.getBoundingClientRect(), on = onYou(n) ? '' : nameOf(n);
    api.set(on ? { on } : !onYou(n) && stage.contains(n) ? { at: api.mode(), x: Math.max(0, Math.min(1, (at.x - r.left) / r.width)), y: Math.max(0, Math.min(1, (at.y - r.top) / r.height)) } : null);
    look = 0; flare = 1; api.sound.coin(); navigator.vibrate?.(15);
  };
  el.onpointercancel = () => { held = null; };
  return {
    step(dt) {
      const has = api.has(); if (has && had === false) { const b = $('#apps').getBoundingClientRect(); show = 2.6; news = true; flare = 1; at.x = innerWidth / 2; at.y = innerHeight * 0.36; at.size = 20; show = STILL.matches ? 0 : show; last.home = [b.left + b.width / 2, b.top + b.height / 2]; api.set(null); api.got(); }
      had = has; if (!has) { el.hidden = true; you.mark = 0; return; }
      t += dt; flare = Math.max(0, flare - dt * 0.8); const home = !api.get(), lit = Math.max(flare, api.lit() ? 1 : 0);
      const page = $('#home'); if (news && show <= 0 && !page.hidden && $('#shop').hidden && !last.went) { last.went = true; $('#stand').scrollIntoView({ block: 'center', behavior: STILL.matches ? 'auto' : 'smooth' }); }      // go and look
      if (held?.moved && !page.hidden) { const r = page.getBoundingClientRect(), y = at.y + 34, far = y < r.top + 70 ? -1 : y > r.bottom - 60 ? 1 : 0; if (far) page.scrollTop += far * dt * 420; }
      if (show > 0) { show -= dt; const [x, y, size] = show > 0.7 ? [at.x, innerHeight * 0.36, 130] : [...last.home, 26], k = 1 - Math.exp(-dt * 8); at.x += (x - at.x) * k; at.y += (y - at.y) * k; at.size += (size - at.size) * k; flare = 1; if (show <= 0) $('#apps').animate?.([{ transform: 'scale(1.3)' }, {}], { duration: 350, iterations: 4 }); }
      else if (!held?.moved) {
        if ((look -= dt) <= 0) { look = 0.12; const was = spot; spot = anchor(); if (spot && !was) [at.x, at.y, at.size] = spot; if (spot && news && home) { news = false; flare = 2; } }
        if (spot) { const [x, y, size] = anchor() || spot, k = STILL.matches ? 1 : 1 - Math.exp(-dt * 16); at.x += (x - at.x) * k; at.y += (y - at.y) * k; at.size += (size - at.size) * k; }
      }
      // On you it is painted into the picture, under the hat. This one is only there to be taken hold of.
      const flying = show > 0 || held?.moved, worn = home && !flying && (!spot || Math.hypot(spot[0] - at.x, spot[1] - at.y) < 2); you.mark = worn ? 1 : 0; you.lit = lit;
      el.hidden = !(flying || spot); el.classList.toggle('worn', worn); el.classList.toggle('fly', show > 0); if (el.hidden) return;
      const box = worn ? Math.max(30, at.size * 0.9) : at.size / 0.62; el.style.width = el.style.height = `${box.toFixed(1)}px`; el.style.transform = `translate(${(at.x - box / 2).toFixed(1)}px, ${(at.y - box / 2).toFixed(1)}px)`;
      if (!worn) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, BOX, BOX); g.translate(BOX / 2, BOX / 2); g.scale(BOX * 0.8, BOX * 0.8); g.translate(0, 0.58); mark(g, lit, t); }
    },
  };
}
