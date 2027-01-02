// The inbox. Its number is red, and it only goes up: reading a message sends somebody a receipt, and they write back.
// What comes in is always in the same order, because some of these people are in the middle of something.
import * as C from './core.js';
const list = t => t.trim().split('\n').map(l => l.trim()).filter(Boolean).map(l => l.split(' | '));

// Dale has the wrong number. He turns up every fifth message until he has said all of it.
export const DALE = list(`
hey Rick it's Dale. you still got my trailer hitch
Rick it's Dale again. no rush on the hitch
Donna says this isn't your number. I told her it's the one you gave me
ok whoever this is, tell Rick to call Dale
you're a good sport for not saying anything, Rick
went by your house. some other family lives there. nice people
do you want any tomatoes. I've got about 60
the tomatoes are on your porch. or their porch
Rick I've been thinking about what you said at the lake
I know we don't talk about the lake
that thing with the canoe was as much my fault as anyone's
ok it was more my fault. I was standing up
Donna read that last one and says I should've told you in 1998
my nephew says I can see if you've read these. says you've read all of them
so you're just not going to say anything about the tomatoes
got a new hitch. $40. keep the old one
the new hitch doesn't fit. do you still have the old one
here's a picture of the dog. it didn't send. he's sitting down in it
how do I make the letters bigger on this
HOW IS THIS
Donna fixed it
hey, do you remember Rick's last name
because I just ran into a Rick at the hardware store and he had my hitch in his truck
he says he's never gotten one text from me. so who've I been talking to
well you're a good listener, whoever you are
I'm going to keep your number if that's all right`).map(x => x[0]);

