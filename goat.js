// The nag. It turns up when you're buying something and have more zeros than you need, until it's told to stop.
export const GOAT = ['stand', 'chew', 'bleat', 'leave'];
// io: say(text, ms), sound, calm, stop() it was told to, small() is there a game on that it would be standing in front of
export function makeGoat(io) {
  const el = document.createElement('div'); el.id = 'goat'; el.hidden = true; el.innerHTML = '<i role="img" aria-label="a goat"></i><div><p role="status"></p><button>stop nagging me</button></div>'; document.body.append(el);
  const pic = el.firstChild, [text, no] = el.lastChild.children, $ = q => document.getElementById(q); let t = 0, stay = 0, going = false;
  const pose = n => { pic.style.backgroundPositionX = `${GOAT.indexOf(n) / 3 * 100}%`; };
  function place() {
    const shop = $('shop'), open = !shop.hidden, lip = shop.getBoundingClientRect().top, W = innerHeight, tight = open ? lip < 190 : io.small();
    el.classList.toggle('small', tight);
    if (!tight) { el.style.top = 'auto'; el.style.bottom = `${W - (open ? lip : document.querySelector('footer').getBoundingClientRect().top) - 3}px`; }
    else { const line = $('line').getBoundingClientRect(); el.style.bottom = 'auto'; el.style.top = `${Math.max(4, line.top - 4)}px`; }      // over the words up there, and out of the game
  }
  const hide = () => { el.hidden = true; going = false; el.classList.remove('going'); };
  no.onclick = () => {
    if (going || t < 0.4) return; going = true; t = 0; stay = 3.6; no.hidden = true; text.textContent = "fine. i'll stop. tap a zero if you want me back"; pose('leave'); el.classList.add('going'); io.stop();
  };
  return {
    nag(words, back) { hide(); if (!words) return; text.textContent = words; no.hidden = !!back; t = 0; stay = back ? 4 : 8; pose('bleat'); el.hidden = false; place(); io.sound.goat(); },
    tick(dt) {
      if (el.hidden) return; t += dt; if (t > stay) return hide(); place();
      if (!going) pose(t < 0.75 ? 'bleat' : io.calm || (t % 3.2) > 2.2 || Math.floor(t * 3.4) % 2 ? 'stand' : 'chew');
    },
    hide, get on() { return !el.hidden; },
  };
}
