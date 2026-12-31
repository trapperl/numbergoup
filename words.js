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
quality over quantity? I don't even know the meaning of that first word
sort of jank. might be fine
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
area thumb "tired but happy"
local button pressed, does not press charges
scientists discover second thing to do, look away
study finds
study finds study was easy to find
man closes app, opens it again, finds it as he left it
nation's laundry still in machine
poll: most people were in the middle of something
your dinner is ready. it has been ready
expert warns of "Tuesday"
sleep announces it will try again tomorrow
weather: indoors
weather tonight: blue light, with a chance of one more
traffic is heavy on the way to the kitchen
missing: one afternoon. last seen around lunch
found: a second afternoon. owner must describe it
lost dog finds self
for sale: attention span, hardly used
for sale: parachute, used once, never opened
wanted: somebody to read the terms. must like sitting
wanted: hobby. no time wasters. actually, yes
swap: my evening for yours
free to a good home: 41 open tabs
correction: yesterday we said tomorrow. that was today
correction: the earlier correction was right
apology: we are sorry you feel that way
obituary: the plan you had for today
sport: thumb beats index finger, extra time
sport: nil nil. both sides went home to play this
chess grandmaster loses to pigeon, pigeon knocks over pieces and leaves
travel: the sofa is lovely this time of year
travel: delays in getting up, due to sitting
fashion: pajamas are in. so are you
food: critics call toast "warm"
food: cereal confirmed as dinner
science: water still wet, funding renewed
science: moon found where it was left
health: remember to blink
health: your neck is not supposed to do that
health: that noise was your back
finance: money can be exchanged for goods
finance: piggy bank refuses to comment, is a pig
crime: somebody took a second and never gave it back
crime: police seek man of average description
court: judge finds button not guilty, presses it
politics: meeting agrees to meet
politics: both sides claim the middle
education: today's word is "again"
education: pop quiz on friday. it will pop
arts: silent film criticized for its dialogue
arts: painting of a pipe is asked to leave
arts: sequel announced to thing that ended perfectly
music: song stuck in head now paying rent
music: drummer locks keys in car, takes an hour to get bassist out
technology: printer senses fear
technology: update ready. you will not notice. it will tell you
technology: password must contain a beginning, a middle and an end
technology: phone at 3% since the invention of phones
technology: have you tried turning it off and leaving it off
technology: cloud is somebody else's computer, says somebody else
nature: bees fine without you
nature: outside reports no visitors
nature: tree falls in forest. nobody was there, they were here
nature: ducks "up to something"
nature: snail completes journey, forgets why
nature: a goose has your number
horoscope: you will meet a tall dark loading screen
horoscope: mercury is in the garage
horoscope: avoid decisions. you are doing well so far
horoscope: a stranger will ask you to rate them
horoscope: the stars are busy. please hold
horoscope: you will soon put this down. just kidding
horoscope: scorpio. sorry
your call is important to us. it is our favorite song
you are caller nine. please become caller ten
this message will repeat
this message will repeat
that message is over
the following was recorded in front of a live audience
the live audience has gone home
no animals were consulted
a word from our sponsor: "hello"
brought to you by the letter u. it is up from here
brought to you by nobody. we asked everybody
buy one, get one
buy none, get none free
everything must go. where is up to it
closing down sale, now in its thirtieth year
grand reopening of the door
batteries not included. neither are you
as seen on this
contents may have settled during shipping. well done, contents
for best results, have different expectations
serving suggestion only
not to scale. nothing is
do not try this at home. go to somebody else's
we have updated our privacy policy. we saw you not read it
we miss you. turn around
your free trial of the free version has ended
this ticker is also a job. it has a family
the ticker would like a day off
the ticker has been going since before you arrived
you read the ticker. nobody reads the ticker
hello to the one person reading the ticker
the ticker knows you are supposed to be watching the game
meanwhile, elsewhere, people
unrelated: spoons
related: forks
in other news, there is other news
no news is good news. here is the good news:
the end is near. it is just after this
to be continued. to be honest
page 2 of this story has been eaten
this story is developing. give it some privacy
sources say. that is all they do
an anonymous source is steve
steve denies it
steve has been let go
steve is doing fine now, he has a boat
boat found. no sign of steve
steve was in the kitchen
opinion: opinions
opinion: there should be fewer of these
letters: dear sir, i am writing
letters: "k". yours, a reader
letters: why, oh why
puzzle: what has four legs and is late. your table
crossword, 3 down: help
crossword, 7 across: a long time (this)
on this day in history, people also thought it was today
this week in time: it went
fact: you can hear this in your own voice
fact: you are now sitting manually
fact: your tongue does not have a comfortable place to be
fact: the average person is somebody else
fact: a group of phones is called a dinner
fact: octopuses have three hearts and no apps
fact: this one is not true
fact: that one was
fact: honey never spoils. neither does this. it was never fresh
reminder: you came in here for something
reminder: the thing. you know. the thing
reminder: drink water. it has been drinking you
reminder: remember the reminder
your parcel is one stop away. it lives there now
your parcel was left with a neighbor. the neighbor was left with a parcel
the wifi password is written on the bottom of the wifi
your seat is now your shape
the other line is moving faster
that was not your stop. this is not your stop
mind the gap. the gap minds you
please stand clear of the closing hours
elevator out of order. stairs also considering it
lost property: one sock. it has moved on
lost property: the property itself
now hiring: yes
now showing: signs of wear
new study links two things
wet floor insists it is just crying
cat asked to rate box: "box"
dog reviews ball: "again"
goldfish reviews castle: "oh, a castle"
goldfish reviews castle: "oh, a castle"
horse walks into bar. bar raised for next horse
ghost admits it only came back for the charger
time flies. fruit also flies. fruit flies
clock repairman says he has the time
baker quits, did not need the dough
magician turns into side street
invisible man cannot be seen for comment
mirror reflects on its career
wall and floor in dispute, skirting board steps in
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
belt arrested for holding up trousers
origami club folds
velcro: what a rip off
helium closes high
elevator business has its ups
yoga studio on a stretch, will be flexible about it
invisible ink sales: hard to tell
mushroom invited to party, is a fun guy, stays until five
candle quits at both ends
broken pencil calls it pointless
bakery burglary: thieves took the biscuit
fire at the thermometer works. it could not have been hotter
quiet carriage quietly furious
`);
// The same, but it has been keeping an eye on you. `d` is what it knows.
export const ABOUT = [
  d => `you have been here ${d.time}. it felt like a minute`, d => `${d.time}. in that time a snail could have reached you`, d => `it is ${d.clock}. just so you know`, d => `it is ${d.day}. all day`, d => `${d.taps} taps. your thumb would like a word`,
  d => `your thumb has walked about ${d.walk}. it did not get anywhere`, d => `things bought: ${d.things}. things needed: 0`, d => `${d.game} players are talking about ${d.game}. somebody should stop them`, d => `if you liked ${d.game}, you are still here`, d => `now trending: ${d.game}, your ${d.game}, only your ${d.game}`,
  d => `person plays ${d.game} on ${d.day}, survives`, d => `${d.day}'s forecast: ${d.game}, clearing later. it will not clear later`, d => `at ${d.clock} everybody else was doing something. so were you, technically`, d => `witnesses saw you playing ${d.game}`, d => `your ${d.day} self would like to speak to your ${d.day} evening self`,
  d => `${d.taps} taps and not one of them was knocking`, d => `you own ${d.things} things. they own ${d.time} of you`, d => `the clock says ${d.clock}. the clock is not angry, just disappointed`,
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
switch thumbs, you're gonna get a thing
did you ever text them back
you left the garage open i think
i'd stop at a round number but that's me
your screen's kinda greasy
wasn't there laundry
ok but watch this next one
you hold your phone weird
my cousin got way higher than this
you're doing that thing with your tongue
you said five minutes and i believed you
if anybody asks, you're checking email
you've got the volume up, right
don't tell your chiropractor
i lost count around six
you should see the guy before you
hang on, my phone's ringing
you want anything while i'm up
this is fine
take your time. somebody has to
go on
you were going to do something
nobody is keeping score. well
do you hear that? me neither
you can look up now. or not
is it warm in here or is it the phone
that one was good
there is no wrong way to do this. there is barely a way
you are doing it
the other game is wondering where you are
one more. then one more
what were we doing
do not mind me
i am just a line of text
i have been a line of text for a long time
it is quiet up here
the button never calls
somebody should water something
blink
sit up a bit. that is better
your other hand is bored
the kettle has finished
we should do this more often. than what
if this were a job you would complain
hold on. no, carry on
i forgot what i was going to say
i was going to say something helpful
i am in your peripheral vision
you do not have to read all of these
there are more. there are so many more
that was a different one, was it not
i am paid by the word
word
this space for rent
this space has been rented
the previous line was better
the next line is better
see
they are all like this
we ran out of room for a good one
insert joke here
this line has been removed for your safety
i peaked three lines ago
a small round of applause
the applause was a recording
almost
not long now. for what, i could not say
you blinked. it was a good one too
you are somebody's screen time
if found, return to the button
please hold. i mean the phone
a watched number never boils
the early thumb gets the worm. nobody asked the worm
measure twice, tap forever
rome was not built in a day. they were on their phones
a tap in the hand
all work and no play. where did you find work
that is what she said. she was talking about something else
you miss every shot you do not take, and some that you do
tomorrow is another button
i think, therefore i am a line of text
to tap or not to tap. that was never the question
`);
export const ASIDE = Object.fromEntries(Object.entries({
  tap: `you can hit it harder than that
