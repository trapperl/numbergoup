// All the small print. Nothing in here does anything. There is a great deal of it.
// Every list is dealt like a pack of cards: nothing comes round again until all of it has been seen.
const list = t => t.trim().split('\n').map(l => l.trim()).filter(Boolean);
const mix = (l, r = Math.random) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export function deck(lines, r = Math.random) {
  let left = [], last = null;
  return () => { if (!left.length) { left = mix(lines, r); if (left.length > 1 && left.at(-1) === last) left.unshift(left.pop()); } return last = left.pop(); };
}

// ---- the tape along the bottom ----
export const NEWS = list(`
town approves second lane for carrying the one
the mine's down escalator is now the deepest working part of the mine
crews painting the finish line have been passed twice this morning
county buys longer ribbon after measuring the new scissors
the village voted to keep the hole and put a railing around where it was
overnight parking extended to include cars still in the air
quality over quantity? I don't even know the meaning of that first word
sort of jank. might be fine
This game never would have seen the light of day without AI and we're just as mad as you are.
local man says it's over 9000, won't say what is
area dog tells reporters he has no idea what he's doing
all your numbers are belong to us
one does not simply walk past the shop
number now officially a chonk, vet concerned
man yells at cloud, cloud files complaint
cake confirmed to be a lie, bakery still taking orders
town votes to name the new boat, you know how this goes
experts baffled by dress, half of them say it's gold
man with stick figure comic has a chart for this
dinner's on the stove, we ate at 6
71 and sunny if that affects you
FINAL: Thumb 4, Index Finger 3 (OT)
FINAL: Left Sock 1, Right Sock did not travel
lane closed on 9 for a mattress
second mattress reported on 9
man on 9 says he can probably get both mattresses on the hatchback
school lunch tomorrow: rectangle pizza, corn, milk
the high school's doing the same musical again
city council votes 5-2 to stop letting Randy talk
Randy to appeal
whoever has the big ladder, the church needs it back
local dad beats GPS by two minutes, has told everyone
couple can't agree what the noise in the car sounds like
yard sale Saturday, 8 to whenever, no early birds, Phil
area teen says "nothing" when asked what's so funny
woman holding seven grocery bags refuses second trip
raccoon back in the drive-thru
man at hardware store walks past three employees, says he's just looking
neighbors pretty sure that was a firework
guy who peaked in high school has a good point about the parking
kid who ate the glue is a dentist now
boil water notice lifted, some of you never noticed
lost: gray cat, answers to Kevin, also answers to cheese
found: gray cat, will trade for less cat
bowling league still short one guy, shoes provided
the good gas station is closed for remodel
whole town knows about your truck
breaking: glass
area pie "robbed" at fair
local button pressed, does not press charges
study links screen time to having a screen
study finds
study finds study was easy to find
man closes app, opens it again, finds it as he left it
nation's laundry still in machine
poll: most people were in the middle of something
your dinner is ready. it has been ready
expert warns of "Tuesday"
night shift reports sunrise
weather: indoors
weather tonight: bring in the good chairs
traffic is heavy on the way to the kitchen
missing: one afternoon. last seen around lunch
found: a second afternoon. owner must describe it
lost dog finds self
for sale: attention span, hardly used
for sale: parachute, used once, never opened
wanted: somebody to read the terms. must like sitting
wanted: hobby i can do at red lights
swap: my evening for yours
free to a good home: 41 open tabs
correction: yesterday we said tomorrow. that was today
correction: the earlier correction was right
apology: we are sorry you feel that way
obituary: the plan you had for today
sport: 0-0, parents want to go home
sport: instant replay draws more fans than game
chess grandmaster loses to pigeon, pigeon knocks over pieces and leaves
travel: the sofa is lovely this time of year
travel: curbside pickup backed up to gate 4
fashion: prom tux returned wet
food: critics call toast "warm"
food: cereal confirmed as dinner
science: water still wet, funding renewed
science: moon found where it was left
health: remember to blink
health: pool closed due to ravioli
health: decaf mix-up at bingo
finance: money can be exchanged for goods
finance: kid pays $8 in wet change for slushie
crime: shoplifter flees in light-up shoes
crime: police seek man of average description
court: judge finds button not guilty, presses it
politics: meeting agrees to meet
politics: both sides claim the middle
education: today's word is "again"
education: quiz answers on back again
arts: silent film criticized for its dialogue
arts: pipe exhibit sets off smoke alarm
arts: sequel announced to thing that ended perfectly
music: song stuck in head now paying rent
music: drummer locks keys in car, takes an hour to get bassist out
technology: test page jams printer
technology: update moves button back to where it used to be
technology: password must contain a beginning, a middle and an end
technology: phone at 3% since the invention of phones
technology: have you tried turning it off and leaving it off
technology: dad prints out directions to video call
nature: bees fine without you
nature: scenic overlook out of parking
nature: tree falls on plaque marking site of previous tree
nature: ducks "up to something"
nature: snail completes journey, forgets why
nature: a goose has your number
horoscope: you will meet a tall dark loading screen
horoscope: mercury is in the garage
horoscope: take the receipt this time, pisces
horoscope: a stranger will ask you to rate them
horoscope: check the dryer for cash
horoscope: an old flame needs help moving a couch
horoscope: scorpio. sorry
please stay on the line for another flute solo
you are caller nine. please become caller ten
this message will repeat
this message will repeat
that message is over
the following was recorded in front of a live audience
the live audience has gone home
no animals were consulted
a word from our sponsor: "hello"
brought to you by the U in discount furnit_re
sponsor wanted for second half of this ad
buy one, get one
buy none, get none free
everything must go, bring a dolly
closing down sale, now in its thirtieth year
grand reopening of the door
batteries sold up front by the gum
as seen on this
contents may have settled in the truck on county road 6
for best results, have different expectations
serving suggestion only
enlarged to show fuzz
do not try this at home. go to somebody else's
we've updated our privacy policy with an aerial view of your house
we miss you. turn around
your free trial of the free version has ended
i get paid till the end of this sentence
ticker operator wanted, must type
the ticker has been going since before you arrived
if you read this far, hi dad, we got the car
hello to the one person reading the ticker
forgive the spelling, i'm typing this in the bleachers
live from a slow news day
unrelated: spoons
related: forks
in other news, see other side
no news is good news. here is the good news:
continued on back of grocery insert
continued in the paid edition
page 2 of this story has been eaten
this story is developing in the photo booth
source: guy with scanner
an anonymous source is steve
steve denies it
steve has been let go
steve is doing fine now, he has a boat
boat found. no sign of steve
steve was in the kitchen
opinion: pave it
opinion: i liked it better as gravel
letters: dear sir, i am writing
letters: my dog was on a leash
letters: why, oh why
puzzle: what has four legs and is late. your table
crossword, 3 down: help
crossword, 7 across: a long time (this)
on this day in history, people also thought it was today
this week in time: it went
fact: you can hear this in your own voice
fact: you are now sitting manually
fact: the little cart fits inside the big one sideways
fact: the average person is somebody else
fact: a group of phones is called a dinner
fact: octopuses have three hearts and no apps
fact: this one is not true
fact: that one was
fact: your spare key to our '98 wagon still works on my shed
reminder: you came in here for something
reminder: the thing. you know. the thing
reminder: there's a soda in the freezer
reminder: remember the reminder
your parcel is one stop away. it lives there now
delivery photo shows package on roof of delivery truck
the wifi password is written on the bottom of the wifi
your seat is now your shape
the other line is moving faster
was that our stop back by the tire fire
please fall in single file
please stand clear of the closing hours
elevator out, deliveries go up by bucket
found: sock full of arcade tokens
lost property: the property itself
now hiring: yes
now showing: signs of wear
new study links to old study
wet floor sign floats past deli
cat asked to rate box: "box"
dog reviews ball: "again"
goldfish reviews castle: "oh, a castle"
goldfish reviews castle: "oh, a castle"
horse walks into bar. bar raised for next horse
ghost admits it only came back for the charger
fruit fly census now well into the pears
clock repairman says he has the time
baker quits, did not need the dough
magician turns into side street
invisible man cannot be seen for comment
mirror reflects on its career
drywall crew seals off only outlet in den
calendar's days are numbered
broom sweeps awards
pencil makes a point, loses it
escalator temporarily stairs. we are sorry for the convenience
glue factory sticks to story
sundial works nights, sees no results
map found to be mostly folds
two antennas marry. reception excellent
dentist and manicurist argue, fight tooth and nail
library announces new hours, very quietly
scarecrow promoted, was outstanding in his field
belt arrested for holding up pants
origami club folds
velcro: what a rip off
helium closes high
elevator business has its ups
yoga studio on a stretch, will be flexible about it
invisible ink sales: hard to tell
mushroom invited to party, is a fun guy, stays until five
candle quits at both ends
broken pencil calls it pointless
bakery burglary: police dust for flour
fire at the thermometer works. it could not have been hotter
quiet car bans chips
`);
// The same, but it has been keeping an eye on you. `d` is what it knows.
export const ABOUT = [
  d => `you have been here ${d.time}. it felt like a minute`, d => `${d.time}. in that time a snail could have reached you`, d => `wait it's ${d.clock}?`, d => `still ${d.day}`, d => `neighbor downstairs reports ${d.taps} taps`,
  d => `all that tapping adds up to about ${d.walk} on the odometer`, d => `things bought: ${d.things}. things needed: 0`, d => `${d.game} forum splits over whether to allow pictures of ${d.game}`, d => `if you liked ${d.game}, you are still here`, d => `now trending: ${d.game}, your ${d.game}, only your ${d.game}`,
  d => `person plays ${d.game} on ${d.day}, survives`, d => `${d.day}'s forecast calls for scattered games of ${d.game} at work`, d => `${d.clock} traffic report: long line to get out of the shop`, d => `witnesses saw you playing ${d.game}`, d => `${d.day} plans pushed back to late ${d.day} at the earliest`,
  d => `${d.taps} taps and not one of them was knocking`, d => `${d.things} items scanned in ${d.time} flat`, d => `${d.clock} already? i gotta go move my car`,
];