export const POST = list(`
the inbox | no messages
the inbox | why did you click on this
the inbox | this is to let you know about your other message
your package | your package is 4 stops away
no-reply | please reply to this message
the group chat | who's bringing ice
the group chat | I can bring ice
the group chat | I've got ice
a store you bought one lamp from | we thought you might like another lamp
your package | your package is still 4 stops away. he's having lunch
unknown number | is this still available
unknown number | would you take half
unknown number | I can be there in ten minutes. where is it
the group chat | ok so we have five bags of ice and nobody's got a grill
the dentist | time for your six-month cleaning from 2019
newsletter | you're getting this because you once stood near a tablet in a mattress store
newsletter | you've been unsubscribed. reply to confirm and we'll sign you back up
your package | proof of delivery attached. is that your porch with the goose
work | re: re: re: re: fwd: re: lunch
work | please stop replying all to the lunch email
work | who took everybody off the lunch email
work | there's cake in the kitchen
work | the cake is gone. thanks to whoever left the knife in the box
mom | call me
mom | nothing's wrong, just call me
mom | ok it's a little bit wrong. how do you get a bird out of a house
mom | never mind, he's fine. he's on the curtain rod
a password | your password expires in 3 days
a password | your new password can't be one of your last 40
a password | already in use by a neighbor within 500 feet
your bank | was this you: $4.12, gas station, 2 a.m., one egg
your bank | sorry about that. the egg rang up as automotive
the gym | we miss you. it's $29.99 a month to miss you
the gym | to cancel, come by in person, between 1 and 1:15, with a letter
the gym | the letter has to be from a different gym
your package | driver change at the gas station. look for a van with a mattress
weather | rain starting in 0 minutes
weather | rain alert delayed due to weather
a survey | how was your recent experience with our last survey
a survey | on a scale of 7 to 10
a survey | you didn't finish. on question 2 did you mean "other"
the landlord | we'll be testing the fire alarm between Monday
the landlord | whoever's drying jeans in the oven, please don't
the landlord | the jeans have been put out
the landlord | does anybody in 4B own a goose. yes or no is fine
4B | no
4B | hypothetically how many geese
unknown number | hi it's me, new phone, send $200
unknown number | hi it's me, old phone, don't send that guy $200
a calendar | reminder: thing
a calendar | reminder: you snoozed "thing"
a calendar | you have a conflict at 3. thing, and other thing
your package | delivered. it was signed for by "yep"
a store you bought one lamp from | people who bought a lamp also bought a bulb. did you get a bulb
a store you bought one lamp from | how are you seeing in there
the library | a book you took out in fourth grade is due back
the library | we did the math on the fine. do you own a house
the library | bring it by for dinosaur month. we'll put it in the case
the vet | your appointment for "Mister" is tomorrow at 9
the vet | please bring Mister in a bigger box than last time
the vet | he remembers us, so maybe don't say where you're going
the group chat | has left the group chat
the group chat | who left
the group chat | was it about the ice
a prince | hello dear, I have nine million dollars and a very bad phone plan
a prince | dear, I'm beginning to think you don't want it
a prince | I gave it to a man named Dale. he sent me tomatoes
the school | your child was marked absent today
the school | he put you down as "probably dad"
the school | he's got a note. it's in your handwriting
jury duty | congratulations
jury duty | you can't write "busy"
voicemail | you have one new voicemail. it's 4 minutes of a pocket
voicemail | second voicemail. same pocket, now there's a train
an app | welcome back bonus expires daily
an app | sent to you and 84,612 others
an app | our new terms fit on one page if you rotate your phone
a recruiter | I came across your profile and was impressed by the number
a recruiter | you'd be handing out flyers by the elevators
a recruiter | we went with someone whose number was higher
your car's warranty | we've been trying to reach you
your car's warranty | is it the car with the noise
your car's warranty | that one we can't help with
the neighbor | your trash can's in my yard. it's been a year, so I painted it
the neighbor | do you want to see what I painted on it
the neighbor | it's a boat
a coupon | $5 off $500
a coupon | $6 off $500, final offer, expires while you're reading it
your phone | storage almost full. 11 GB of it is one video of a parade
your phone | screen time up 40% this week, mostly in settings
your phone | you have {n} unread messages. this was one of them
the group chat | ok new plan, everybody meet at 6
the group chat | I'm here. where is everybody
the group chat | 6 tomorrow
a restaurant | your table for two is ready. you said two
a restaurant | we've put a coat on the other chair so it looks right
lost and found | we have your umbrella
lost and found | we have all of your umbrellas
a psychic | I knew you'd open this
a psychic | the next one's from the group chat
the group chat | is 6 still good
a psychic | see
tech support | have you tried turning it off
tech support | ok, and what does it look like now that it's off
tech support | we're closing your ticket, since you can't write back
the committee | thank you for agreeing to be on the committee
the committee | you're the committee
the committee | please second your own motion
Doug, from the corner | hey it's Doug, can you measure the inside of your mailbox for me
Doug, from the corner | go ahead and take the tape measure out of the envelope, I need that figure with the box empty
Doug, from the corner | the post office says if we put a handle on it they'll take the whole mailbox
Doug, from the corner | yours is the one with the little red flag still up, right
Doug, from the corner | I'll be by after work to read you your mail through the slot
Doug, from the corner | you've got a letter here about putting your mailbox back up
a wedding | you're invited. please pick chicken or fish
a wedding | we're out of chicken. and Kevin's not coming, so there's a lot of room up front
a wedding | would you be willing to be Kevin
the inbox | end of messages
the inbox | page 2 of 86`);
const EVERY = 4;                                   // this many of the others between one Dale and the next
const FIRST = POST.flatMap((m, i) => (i + 1) % EVERY || !DALE[(i + 1) / EVERY - 1] ? [m] : [m, ['Dale', DALE[(i + 1) / EVERY - 1]]]);
const shuffled = lap => { let k = lap * 7919 + 17; const l = [...POST]; for (let i = l.length - 1; i > 0; i--) { k = (k * 48271) % 2147483647; const j = k % (i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };
export const LAP = FIRST.length;
export const message = k => k < LAP ? FIRST[k] : shuffled(1 + Math.floor((k - LAP) / POST.length))[(k - LAP) % POST.length];
export const FOUND = ['Dale', 'hey, it\'s Dale. Rick finally paid me back for the hitch and I don\'t feel right keeping it. you did all that listening. it\'s yours'];
export const AT = 1000;                            // and Dale has to have finished. nobody is told about this

export const digits = n => n.toLocaleString('en-US');      // all of them. it does not say 99+
export const fresh = () => ({ n: 1, read: 0, paid: false, wait: 60 });
export function load(o) {
  const b = fresh(); if (!o || typeof o !== 'object') return b; const whole = (x, d) => Number.isFinite(x) && x >= 0 && x < Number.MAX_SAFE_INTEGER ? Math.floor(x) : d;
  b.n = Math.max(1, whole(o.n, 1)); b.read = whole(o.read, 0); b.paid = o.paid === true; b.wait = Number.isFinite(o.wait) ? Math.max(0, Math.min(200, o.wait)) : 60; return b;
}
export const more = (s, by = 1) => s.inbox.n += by;
// Reads the next one. You are paid a little for your time.
export function read(s) {
  const b = s.inbox, found = !b.paid && b.n >= AT && b.read >= DALE.length * (EVERY + 1); let pay;
  if (found) { b.paid = true; pay = C.earn(s, Math.floor(C.power(s) * 4000 + C.climbed(s) * 0.1), 'luck'); } else pay = C.earn(s, Math.max(1, Math.floor(C.power(s) * 5)), 'luck');
  const [from, text] = found ? FOUND : message(b.read++); b.n++; return { from, text: text.replace('{n}', digits(b.n)), pay, found };
}
export function arrive(s, dt, r = Math.random) { const b = s.inbox; if ((b.wait -= dt) > 0) return false; b.wait = 50 + r() * 90; b.n++; return true; }

// ---- the page ----
const ALL = ['10 people have been told you read theirs', '10 of them wrote back to say thanks', 'new mail from all 10 recipients of your read receipt', '10 delivery failures', 'inbox synced. 10 more to read', '10 people liked "marked as read"', 'you\'re all caught up to where you were'];
export function makeInbox(el, { state, sound, calm, save, close }) {
  el.innerHTML = `<div class="top"><b>inbox</b><em></em><button data-close>close</button></div><div class="mail" aria-live="polite"></div><p class="said" aria-live="polite"></p><div class="do"><button data-all>mark all as read</button><button data-next>next message</button></div>`;
  const $ = q => el.querySelector(q), put = (e, t) => { if (e.textContent !== t) e.textContent = t; }; let turn = 0, opened = false;
  const count = () => put($('em'), digits(state().inbox.n)), bump = () => { if (!calm) $('em').animate([{ transform: 'scale(1.25)' }, {}], 180); };
  // The first letter comes with a drawing, and an account of how the number got there. After that there's enough in here to look at.
  const ENVELOPE = '<svg class="env" viewBox="0 0 220 130" aria-hidden="true"><ellipse cx="110" cy="120" rx="82" ry="7" fill="#e4e4ea"/><path d="M42 52L104 14q6-4 12 0l62 38z" fill="#c22a24" stroke="#17171b" stroke-width="3" stroke-linejoin="round"/><g transform="rotate(-6 110 50)"><rect x="60" y="22" width="100" height="70" rx="3" fill="#fff" stroke="#17171b" stroke-width="3"/><path d="M72 40h42M72 52h56M72 64h30" stroke="#b4b4c0" stroke-width="4" stroke-linecap="round"/><rect x="130" y="31" width="21" height="23" fill="#ffd873" stroke="#17171b" stroke-width="2" stroke-dasharray="3 2"/></g><path d="M42 52v58q0 6 6 6h124q6 0 6-6V52l-68 44z" fill="#ff5a4d" stroke="#17171b" stroke-width="3" stroke-linejoin="round"/><path d="M45 114l46-31M175 114l-46-31" stroke="#17171b" stroke-width="3" stroke-linecap="round"/></svg>';
  let had = 1;
  const slip = () => { const d = document.createElement('div'), n = state().inbox.n; d.className = 'slip'; d.innerHTML = `<h4>where the ${digits(n)} came from</h4>${[['already here', digits(had)], ['opened the inbox', '+1'], ['read "no messages"', '+1']].map(([a, b]) => `<p><span>${a}</span><b>${b}</b></p>`).join('')}<p class="sum"><span>new count</span><em>${digits(n)}</em></p>`; return d; };
  // What you've read is still in there.
  function thread() { const box = $('.mail'), n = state().inbox.read; box.innerHTML = ''; for (let k = Math.max(0, n - 6); k < n; k++) { const a = document.createElement('article'), [from, text] = message(k); a.innerHTML = '<h3></h3><p></p>'; put(a.children[0], from); put(a.children[1], text.replace('{n}', digits(state().inbox.n))); box.append(a); } }
  function next() {
    const m = read(state()), first = state().inbox.read === 1; opened = true; const a = document.createElement('article'), box = $('.mail'); a.innerHTML = '<h3></h3><p></p><small></small>'; put(a.children[0], m.from); put(a.children[1], m.text); put(a.children[2], `+${C.short(m.pay)} for your time`); box.append(a); while (box.children.length > 9) box.firstChild.remove(); if (first) { a.insertAdjacentHTML('afterbegin', ENVELOPE); a.append(slip()); a.className = 'first'; } put($('.said'), ''); el.classList.toggle('found', m.found);
    if (m.found) { sound.fanfare(); navigator.vibrate?.(40); } else sound.pop(); if (!calm) a.animate([{ transform: 'translateY(26px)', opacity: 0 }, {}], { duration: 170, easing: 'ease-out' }); box.scrollTop = box.scrollHeight; count(); bump(); save();
  }
  el.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; if ('close' in b.dataset) return close(); if ('next' in b.dataset) return next();
    more(state(), 10); sound.coin(); put($('.said'), ALL[turn++ % ALL.length]); count(); bump(); save();
  };
  // Opening it is one more, and so is leaving it.
  return { count, show() { had = state().inbox.n; more(state()); thread(); next(); }, stop() { if (opened) more(state()); opened = false; save(); } };
}