my nephew's really good at this
did it just get bigger
try doing it with your nose
don't let it get in your head
the button does not mind
it has never once pressed back
think of the button. it is thinking of you
you have found the spot
that is the whole game. it is all like this
it is round so that it has nowhere to hide
other buttons do things
somewhere there is a wire. it goes nowhere
there is nothing behind the button. we looked
your finger knows the way`,
  beat: `drummer's mom is getting him at nine so let's go
these guys played my cousin's wedding
who brought a cowbell
the guy next door is banging on the wall, kind of on time
they only know the one song so make it last
the drummer is a spreadsheet
nobody is dancing. that is not your fault
play the hits. do not hit the plays
the keytar is under the stairs
your neighbors know this one now
this one goes out to nobody in particular
the band would like to be paid in circles
it is not the notes. it is the notes you missed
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
please update your out of office. you are in the office
going forward, please stop going forward
friday is a state of mind. it is not your state
the plant is plastic. it has been promoted
your lunch had a name on it. so does the thief`,
  mine: `you called before you dug, right?
my uncle had a drill like this. ask him about the garage
found somebody's retainer
if you hit a pipe just walk away
smells like a basement down here
the dog did half of this already
hole sweet hole
nobody has asked what you will do with the hole
the rocks were here first
dig in. it is getting cold
it is what is on the inside that is heavier
the canary has gone part time
you are the deepest person in the room
bedrock is just a rock with ambition
you left the light on up there
soil yourself`,
  flap: `who puts a bush up there
my kid got 40 on this and he's six
keep your elbows in
that one was on me, sorry
ok this next one's tight
the bushes have right of way
somebody has to get on a ladder and trim these
flying is just falling with ideas
gravity sends its regards
the gardener has given up
you were a button this morning
do not look down. do not look up. the gap is in the middle
birds make this look easy. birds have practiced
that bush came out of nowhere. it came from the right
wings by a company that also makes chairs`,
  stack: `inspector's coming Thursday, everybody act normal
