// A copy of your save, as a file you can put anywhere: the number, everything you own, and your picture if you have one.
import * as C from './core.js';
const SIGN = 'number-go-up', FACE = /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/;
const day = t => new Date(t).toLocaleDateString('en-CA');             // 2026-12-28
export const fileName = now => `number-go-up-${day(now)}.json`;
export const pack = (s, face, now) => JSON.stringify({ game: SIGN, made: now, save: s, ...(FACE.test(face || '') ? { face } : {}) });
// What is in a file, or null if it isn't one of ours. The save goes through the same door as any other, so a broken one can't break the game.
export function unpack(text) {
  let o; try { o = JSON.parse(text); } catch { return null; }
  if (o?.game !== SIGN || !o.save || typeof o.save !== 'object' || !Number.isFinite(o.save.total) || o.save.total < 0) return null;
  return { s: C.load(JSON.stringify(o.save)), face: typeof o.face === 'string' && FACE.test(o.face) ? o.face : '', made: Number.isFinite(o.made) && o.made > 0 && o.made < 8e15 ? o.made : 0 };
}
export const about = ({ s, made }) => `${C.short(s.total)}${s.again ? `, ${s.again} prestige${s.again > 1 ? 's' : ''}` : ''}${made ? `, from ${new Date(made).toLocaleDateString([], { month: 'long', day: 'numeric' })}` : ''}`;

const BEFORE = SIGN + '-before', BIG = 8e6;
// Restart only after the save and picture are both in place.
export function makeCopies(el, { state, face, use, sound, phone, saved }) {
  el.innerHTML = `<div class="copyrow"><button data-save>save a copy</button><button data-open>open a copy</button></div><p role="status"></p><div class="copyrow" hidden><button data-yes>use it</button><button data-no>never mind</button></div><button data-undo hidden></button><input type="file" accept="application/json,.json" hidden>`;
  const $ = q => el.querySelector(q), say = t => { $('p').textContent = t; }; let got = null;
  const ask = on => { el.querySelectorAll('.copyrow')[0].hidden = on; el.querySelectorAll('.copyrow')[1].hidden = !on; $('[data-undo]').hidden = on || !kept(); };
  const kept = () => { try { return unpack(localStorage.getItem(BEFORE)); } catch { return null; } };
  const calm = () => { got = null; ask(false); const k = kept(); if (k) $('[data-undo]').textContent = `go back to the one before: ${C.short(k.s.total)}`; };
  function put(it) {
    const oldFace = face(), now = Date.now(), photo = SIGN + '-face';
    let before;
    try {
      before = localStorage.getItem(BEFORE);
      localStorage.setItem(BEFORE, pack(state(), oldFace, now));
    } catch { return say("there's no room to keep the one you have, so nothing was changed"); }
    const picture = data => data ? localStorage.setItem(photo, data) : localStorage.removeItem(photo);
    try {
      picture(it.face);
      it.s.last = now;
      localStorage.setItem(SIGN, JSON.stringify(it.s));
    } catch {
      // The safety copy fit but the replacement didn't. Keep the previous undo, too.
      picture(oldFace);
      if (before === null) localStorage.removeItem(BEFORE); else localStorage.setItem(BEFORE, before);
      return say("there's no room for that copy. nothing was changed");
    }
    use();
  }
  window.copied = ok => { if (ok) saved?.(); say(ok ? "saved. put it somewhere you'll remember" : "it wasn't saved"); };
  $('[data-save]').onclick = () => {
    const now = Date.now(), text = pack(state(), face(), now), name = fileName(now); sound.click(0.3);
    if (phone?.file) { say(''); return phone.file(name, text); }
    if (window.shareFile) return void window.shareFile(name, text).then(window.copied);
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name; a.click(); saved?.(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); say('saved. it went wherever your downloads go');
  };
  $('[data-open]').onclick = () => { say(''); $('input').value = ''; $('input').click(); };
  $('input').onchange = async () => {
    const f = $('input').files[0]; if (!f) return; let text = ''; if (f.size < BIG) try { text = await f.text(); } catch { /* it says so below */ }
    got = unpack(text); if (!got) return say("that isn't one of ours");
    say(`${about(got)}. it replaces what you have now${got.s.total < state().total ? ', and number go down. your call' : ''}`); ask(true); $('[data-yes]').focus({ preventScroll: true });
  };
  $('[data-yes]').onclick = () => { const it = got; calm(); if (it) put(it); };
  $('[data-no]').onclick = () => { calm(); say(''); };
  $('[data-undo]').onclick = () => { const k = kept(); if (!k) return; got = k; say(`${about(k)}. you can always swap back`); ask(true); };
  calm(); return { show() { calm(); say(''); } };
}
