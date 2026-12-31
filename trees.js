// Every game has its own shop: the useful things first, then the ones that are a mistake. Same shape as the general store's items, plus:
//   at    how far you must have got before it is sold: { mine: depth }, { slice: fruit }, or { total: number }
//   max   how many there are to buy (`once` is one; neither means it never ends)
//   part  which part of the list it is in
//   rate  for the button's crew: how many taps a second each of them makes
// What it says over the door, and under it.
export const SHOPS = {
  tap: ['the haberdashery', 'mostly buttons'], beat: ['the record shop', 'it was better before you came in'], catch: ['office supplies', 'please do not take the pens'],
  mine: ['the hardware store', 'everything is hard'], flap: ['duty free', 'nothing is free'], stack: ['the high street', 'and getting higher'],
  slice: ['the greengrocer', 'sharp discounts'], pins: ['loose ends', 'we do not know what these hold up'], merge: ['the corner shop', 'keep your big ones in it'],
  pinball: ['the back of the arcade', 'mind the carpet'], wheels: ['the emergency room gift shop', 'balloons half off'],
  clans: ['the trading post', 'no refunds, no survivors'], hole: ['a hole in the wall', 'mind the step'], bridge: ['army surplus', 'lightly used'],
  pills: ['the pharmacy', 'ask your doctor. they are playing'], blocks: ['the block market', 'no questions asked'], snake: ['the snack bar', 'eat yourself last'],
  fling: ['going cheep', 'every bird must go'], park: ['pay and display', 'mostly pay'], go: ['the merch table', 'it was cheaper at the last gig'], match: ['the sweet shop', 'the first one is free. it is not'],
};
export const PARTS = {
  mine: [['down', 'equipment'], ['up', 'the cloud'], ['odd', 'questionable']],
  tap: [['hand', 'your finger'], ['crew', 'other fingers'], ['odd', 'questionable']],
  slice: [['blade', 'sharp things'], ['odd', 'questionable']],
  fling: [['bird', 'better birds'], ['odd', 'questionable']],
  ...Object.fromEntries(Object.entries({ beat: 'loud things', catch: 'stationery', flap: 'in-flight', stack: 'building materials', pins: 'under the counter', merge: 'on the shelves', clans: 'for the village', hole: 'depth', bridge: 'supplies', pills: 'prescriptions', blocks: 'fell off a truck', snake: 'on the menu', park: 'by the hour', pinball: 'under the glass', wheels: 'coverage', go: 'official merch', match: 'pick and mix' })
    .map(([game, name]) => [game, [['good', name], ['odd', 'questionable']]])),
};
const of = (tree, list) => list.map(i => ({ ...i, tree }));
export const TREE = [...of('mine', [
  { id: 'm_drill', name: 'a sharper drill', desc: 'digs faster', base: 400000, grow: 5, max: 4, at: { mine: 0 }, part: 'down' },
  { id: 'm_battery', name: 'a bigger battery', desc: 'a quarter more digging', base: 600000, grow: 5, max: 4, at: { mine: 0 }, part: 'down' },
  { id: 'm_scoop', name: 'a scoop', desc: 'also takes what is on either side', base: 4000000, once: true, at: { mine: 25 }, part: 'down' },
  { id: 'm_lamp', name: 'a better lamp', desc: 'you find bigger numbers', base: 8000000, grow: 6, max: 3, at: { mine: 25 }, part: 'down' },
  { id: 'm_boom', name: 'dynamite', desc: 'rock blows up, and so does everything around it', base: 25000000, once: true, at: { mine: 50 }, part: 'down' },
  { id: 'm_plus', name: 'a vertical line', desc: 'draw it on a minus and it charges you', base: 50000000, once: true, at: { mine: 50 }, part: 'down' },
  { id: 'm_lift', name: 'a lift', desc: 'takes you a third of the way to your best', base: 120000000, once: true, at: { mine: 75 }, part: 'down' },
  { id: 'm_spare', name: 'a spare battery', desc: 'half a charge more, once a run', base: 300000000, once: true, at: { mine: 100 }, part: 'down' },

  { id: 'm_card', name: 'a graphics card', desc: 'mines numbercoin by itself. runs hot', base: 100000000, grow: 1.8, max: 12, at: { sky: 40 }, part: 'up' },
  { id: 'm_fan', name: 'a fan', desc: 'enough for two more cards', base: 60000000, grow: 2, max: 6, at: { sky: 40 }, part: 'up' },
  { id: 'm_farm', name: 'a warehouse in the desert', desc: 'your cards mine five times as much', base: 20000000000, once: true, at: { sky: 70 }, part: 'up' },
  { id: 'm_paper', name: 'a whitepaper', desc: '40 pages', said: 'nobody has read it, including you', base: 400000000, once: true, joke: true, at: { sky: 40 }, part: 'up' },
  { id: 'm_moon', name: 'to the moon', desc: 'puts a moon at the top', said: 'it is 100 up. you can dig it', base: 100000000000, once: true, at: { sky: 80 }, part: 'up' },

  { id: 'm_hat', name: 'a hard hat', desc: 'for safety. nothing falls on you', said: 'you look very safe', base: 2000000, once: true, joke: true, at: { mine: 10 }, part: 'odd' },
  { id: 'm_bag', name: 'a bigger bag', desc: 'for carrying your other bags', said: 'the other bags are in it', base: 5000000, grow: 4, max: 5, joke: true, at: { mine: 25 }, part: 'odd' },
  { id: 'm_up', name: 'dig up', desc: 'that is not how digging works', said: 'hold above the drill and see', base: 20000000, once: true, at: { mine: 50 }, part: 'odd' },
  { id: 'm_more', name: 'keep digging', desc: 'a sign that says keep digging', base: 1000000, grow: 6, joke: true, at: { mine: 25 }, part: 'odd' },
]), ...of('tap', [
  { id: 'finger', name: 'heavier finger', desc: '+1 for every tap. games pay by the tap too', base: 50, grow: 1.45, ranks: 'fast', perk: 'taps count double', at: { total: 0 }, part: 'hand' },
  { id: 'auto', name: 'it taps itself', desc: 'one more tap every two seconds', base: 120, grow: 1.6, ranks: 'fast', perk: 'it taps twice as fast', at: { total: 0 }, part: 'crew' },
  { id: 't_intern', name: 'an intern', desc: 'one tap a second. unpaid', base: 10000, grow: 1.6, rate: 1, at: { total: 5000 }, part: 'crew' },
  { id: 't_call', name: 'a call center', desc: 'six taps a second. your call is important', base: 400000, grow: 1.6, rate: 6, at: { total: 200000 }, part: 'crew' },
  { id: 't_farm', name: 'a click farm', desc: '30 taps a second. there are no animals', base: 15000000, grow: 1.6, rate: 30, at: { total: 8000000 }, part: 'crew' },
  { id: 't_land', name: 'a small country', desc: '150 taps a second. they voted for it', base: 900000000, grow: 1.6, rate: 150, at: { total: 400000000 }, part: 'crew' },
  { id: 't_moon', name: 'the moon', desc: '600 taps a second. it was just sitting there', base: 60000000000, grow: 1.6, rate: 600, at: { total: 30000000000 }, part: 'crew' },
  { id: 't_next', name: 'another universe', desc: '3,000 taps a second. you are playing there too', base: 4000000000000, grow: 1.6, rate: 3000, at: { total: 2000000000000 }, part: 'crew' },
  { id: 't_hard', name: 'press harder', desc: 'your taps on the button count double', base: 50000, grow: 12, max: 4, at: { total: 20000 }, part: 'hand' },
  { id: 't_hold', name: 'hold it down', desc: 'it keeps tapping while you do', base: 2000000, once: true, at: { total: 1000000 }, part: 'hand' },
  { id: 't_clap', name: 'encouragement', desc: 'every tap adds a little of what the crew makes', base: 5000000, grow: 12, max: 5, at: { total: 2500000 }, part: 'hand' },
  { id: 't_month', name: 'employee of the month', desc: 'a framed photo', said: 'it is you. again', base: 100000, grow: 6, joke: true, at: { total: 50000 }, part: 'odd' },
  { id: 't_union', name: 'a union', desc: 'the interns asked for this', said: 'there is a meeting about the meeting', base: 3000000, once: true, joke: true, at: { total: 1000000 }, part: 'odd' },
  { id: 't_break', name: 'a lunch break', desc: 'for the whole crew', said: 'they worked through it', base: 20000000, once: true, joke: true, at: { total: 8000000 }, part: 'odd' },
  { id: 't_gold', name: 'a solid gold tap', desc: 'the best tap money can buy', said: 'it is the kind for water', base: 500000000, once: true, joke: true, at: { total: 200000000 }, part: 'odd' },
]), ...of('slice', [
  { id: 's_blade', name: 'a longer blade', desc: 'close counts', base: 15000000, grow: 6, max: 3, at: { slice: 0 }, part: 'blade' },
  { id: 's_ripe', name: 'riper fruit', desc: 'worth half as much again', base: 30000000, grow: 6, max: 4, at: { slice: 10 }, part: 'blade' },
  { id: 's_life', name: 'one more chance', desc: 'you may drop one more', base: 60000000, grow: 8, max: 2, at: { slice: 15 }, part: 'blade' },
  { id: 's_two', name: 'a second blade', desc: 'cuts the other side too. it knows about bombs', base: 400000000, once: true, at: { slice: 40 }, part: 'blade' },
  { id: 's_sure', name: 'fruit insurance', desc: 'covers any fruit you drop', said: 'read the part about gravity', base: 10000000, once: true, joke: true, at: { slice: 0 }, part: 'odd' },
  { id: 's_five', name: 'five a day', desc: 'a doctor recommended it', said: 'the doctor also plays this', base: 25000000, grow: 3, max: 5, joke: true, at: { slice: 10 }, part: 'odd' },
]), ...of('fling', [
  { id: 'f_line', name: 'a longer guess', desc: 'see further where it is going', base: 1000000000, once: true, at: { fling: 0 }, part: 'bird' },
  { id: 'f_bird', name: 'a heavier bird', desc: 'it hits harder. do not mention it', base: 1500000000, grow: 5, max: 3, at: { fling: 0 }, part: 'bird' },
  { id: 'f_more', name: 'another bird', desc: 'one more throw a level', base: 3000000000, grow: 6, max: 2, at: { fling: 2 }, part: 'bird' },
  { id: 'f_boom', name: 'a bird with a plan', desc: 'touch the screen while it flies', said: 'the plan is that it explodes', base: 12000000000, once: true, at: { fling: 4 }, part: 'bird' },
  { id: 'f_card', name: 'a sorry card', desc: 'for the pigs', said: 'they are insured. better than you are', base: 500000000, once: true, joke: true, at: { fling: 0 }, part: 'odd' },
  { id: 'f_no', name: 'a bird who would rather not', desc: 'he came with the others', said: 'he is just here for the hat', base: 2000000000, once: true, joke: true, at: { fling: 1 }, part: 'odd' },
]), ...of('beat', [
  { id: 'b_loud', name: 'a louder speaker', desc: 'every note pays half as much again', base: 2000, grow: 6, max: 4, at: { beat: 0 }, part: 'good' },
  { id: 'b_ear', name: 'a better ear', desc: 'close counts for more', base: 5000, grow: 6, max: 3, at: { beat: 0 }, part: 'good' },
  { id: 'b_crowd', name: 'a kinder crowd', desc: 'a missed note costs a quarter of your streak, not half', base: 40000, once: true, at: { beat: 20 }, part: 'good' },
  { id: 'b_solo', name: 'a solo', desc: 'every 16th note in a row pays eight times', base: 150000, once: true, at: { beat: 30 }, part: 'good' },
  { id: 'b_bell', name: 'more cowbell', desc: 'you know why', said: 'there is no cowbell. there is only more', base: 3000, grow: 3, max: 5, joke: true, at: { beat: 0 }, part: 'odd' },
  { id: 'b_vinyl', name: 'it on vinyl', desc: 'it sounds warmer', said: 'it sounds the same. you tell people otherwise', base: 20000, once: true, joke: true, at: { beat: 10 }, part: 'odd' },
]), ...of('catch', [
  { id: 'g_wide', name: 'a wider tray', desc: 'easier to be under things', base: 120000, grow: 6, max: 3, at: { catch: 0 }, part: 'good' },
  { id: 'g_big', name: 'bigger numbers', desc: 'every one you catch pays half as much again', base: 200000, grow: 6, max: 4, at: { catch: 0 }, part: 'good' },
  { id: 'g_mag', name: 'a magnet', desc: 'the numbers lean towards you', base: 2000000, grow: 8, max: 2, at: { catch: 20 }, part: 'good' },
  { id: 'g_shred', name: 'a shredder', desc: 'eats half of the minuses, and pays you for them', base: 4000000, once: true, at: { catch: 40 }, part: 'good' },
  { id: 'g_clip', name: 'a paper clip', desc: 'holds it all together', said: 'it looks like you are catching numbers', base: 50000, once: true, joke: true, at: { catch: 0 }, part: 'odd' },
  { id: 'g_meet', name: 'a meeting', desc: 'to discuss the numbers', said: 'this could have been a number', base: 300000, grow: 3, max: 5, joke: true, at: { catch: 10 }, part: 'odd' },
]), ...of('flap', [
  { id: 'a_thin', name: 'an airline meal', desc: 'you lose weight. you fit through more', base: 1000000, grow: 6, max: 3, at: { flap: 0 }, part: 'good' },
  { id: 'a_pay', name: 'air miles', desc: 'every gap pays half as much again', base: 2000000, grow: 6, max: 4, at: { flap: 0 }, part: 'good' },
  { id: 'a_life', name: 'travel insurance', desc: 'covers one crash a flight', base: 10000000, once: true, at: { flap: 10 }, part: 'good' },
  { id: 'a_five', name: 'an upgrade', desc: 'every fifth gap is in business class. it pays five times', base: 30000000, once: true, at: { flap: 15 }, part: 'good' },
  { id: 'a_neck', name: 'a neck pillow', desc: 'for the long flights', said: 'you do not have a neck', base: 500000, once: true, joke: true, at: { flap: 0 }, part: 'odd' },
  { id: 'a_choc', name: 'a very large chocolate', desc: 'the size of an oar', said: 'nobody has ever bought one for themselves', base: 3000000, grow: 3, max: 5, joke: true, at: { flap: 5 }, part: 'odd' },
]), ...of('stack', [
  { id: 'h_level', name: 'a spirit level', desc: 'nearly straight counts as straight', base: 4000000, grow: 6, max: 3, at: { stack: 0 }, part: 'good' },
  { id: 'h_view', name: 'a better view', desc: 'every floor pays half as much again', base: 6000000, grow: 6, max: 4, at: { stack: 0 }, part: 'good' },
  { id: 'h_base', name: 'firmer ground', desc: 'you start out wider', base: 15000000, grow: 8, max: 2, at: { stack: 10 }, part: 'good' },
  { id: 'h_glue', name: 'glue', desc: 'a perfect drop grows back twice as much', base: 60000000, once: true, at: { stack: 15 }, part: 'good' },
  { id: 'h_lift', name: 'an elevator', desc: 'it only goes up', said: 'like everything else here', base: 3000000, once: true, joke: true, at: { stack: 0 }, part: 'odd' },
  { id: 'h_paper', name: 'planning permission', desc: 'for the whole tower', said: 'denied. you built it anyway', base: 9000000, grow: 4, max: 5, joke: true, at: { stack: 5 }, part: 'odd' },
]), ...of('pins', [
  { id: 'i_rich', name: 'a bigger inheritance', desc: 'saving him pays half as much again', base: 60000000, grow: 6, max: 4, at: { pins: 0 }, part: 'good' },
  { id: 'i_low', name: 'low standards', desc: 'he is happy with less gold', base: 90000000, grow: 8, max: 2, at: { pins: 2 }, part: 'good' },
  { id: 'i_hint', name: 'a hint', desc: 'stop for a moment and the right pin lights up', base: 200000000, once: true, at: { pins: 4 }, part: 'good' },
  { id: 'i_double', name: 'a stunt double', desc: 'losing does not cost you your streak', base: 400000000, once: true, at: { pins: 6 }, part: 'good' },
  { id: 'i_real', name: 'the real game', desc: 'the one the ad was for', said: 'it is a farm. you match three to fix the roof', base: 30000000, once: true, joke: true, at: { pins: 0 }, part: 'odd' },
  { id: 'i_spare', name: 'a spare pin', desc: 'in case you lose one', said: 'nothing fell down. it must be the good kind', base: 50000000, grow: 3, max: 5, joke: true, at: { pins: 1 }, part: 'odd' },
]), ...of('merge', [
  { id: 'j_four', name: 'no more small change', desc: 'new tiles are more often a 4', base: 60000000, grow: 6, max: 3, at: { merge: 0 }, part: 'good' },
  { id: 'j_pay', name: 'a better sum', desc: 'joining up pays half as much again', base: 80000000, grow: 6, max: 4, at: { merge: 0 }, part: 'good' },
  { id: 'j_start', name: 'a head start', desc: 'every board begins with a 32 on it', base: 250000000, once: true, at: { merge: 2 }, part: 'good' },
  { id: 'j_bin', name: 'a bin', desc: 'a full board throws out its four smallest tiles, once', base: 500000000, once: true, at: { merge: 3 }, part: 'good' },
  { id: 'j_milk', name: 'milk', desc: 'it is a corner shop', said: 'you came in for one thing', base: 20000000, grow: 3, max: 5, joke: true, at: { merge: 0 }, part: 'odd' },
  { id: 'j_three', name: 'a tile that says 3', desc: 'it was in the bargain bin', said: 'it does not go with anything. you feel for it', base: 70000000, once: true, joke: true, at: { merge: 1 }, part: 'odd' },
]), ...of('clans', [
  { id: 'k_pump', name: 'bigger buckets', desc: 'your pumps pay half as much again', base: 100000000, grow: 6, max: 4, at: { clans: 0 }, part: 'good' },
  { id: 'k_cart', name: 'a bigger cart', desc: 'raids pay half as much again', base: 150000000, grow: 6, max: 4, at: { clans: 3 }, part: 'good' },
  { id: 'k_bunk', name: 'bunk beds', desc: 'room for four more in your army', base: 200000000, grow: 6, max: 3, at: { clans: 5 }, part: 'good' },
  { id: 'k_over', name: 'unpaid overtime', desc: 'the builders work twice as fast', base: 500000000, once: true, at: { clans: 8 }, part: 'good' },
  { id: 'k_flag', name: 'a flag', desc: 'so they know whose village it is', said: 'they used it to find you', base: 50000000, once: true, joke: true, at: { clans: 0 }, part: 'odd' },
  { id: 'k_peace', name: 'a peace treaty', desc: 'signed by everyone', said: 'they raided the signing', base: 120000000, grow: 3, max: 5, joke: true, at: { clans: 3 }, part: 'odd' },
]), ...of('hole', [
  { id: 'o_wide', name: 'a deeper start', desc: 'you begin a little wider', base: 90000000, grow: 6, max: 3, at: { hole: 0 }, part: 'good' },
  { id: 'o_pay', name: 'a richer town', desc: 'everything you eat pays half as much again', base: 120000000, grow: 6, max: 4, at: { hole: 0 }, part: 'good' },
  { id: 'o_fast', name: 'grease', desc: 'you slide around faster', base: 200000000, grow: 6, max: 3, at: { hole: 100 }, part: 'good' },
  { id: 'o_long', name: 'a longer day', desc: 'ten more seconds in every town', base: 300000000, grow: 6, max: 3, at: { hole: 200 }, part: 'good' },
  { id: 'o_lid', name: 'a lid', desc: 'for safety', said: 'it fell in', base: 40000000, once: true, joke: true, at: { hole: 0 }, part: 'odd' },
  { id: 'o_half', name: 'half a hole', desc: 'it was on offer', said: 'that is just a hole', base: 90000000, grow: 3, max: 5, joke: true, at: { hole: 50 }, part: 'odd' },
]), ...of('bridge', [
  { id: 'r_men', name: 'volunteers', desc: 'four more to start with', base: 150000000, grow: 6, max: 3, at: { bridge: 0 }, part: 'good' },
  { id: 'r_pay', name: 'danger money', desc: 'everything you shoot pays half as much again', base: 200000000, grow: 6, max: 4, at: { bridge: 0 }, part: 'good' },
  { id: 'r_gun', name: 'nicer guns', desc: 'you shoot a fifth faster from the start', base: 300000000, grow: 6, max: 4, at: { bridge: 3 }, part: 'good' },
  { id: 'r_last', name: 'reserves', desc: 'when everybody is gone, twelve more turn up. once', base: 900000000, once: true, at: { bridge: 5 }, part: 'good' },
  { id: 'r_medal', name: 'a medal', desc: 'for bravery', said: 'it says you watched the whole ad', base: 70000000, once: true, joke: true, at: { bridge: 0 }, part: 'odd' },
  { id: 'r_shut', name: 'a bigger ×', desc: 'to close the ad with', said: 'it was a picture of a ×', base: 150000000, grow: 3, max: 5, joke: true, at: { bridge: 2 }, part: 'odd' },
]), ...of('pills', [
  { id: 'q_pay', name: 'stronger medicine', desc: 'every dose pays half as much again', base: 200000000, grow: 6, max: 4, at: { pills: 0 }, part: 'good' },
  { id: 'q_slow', name: 'a sedative', desc: 'they fall more slowly', base: 250000000, grow: 6, max: 3, at: { pills: 0 }, part: 'good' },
  { id: 'q_again', name: 'a repeat prescription', desc: 'a full bottle only costs you half your levels', base: 600000000, once: true, at: { pills: 3 }, part: 'good' },
  { id: 'q_two', name: 'a second opinion', desc: 'a full bottle is half emptied instead, once a level', base: 1200000000, once: true, at: { pills: 5 }, part: 'good' },
  { id: 'q_sugar', name: 'a sugar pill', desc: 'it does nothing', said: 'you feel better already', base: 50000000, grow: 3, max: 5, joke: true, at: { pills: 0 }, part: 'odd' },
  { id: 'q_side', name: 'side effects', desc: 'sold separately', said: 'may include numbers', base: 180000000, once: true, joke: true, at: { pills: 2 }, part: 'odd' },
]), ...of('blocks', [
  { id: 'w_pay', name: 'shinier rows', desc: 'rows pay half as much again', base: 300000000, grow: 6, max: 4, at: { blocks: 0 }, part: 'good' },
  { id: 'w_slow', name: 'thicker air', desc: 'they fall more slowly', base: 350000000, grow: 6, max: 3, at: { blocks: 0 }, part: 'good' },
  { id: 'w_long', name: 'a bribe', desc: 'the long one comes more often', base: 800000000, grow: 8, max: 2, at: { blocks: 20 }, part: 'good' },
  { id: 'w_trap', name: 'a trapdoor', desc: 'when it is full the bottom eight rows drop out. once a game', base: 2000000000, once: true, at: { blocks: 40 }, part: 'good' },
  { id: 'w_hole', name: 'a square hole', desc: 'for the square one', said: 'they all go in it. every single one', base: 90000000, once: true, joke: true, at: { blocks: 0 }, part: 'odd' },
  { id: 'w_song', name: 'the song', desc: 'it goes with the blocks', said: 'it was already in your head', base: 250000000, grow: 3, max: 5, joke: true, at: { blocks: 10 }, part: 'odd' },
]), ...of('snake', [
  { id: 'n_pay', name: 'bigger portions', desc: 'every bite pays half as much again', base: 400000000, grow: 6, max: 4, at: { snake: 0 }, part: 'good' },
  { id: 'n_slow', name: 'a heavy lunch', desc: 'you slow down a little', base: 500000000, grow: 6, max: 3, at: { snake: 0 }, part: 'good' },
  { id: 'n_lick', name: 'a longer tongue', desc: 'you eat from one square away', base: 1500000000, once: true, at: { snake: 15 }, part: 'good' },
  { id: 'n_tail', name: 'a detachable tail', desc: 'bite it and only the end comes off, once a run', base: 2500000000, once: true, at: { snake: 25 }, part: 'good' },
  { id: 'n_batt', name: 'a better battery', desc: 'for the phone', said: 'it still says 100%. it has since 2001', base: 150000000, once: true, joke: true, at: { snake: 0 }, part: 'odd' },
  { id: 'n_veg', name: 'a vegetable', desc: 'for balance', said: 'you went around it', base: 400000000, grow: 3, max: 5, joke: true, at: { snake: 5 }, part: 'odd' },
]), ...of('go', [
  { id: 'v_pay', name: 'a record deal', desc: 'everything pays half as much again', base: 600000000, grow: 6, max: 4, at: { go: 0 }, part: 'good' },
  { id: 'v_amp', name: 'a warm amp', desc: 'it starts every gig half full', base: 1200000000, once: true, at: { go: 1 }, part: 'good' },
  { id: 'v_beer', name: 'a longer rider', desc: 'the other band has had a few. they play worse', base: 2500000000, once: true, at: { go: 3 }, part: 'good' },
  { id: 'v_early', name: 'an early soundcheck', desc: 'two of yours are already on stage', base: 5000000000, once: true, at: { go: 5 }, part: 'good' },
  { id: 'v_gel', name: 'hair gel', desc: 'by the bucket', said: 'it is holding up the building now', base: 300000000, once: true, joke: true, at: { go: 0 }, part: 'odd' },
  { id: 'v_tri', name: 'a triangle solo', desc: 'eleven minutes', said: 'the crowd has gone for a sandwich', base: 700000000, grow: 3, max: 5, joke: true, at: { go: 1 }, part: 'odd' },
  { id: 'v_mum', name: 'your mom on merch', desc: 'she offered', said: 'she sold everything. she is the manager now', base: 1500000000, once: true, joke: true, at: { go: 2 }, part: 'odd' },
]), ...of('pinball', [
  { id: 'pb_pay', name: 'a louder bell', desc: 'everything on the table pays half as much again', base: 25000000, grow: 6, max: 4, at: { pinball: 0 }, part: 'good' },
  { id: 'pb_save', name: 'a ball on a string', desc: 'the first one you lose each game comes back', base: 40000000, once: true, at: { pinball: 0 }, part: 'good' },
  { id: 'pb_long', name: 'longer flippers', desc: 'the gap in the middle gets smaller', base: 60000000, grow: 8, max: 2, at: { pinball: 5000 }, part: 'good' },
  { id: 'pb_many', name: 'a bucket of balls', desc: 'one more comes out every time the hole pays', base: 150000000, grow: 8, max: 2, at: { pinball: 10000 }, part: 'good' },
  { id: 'pb_coin', name: 'a quarter', desc: 'for the slot', said: "it's a free machine. the quarter's still in there", base: 25000000, grow: 4, max: 4, joke: true, at: { pinball: 0 }, part: 'odd' },
  { id: 'pb_book', name: 'a matchbook', desc: 'for under the short leg', said: 'now it leans the other way', base: 9000000, once: true, joke: true, at: { pinball: 0 }, part: 'odd' },
]), ...of('wheels', [
  { id: 'wh_pay', name: 'better insurance', desc: 'everything pays half as much again, and so does everything that happens to you', base: 70000000, grow: 6, max: 4, at: { wheels: 0 }, part: 'good' },
  { id: 'wh_hat', name: 'a helmet', desc: 'the first bump on the head each time is on us', base: 120000000, once: true, at: { wheels: 0 }, part: 'good' },
  { id: 'wh_grip', name: 'new tires', desc: 'you get going quicker, and you go faster', base: 180000000, grow: 7, max: 3, at: { wheels: 1 }, part: 'good' },
  { id: 'wh_bone', name: 'double indemnity', desc: 'arms and legs pay double', base: 400000000, once: true, at: { wheels: 3 }, part: 'good' },
  { id: 'wh_bell', name: 'a bell', desc: 'so they can hear you coming', said: 'ding. the piano did not move', base: 30000000, once: true, joke: true, at: { wheels: 0 }, part: 'odd' },
  { id: 'wh_sign', name: 'a bumper sticker', desc: "it says how's my driving", said: 'eleven people have called', base: 50000000, grow: 3, max: 5, joke: true, at: { wheels: 2 }, part: 'odd' },
]), ...of('park', [
  { id: 'p_pay', name: 'higher fees', desc: 'every car pays half as much again', base: 2500000000, grow: 6, max: 4, at: { park: 0 }, part: 'good' },
  { id: 'p_bus', name: 'coach parties', desc: 'buses pay three times', base: 4000000000, once: true, at: { park: 2 }, part: 'good' },
  { id: 'p_soft', name: 'rubber bumpers', desc: 'a bump only costs you half your streak', base: 5000000000, once: true, at: { park: 3 }, part: 'good' },
  { id: 'p_tow', name: 'a tow truck', desc: 'takes the first car that is stuck, every level', base: 10000000000, once: true, at: { park: 5 }, part: 'good' },
  { id: 'p_tree', name: 'a tree that smells of car', desc: 'for the car that smells of tree', said: 'it has made things worse', base: 900000000, once: true, joke: true, at: { park: 0 }, part: 'odd' },
  { id: 'p_fine', name: 'a ticket', desc: 'two hours, no return', said: 'you have been fined for buying it', base: 2000000000, grow: 3, max: 5, joke: true, at: { park: 1 }, part: 'odd' },
]), ...of('match', [
  { id: 'y_pay', name: 'more sugar', desc: 'every sweet pays half as much again', base: 4000000000, grow: 6, max: 4, at: { match: 0 }, part: 'good' },
  { id: 'y_fizz', name: 'fizz', desc: 'chains pay more, and more after that', base: 6000000000, grow: 6, max: 3, at: { match: 0 }, part: 'good' },
  { id: 'y_wrap', name: 'a stripy one', desc: 'line up four and the whole row goes', base: 12000000000, once: true, at: { match: 10 }, part: 'good' },
  { id: 'y_less', name: 'fewer flavours', desc: 'four kinds instead of five', base: 30000000000, once: true, at: { match: 20 }, part: 'good' },
  { id: 'y_brush', name: 'a toothbrush', desc: 'for afterwards', said: 'it is still in the packet', base: 1200000000, once: true, joke: true, at: { match: 0 }, part: 'odd' },
  { id: 'y_lives', name: 'five lives', desc: 'in case you run out', said: 'you never had lives. you could always just play', base: 3000000000, grow: 3, max: 5, joke: true, at: { match: 5 }, part: 'odd' },
])];
// What the last one says as you go on buying it.
// What's really people, for the few lines the shop shouldn't put on them.
export const PEOPLE = new Set(['t_intern', 't_call', 't_farm', 't_land', 't_month', 't_union', 't_break', 'b_crowd', 'i_double', 'k_bunk', 'k_over', 'r_men', 'r_last', 'p_bus', 'v_mum', 'v_beer', 'doctor']);
export const WORRY = ['a sign that says keep digging', 'the sign now says it twice', 'you did not need another one', 'the sign is mostly number now', 'is everything all right?',
  'we could stop here. it would be fine', 'someone should be told about this', 'the sign is worried about you', 'please', 'it is not even a sign any more', 'okay. one more'];