does that look straight to you
it's within an inch, send it
my guy can do drywall Friday
who has the level
if it leans toward the bank we're fine
the tenants would like to know about the wobble
nobody lives above the wobble
the lift stops at every opinion
architects hate this. and you
it is leaning into it
the penthouse is wherever you stop
planning permission is still in the post
the ground floor misses you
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
a knife, a dream, a sticky floor
lemon: aid
five a day. this is a tuesday's worth in a second`,
  pins: `dude just move over
i'd have pulled the other one
he's been standing there with his arms out all day
who built this, my brother in law?
try not to cook him this time
the king could simply stand up
there is a door. he has not noticed
why is the lava in the house
nobody designs a house like this. somebody designed a house like this
the treasure is from a previous king
he has been in there since the advert
in the advert you lose on purpose
wrong pin. or was it. it was
the king has a cousin in the next game
pull yourself together. then pull the pin`,
  merge: `that's gonna be a problem later
i would've gone left
you had it and then you got cute
just need one more 8, isn't that always how it goes
my aunt plays this in church
beige is a feeling
the tiles go home at night and are all the same size
do not look at the corner. it can feel you looking
this is accounting with a swipe
one of these tiles is not like the others. it soon will be
nobody has ever stopped at the goal
there was a plan. it was in the corner
together they are more. apart they are in the way
it is all adding up, unfortunately
shuffle quietly. the big one is asleep`,
  clans: `the archers want Friday off
who left the gate open again
that wall was like that when we got here
dave's got a coupon for cannons
somebody go wake up the giant
dave is still talking about his walls
the troops have asked what the war is about
every builder is having lunch. it is always lunch
your village was twinned with a car park
they knocked. with cannons
a wall is a door with commitment issues
the hall would like to be a town. one day
nobody in the clan has met. it is going well
you can pay to finish early, like most things
peace was considered, briefly, on a wednesday`,
  hole: `there goes the Hendersons' car
watch it, that's a rental
did you just eat a mailbox, that's federal
the bench was dedicated to a guy
city says they'll have a cone out by Monday
a hole is a thing made of not
the bench had plans
the town has asked for a smaller hole
it is what it eats
the hole is half full
you cannot fill a hole with things. you are trying though
property prices are falling. in
the lamp post saw everything
insurance calls this an act of you
where does it go? we do not ask the hole`,
  bridge: `left. no. yeah, left
that guy in the back isn't even shooting
half these guys came for the lunch
we should've taken the ferry
i can't do times tables with you yelling
nobody has asked what is on the other side
the gate said more. so you went through the gate
the bridge is very long. the river is very small
the monsters just wanted to cross
in the advert there is a crying woman. we do not know why
the left gate was better. it is always the left gate
they signed up for the uniform
troop morale: there is no word for it
somebody built these numbers and stood them in the road
the engineer says it holds nine. good luck`,
  pills: `have you been taking these with food
insurance only covers the blue ones
say ahh
the waiting room has one magazine and it's about boats
you should really finish the whole bottle
take two of these and match me in the morning
the germs have a waiting room as well
read the leaflet. it is mostly folding
the doctor is not that kind of doctor
side effects include sides
shake well. now put the bottle down
laughter is the second best medicine. this is third
the germs are dancing. nobody has told them
keep out of reach of children. and of the doctor
half red, half blue, fully qualified`,
  blocks: `if i see one more S
put it on its side. no, the other side
this is me packing the car for vacation
that'd fit if you'd listened to me
long one's coming, i can feel it
the long one is stuck in traffic
the square one is doing its best
you left a gap. everybody saw the gap
it disappears when it is perfect. do not read into that
your errors pile up. your achievements vanish
nobody ordered the zigzag
that one also comes facing the wrong way
moving house has never been like this. it has always been like this
the long one was right behind this one, honestly
fits like a glove. a glove made of corners`,
  snake: `my dad's record on this was 212 and we heard about it
you're gonna hit yourself
the battery's still at two bars
turn turn turn turn
i used to play this under the desk in math
you are your own worst wall
the tail does not know where the head is going. neither does the head
batteries lasted a week then. so did we
there is nothing outside the edge. there is a shirt pocket
it is not a snake. it is a queue
dinner has been one dot since the start
ringtone sold separately
you grew. that is the problem
turn left. trust me. do not trust me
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
nobody packed a parachute. they are birds
structural engineers hate this one
pigs cannot fly. birds, briefly
the plank had a family. of planks
aim for the bit that looks smug
it was a lovely tower. it was somebody's kitchen`,
  park: `come on back, come on back, whoa
don't look at me, i took the bus
that wagon's been here since Easter
you've got like a foot on this side
the guy in the van is eating a whole rotisserie chicken
everyone here is late
the blue car has been here since the opening
nobody indicates
the exit was moved. the sign was not
the bus is not even a customer
two spaces, one car, no shame
the ticket machine only takes regret
that scratch was there. it was all there
the attendant is on lunch. it is a long lunch
somebody has left a note. it says "ok"`,
  pinball: `it's all in the hips
my uncle could do this for two hours on one quarter
you gotta hold it, then flip it
don't put your drink on the glass
that light means something, nobody's ever found out what
the guy who fixes these only comes on Tuesdays
there's a kid behind you with his quarter up
it's supposed to stick like that
you've got gum on the left button now
nobody reads the instructions, they're under the ball
I had one of these in the basement till the divorce
the bumper in the back's a little asleep, hit it hard
yeah it does that
so you just let it go right down the middle, ok`,
  wheels: `did you sign the thing
that's not where the brakes go
put it on ice. no, the arm
the piano was here first
you can walk that off, use the other one
my cousin did this at the Kroger on Fifth
who's leaving all these rakes
the doctor says he's got a drawer full of yours
does it hurt when you do that? then yeah
they're gonna ask if you were wearing a helmet
it pulls to the left. everything on it pulls to the left
you were doing so good right up to the ground
we're putting your name on that hole
that was somebody's good piano`,
  go: `the green one owes me gas money
they got banned from the bowling alley
no moshing by the snack table
their van's been towed twice this week
sounds better from the parking lot
the bassist is having a quiet word
it is all about the gaps. ask any dentist
rock of ages: about four billion
the collar is for posture
nobody told the drummer they were surrounded
this venue used to be a chessboard
the hair is load bearing
that riff was three notes and a grudge
rolling stones gather no hair
they were cool before they were rocks`,
  match: `save me a red one
these are the same ones from the bank
don't fill up, we're eating at 5
there's one stuck to your sleeve
my dentist drives a boat because of this game
the sweets are not for eating
three is company. four explodes
the jelly has a law degree
your teeth can hear this
no lives were lost. they are sold separately
divine. juicy. adequate
the candy would like to speak to whoever keeps moving it
sugar is a feeling and then a different feeling
one move left. it is not that one
it matched itself. you just stood there`,
}).map(([k, t]) => [k, list(t)]));