// ---- what the line under the score mutters when it has nothing to say ----
export const MUTTER = list(`
stonks
such number. very up. wow
this is the way
it ain't much but it's honest work
i used to be an adventurer like you
all we had to do was follow the number
why are you like this, asked with love
somebody once told me the number was gonna roll me
they told me i could be anything so i'm a button
modern problems require modern tapping
not me getting emotional over a round number
i'm in this picture and i don't like it
hide the pain, harold's doing fine
it's dangerous to go alone, take a zero
your other games are getting dusty
did you ever text them back
you left the garage open i think
i'd stop at a round number but that's me
your screen's kinda greasy
wasn't there laundry
ok but watch this next one
you hold your phone weird
my cousin got way higher than this
did you feed the fish or did i
you said five minutes and i believed you
if anybody asks, you're checking email
you've got the volume up, right
don't tell your chiropractor
i lost count around six
you should see the guy before you
hang on, my phone's ringing
you want anything while i'm up
this is fine
take your time. i'm hourly
go on
you were going to do something
you counting these too
do you hear that? me neither
you can look up now. or not
is it warm in here or is it the phone
that one was good
aunt jo plays with a pen from the bank
you are doing it
check the crops in your other game
one more. then one more
what were we doing
don't mind me
i am just a line of text
i was here when it was a single digit
good view up here
landline's ringing
how'd the interview go?
blink
sit up a bit. that is better
your other hand is bored
the kettle has finished
we should start a league at work
if this were a job you would complain
hold on. no, carry on
i forgot what i was going to say
i was going to say something helpful
i'm right under the score
you can skip the reading part
i typed these on the bus to cleveland
didn't we just have this one
i'm paid by the word
word
this space for rent
this space has been rented
the previous line was better
the next line is better
see
yep, more of these
we ran out of room for a good one
insert joke here
this line has been removed for your safety
i peaked three lines ago
a small round of applause
the applause was a recording
almost
bet you can do this with a mitten on
you blinked. it was a good one too
this counts as screen time
if found, return to the button
please hold. i mean the phone
how hot's your charger
if you're up this early you can feed the dog
measure twice, tap forever
i could've had the shed painted by now
a tap in the hand
boss walked by and i opened the calculator
mom texted "well?" which thing does she mean
you miss 100% of the buttons covered by the ad
tomorrow is another button
i think, therefore i am a line of text
to skip this line wait for the next line
`);
export const ASIDE = Object.fromEntries(Object.entries({
  tap: `you can hit it harder than that
my nephew's really good at this
did it just get bigger
try doing it with your nose
don't let it get in your head
it's got a good click
rated for indoor tapping
put a towel under it, the baby just went down
you have found the spot
took my kid a week to teach me this
corners cost extra to draw
other buttons do things
got the wiring out of an old doorbell
i think mine had a spring in it
your finger knows the way`,
  beat: `drummer's mom is getting him at nine so let's go
these guys played my cousin's wedding
who brought a cowbell
the guy next door is banging on the wall, kind of on time
they only know the one song so make it last
the drummer is a spreadsheet
all the dads are standing by the chips
do you guys do weddings?
the keytar is under the stairs
your neighbors know this one now
this one's for the guy towing our van
the band would like to be paid in circles
start over. i came in on the cough
shoulder pads recommended
the fog machine was a kettle`,
  catch: `reply all. always reply all
Karen's out so this is all you
whoever took my stapler i know it's you, Todd
there's cake in the break room, corner's gone
quick question, do you have an hour
as per my last number
let us circle back to the square
this could have been an email
somebody has microwaved fish
who keeps printing in color
please take "at the lake" out of your email signature
can we expense the other pizza?
whoever put in for friday, get in line
i've been watering a fake fern since june
somebody ate my lunch around the sticky note`,
  mine: `you called before you dug, right?
my uncle had a drill like this. ask him about the garage
found somebody's retainer
if you hit a pipe just walk away
smells like a basement down here
the dog did half of this already
hole sweet hole
are we still calling this a basement remodel
the rocks were here first
going rate for dirt?
that's gravel, you can tell by the crunch
the canary has gone part time
do you get radio this far down?
we charge extra if we hit a patio
you left the light on up there
soil yourself`,
  flap: `who puts a bush up there
my kid got 40 on this and he's six
keep your elbows in
that one was on me, sorry
ok this next one's tight
the bushes have right of way
somebody has to get on a ladder and trim these
how'd they mow up there
that hedge needs a trim
the gardener has given up
you were a button this morning
pretty sure you can get a ticket for flying that low
i'd like to see a goose do this sideways
i had a clear shot till you said "easy"
wings by a company that also makes chairs`,
  stack: `inspector's coming Thursday, everybody act normal
does that look straight to you
it's within an inch, send it
my guy can do drywall Friday
who has the level
if it leans toward the bank we're fine
the tenants would like to know about the wobble
half off above the wobble
elevator's a rope for now
how much to fix the lean?
mark that side as uphill
the penthouse is wherever you stop
permit's in the glove box somewhere
i can see the pool now
top heavy, like most stories
just paint over it`,
  slice: `put a towel down
this is why we can't have a fruit bowl
you're gonna be finding seeds for a month
whose good knife is that
my uncle did this with a watermelon once and we all had to go home
the fruit did nothing to you
somebody has to clean this up
orange you glad
you cannot un-melon a melon
this is how smoothies begin
the bomb is technically a berry
the kiwi was two days from retirement
juice on the ceiling fan again
lemon: aid
do i count both halves toward my five a day`,
  pins: `dude just move over
i'd have pulled the other one
he's been standing there with his arms out all day
who built this, my brother in law?
try not to cook him this time
the king could simply stand up
there's a door right there, man
why is the lava in the house
realtor called this an open floor plan. nice light
the treasure is from a previous king
he's still here from the last ad
guy in the ad blew it on purpose
oh man. rewind it
the king has a cousin in the next game
i'm gonna try it with a coat hanger`,
  merge: `that's gonna be a problem later
i would've gone left
you had it and then you got cute
just need one more 8, isn't that always how it goes
my aunt plays this in church
deluxe beige pack
the tiles go home at night and are all the same size
fixed the corner. now where's that other 4
this is accounting with a swipe
see that pair way out in different zip codes
nobody has ever stopped at the goal
i keep my retirement tile down there
where'd the other 8 go? i had two
can i get change for a 16
there's a 4 stuck between my 8s again`,
  clans: `the archers want Friday off
who left the gate open again
that wall was like that when we got here
dave's got a coupon for cannons
somebody go wake up the giant
dave is still talking about his walls
the troops have asked what the war is about
check the taco truck for your builders
our sister city's a parking lot
they knocked. with cannons
wall repair guy's the richest guy here
we hold town meetings in a tent
who let the bowling team in here?
you can pay to finish early, like most things
peace talks moved to clan chat by mistake`,
  hole: `there goes the Hendersons' car
watch it, that's a rental
did you just eat a mailbox, that's federal
bench donated by the dive team
city says they'll have a cone out by Monday
my taxes paid for that
we met on that bench
the town has asked for a smaller hole
watch the curb
the hole is half full
at what point do we call the county?
for sale: sunken living room
my lost cat sign was on that
insurance calls this an act of you
whole block's got underground parking`,
  bridge: `left. no. yeah, left
that guy in the back isn't even shooting
half these guys came for the lunch
we should've taken the ferry
i can't do times tables with you yelling
i was told this was a toll-free bridge
got separated from my group at the plus sign
the bridge is very long. the river is very small
the monsters just wanted to cross
why's there a lady crying in the ad for this
you yelled left and pointed right
they signed up for the uniform
half the squad failed algebra
which county keeps putting up the math signs
the engineer says it holds nine. good luck`,
  pills: `have you been taking these with food
insurance only covers the blue ones
say ahh
the waiting room has one magazine and it's about boats
you should really finish the whole bottle
take two of these and match me in the morning
the germs have a waiting room as well
unfold leaflet to cover entire table
where'd you get your degree, level 2
side effects include sides
shake well. now put the bottle down
i went to school with the guy who draws the germs
those germs are doing the wave
keep out of reach of children. and of the doctor
comes in cherry and blue`,
  blocks: `if i see one more S
put it on its side. no, the other side
this is me packing the car for vacation
that'd fit if you'd listened to me
long one's coming, i can feel it
the long one is stuck in traffic
trade you two Ls for a square
you left a gap. everybody saw the gap
i spent six minutes on that row and it's gone
put a magazine under the low side
nobody ordered the zigzag
that one also comes facing the wrong way
my dad took the door off to get a couch in and now we have a curtain
the long one was right behind this one, honestly
you could fit a ski in there`,
  snake: `my dad's record on this was 212 and we heard about it
you're gonna hit yourself
the battery's still at two bars
turn turn turn turn
i used to play this under the desk in math
you are your own worst wall
i swear i saw a kid do a whole lap inside his own tail
batteries lasted a week then. so did we
high score's in pen on the back of the bus seat
looks like rush hour at the mall
dinner has been one dot since the start
ringtone sold separately
i need a wider turn
left at the uh. too late
in the old days you had to press things`,
  fling: `a little higher
that's coming out of somebody's paycheck
the yellow one threw up
ok who's gonna go get the bird
pigs had just finished the kitchen too
the pigs had permission for that
the birds are angry about the parking
one of them was asleep
the sling was a wishing tree
wait do they even need the slingshot
structural engineers hate this one
pigs fly on impact
that was real cedar, man
aim for the bit that looks smug
the listing said original wood throughout`,
  park: `come on back, come on back, whoa
don't look at me, i took the bus
that wagon's been here since Easter
you've got like a foot on this side
the guy in the van is eating a whole rotisserie chicken
everyone here is late
the blue car has been here since the opening
use a blinker
the exit was moved. the sign was not
the bus is not even a customer
did you pay for both spots
machine ate my parking stub
i took a picture before i left it here
booth guy's fishing in the drainage pond
somebody has left a note. it says "ok"`,
  pinball: `it's all in the hips
my uncle could do this for two hours on one quarter
you gotta hold it, then flip it
don't put your drink on the glass
that red light's been on since we bought it used
the guy who fixes these only comes on Tuesdays
there's a kid behind you with his quarter up
it's supposed to stick like that
you've got gum on the left button now
instructions printed under the glare
I had one of these in the basement till the divorce
the bumper in the back's a little asleep, hit it hard
yeah it does that
so you just let it go right down the middle, ok`,
  wheels: `did you sign the thing
that's not where the brakes go
call the rental place
the piano was here first
did the cart make it
my cousin did this in the mall food court
who's leaving all these rakes
they keep a stack of claim forms just for you
does insurance cover the piano too
they're gonna ask if you were wearing a helmet
steering calibrated in a traffic circle
you were doing so good right up to the ground
we're putting your name on that hole
that was somebody's good piano`,
  go: `the green one owes me gas money
they got banned from the bowling alley
no moshing by the snack table
their van's been towed twice this week
sounds better from the parking lot
the bassist is having a quiet word
there's a gap by the amp
rock of ages: about four billion
the collar is for posture
who blocked the drummer in with a speaker
this venue used to be a chessboard
unplug the blow dryer
that riff was three notes and a grudge
rolling stones gather no hair
they were cool before they were rocks`,
  match: `save me a red one
these are the same ones from the bank
don't fill up, we're eating at 5
there's one stuck to your sleeve
my dentist drives a boat because of this game
unwrap before matching
three is company. four explodes
i miss the banana ones
tastes like the wrapper
unlimited lives, still trying to sell me five
ooh the peach rings
can i buy these loose? i only like the reds
sugar is a feeling and then a different feeling
hey i was saving that one
total accident, can you do it again`,
}).map(([k, t]) => [k, list(t)]));

