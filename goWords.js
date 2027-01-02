import { titles } from './openingNames.js';
// Display names only. The openings and progress are shared across looks.
import { look } from './look.js';
import { gigs } from './levels.js';

const boards = {
  dino: {
    round: 'herd', teams: ['chalk', 'slate'], meter: 'tracks', full: 'stampede',
    hint: 'tap a crossing. trap the dark trikes',
    goal: 'pen in N slate trikes', win: 'chalk wins', lose: 'slate wins',
    take: ['penned in', 'one for the herd', 'good cut', 'in the pen'], drop: ['tight turn', 'that horn counts', 'out of room'],
    won: ['the whole herd fits through a nine-foot gate in single file', 'we’re counting heads this year instead of horns'],
    lost: ['leave a little room for the frill', 'you can turn a trike around in three moves if the fence is low enough'],
    names: 'salt lick|split rail|low pass|the ford|switchback|three horns|high bank|fern bed|cattle guard|the last crossing',
  },
  plain: {
    round: 'game', teams: ['shell', 'slate'], meter: 'sweep', full: 'clean sweep',
    hint: 'tap empty crossings to surround black',
    goal: 'take N black stones', win: 'white wins', lose: 'black wins',
    take: ['in the bowl', 'last gap', 'nice cut', 'that counts'], drop: ['my corner', 'bit tight', 'down one', 'keep count'],
    won: ['you can put the lid back on', 'we’ll need a bigger bowl', 'white takes the board and the folding chair'],
    lost: ['black takes it by the house rules', 'maybe leave a gap next time', 'we’ll set the board up again'],
    names: 'corner pocket|a pair|escape route|the cut|one gap each|high ground|diagonals|the stairs|a square hole|four ways in',
  },
  bit: {
    round: 'stage', teams: ['chicks', 'bats'], meter: 'charge', full: 'egg blast',
    hint: 'tap a cross to hatch a chick. trap the bats',
    goal: 'catch N bats', win: 'stage clear', lose: 'try again',
    take: ['peck', 'extra egg', 'bat caught', 'combo'], drop: ['scrambled', 'lost a life', 'flap faster'],
    won: ['you’ve unlocked the same cave a bit deeper', 'put your initials in with the arrow keys', 'the egg bonus takes a while to count'],
    lost: ['try the other controller', 'check under the cabinet for a quarter', 'we’re out of spare chicks'],
    names: 'starter egg|double yolk|escape key|split screen|one life|upper ledge|wall jump|bonus steps|bat cave|final flock',
  },
  biz: {
    round: 'meeting', teams: ['memos', 'suits'], meter: 'budget', full: 'merger',
    hint: 'tap a crossing to file a memo. surround the suits',
    goal: 'dismiss N suits', win: 'approved', lose: 'denied',
    take: ['cc payroll', 'dismissed', 'see attached', 'per my email'], drop: ['shredded', 'wrong tray', 'unsent'],
    won: ['we’ll put that in the minutes', 'you can expense the binder', 'the meeting ended six minutes early'],
    lost: ['please resubmit as a spreadsheet', 'they’ve scheduled a follow-up', 'we’ll need that in triplicate'],
    names: 'corner office|two copies|exit interview|budget cuts|short staff|upper management|dotted line|pay scale|cubicle|all hands',
  },
  art: {
    round: 'show', teams: ['busts', 'cubes'], meter: 'varnish', full: 'whitewash',
    hint: 'tap a crossing for marble. surround the cubists',
    goal: 'remove N cubists', win: 'sold', lose: 'in storage',
    take: ['on loan', 'red dot', 'sold as is', 'nice angle'], drop: ['chipped', 'my nose', 'mind the base'],
    won: ['the gift shop’s ordering postcards', 'you’ve made the cover of the floor plan', 'the buyer wants the pedestal too'],
    lost: ['they’re hanging yours by the restrooms', 'you’re in the catalog under assorted', 'the jury prefers sharp corners'],
    names: 'still life|a diptych|negative space|paper cut|thin air|high relief|in perspective|descending|untitled square|retrospective',
  },
  synth: {
    round: 'gig', teams: ['you', 'them'], meter: 'amp', full: 'power chord',
    hint: 'tap a crossing. surround a rival to score',
    goal: 'knock N rivals offstage', win: 'encore', lose: 'booed off',
    take: ['oi', 'oi oi', 'anarchy', 'louder', 'encore', 'we rock', 'stage dive'],
    drop: ['oi', 'mind the hair', 'that took hours', 'not the hair', 'we were mid-song', 'my mom is here', 'sellout'],
    won: ['they split up again', 'they want to go solo', 'you got the encore', 'they were more of a studio band'],
    lost: ['creative differences', 'your bassist has left', 'the drummer has joined them', 'the van would not start'],
    names: gigs.map(([name]) => name),
  },
  fish: {
    round: 'haul', teams: ['puffers', 'squid'], meter: 'tide', full: 'rip current',
    hint: 'tap a knot for a puffer. net the squid',
    goal: 'net N squid', win: 'full net', lose: 'got away',
    take: ['reel in', 'nice catch', 'mind the ink', 'in the cooler'], drop: ['cut the line', 'too small', 'throw it back'],
    won: ['we’re gonna need another bag of ice', 'that’ll feed the whole pier', 'you can quit rounding up the weight'],
    lost: ['all we’ve got left is the lemon', 'there’s ink on the depth chart', 'we’ll try again at high tide'],
    names: 'end of the pier|two hooks|the shallows|cut bait|low tide|top deck|crosscurrent|fish ladder|squid trap|open water',
  },
  study: {
    round: 'class', plural: 'classes', teams: ['tea', 'coffee'], meter: 'kettle', full: 'boil over',
    hint: 'tap a crossing for tea. close in on the coffee',
    goal: 'clear N coffees', win: 'passed', lose: 'retake',
    take: ['decaf', 'last drop', 'cups up', 'refill'], drop: ['too steep', 'cold tea', 'spill'],
    won: ['you’ve earned a second biscuit', 'the study group’s switching to tea', 'you can count this toward your reading hours'],
    lost: ['check the back of the worksheet', 'there was an essay on the other side', 'you’ve got grounds for an appeal'],
    names: 'page one|study buddies|hall pass|paper cut|five minutes left|top shelf|slanted type|library steps|book return|final exam',
  },
  drift: {
    round: 'race', teams: ['drivers', 'tires'], meter: 'nitro', full: 'burnout',
    hint: 'tap a junction for a driver. box in the tires',
    goal: 'stop N tires', win: 'first place', lose: 'lapped',
    take: ['pit now', 'flat spot', 'park it', 'brake late'], drop: ['wide turn', 'lost grip', 'in the pits'],
    won: ['you’re clear to do donuts in lot c', 'they’re checking your engine size', 'keep the trophy upright on the ride home'],
    lost: ['you left the parking brake on', 'we’ll tow you around for another lap', 'those were the practice tires'],
    names: 'hairpin|twin exhaust|escape lane|shortcut|one lane|overpass|chicane|hill climb|pit box|photo finish',
  },
  rave: {
    round: 'set', teams: ['disco', 'bunnies'], meter: 'bass', full: 'bass drop',
    hint: 'tap a light for a disco dancer. trap the bunnies',
    goal: 'bump N bunnies', win: 'sold out', lose: 'lights on',
    take: ['step aside', 'drop it', 'big kick', 'clear space'], drop: ['my shades', 'need water', 'off beat'],
    won: ['you’re on till the first train home', 'we can see your moves from the coat check', 'the floor’s yours till six'],
    lost: ['they’ve turned the house lights on', 'you’re a beat behind the lasers', 'your wristband was for yesterday'],
    names: 'guest list|plus one|fire exit|crossfade|last call|upper deck|laser show|two step|dj booth|closing set',
  },
  mini: {
    round: 'battle', teams: ['knights', 'witches'], meter: 'mana', full: 'banish',
    hint: 'tap a mark for a knight. surround the witches',
    goal: 'banish N witches', win: 'victory', lose: 'routed',
    take: ['dispelled', 'roll six', 'good save', 'nice wash'], drop: ['bent sword', 'paint chip', 'cursed'],
    won: ['the knights get a second coat of gold', 'you can take the castle home in a shoe box', 'we’ll add a stripe to your shield'],
    lost: ['the coven gets first pick of the scenery', 'there’s a rule about measuring the hats', 'we’ll glue those swords back on'],
    names: 'castle corner|two sentries|escape spell|the cleaver|last stand|battlements|flank attack|tower stairs|the keep|siege line',
  },
};
for (const [key, board] of Object.entries(boards)) if (titles[key]) board.names = (board.names + '|' + titles[key]).split('|');
export const boardWords = () => boards[look.n && look.theme || 'plain'];
export function goBest(n) {
  const { round, plural } = boardWords();
  return n + ' ' + (n === 1 ? round : plural || round + 's');
}