// ---- printed up the edges of the screen, like the side of a box ----
export const EDGE = Object.fromEntries(Object.entries({
  tap: `BUTTON, ROUND, ONE · THIS WAY UP · AND THIS WAY
PRESS HERE · NOT HERE · THERE YOU GO
MODEL B · SEE ALSO: MODEL A, THE SAME BUT EARLIER
TESTED ON THUMBS · THE THUMBS WERE FINE
MAY CONTAIN CRUMBS · MAY BE CRUMBS
WARRANTY VOID IF PRESSED
IF THIS LABEL IS MISSING, PLEASE READ THE LABEL
CHOCOLATE IS LOAD BEARING`,
  beat: `SIDE A · THE OTHER SIDE IS ALSO SIDE A
STEREO · WHERE AVAILABLE · IT IS NOT
BE KIND, REWIND · REWIND, BE KIND
DO NOT TOUCH THE GRID · THE GRID IS WET
TRACKING ▪▪▪▪▪▫▫ ADJUST YOUR MEMORIES
PLAY LOUD · OR QUIETLY · WE CANNOT CHECK
SYNTHESIZED IN THE EIGHTIES FROM REAL EIGHTIES
THIS SUNSET DOES NOT SET`,
  catch: `FORM 27B · SEE FORM 27A · THERE IS NO FORM 27A
THIS CELL IS WATCHING ITS FIGURE
DO NOT FEED THE PRINTER
PAGE 1 OF · CONTINUED ON PAGE 1
CONFIDENTIAL · LEFT ON THE TRAIN
SAVED AS FINAL_FINAL_2_USE_THIS_ONE
BLAME COPIED TO CLIPBOARD
WORKS ON MY MACHINE`,
  mine: `DOWN ↓ · ALSO DOWN ↓ · YOU GET IT ↓
HARD HATS MUST BE WORN · THIS ONE IS VERY WORN
CAUTION: FALLING PRICES
YOU ARE HERE · NOW YOU ARE HERE
SEAM: SEEMS FINE
THIS ROCK INTENTIONALLY LEFT BLANK
IN CASE OF EMERGENCY, DIG UP
GEOLOGY ROCKS · GEOGRAPHY IS WHERE IT IS AT`,
  flap: `BUSH A · NO RELATION TO BUSH B
NO STANDING · NO PERCHING · NO LOITERING IN THE GAP
MIND YOUR HEAD · AND THE REST OF YOU
THIS BUSH IS NOT CONNECTED TO ANYTHING
WINGS ARE DECORATIVE
FLIGHT TIME: BRIEF
YOUR NEAREST EXIT IS BEHIND YOU, AND A BUSH
CABIN CREW, DOORS TO WHATEVER`,
  stack: `FLOOR PLAN: FLOOR, THEN FLOOR
MAXIMUM OCCUPANCY: OPTIMISTIC
STRUCTURALLY, LET US NOT TALK ABOUT IT
SEA VIEW · SEE VIEW · SEE? VIEW
CLOUDS AT EYE LEVEL · LEVEL AT CLOUD LEVEL
ARTIST'S IMPRESSION · THE ARTIST WAS NOT IMPRESSED
SCAFFOLDING BY A FRIEND
STAIRS CLOSED · PLEASE USE THE EDGE`,
  slice: `KEEP REFRIGERATED · OR AT LEAST IN ONE PIECE
RIPE AND READY · NOW LESS SO
ORGANIC · WAS ORGANIC · IS JUICE
SHARP SIDE TOWARDS FRUIT
NOT A TOY · NOT A FRUIT · NOT A BOMB (CHECK)
PEEL HERE →
WASH BEFORE EATING · DUCK BEFORE WASHING
BEST BEFORE: YOU GOT HERE`,
  pins: `LOAD BEARING PIN · DO NOT PULL · GO ON THEN
LAVA IS HOT · GOLD IS HEAVY · HE IS NEITHER
RESCUE TIME MAY VARY
DOOR SOLD SEPARATELY
ACTUAL GAMEPLAY · WE CHECKED TWICE
LANDSCAPING BY THE SAME PEOPLE AS THE BUSHES
IN CASE OF LAVA, LEAVE
CASTLE RATED: E, FOR ENERGY`,
  merge: `COLOR: OATMEAL · ALSO: BISCUIT · ALSO: SAND
BEIGE 1 OF 14
SLIDES BOTH WAYS · REGRETS IN ONE
KEEP BIG ONES IN THE CORNER · THEY KNOW WHAT THEY DID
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
CONTENTS: BENCH, BENCH, HYDRANT, REGRET
HOLE IN PROGRESS
FITS MOST TOWNS
DEPTH: YES
TOWN TWINNED WITH A LARGER HOLE
IF YOU CAN READ THIS YOU ARE TOO CLOSE`,
  bridge: `WEIGHT LIMIT: HOPE
GATES MAY DIVIDE YOU · IN A MATHEMATICAL WAY
KEEP LEFT · UNLESS RIGHT IS BETTER
NO FISHING
RECRUITS WANTED · RECRUITS FOUND · RECRUITS LOST
THE OTHER SIDE →→→ (ANY MINUTE)
TOLL: EVERYBODY
SKIPPABLE AFTER NEVER`,
  pills: `TWICE DAILY · OR DAILY TWICE
MAY CAUSE COLORS
CHILDPROOF · ADULTPROOF · THE CAT CAN DO IT
ACTIVE INGREDIENT: SITTING STILL
IF SYMPTOMS PERSIST, ADMIRE THEM
DOCTOR'S HANDWRITING: ~~~~~~
DO NOT OPERATE HEAVY MACHINERY · THIS IS LIGHT MACHINERY
SHAKE THE BOTTLE, NOT THE PHONE`,
  blocks: `THIS END UP · NO, ROTATE IT
LONG ONE: OUT FOR DELIVERY
STACK NEATLY · VANISH QUIETLY
HANDLE WITH CARE · DROP FROM GREAT HEIGHT
FLAT PACK · ONE PIECE LEFT OVER
GAP IN ROW 3 · WE ARE NOT ANGRY
FOLK MUSIC MAY OCCUR
CORNERS: 4 · FEELINGS ABOUT CORNERS: MANY`,
  snake: `SIGNAL ▂▄▆ · NO ONE TO CALL
LCD · LIQUID CRYSTAL DINNER
KEYPAD LOCKED · PRESS * TO REMEMBER
1 NEW MESSAGE: "WHERE R U"
160 CHARACTERS MAX · ONE OF THEM IS A SNAKE
DROPPED ONCE · THE FLOOR WAS REPLACED
BACKLIGHT: GREEN · EVERYTHING: GREEN
NO SIM · NO SALAD`,
  fling: `BIRD, SINGLE USE
OBJECTS IN SLING ARE CLOSER TO ANGRY
PIG PROPERTY · KEEP OFF · PLEASE
ELASTIC, FANTASTIC
CLEARED FOR TAKE OFF · NOTHING WAS SAID ABOUT LANDING
BUILDING CODE: ____
RETURN BIRD TO SENDER
FEATHERWEIGHT DIVISION`,
  park: `MAX STAY: LONGER THAN YOU THINK
COMPACT CARS ONLY · AND ONE BUS
VEHICLES LEFT AT OWNER'S LEFT
LEVEL 3 · OR WAS IT 4
PAY HERE · PAY THERE · YOU WILL PAY
YOU PARKED IN THE GREEN ZONE. THEY ARE ALL GREEN
EXIT ← · EXIT → · GOOD LUCK
HEIGHT LIMIT: LOW · STANDARDS: ALSO`,
  pinball: `1 PLAY 25¢ · 1 PLAY 25¢ · THE SIGN IS ALSO 25¢
NO DRINKS ON THE GLASS · THAT MEANS YOU, DALE
SPECIAL WHEN LIT · NOTHING'S LIT
MADE IN CHICAGO · DROPPED IN TOLEDO
SHOOT AGAIN · OR DON'T
OUT OF ORDER (LEFT SIDE ONLY)
DO NOT TILT · DO NOT LEAN · DO NOT ASK
HIGH SCORE: MOM`,
  wheels: `RETURN CARTS TO CORRAL
NOT A STREET VEHICLE · NOT REALLY A VEHICLE
THIS SPACE FOR DOCTOR'S NOTES
WET FLOOR · DRY FLOOR · NO FLOOR
IN CASE OF PIANO, LOOK DOWN
KEEP ARMS AND LEGS · JUST IN GENERAL
POLICY NUMBER: 9999999 · GOING UP
LAST INSPECTED: BY YOU, JUST NOW`,
  go: `NO STAGE DIVING FROM THE CORNER
DOORS: 7 · BAND: 9 · SORRY: 11
THIS SPACE RESERVED · THIS SPACE SURROUNDED
SPIKES: REAL · ANGER: ALSO REAL, THEN A NAP
GUEST LIST: YOU +0
SMASHED GUITARS MUST BE RETURNED
EARPLUGS AVAILABLE · WHAT · EARPLUGS
SOUNDCHECK: ROCK SOLID
  `,
  match: `SUGAR: SOME · SUGAR: MORE
UNWRAP BEFORE LIFTING
MAY CONTAIN NUTS · THE NUTS ARE FROM MARKETING
OUT OF LIVES? TRY LIVING
100% OF YOUR DAILY SOMETHING
COLOR IS A FLAVOR
CHEW SLOWLY · SWIPE QUICKLY
DENTISTS HATE THIS · DENTISTS FUND THIS`,
}).map(([k, t]) => [k, list(t)]));