// ---- printed up the edges of the screen, like the side of a box ----
export const EDGE = Object.fromEntries(Object.entries({
  tap: `BUTTON, ROUND, ONE · THIS WAY UP · AND THIS WAY
PRESS HERE · NOT HERE · THERE YOU GO
MODEL B · SEE ALSO: MODEL A, THE SAME BUT EARLIER
TESTED ON THUMBS · THE THUMBS WERE FINE
CHECK FOR CRUMBS UNDER RIM
WARRANTY VOID IF PRESSED
IF THIS LABEL IS MISSING, PLEASE READ THE LABEL
CHOCOLATE IS LOAD BEARING`,
  beat: `SIDE A · TAPE OVER AT YOUR OWN RISK
STEREO IF YOU HAVE THE RED CABLE
BE KIND, REWIND · REWIND, BE KIND
DO NOT TOUCH THE GRID · THE GRID IS WET
TRACKING ▪▪▪▪▪▫▫ ADJUST YOUR MEMORIES
KEEP VOLUME BELOW 6 AFTER DAD GETS HOME
SYNTHESIZED IN THE EIGHTIES FROM REAL EIGHTIES
THIS SUNSET DOES NOT SET`,
  catch: `FORM 27B · SEE FORM 27A · THERE IS NO FORM 27A
CELL B6 LOCKED BY BRENDA
DO NOT FEED THE PRINTER
PAGE 1 OF · CONTINUED ON PAGE 1
CONFIDENTIAL · LEFT ON THE TRAIN
SAVED AS FINAL_FINAL_2_USE_THIS_ONE
BLAME COPIED TO CLIPBOARD
WORKS ON MY MACHINE`,
  mine: `BUCKET DOWN ↓ · SEND BACK EMPTY
HARD HATS ON RACK · BLUE ONE'S GOT WASPS
CAUTION: FALLING PRICES
YOU ARE HERE · NOW YOU ARE HERE
SEAM: SEEMS FINE
THIS ROCK INTENTIONALLY LEFT BLANK
IN CASE OF EMERGENCY, DIG UP
GEOLOGY ROCKS · GEOGRAPHY IS WHERE IT IS AT`,
  flap: `BUSH A · NO RELATION TO BUSH B
NO STANDING · NO PERCHING · NO LOITERING IN THE GAP
HEDGE TRIMMER OUT OF SERVICE
THIS BUSH IS NOT CONNECTED TO ANYTHING
WINGS ARE DECORATIVE
FLIGHT TIME: BRIEF
YOUR NEAREST EXIT IS BEHIND YOU, AND A BUSH
CABIN CREW, PREPARE FOR SHRUBS`,
  stack: `FLOOR PLAN: FLOOR, THEN FLOOR
MAXIMUM OCCUPANCY: OPTIMISTIC
PERMIT TAPED TO ORIGINAL FIRST FLOOR
SEA VIEW · SEE VIEW · SEE? VIEW
ROOFTOP POOL CLOSED DURING MIGRATION
ARTIST'S RENDERING · TREES ADDED TO HIDE CRACK
SCAFFOLDING BY A FRIEND
STAIRS CLOSED · PLEASE USE THE EDGE`,
  slice: `KEEP REFRIGERATED · OR AT LEAST IN ONE PIECE
RIPE AS OF 4 MINUTES AGO
ORGANIC · PICKED IN MIDAIR
SHARP SIDE TOWARDS FRUIT
CHECK ALL MELONS FOR LIT FUSES
PEEL HERE →
WASH BEFORE EATING · DUCK BEFORE WASHING
BEST BEFORE: YOU GOT HERE`,
  pins: `LOAD BEARING PIN · DO NOT PULL · GO ON THEN
KING MUST REMAIN UPRIGHT IN TRANSIT
RESCUE TIME MAY VARY
DOOR SOLD SEPARATELY
ACTUAL GAMEPLAY · WE CHECKED TWICE
LANDSCAPING BY THE SAME PEOPLE AS THE BUSHES
IN CASE OF LAVA, LEAVE
CASTLE RATED: E, FOR ENERGY`,
  merge: `SAMPLE COLOR · LANDLORD TAN
BEIGE 1 OF 14
SLIDES BOTH WAYS · REGRETS IN ONE
KEEP BIG ONES IN THE CORNER · LEAVE ROOM FOR THE DOOR
SUM PEOPLE HAVE ALL THE LUCK
STACK FLAT · DO NOT BEND · DO NOT CARRY THE ONE
CONTAINS: POWERS, OF TWO
UNDO NOT INCLUDED`,
  clans: `EST. RECENTLY · DESTROYED OFTEN
THIS WAY TO THE WAR · FREE PARKING
WALL, STONE, ONE OF MANY
NO COLD CALLERS · NO CANNONS AFTER NINE
PLEASE WIPE YOUR FEET BEFORE RAIDING
VILLAGE OF THE YEAR (ONLY ENTRANT)
BUILDER AT LUNCH · BACK IN 3 D 14 H
TREASURY → · FORGET YOU SAW THIS SIGN`,
  hole: `WARNING: ABSENCE OF GROUND
MIND THE. OH
NO DUMPING · WE CAN SEE YOUR PLATES
HOLE IN PROGRESS
FITS MOST TOWNS
DEPTH: YES
FUTURE SITE OF MUNICIPAL POND
IF YOU CAN READ THIS YOU ARE TOO CLOSE`,
  bridge: `WEIGHT LIMIT: HOPE
GATES MAY DIVIDE YOU · IN A MATHEMATICAL WAY
WATCH FOR MERGING TROOPS
NO FISHING
ENLIST TODAY FOR A FREE RIDE OUT OF TOWN
THE OTHER SIDE →→→ (ANY MINUTE)
TOLL: EVERYBODY
SKIPPABLE AFTER NEVER`,
  pills: `TAKE WITH A FULL GLASS OF WIFI
MAY CAUSE COLORS
PUSH DOWN AND TURN UNTIL YOU GIVE UP
ACTIVE INGREDIENT: SITTING STILL
IF SYMPTOMS PERSIST, REBOOT
DOCTOR'S HANDWRITING: ~~~~~~
MAY CAUSE DROWSINESS DURING THE INSTRUCTIONAL VIDEO
SHAKE THE BOTTLE, NOT THE PHONE`,
  blocks: `THIS END UP · NO, ROTATE IT
LONG ONE: OUT FOR DELIVERY
STACK NEATLY · VANISH QUIETLY
HANDLE WITH CARE · DROP FROM GREAT HEIGHT
FLAT PACK · ONE PIECE LEFT OVER
GAP IN ROW 3 · USE PLYWOOD
FOLK MUSIC MAY OCCUR
ALLOW EXTRA ROOM FOR THE LITTLE L PART`,
  snake: `SIGNAL ▂▄▆ · NO ONE TO CALL
LCD · LIQUID CRYSTAL DINNER
KEYPAD LOCKED · PRESS * TO REMEMBER
1 NEW MESSAGE: "WHERE R U"
160 CHARACTERS MAX · ONE OF THEM IS A SNAKE
DROPPED ONCE · THE FLOOR WAS REPLACED
AVAILABLE IN 4 SHADES OF GREEN
NO SIM · NO SALAD`,
  fling: `BIRD, SINGLE USE
OBJECTS IN SLING ARE CLOSER TO ANGRY
PIG PROPERTY · KEEP OFF · PLEASE
ELASTIC, FANTASTIC
NO LANDINGS ON THE NEW ROOF TILL MONDAY
BUILDING CODE: ____
RETURN BIRD TO SENDER
FEATHERWEIGHT DIVISION`,
  park: `MAX STAY: LONGER THAN YOU THINK
COMPACT CARS ONLY · AND ONE BUS
VEHICLES LEFT AT OWNER'S LEFT
LEVEL 3 · OR WAS IT 4
PAY INSIDE · SLOT FULL OF DIMES
YOU PARKED IN THE GREEN ZONE. THEY ARE ALL GREEN
EXIT ← · EXIT → · GOOD LUCK
HEIGHT LIMIT MARKED BY SCRAPES`,
  pinball: `PLEASE DRAIN ONE AT A TIME
NO LEFT TURNS DURING MULTIBALL
TILT INSPECTOR ON LOWER LEVEL
BALL RETURN VIA GIFT SHOP
KEEP BOTH FLIPPERS INSIDE THE TABLE
1 PLAY 25¢ · 1 PLAY 25¢ · THE SIGN IS ALSO 25¢
NO DRINKS ON THE GLASS · THAT MEANS YOU, DALE
SPECIAL BULB ON BACK ORDER
MADE IN CHICAGO · DROPPED IN TOLEDO
FLIPPER REPAIR $25
OUT OF ORDER (LEFT SIDE ONLY)
DO NOT TILT · WE JUST LEVELED IT
HIGH SCORE: MOM`,
  wheels: `RETURN CARTS TO CORRAL
FOUND IN CREEK BEHIND GROCERY STORE
THIS SPACE FOR DOCTOR'S NOTES
PAVEMENT ENDS MID-RAMP
IN CASE OF PIANO, LOOK DOWN
ATTACH ESTIMATE FOR PIANO REPAIR
POLICY NUMBER: 9999999 · GOING UP
LAST INSPECTED: BY YOU, JUST NOW`,
  go: `NO STAGE DIVING FROM THE CORNER
DOORS: 7 · BAND: 9 · SORRY: 11
ROOM FOR ONE MORE BAND IF YOU MOVE IN
SPIKES: REAL · ANGER: ALSO REAL, THEN A NAP
GUEST LIST: YOU +0
SMASHED GUITARS MUST BE RETURNED
EARPLUGS AVAILABLE · WHAT · EARPLUGS
SOUNDCHECK: ROCK SOLID
  `,
  match: `NOW WITH EXTRA SUGAR
UNWRAP BEFORE LIFTING
CANDY ON FLOOR MUST BE RUNG UP AS BULK
FREE REFILLS ON LIVES
SERVING SIZE: ONE SWIPE
COLOR IS A FLAVOR
CHEW SLOWLY · SWIPE QUICKLY
DENTISTS HATE THIS · DENTISTS FUND THIS`,
}).map(([k, t]) => [k, list(t)]));

