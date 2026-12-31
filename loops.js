import { reduced } from './motion.js';

// One decoded image per role. If another clip is loading, keep drawing the
// still and try again next paint. Don't queue up discarded wardrobe choices.
const last = {};
let busy = false;
export function loop(slot, name) {
  if (reduced() || typeof Image === 'undefined') return;
  if (last[slot]?.name === name) return last[slot].image;
  if (busy) return;
  busy = true;
  const entry = last[slot] = { name }, im = new Image();
  im.decoding = 'async';
  im.onerror = () => { busy = false; };
  im.onload = async () => {
    try { await im.decode?.(); } catch { busy = false; return; }
    if (im.naturalWidth === im.naturalHeight * 3 && im.naturalWidth % 6 === 0) entry.image = im;
    busy = false;
  };
  im.src = 'art/loops/' + name + '.webp';
}