// ---- on the tags in the shops, one to a thing, dealt again every visit ----
export const TAGS = list(`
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
returned twice. not its fault
staff pick. the staff is one man
ask about our other ones. there are none
last one, says the sign, every day
customers also bought regret
handmade by a machine called hans
slightly foxed. the fox has been spoken to
allow six weeks to notice
do not store near other purchases, they talk
tested in a room
dry clean only, if at all
fell off the back of a better shop
looks bigger at home
you break it, it was like that
as recommended by the person selling it
instructions in a language you nearly know
some assembly. some disassembly. some crying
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
keep the receipt. keep it safe. frame it
do not tell the others what you paid
in stock, in shock
imported from the next aisle
exported back
wipe with a damp opinion
batteries included, but not in the price, or the box
goes with everything you do not have
this side towards customer
please do not lick
somebody licked it
guaranteed until the door
no returns. no beginnings, either
limited edition, unlimited copies
vintage, as of this morning
pre-loved, post-liked
was behind the counter for a reason
mild, for its age
not as described, but nicely described
do not press the button on the back. there is no button on the back
hold for three seconds. good. nothing
the manual is a drawing of a man shrugging
made from 40% recycled ideas
as advertised, where you were not looking
two for the price of three
this tag costs extra
tag not included
remove tag before use. then you will never know
the other tag had the warning on it
serving size: all of it
you had one of these as a child. you did not
stackable, regrettable
quiet setting: loud
may be smaller than the feeling
eats batteries. literally. supervise it
now with a hole for hanging
award pending
award denied
rated by nine in ten. we lost the tenth
improves with neglect
this one winked
hums at night
arrives before you ordered it
do not google it
please return to shelf in same mood
"nice". a customer
"it came in a box". another customer
"my husband found it. now he is happy and i am alone"
"3 stars bc the box was wet"
"arrived. so did winter"
"got this for my brother in law, he hasn't said anything"
"it does what it says. it does not say much"
"smaller than my last one, and my last one was imaginary"
"i showed it to the dog. the dog left"
"would buy again. did. cannot stop"
manager's special. he is very special
priced to move. it has not moved
moved once, when nobody was looking
goes off in march
stock photo. actual item is also a stock photo
approved by a board. of wood
soft launch. firm landing
the good kind
the other kind
shown here twice its usual importance
packed by number 7. number 7 is no longer with us
packed by number 8. be careful
ages 3 to 3 and a half
wear eye protection near the price
all sales are final, like autumn
half off. the other half is on
not haunted (anymore)
not haunted (yet)
do not shake. it is shaking already
free gift with purchase. the gift is the purchase
seen through a window by a duke
buying this supports the shelf
as light as something heavier
matching set of one
unlock its full potential by lowering yours
contains real pieces of itself
smells like a new car. a small, sad car
sold as seen. please stop seeing it
discontinued, then continued out of spite
best kept in the drawer. you know the drawer
allergy advice: do not have one
has been in a film. as a chair
the cheaper one is sold out. it was always sold out
yes, that is the price. we checked. we laughed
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
the shop accepts no responsibility. it was offered some once and did not like it.
all prices include tax, and in some cases are entirely tax.
"free" is a registered trademark and does not mean anything.
goods may differ from pictures. pictures may differ from each other. we may differ.
in the event of a dispute, both parties will go quiet and look at their phones.
no purchase necessary. no purchase has ever been necessary.
void where prohibited, prohibited where void, avoid where possible.
items left in the basket overnight will have formed opinions.
the word "limited" is used without limit.
your statutory rights are not affected. they are just a bit sad.
please ask before touching the assistant. there is no assistant.
we reserve the right to reserve the right to a table for two.
offer ends when you stop looking at it.
refunds are given in the form of a thoughtful nod.
small print may contain smaller print. ·····
if you can read this you do not need glasses. if you cannot, you will not know that.
the customer is always right there.
complaints should be written on the back of a very large banknote.
this establishment is monitored by a drawing of a camera.
delivery is free. leaving is extra.
nothing in this paragraph is legally binding, apart from one word, and we will not say which.
smart casual. no trainers. no trainees.
the management is a cat. the cat is in a meeting.
we value your privacy at about four.
these terms replace the earlier terms, which were better.
section 9 has been removed following section 8.
"up to 90% off" includes 0%.
do not remove this paragraph. it is holding up the shop.
shoplifters will be asked how they did it.
opening hours: open. closing hours: also open.
we have read these terms and we would not agree to them either.
any resemblance to an actual shop is a compliment.
stock levels are checked nightly by somebody who lies.
gift wrapping is available. it costs more than the gift. it is nicer than the gift.
you may bring a friend. the friend must also buy something.
the exit is through the entrance, spiritually.
in these terms "you" means you, "we" means us, and "it" is behind you.
the last customer said this was the best paragraph.
this sentence was added by a lawyer. this one was added by another lawyer.
if no lawyer is available, one will be provided, and then what.
bags for life. your life, not the bag's.
by law we must tell you that we must tell you.
thank you for shopping with us. there was nowhere else. we made sure.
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
always has been
your 900 open tabs say hi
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
37 updates waiting. they brought chairs
your screen time was up last week. so was everything else
do not disturb is on. it is for the phone
software is up to date. hardware is seeing somebody
face recognized. sorry
location: right where we left you
low power mode: you, not the phone
alarm set for a time you will not like
no new voicemail. nobody has left one since the voicemail age
airplane mode has asked for a window seat
reminder set: "do it". no further details
drag an icon to move it. or drag yourself somewhere
one app is using your location. it is not impressed
your phone was picked up 212 times today. it is dizzy
night mode: on. night: also on
the cloud is raining. bring your photos in
this wallpaper was hung by a professional
keyboard changed to a language you had in school
the phone is waterproof. do not tell the water
accept all cookies. they had a long trip
bluetooth connected to "steve's boat"
`);