// ---- on the tags in the shops, one to a thing, dealt again every visit ----
export const TAGS = list(`
price includes the little bag the button is sold in
floor model has been pressed about 40,000 times
limit one per customer per finger
we'll match any price you can get the goat to say out loud
comes assembled if you count the rubber band
floor model, kids have been on it
the last guy wanted it in blue
Dale knows how it works but he's off Tuesdays
if it beeps, just let it beep
got a bunch of these when the other place closed
price is firm, ask Dale
it's the same as the expensive one, don't tell them i said that
don't put it in the dryer
free delivery if you live by Dave
we lost the lid
cord's a little short
holds up great if you don't lean on it
"works fine, wife hates it"
"my dog ate it and he's ok"
"wrong size but i already threw out the box"
"returning this if i can find my keys"
"idk my son ordered it"
"seller was nice. talked a LOT"
"been on hold with these guys since lunch"
"it's fine"
smells faintly of a different shop
one careful owner, several careless ones
same guy brought it back twice
voted best one by night shift
ask for the one in the window
last one, says the sign, every day
often bought with duct tape
stitched in study hall
little scuff where the sticker was
allow six weeks to notice
keep away from that heater by the door
tested in a room
dry clean only, if at all
fell off the back of a better shop
looks bigger at home
you break it, it was like that
as recommended by the person selling it
instructions in a language you nearly know
assembly took me one whole ball game
not suitable for bath time
won second place in a contest of two
washes off
does not wash off
comes in blue, and a worse blue
contains one (1)
gluten: unsure
hypoallergenic, hyperexpensive
fits all sizes badly
the box is worth more
save receipt for tax guy
do not tell the others what you paid
in stock, in shock
imported from the next aisle
exported back
hose it off outside
takes six batteries if you want the clock to work
goes with the plaid one i guess
this side towards customer
please do not lick
somebody licked it
guaranteed until the door
returns go in the red bin
limited edition, pallet 8 of 50
vintage, as of this morning
pre-loved, still damp
was behind the counter for a reason
mild, for its age
i got the picture off my brother's phone
that square's where the demo button used to be
takes a few tries. get jan
the manual is a drawing of a man shrugging
made from 40% recycled ideas
as seen on a pop-up ad
two for the price of three
this tag costs extra
tag not included
still got the school auction tag
the other tag had the warning on it
serving size: all of it
my dentist had these in the prize box
stacks up to 1 high
quiet setting: loud
shown next to a tiny chair
goes through a pack of AAs by lunch
now with a hole for hanging
award pending
award denied
rated 4 stars by the bowling team
improves with neglect
this one winked
hums at night
arrives before you ordered it
don't look it up
please return to aisle 3
"nice". a customer
"it came in a box". another customer
"my husband took it to work. they all want one"
"3 stars bc the box was wet"
"ordered back in july"
"got this for my brother in law, he hasn't said anything"
"can u hear that hum in my video?"
"for scale that's one of the tiny soda cans"
"i showed it to the dog. the dog left"
"third one this year lol"
manager's special, initials required
priced to move by last Friday
look what turned up behind the tree
goes off in march
photo taken before the flood
approved by a board. of wood
first prize at bingo
the good kind
the other kind
enlarged so you can see the stitching
packed by number 7. number 7 is no longer with us
packed by number 8. be careful
ages 3 to 3 and a half
wear eye protection near the price
final sale per note on fridge
half off sign is for the bin
faint attic smell
with free cobwebs
quit shaking the display
tote belongs to cashier, sorry
seen through a window by a duke
buying this supports the shelf
lighter than a gallon of milk
matching set of one
turn it sideways to get it in the door
real wood under all that tape
new car smell from the ride over
as is, i wrote it on both sides
back by unpopular demand
best kept in the drawer. you know the drawer
allergy advice: do not have one
was in the school play
cheaper ones went to the church raffle
yes that's a decimal. i had to call about it
`);

