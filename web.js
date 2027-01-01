// Only on the web. Keeps the game on the phone so it works with no signal, and says how to put it on the home screen.
const sits = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone === true, apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => {
  // A quick return can reuse the installed worker without checking for a newer build.
  if (navigator.serviceWorker.controller && !r.installing && !r.waiting) r.update().catch(() => {});
  // From the home screen it takes all the pictures too, a while after it has started. In a browser it only keeps what has been seen.
  if (sits && !navigator.connection?.saveData) setTimeout(() => r.active.postMessage('everything'), 15000);
}).catch(() => { /* it works without */ });
if (sits) navigator.storage?.persist?.().catch(() => {});

// A copy of the save goes to the share sheet on an iPhone: from the home screen there is nowhere to download to.
if (apple && navigator.canShare?.({ files: [new File(['{}'], 'a.json', { type: 'application/json' })] })) window.shareFile = (name, text) => navigator.share({ files: [new File([text], name, { type: 'application/json' })] }).then(() => true, () => false);

// One line above everything, that takes its own room and covers nothing. An iPhone gives the home screen its own save, so it's better done first.
const GONE = 'number-go-up-home'; let asked = false; try { asked = !!localStorage.getItem(GONE); } catch { /* private mode */ }
const bar = document.createElement('div'); bar.id = 'tohome'; bar.hidden = true; bar.innerHTML = '<span></span><button data-in hidden>install</button><button data-no aria-label="close">×</button>';
document.body.prepend(bar); const text = bar.firstChild, get = bar.querySelector('[data-in]');
bar.querySelector('[data-no]').onclick = () => { bar.hidden = true; try { localStorage.setItem(GONE, '1'); } catch { /* it will ask again */ } dispatchEvent(new Event('resize')); };
const show = t => { if (asked || sits) return; text.textContent = t; bar.hidden = false; dispatchEvent(new Event('resize')); };
if (apple) show('do this first: tap share, then "add to home screen". it starts from zero there');
let offer = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e; get.hidden = false; show('it fits on your home screen'); });
get.onclick = () => { offer?.prompt(); bar.hidden = true; };
addEventListener('appinstalled', () => { bar.hidden = true; });