// ---- engraved, stamped, and at the bottom of the page ----
export const CASE = list(`
solar powered. at night it guesses
MODEL UP-1 · MADE IN A HURRY
if it shows less, turn it over
scientific, in that we are not sure why
do not drop. do not carry the one
hello. now turn it upside down
batteries: hope, AA
approved for exams you have already passed
property of maths. return to maths
the minus key is ornamental
subtraction sold separately. subtraction sold out
long division: we grew apart
round numbers only. it is not judging
tested to 11
`);
export const FOOT = list(`
Figures are unaudited. The auditor started tapping.
Rounded to the nearest number that looked nice.
Excludes sleep, meals and daylight, in line with the holder's own practice.
The board met. It was a surfboard. It was a good meeting.
Growth is organic, in the sense that it is starting to smell.
No analyst covers this number. One uncovered it, and apologized.
Assets include a button. Liabilities include the person pressing it.
Forward-looking statements were made while looking down.
The chart is drawn to the scale that suited it best.
A quiet period applies. Shh.
Risks: running out of digits; lunch; somebody asking what this is for.
The company cat holds a controlling interest, and a mouse.
Previous statements said the same thing in a different font.
Depreciation was considered and found to be rude.
This document is worth exactly the paper it is not printed on.
Goodwill is carried at cost. It cost nothing. There was none.
Cash flow: towards the shop.
Results may be shared with shareholders, if we find any.
The auditor would like it noted that it is late and they have a family.
Synergies were expected. They called to say they are running behind.
Your attention is held in trust. You may ask for it back in writing.
All comparisons are with last time, and last time you also said that.
A dividend was discussed. It was a short discussion.
The holder is reminded that they are holding a phone.
`);