// Things that are really people get these as well. Most of the ones above are funnier on an intern ("somebody licked it"), but not
// anything about owning, shipping or the color of them.
const NOT_ON_PEOPLE = /owner|imported|exported|pre-loved|comes in |wanted it in|wash(es)? off/;
export const STAFF = [...TAGS.filter(t => !NOT_ON_PEOPLE.test(t)), ...list(`
says they know Dale
parked in Dave's spot
still waiting on a badge
can't log in yet
asked if there's snacks
brought their own chair
put you down as a reference
back from lunch any minute now
been on mute this whole time
only came for the free pizza
good with computers, according to an aunt
says the printer was like that when they got here
keeps saying "circle back"
has a dentist thing at two
replied all
knows a shortcut, it's longer
thought this was the other building
has a really good chili recipe, just ask
was told there'd be a T-shirt
left early to beat the traffic
`)];

// ---- the terms at the bottom of things ----
export const TERMS = list(`
by scrolling this far you have agreed to scroll this far.
the shop accepts no responsibility for purchases made by a kid in the cart.
all prices include tax, and in some cases are entirely tax.
"free" refers to the sample toothpick only.
photos taken with studio lighting and a much nicer model.
in the event of a dispute, both parties will go quiet and look at their phones.
no purchase necessary to use the pencil on a string.
void where prohibited, prohibited where void, avoid where possible.
carts left overnight will be used for the morning donut run.
limit one per trip to the car.
for a copy of your rights ask for the blue binder at returns.
please ring bell for assistance even if you can see us.
we reserve the right to reserve the right to a table for two.
offer ends when you stop looking at it.
refunds are given in the form of a thoughtful nod.
small print may contain smaller print. ·····
large print edition available on twelve separate sheets of legal paper.
the customer is always right there.
complaints should be written on the back of a very large banknote.
this establishment is monitored by a drawing of a camera.
delivery free within the store.
by opening the package you agree to the terms printed on the inside flap.
shirts required for video returns.
the management is a cat. the cat is in a meeting.
we value your privacy at about four.
these terms replace the earlier terms, which were better.
section 9 has been removed following section 8.
"up to 90% off" includes 0%.
leave this paragraph attached for returns.
shoplifters will be asked how they did it.
closing time varies with bus schedule.
we have read these terms and we would not agree to them either.
any resemblance to an actual shop is a compliment.
inventory based on how heavy the cartons felt.
gift wrap options include birthday and birthday turned inside out.
you may bring a friend. the friend must also buy something.
exit through gap in patio furniture.
"store premises" includes the hot dog cart on alternate weekends.
the last customer said this was the best paragraph.
handwritten additions to these terms are valid only in green crayon.
arbitration will take place at a neutral food court.
replacement bags require proof of bag.
by law we must tell you that we must tell you.
thank you for shopping with us during the demolition.
`);

// ---- the phone inside your phone ----
export const CARRIER = list(`
nobody
two cans & string
fine, thanks
smoke signals 5G
the neighbor's
carrier pigeon
almost
roaming (kitchen)
emergency jokes only
searching for self
G
wifi (guest) (guest)
no service charge
one bar, one drink
airplane mode, crashing
telepathy lite
connected (emotionally)
free wifi, do not
dial tone & sons
elsewhere
`);
export const SCREEN = list(`
the doctor has played through lunch and would like to know what we're having
your calculator has requested a wider phone
the second screen has finished watching the first one
parking validation is available at the exit behind the blue bus
your shopping cart has been spotted at mile 6
the mine has reached the bottom of your phone again
always has been
900 tabs, 8 are maps
there are dozens of us. dozens
mom called twice
your sister liked a photo from 2016
that flashlight's been on since tuesday
your photos are mostly receipts
you've got 6 timers going
the charger works if you hold it like this
autocorrect gave up on your last name
calendar says dentist, 20 minutes ago
swipe left to swipe left
storage almost full. of what
last backup: a phase
37 updates on coffee shop wifi
weekly screen time report took 8 minutes to scroll through
do not disturb ends at the first spam call
update complete, flashlight back on for some reason
face unlock: try 6
location: right where we left you
low power mode at 97% again
alarm set for a time you will not like
new voicemail transcript: "hi it's me call me back it's me"
airplane mode enabled from a bus
reminder set: "do it". no further details
drag all 16 pizza apps into a folder called travel
why does the flashlight need my address?
212 pickups today including 40 to check the time
night mode till 2 pm
the cloud is raining. bring your photos in
this wallpaper was hung by a professional
keyboard changed to a language you had in school
water detected in charging port and rice bag
cookie settings saved on 612 sites
bluetooth connected to "steve's boat"
`);

// ---- engraved, stamped, and at the bottom of the page ----
export const CASE = list(`
solar powered. at night it guesses
MODEL UP-1 · MADE IN A HURRY
if it shows less, turn it over
scientific · includes a tiny 2 key
do not drop. do not carry the one
hello. now turn it upside down
takes 1½ AAs
approved for exams you have already passed
math dept · please return to 214
the minus key is ornamental
minus key sticks if you get syrup in it
long division: we grew apart
rounds up to save on ink
tested to 11
`);
export const FOOT = list(`
Figures are unaudited. The auditor started tapping.
Rounded to the nearest number that looked nice.
Excludes sleep, meals and daylight, in line with the holder's own practice.
The board met at the batting cages off Route 2.
Organic growth includes the entire produce department.
Analysis provided by a guy who bought in at the peak.
Assets include a button. Liabilities include the person pressing it.
Forward-looking statements were made while looking down.
The chart is drawn to the scale that suited it best.
A quiet period applies. Shh.
Principal risk remains an incoming call during a record run.
The company cat holds a controlling interest, and a mouse.
Previous statements said the same thing in a different font.
Depreciation spreadsheet saved as appreciation.xls.
This document is worth exactly the paper it is not printed on.
Goodwill includes a $5 gift card for a closed restaurant.
Cash flow: towards the shop.
Results may be shared with shareholders, if we find any.
The auditor would like it noted that it is late and they have a family.
Anticipated savings were spent on the merger announcement.
Your attention is held in trust. You may ask for it back in writing.
Comparisons use the worst available quarter as a baseline.
Dividends payable in leftover sandwich trays.
The holder is reminded that they are holding a phone.
`);