// ---- for the feed ----
export const COMMENTS = list(`
sort of jank. might be fine
instructions unclear, thumb stuck in number
press F for my thumb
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
my wife is asleep i cannot laugh at this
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
the way i gasped. at nothing
who else is lying down
it is 2am and i am a scientist now
tell my family i was scrolling
sound on. trust me. i have no sound
i showed this to my boss. i am my boss
not me watching this twice
me watching this twice
came for the button stayed for the button
i was told there would be a dog
this is my roman empire. i live here
my therapist sent me this
my therapist is in the comments
hi it is your therapist
petition to do it again
i have never felt so nothing
can somebody explain it to my dad
your dad here. what am i looking at
the ending got me. there was no ending
i also choose this
does it come in green
i am in this video and i do not like it
nobody: . me: also .
like if you have hands
do not like if you have hands. be free
who gave this a thumbs up. was it a thumb
tag somebody who is a marble
i paused it and now i am sad
recipe?
i skipped class for this. i am the teacher
the lore goes so deep
this comment was better in the original
is it over
it is never over
underrated. no wait. rated
i tried this at home and now we rent
first. i know. let me have this
2nd, but emotionally first
edit: thanks for the like
edit: who took the like back
pov: it is your lunch break. in 2019
my screen is wet. it is me
sir this is a feed
brb. i will not be back
ok back
bro thinks he is in a video
drop the soap brand
that is somebody's soap
i used to be a person
the algorithm knows about my divorce
i do not have a divorce
now i do
sending this to the group chat. it is just me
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
finding a chair for the data
teaching the bar to go right
untangling
reading you the terms, silently
pretending to connect
waiting for the other one
polishing the ones, buffing the zeros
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
dave (47) | the walls are at level 9 now. i am at level 9 now
dave (47) | does anyone want a wall. i have a spare wall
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
NumberLord | i do not lose. i collect lessons
NumberLord | i have collected nine lessons today
user_48213 | what a normal day to have skin
definitely_real_player | i also have a birthday. it is in june. or another one
xX_number_Xx | this is my last message
xX_number_Xx | ok this one
greg from work | saw you online. saw you in the meeting too
greg from work | the report was due in the other village
mom?? | how do i make the capitals stop
mom?? | WHO IS KEVIN
mom?? | i have joined another clan. they eat dinner together
a normal human | i went to the outside. it was the same as described
a normal human | does anybody else have knees
Sir Digits | hold the gate
Sir Digits | which gate
Sir Digits | i was holding a different gate
[name] | thank you for your purchase of [item]. sorry for your loss
last_seen_today | i was only here to turn off notifications
a catapult | throwing this out there
wall #14 | nobody ever asks how the wall is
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
swim team disbands, felt weird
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
  fish: { car: 'boat', ...SEA, pills: ["the cooler's full on level N", "level N. the puffers have let it go"], hint: {"pills": "drag to move, tap to turn, swipe down. two heads are cheaper",  flap: 'tap to swim', slice: 'swipe through the fish', park: 'tap a boat. it goes where it is pointing', bridge: 'slide to steer. mind the jellyfish' } },
  study: { car: 'slipper', news: list(`
library extends hours, everyone still leaves it till the last one
moth seen near the coats, town told to stay calm and check its elbows
cat asleep on keyboard, paper is now 40 pages of the letter g
girl by the window has been writing the same page since 2017
local radio plays beats to relax to, one listener finally does
overdue book returned after 31 years, he hadn't finished it
rain expected on the window, not much anywhere else
cocoa shop confirms the small one is just the medium in a worse mood
grandpa's cardigan unravels at lunch, soup in every pocket
group project handed in, carlos did all of it
flash cards found in a coat, still knows the capital of peru
the sock bus is running late, somebody pulled the thread
`), mutter: list(`
five more minutes and then i'll start for real
highlighted the whole page, that's a yellow page now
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
`), pills: ["the pencil case won't zip. level N", "level N swept. there's more under the bed"], hint: {"pills": "drag to move, tap to turn, swipe down. sharpen nothing", "park": "tap a slipper. it goes where it is pointing", "flap": "tap to flap. the headphones are off", "pins": "pull the pins. gold for the cat, no lava", "bridge": "slide to steer. mind the moths", "fling": "pull back and let the bird out"} },
  bit: { car: 'pad', news: list(`
princess fine, was at the other castle this whole time
plumber quotes four hours, arrives through the floor
shopkeeper buys sword for 5, sells same sword for 400
dragon hoards coins, says it's a retirement thing
invaders move one step to the left, then down, city braced
hero smashes every pot in the house, family just watches
cartridge blown into, works now, scientists furious
boy rents game for the weekend, somebody else's save has everything
level 4 is just level 1 but purple, players report
man falls down the same hole for a third time, blames the controller
second player handed the unplugged controller again
water level announced, nation groans
`), mutter: list(`
thank you, but the number is in another castle
press start. you did. press it again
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
meeting could have been an email, email could have been nothing
printer on 3 is jammed, has been since we moved in
reply-all incident enters second day, someone in denmark asks to be removed
synergy up 4 percent, still not clear what it was before
fridge note escalates, now has bullet points
birthday cake in the kitchen, whose birthday not confirmed
staff asked to bring their whole selves to work, hr would like some of them back
man says let's circle back, circles back, everyone's gone home
file named final_v2_REAL_final opened, it's the first one
the stapler on desk 9 is spoken for
parking space reorganized, now smaller and further
team building day cancelled, morale leaps
`), mutter: list(`
per my last tap
just circling back on the number
let's take this offline, said the phone
i'll be out of office until i feel better about it
can everyone see my screen
you're on mute. no, now you're not. now you are
let's put a pin in it, there's a whole game for that
working hard or hardly tapping
sorry, i was talking to the other linda
i've got a hard stop at 3, so i'll be stopping hard
please find attached. there's nothing attached
does anyone have the thing that goes in the other thing
`), screen: list(`
you have 1 meeting about meetings
your password expires today. it must include a feeling
47 unread. 46 are the same one
low toner, high hopes
`), loads: list(`
per my last loading bar
waiting for sign-off from regional
turning it off and on again
the wizard will now guide you
finding the right cable
`), pills: ["the supply closet is full. level N", "level N delivered. here are the next ones"], hint: {"pills": "drag to move, tap to turn, swipe down. these are deadlines", "park": "tap a chair. it rolls where it is pointing", "flap": "tap to flap. it's only a memo", "pins": "pull the pins. gold is a bonus, lava is hr", "bridge": "slide to steer. they reply all by themselves", "hole": "drag anywhere. start with the small departments", "go": "surround them. it's called a merger", "match": "swap two to line up three. use company supplies"} },
  synth: { car: 'wedge', news: list(`
video store closing in 1989 again
teen says he'll be home by 10, the car says otherwise
hair spray shortage hits downtown, hair unaffected
tape returned without being rewound, police have a sketch
sunset enters its ninth hour over the freeway
sax player seen on rooftop, alone, shirt open, in march
local band adds a third keyboard, nobody's told the drummer
phone booth found, line of people just want to look at it
mall announces a second arcade above the first arcade
robot learns to love, asks if it can stop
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
it is 12:00. it's been 12:00 since the power cut
your mixtape has reached the sad part
please hold the antenna like that. don't move
one new message on the machine. it's the machine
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
gas station sushi sells out, drivers brave
dad backs in first try, neighbors come outside
crash dummy retires, says he never saw it coming
cones move six feet overnight, no crew has worked there since may
mechanic makes the noise back at the car, nods
`), mutter: list(`
it's not loud, that's the discount muffler
she'll be ready saturday. he didn't say which one
i don't need directions, i need a corner
it was making that noise when i bought it
lost the race, won the parking lot
the stickers add five horsepower each
you hear that? no? good, it's meant to do that
i know a shortcut, it's longer but it's all turns
clutch, brake, gas, apologize
i live my life one coupon at a time
hold my smoothie
that's not smoke, that's tire
`), screen: list(`
your parking has expired. so has the meter
turn left in 400 feet. or just go for it
bluetooth connected to a car you sold
in 300 meters, make a u-turn and a big deal of it
`), loads: list(`
warming the tires
looking for the good parking spot
it does this when it's cold
waiting for green
swapping the plates
`), pills: ["toolbox won't shut. level N", "level N mopped up. don't drop a match"], hint: {"pills": "drag to move, tap to turn, swipe down. the drums are leaking", "park": "tap a car. it goes where the wing isn't", "flap": "tap to flap. helmet's on", "pins": "pull the pins. gold good, lava's bad for the paint", "bridge": "slide to steer. cones ahead", "hole": "drag anywhere. it's a pothole, start small"} },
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
guy who said he'd stay by the flag is not by the flag
earplugs handed out, everybody says what
glow sticks still going in the lost and found, 11 days later
`), mutter: list(`
is this the same song
i've been looking for steve since friday
wait for it. wait for it. keep waiting
hydrate, then tap
my watch says i walked 31 miles in a square
who's got the tent poles
i can't feel my feet but they're having a great time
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
queueing for noodles
`), pills: ["the cloakroom's full on level N", "level N. they've turned the lights on"], hint: {"pills": "drag to move, tap to turn, swipe down. snap to activate", "park": "tap a bumper car. it goes one way, that's the rule", "flap": "tap to flap. hat stays on", "pins": "pull the pins. gold good, lava's the main stage", "bridge": "slide to steer. they won't stop smiling", "hole": "drag anywhere. somebody dug it for the tent"} },
  art: { car: 'dog', news: list(`
banana sold for six million, buyer eats it, sells the tape
visitor admires fire extinguisher for twenty minutes, buys the postcard
child says he could've done that, gallery offers him a show
museum guard has now watched every painting not move for 22 years
statue has lost its arms, visitors keep asking him for the time
gift shop named most popular room again
artist says it's about loss, he lost the other half of it
painting hung upside down since 1961, looks better
wet paint sign wins top prize
man steps back to see the whole thing, joins the pottery exhibit
soup can opened, it was soup
critic calls it brave, so it's bad
`), mutter: list(`
what does it make you feel. tired. good, write that down
it's untitled. that's the title
i could've done that, but i didn't, and that's six million
please don't lick the exhibits
it's mixed media: the media was fighting
the eyes follow you. so does the guard
it's not finished, it's abandoned, there's a grant for that
i preferred his early number
you have to see it in person, says everyone who parked
stand further back. more. now you're in the cafe
the frame was more expensive
it's about capitalism, exit through the gift shop
`), screen: list(`
no flash photography. or feelings, past this rope
your phone (2026). glass, regret, thumbprint
audio guide says you're in front of a horse. you are not
the museum closes in ten minutes. so walk faster at things
`), loads: list(`
stepping back to look at it
nodding slowly
waiting for the paint
hanging it straight. no, left. your left
pricing it
`), pills: ["the gallery's at capacity. level N", "level N. the critics called it a pill"], hint: {"pills": "drag to move, tap to turn, swipe down. win over the critics", "park": "tap a balloon dog. please don't pop it", "flap": "tap to flap. it symbolizes flapping", "pins": "pull the pins. gold good, lava is a statement", "bridge": "slide to steer. the work is confronting", "hole": "drag anywhere. the hole is the artwork", "match": "swap two to line up three. it's called composition"} },
};
export const count = () => [...Object.values(LOCAL).flatMap(({ hint, car, pills, ...l }) => Object.values(l)), NEWS, ABOUT, MUTTER, ...Object.values(ASIDE), ...Object.values(EDGE), [...new Set([...TAGS, ...STAFF])], TERMS, CARRIER, SCREEN, CASE, FOOT, COMMENTS, HANDLES, LOADS, POLLS, TALK].reduce((n, l) => n + l.length, 0);