// ---- for the feed ----
export const COMMENTS = list(`
sort of jank. might be fine
instructions unclear, thumb stuck in number
press F to pay rent
who else is here in 2026
sir this is a drive-thru
leeroy would've gone for it
nobody: / absolutely nobody: / me at 3am:
i can has number?
she number on my go til i up
my disappointment is immeasurable, 10/10
do a barrel roll
omg hi dr patel
do NOT try this we lost our deposit
my kids put this on and left the room
wait go back
ok who's cutting onions
i've had this song in my head since march
that's my uncle's truck
can confirm, i was the bucket
my wife's asleep i can't laugh at this
why's his shirt tucked in like that
video starts at 0:14
i had to put my sandwich down
this guy went to my school he was weird then too
is this the one with the frog
nah this one's fake look at his shoes
been trying to find this again for 3 years
turn your phone sideways it's worse
i sent this to my landlord by accident
he said ok
algorithm really thinks i'm 9
WAIT I KNOW THAT GARAGE
who else is lying down
it's 2am why am i taking notes
tell my family i was scrolling
omg this played on the store speakers
how do i unsend this to payroll
not me watching this twice
me watching this twice
how do i get back to the button
i was told there would be a dog
this is my roman empire. i live here
my therapist sent me this
my therapist is in the comments
hi it's your therapist
petition to do it again
stuck on 99% since lunch
can somebody explain it to my dad
your dad here. what am i looking at
i'm on lap 6 where does it end
i also choose this
does it come in green
can you blur my car at 0:08
is this extra credit
like if you have hands
how are yall getting the little badge
is that a like from his landlord
tag somebody who is a marble
how do i go frame by frame
recipe?
i'm putting this on the quiz monday
the lore goes so deep
this comment was better in the original
is it over
part 8 is up
4 views and i'm 3 of em
i tried this at home and now we rent
first. i know. let me have this
2nd, but emotionally first
edit: thanks for the like
edit: who took the like back
pov: it is your lunch break. in 2019
HOW OLD IS THIS CLIP
sir this is a feed
brb. i will not be back
ok back
bro thinks he is in a video
drop the soap brand
can i get this unscented
i used to be a person
the algorithm knows about my divorce
i do not have a divorce
now i do
do NOT put this in the family chat
scrolling back up to feel that again
the silence after. chills
`);
export const HANDLES = list(`
@almost.a.person
@soap_or_cheese
@steves_boat
@quiet.kevin
@your.other.thumb
@middle.of.dinner
@goose.online
@no.really.last.one
@a.lamp
@under.the.sofa
@part.two.never
@the_long_one
@geoff.but.beige
@verified.duck
@just.the.marbles
@deleted.user.or.am.i
`);
export const LOADS = list(`
all we have to do is keep swimming, says the wifi
rickrolling the server
have you tried turning it off and on again
is it a pigeon
it did this yesterday too
blowing on the cartridge
trying the other cable
Gary's looking at it
Gary says give it a sec
jiggling the handle
warming up the electricity
asking nicely
unzipping the pixels
using the upstairs outlet
untangling
accepting terms in bulk
pretending to connect
buffering the skip button
turning off the porch cam for speed
looking busy
checking under the cushions
loading a smaller bar
sharpening corners
apologizing in advance
feeding the hamster
the hamster is on a break
hiring a second hamster
hamster dispute
putting it back where it was
`);
export const POLLS = [['should this poll exist?', 'it is too late'], ['tea or coffee?', 'both, in one cup'], ['is a hot dog a phone?', 'if you answer it'], ['what is behind you?', 'do not look'], ['best season?', 'salt'], ['do you read these?', 'no (reading it)'], ['pick a hand', 'the one with the phone'], ['when is bedtime?', 'it was'], ['who left the gate open?', 'steve'], ['which end is the front?', 'of what'], ['how many is too many?', 'one less'], ['is anybody there?', 'define anybody'], ['cat or dog?', 'the cat is typing'], ['was that a yes?', 'yes']];

// ---- more people in the clan ----
export const TALK = list(`
dave (47) | guys my wife wants to know if you're real
dave (47) | she says hi
linda | how do i send a picture of a check
linda | nvm he's here
greg from work | can you cover my shift saturday
greg from work | i'm literally at the beach
mom?? | did you eat
mom?? | your father wants to know what a clan is
new_guy | i think i sold my house
kevin4 | can someone lend me 40 walls
steve | anybody know about boats
steve | it's kinda low in the water
quiet_susan | i did the raid already, hope that's ok
your_dentist | you're 20 minutes late
dave (47) | walls are at 9. swing by after work if you want
dave (47) | anyone need a wall? measured from the wrong end
dave (47) | my wife is the leader of a rival clan. dinner is tense
kevin2 | kevin3 took my name
kevin3 | he had it first but i had it better
kevin4 | hi all
kevin2 | no
kevin3 | no
linda | is this the bank
linda | i pressed attack. i was looking for my photos
linda | i won?? who are these people
your_dentist | i can see you eating that
your_dentist | see you never, apparently
NumberLord | losses in preseason don't count
NumberLord | wait who decides when preseason ends?
user_48213 | i too have a dog in a yard
definitely_real_player | my birthday is june 1 like it says in the example
xX_number_Xx | this is my last message
xX_number_Xx | ok this one
greg from work | saw you online. saw you in the meeting too
greg from work | the report was due in the other village
mom?? | how do i make the capitals stop
mom?? | WHO IS KEVIN
mom?? | i have joined another clan. they eat dinner together
a normal human | passed the bicycle test. missed a bus
a normal human | which car do i click on
Sir Digits | hold the gate
Sir Digits | which gate
Sir Digits | i was holding a different gate
[name] | thank you for your purchase of [item]. sorry for your loss
last_seen_today | i was only here to turn off notifications
a catapult | throwing this out there
wall #14 | dave you spelled "defense" wrong
the_other_clan | wrong chat
the_other_clan | please ignore the map we just posted
quiet_susan | .
quiet_susan | sorry for shouting
a moderator | please keep it on topic
a moderator | does anyone know the topic
new_guy | what do i do
dave (47) | walls
new_guy | and then
dave (47) | walls
steve | hi from the boat
steve | how do you make it go
a goose | honk
linda | who invited the goose
a goose | linda
`).map(l => l.split(' | '));

// ---- while the fishing theme is on ----
export const SEA = { news: list(`
pineapple still off the market, tin next door has two bedrooms
stone head on the corner says he's moving, says it every year
boating school student fails again, that makes it a lot
instructor asks that everybody please pray for the lighthouse
burger place hiring, must bring own spatula
spatula goes missing, whole block questioned
crab sees a dime on the sidewalk, traffic backed up to the reef
jellyfish warning until 6
bus to the surface leaves the second you look away
campfire reported, fire department says that shouldn't work
secret recipe leaked, it's ketchup
nice weather at the beach we apparently have down here
man at tank says he likes to swim, was asked for his order
fish drowns, family has questions
lost: one leg. owner very loud about it
swim team accused of walking
local band asks if mayonnaise is an instrument, told no, told horseradish isn't either
weenie hut under new management
`), mutter: list(`
are you feeling it now, mr. krabs?
two thousand taps later
three hours later
a few moments later
one eternity later
so much time later that the old narrator got tired of waiting
my leg
i'm ready. i've been ready since 6
firmly grasp it
no, this is number
is this the button place or the other button place
f is for fingers that tap all day
what do you usually do when i'm gone? wait for you to tap
the number's not my wallet
i don't get paid enough for the bottom of the ocean
that's a 4/4 string ostinato in D minor, i think
ravioli ravioli, give me the numberoni
the inner workings of this button are an enigma
imagination, but it's a number
we should take the number and push it somewhere else
it's not just any boulder, it's a rock
moar
moisturized. unbothered. in the water
good soup
`), screen: list(`
i was at the bottom of the sea and all i got was reception
the wifi password's on the back of the turtle
your phone is wet
mom called from the surface
eleven missed calls from the lighthouse
the pineapple can has better signal than you
`), loads: list(`
one eternity later
toasting the buns
asking the magic shell
the magic shell says no
looking for the spatula
parallel parking the boat
the sky had a baby, one second
`) };
// Each theme has its own town, with its own news. Half of what is said while a theme is on comes from here.
// Under the number on the widget that is inside the game.
export const LOCAL = {
  dino: { car: 'ride', news: list(`
please board the ankylosaur from the end without the club
the salad bar's added a second floor for the long-necks
four more eggs have qualified for the carpool lane
the new family rate covers one nest up to the first crack
dig crew finds the rest of the animal on the back of the slab
the last six feet of the field trip are still in the crosswalk
the new fossil's on loan from the other half of the museum
we've moved the measuring tape to the outside of the jaws
the two tracks merge at the point where the smaller tracks stop
first prize for the longest tail will be awarded in the parking lot
the mud bath's closed until we can account for all the towels
survey crew revises estimate of herd size after rain erases return trip
`), mutter: list(`
can you hold the tape at the tip of the tail
that's the cast, the original's under the highway
i've got six left feet in this tray
how much of this skeleton is plaster
we'll need the wide lens for the group shot
i'm counting hips this time
if it's got a serial number, it's one of ours
we found the tooth before we found the bite
i thought you said the eggs were empty
is the saddle supposed to go over that plate
that's a thumbprint in the glue
i'd leave the brush in for scale
`), screen: list(`
allow 80 feet for a left turn
keep your tail inside the dotted line
dry feathers before weighing in
no hatching on the shoulder
low branches • lunch exit
claw sharpening while you wait
wet clay • sign with one foot
check overhead clearance before unfolding
return clubs at the far end
brake for the rest of the bus
shells only in the blue bin
two seats per frill
`), loads: list(`
brushing the sand out of the joints
matching the teeth to the sockets
checking the scale on the map
turning the slab over
putting the ribs in order
waiting for the plaster to set
`), pills: ["the reed's full at level N", "level N clear, pollen count zero"], hint: {
    beat: 'tap when the ring hits the rim', catch: 'drag to catch eggs, dodge the burrs',
    mine: 'push down to dig, tap for one swing', flap: 'tap to fly between the pillars',
    stack: 'tap to drop the next ledge', slice: 'swipe the fruit, skip the burr',
    pins: 'pull the pins for gold, keep lava out', merge: 'swipe to join equal stones',
    wheels: 'hold right to roll, left to stop', hole: 'drag the tar pit, start small',
    bridge: 'slide left for troops, right for barrels', pills: 'match four seeds, tap to turn',
    snake: 'swipe to steer toward the berries', fling: 'pull back and release the flyer',
    park: 'tap a ride to send it straight ahead', match: 'swap two to line up three snacks',
  } },
  fish: { car: 'boat', ...SEA, pills: ["the cooler's full on level N", "level N clear. puffers released"], hint: {"pills": "drag to move, tap to turn, swipe down. keep frozen",  flap: 'tap to swim', slice: 'swipe through the fish', park: 'tap a boat to send it straight ahead', bridge: 'slide to steer. mind the jellyfish' } },
  study: { car: 'slipper', news: list(`
library extends hours, everyone still leaves it till the last one
library moths eat through dictionary as far as "fabric"
cat asleep on keyboard, paper is now 40 pages of the letter g
girl by the window has been writing the same page since 2017
local radio's study mix interrupted by ad at triple volume
overdue book returned after 31 years, he hadn't finished it
rain expected on the window, not much anywhere else
cocoa stand charging extra for handles
grandpa's cardigan unravels at lunch, soup in every pocket
group project handed in, carlos did all of it
flash cards found in coat, answers visible through paper
the sock bus is running late, somebody pulled the thread
`), mutter: list(`
five more minutes and then i'll start for real
how do i unhighlight the whole page
beats to tap and be behind to
the test is on a chapter i've never met
i work better under pressure, says me, under pressure
is this going to be on the exam
i read that sentence nine times and it won
i'm color coding my notes instead of reading them
the tea went cold around chapter two
knit one, purl two, lost count at three
the cat has sat on my notes so that's me done
i brought four books home so they could see my room
`), screen: list(`
playlist: rain, but with drums
you've studied for 6 minutes. take a 40 minute break
your group chat is 3 people asking what the homework is
do not disturb, says the cat
`), loads: list(`
sharpening the pencil again
finding the page
rewinding the yarn
making tea first
moving the cat
`), pills: ["the pencil case won't zip. level N", "level N complete in pencil"], hint: {"pills": "drag to move, tap to turn, swipe down. no erasing", "park": "tap a slipper to send it toe first", "flap": "tap to flap. the headphones are off", "pins": "pull the pins. gold for the cat, no lava", "bridge": "slide to steer. mind the moths", "fling": "pull back and let the bird out"} },
  bit: { car: 'pad', news: list(`
princess fine, was at the other castle this whole time
plumber quotes four hours, arrives through the floor
shopkeeper buys sword for 5, sells same sword for 400
dragon sitting on entire economy, shopkeepers say
invaders move one step to the left, then down, city braced
hero smashes every pot in the house, family just watches
repair shop charges $12 to blow in cartridge
weekend rental includes three saved games all named AAA
level 4 is just level 1 but purple, players report
man falls down the same hole for a third time, blames the controller
second player handed the unplugged controller again
water level announced, nation groans
`), mutter: list(`
thank you, but the number is in another castle
press start to get to press start
insert coin, says a phone
blow on it, that always fixed it
i jumped. i pressed jump. everyone saw me press jump
one more life and then dinner
mom can't pause it, it's not that kind of game
it's super effective
the last boss is just the first one but bigger
up up down down, you know the rest
my little brother's guy is just standing there
you can't save here
`), screen: list(`
do not turn off the power while the light is on
your phone has 4 colors left
battery low. finish the level, she said ten minutes ago
player 2 has not joined since 1994
`), loads: list(`
blowing on the cartridge
loading world 1-1
waiting for player two
now you're playing with thumbs
`), pills: ["inventory full on level N", "stage N clear"], hint: {"pills": "drag to move, tap to turn, swipe down. do not mix potions", "park": "tap a controller. it goes where the cord isn't", "flap": "tap to flap. one life", "pins": "pull the pins. coins good, lava bad", "bridge": "slide to steer. here come the invaders", "hole": "drag anywhere. eat the small sprites first"} },
  biz: { car: 'chair', news: list(`
meeting on shorter meetings to run through lunch
printer on 3 is jammed, has been since we moved in
reply-all incident enters second day, someone in denmark asks to be removed
job requires 4 years of experience with 2-year-old app
fridge note escalates, now has bullet points
birthday cake in the kitchen, whose birthday not confirmed
hr asks whoever listed the copier as a dependent to come upstairs
department to vote on which shade of red means urgent
file named final_v2_REAL_final opened, it's the first one
the stapler on desk 9 is spoken for
parking spot reassigned to remote employee
team building day canceled by popular vote
`), mutter: list(`
per my last tap
just circling back on the number
sorry my headset's paired to the tv
i'll be out of office until i feel better about it
can everyone see my screen
you're on mute. no, now you're not. now you are
let's put a pin in it, there's a whole game for that
working hard or hardly tapping
sorry, i was talking to the other linda
i've got a hard stop at 3, so i'll be stopping hard
attachment this time, sorry
what's the expense code for pinball
`), screen: list(`
you have 1 meeting about meetings
password expires during today's presentation
47 unread. 46 are the same one
paper jam in tray 0
`), loads: list(`
per my last loading bar
waiting for sign-off from regional
turning it off and on again
the wizard will now guide you
finding the right cable
`), pills: ["the supply closet is full. level N", "level N delivered. here are the next ones"], hint: {"pills": "drag to move, tap to turn, swipe down. these are deadlines", "park": "tap a chair to roll it straight ahead", "flap": "tap to flap. it's only a memo", "pins": "pull the pins. gold is a bonus, lava is hr", "bridge": "slide to steer. they reply all by themselves", "hole": "drag anywhere. start with the small departments", "match": "swap two to line up three. use company supplies"} },
  synth: { car: 'wedge', news: list(`
video store closing in 1989 again
teen arrives at video store 6 minutes into late fee
hair spray shortage brings back hats
tape returned without being rewound, police have a sketch
sunset enters its ninth hour over the freeway
sax player seen on rooftop, alone, shirt open, in march
local band adds a third keyboard, nobody's told the drummer
phone booth found, line of people just want to look at it
mall announces a second arcade above the first arcade
robot wins dance contest on technicality
palm trees bent by keytar solo, city sends invoice
training montage finishes, man now slightly better at boxing
`), mutter: list(`
be kind, rewind
the night is young and so was i when this tape started
i wear them at night so i can
it was all practical effects back then
stay on the line, someone's using the internet
this one goes to eleven, the rest go to ten
i don't have your number, i've got everyone's number
call me on the beeper and i'll find a phone
that's a power ballad if you do it slower
the freeway, the wind, the neck pain
taped over your cousin's wedding, sorry, it was the finals
my hair needs its own seat belt
`), screen: list(`
the microwave and the VCR agree it's 12:00
your mixtape has reached the sad part
please hold the antenna like that. don't move
new message: "hang on i got the machine"
`), loads: list(`
rewinding
adjusting the tracking
flipping to side b
waiting for the solo to finish
warming up the tube
`), pills: ["that's all the batteries it takes. level N", "level N formatted"], hint: {"pills": "drag to move, tap to turn, swipe down. batteries not included", "park": "tap a wedge. it goes where the pointy end is", "flap": "tap to flap. the shades stay on", "pins": "pull the pins. gold good, lava's just the sunset", "bridge": "slide to steer. late fees incoming"} },
  drift: { car: 'car', news: list(`
man says it only needs one more part, wife lists the last nine
speed bump repaved after beating three hatchbacks
car meet ends early, everyone went to get noodles
pine air freshener enters its fourth year, still says new car
guy with spoiler on minivan asked to explain, does, for an hour
check engine light on, checked, still there
tow truck races flatbed, it's a tie, they're attached
gas station sushi now available at pump
dad backs in first try, neighbors come outside
crash dummy retires, says he never saw it coming
cones move six feet overnight, no crew has worked there since may
mechanic makes the noise back at the car, nods
`), mutter: list(`
cut the muffler off to save weight
she'll be ready saturday. he didn't say which one
i don't need directions, i need a corner
it was making that noise when i bought it
lost the race, won the parking lot
the stickers add five horsepower each
you hear that? no? good, it's meant to do that
i know a shortcut, it's longer but it's all turns
where's the drift pedal
i live my life one coupon at a time
hold my smoothie
that was $80 worth of tire
`), screen: list(`
parking expired. insert exact change
turn left back there by the cones
car stereo paired with a tow truck
make a u-turn when the video ends
`), loads: list(`
warming the tires
looking for the good parking spot
it does this when it's cold
waiting for green
swapping the plates
`), pills: ["toolbox won't shut. level N", "level N mopped up. don't drop a match"], hint: {"pills": "drag to move, tap to turn, swipe down. the drums are leaking", "park": "tap a car. it goes where the wing isn't", "flap": "tap to flap. helmet's on", "pins": "pull the pins. gold good, lava's bad for the paint", "bridge": "slide to steer. cones ahead", "hole": "drag anywhere. it's a pothole, start small"} },
  mini: { car: 'staff car', news: list(`
mayor's front finished, judges asked to approach from the front
club secretary measures every base, finds one oval, calls a meeting
village still has part number on the hill, no plans to file it off
tuft of grass glued to wrong boot, now both boots have grass
windmill placed second in windmills
cork shortage blamed on new mountain
local knight waits third week for left eye
parade seen from behind by accident, all of it gray
rinse cup and coffee cup swapped again, painter says it was fine
cavalry officer glued to horse, horse glued to table
paint club raises dues to cover one very small brush
castle recalled, box had two left walls
`), mutter: list(`
two thin coats. i did one thick one
you can't see it from the front so it doesn't count
i'll do the back when i do the rest of them
that's not a mistake, that's weathering
which cup did i just drink out of
eyes are easy if you only do one
i have forty of these at home, still in the box
hold your breath. okay. now don't breathe till tuesday
it looked better in gray
don't touch it, that's still wet
i dropped an elbow and the carpet has it
the box said ages eight and up. up to what
`), screen: list(`
sign-up sheet for the good lamp is full through march
missing: one elbow, gray, reward is a different elbow
today's class: rust. bring something you don't like
table 4, that's not water
`), loads: list(`
shaking the pot
waiting for the first coat to dry
clipping it off the frame
looking for the other half of the horse
thinning it down a little
`), pills: ["the rack's full and it's all still wet. level N", "level N came off with an old toothbrush"], hint: {"pills": "drag to move, tap to turn, swipe down. match the dried drips", "park": "tap a staff car. mind the wet doors", "flap": "tap to flap. he's glued to the feather", "pins": "pull the pins. gold good, lava's just orange paint", "bridge": "slide to steer. everyone needs a base", "hole": "drag anywhere. it's a base cutter, sort of", "match": "swap two to line up three shields"} },
  rave: { car: 'bumper', news: list(`
dj says one more song, sun comes up during it
man loses friends by the speaker, makes nine new ones, loses those
portable toilet line now has its own dj
bucket hat found, owner described as wearing a bucket hat
bass felt two towns over, cows into it
drop delayed, crowd told to keep their hands where they are
tent collapses at 4 am, residents say it was louder before
noodle truck named best act of the weekend
duck float blocks main road, duck has right of way
second flag erected to help locate meeting flag
earplugs handed out, everybody says what
glow sticks still going in the lost and found, 11 days later
`), mutter: list(`
is this the same song
i've been looking for steve since friday
how long can a song be all intro
hydrate, then tap
my watch says i walked 31 miles in a square
who's got the tent poles
i've got a shoe if anyone's missing a left
what? no, i said i like your hat
we'll meet at the flag, he said, about a field of flags
one more and then noodles
i know the dj. well, i know which one he is
the floor's sticky, that's how you know it's working
`), screen: list(`
no signal. forty thousand of you, one tower
your last photo is of the ground, for six minutes
battery 4%. friends found: 0
someone called steve is trying to share a location
`), loads: list(`
building up
still building up
finding steve
what if it dropped here
in line for noodles
`), pills: ["coat check full on level N", "level N cleared. bring on the headliner"], hint: {"pills": "drag to move, tap to turn, swipe down. snap to activate", "park": "tap a bumper car to send it straight ahead", "flap": "tap to flap. hat stays on", "pins": "pull the pins. gold good, lava's the main stage", "bridge": "slide to steer. they won't stop smiling", "hole": "drag anywhere. somebody dug it for the tent"} },
  art: { car: 'dog', news: list(`
banana sold for six million, buyer eats it, sells the tape
visitor admires fire extinguisher for twenty minutes, buys the postcard
child says he could've done that, gallery offers him a show
guard estimates 8,000 visitors have asked if the bench is art
gallery replaces life-size statue with one that fits in elevator
gift shop named most popular room again
artist says it's about loss, he lost the other half of it
painting hung upside down since 1961, looks better
wet paint sign wins top prize
man steps back to see the whole thing, joins the pottery exhibit
soup can opened, it was soup
critic gives bench five stars
`), mutter: list(`
what does it make you feel. tired. good, write that down
it's untitled. that's the title
i could've done that, but i didn't, and that's six million
please don't lick the exhibits
i used that glue in kindergarten
the eyes follow you. so does the guard
grant ran out about six feet into the mural
i preferred his early number
you have to see it in person, says everyone who parked
stand further back. more. now you're in the cafe
the frame was more expensive
it's about capitalism, exit through the gift shop
`), screen: list(`
flash photos available at the exit for $18
your phone (2026) on loan from the bank
audio guide's still on the horse and i'm past ceramics
the museum closes in ten minutes. so walk faster at things
`), loads: list(`
stepping back to look at it
nodding slowly
waiting for the paint
hanging it straight. no, left. your left
pricing it
`), pills: ["the gallery's at capacity. level N", "level N sold to the highest bidder"], hint: {"pills": "drag to move, tap to turn, swipe down. win over the critics", "park": "tap a balloon dog. please don't pop it", "flap": "tap to flap. it symbolizes flapping", "pins": "pull the pins. gold good, lava is a statement", "bridge": "slide to steer. the work is confronting", "hole": "drag anywhere. the hole is the artwork", "match": "swap two to line up three. it's called composition"} },
};
export const count = () => [...Object.values(LOCAL).flatMap(({ hint, car, pills, ...l }) => Object.values(l)), NEWS, ABOUT, MUTTER, ...Object.values(ASIDE), ...Object.values(EDGE), [...new Set([...TAGS, ...STAFF])], TERMS, CARRIER, SCREEN, CASE, FOOT, COMMENTS, HANDLES, LOADS, POLLS, TALK].reduce((n, l) => n + l.length, 0);
