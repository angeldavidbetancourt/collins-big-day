# Collins' Big Day

A calm offline day for Collins. She walks from her front door to the bus, school, a cave, a meadow, a playground, and home for bed. There is no build step. `index.html` is the game.

## Code map

- `index.html` is the page: the day strip, the picture, the caption, the joystick, and the buttons.
- `css/game.css` is the layout and the calm look. Targets stay big. Nothing flashes.
- `sw.js` is the offline cache. `const CACHE` is `collins-big-day-` plus a hash of the cached files. Change the hash when a cached file changes. `js/cache-version.test.js` checks it.
- `manifest.webmanifest` and `icons/` are the home-screen icon.
- `js/game.js` is the day. The scenes are `playHome`, `playBus`, `playSchool`, `playCave`, `playMeadow`, `playGround`, and `playNight`. The idle help is the `HINT` object in this file (`handMs` 4000, `againMs` 10000). A guide spot is `waitGuide`. The morning chips are `#steps`.
- `js/phrases.js` is every spoken line. `LINES` is id, speaker, and exact text. `KEEPERS` lists the lines that stay put. `SCRIPTS` is the My Words cards. `NUM_IDS` is one through twenty.
- `js/world.js` is the maps, the props, the collision, the camera, and where each friend stands.
- `js/kit.js` draws the painted world kit from `assets/art/world/`.
- `js/art.js` draws characters, props, and the older painted backgrounds.
- `js/audio.js` plays `assets/audio/{id}.mp3` when that id is listed in `assets/audio/clips.json`. Until then it uses device speech. A line with `...` pauses before the last part when there is no recording yet.
- `js/state.js` saves the day on this device only: sound, visits, and how many times she has played.
- `js/difficulty.js` is the practice rungs. A miss hints once, then shows the answer. There is no fail state.
- `js/layout.js` keeps characters and props on screen and apart.
- `js/world.test.js`, `js/layout.test.js`, `js/difficulty.test.js`, and `js/cache-version.test.js` are the unit tests.
- `tests/play.mjs` plays the whole day in a browser and saves screenshots. `tests/monkey.mjs` taps around like a distracted child.
- `assets/audio/` holds the recordings and `clips.json`. `assets/art/` holds characters, props, backgrounds, and the world kit.
- `docs/phrase-bank.json` is the same lines as `js/phrases.js`, with a recorded flag. `docs/voice-lines-needed.md` and `docs/voice-lines-needed.json` are the lines that still need a recording. `docs/GAME_PLAN.md`, `docs/AUTISM_DESIGN_GUIDE.md`, and `docs/STATUS.md` are the older notes. `docs/screenshots/` holds play pictures. `docs/screenshots/playtest/` is where `tools/playtest.sh` writes.
- `legacy/index-3d.html` is the old 3D page. The game she plays is `index.html`.
- `voice.json` is an old embedded clip bundle. Live recordings are the mp3 files in `assets/audio/`.

The caption under the picture shows the line that was just spoken. The morning chips show the words Morning, Backpack, Door, Path, Road, Wait, Bus, and Steps. The day strip shows place names. Home is a press-and-hold of about one second, with a fill ring, and it is the only hold. A short tap on Home stays put. In the grown-up settings, Start fresh is a tap, then Yes or Not now.

## Line ids and recordings

Every spoken line has a stable id in `js/phrases.js` and the same id in `docs/phrase-bank.json`. A recording is `assets/audio/{id}.mp3`, and the file name is listed in `assets/audio/clips.json`. Until that file is there, the game speaks with the device voice.

A changed line gets a new id and a new recording. Never overwrite an id, and never replace an mp3 that id already uses.

Never play a lead-in line that is not tied to something she can see. `g_watch` ("Watch with me!") stays in the phrase bank and is not spoken. The eye button says the step's own line again and shows the hand and the glow. A line is said once, the hand comes in after about 4 seconds, the line is said once more after about 10, and then it stays quiet.

Collins is ElevenLabs Jessica. The friends are Unicorn Bella, Dolphin Sarah, Zebra Will, Elephant George, Lion Liam, Driver Brian, Mia Lily, Jo River, and Sam Chris. Teacher and Mermaid do not have a named voice yet.

Keeper lines are the `KEEPERS` list in `js/phrases.js`. They stay the same words, said at the same moment, on every play. Change a keeper only when Angel says yes.

## Keeper lines

These nine lines are locked. Do not reword them, and do not reuse their ids for different words, without Angel's yes.

- Time for school! Collins says it at the backpack. `c_school`
- Here comes the bus! Collins says it when the bus pulls up. `c_bus`
- Let's wait back here! Collins says it after she helps the zebra step back. `c_wait`
- The bus stopped. My turn! Collins says it after she taps the stopped bus. `c_myturn`
- I hold the rail. Nice and safe! Collins says it after the three steps onto the bus. `c_rail_safe`
- Hello, bus driver! Collins says it to the driver, right after the rail. `c_hidrv`
- Let's go inside! Collins says it at school, before the cave. `c_door2`
- We did it! Collins says it at bedtime, before good night. `c_yay`
- New seat. That's okay! Collins says it on new-seat plays only, after she picks a seat. `c_newseat`

## Done checks

From the repo root, `tools/playtest.sh` runs the unit tests and the full-day play-through. Screenshots land in `docs/screenshots/playtest/`.

A change is done when all of these pass:

- Unit tests: `npm test`
- Playwright play-through at 390×844, 844×390, 820×1180, 1180×820, and 1024×1366
- The monkey test: `npm run monkey`
- Someone has looked at the saved screenshots
- The cache-version test, which is part of `npm test`
- The Professional Game Editor has played the whole day and signed off

The Professional Game Editor is the 12th reviewer. She is a veteran editor of shipped games. Before a build is handed back, she plays it from the title to bedtime at phone size (390×844) and tablet size (1024×1366). She checks:

- Every tap shows a visible result.
- Every object that is named or pointed at is actually drawn where the hand points.
- Characters are never hidden or clipped behind scenery.
- No line repeats or nags beyond the rule 1 pattern: the line once, the hand after about 4 seconds, the line once more after about 10, then quiet.
- There is no lead-in line without a visible target.
- Pacing is tight. There is no dead or slow stretch.
- The camera shows what is happening. The bus is seen pulling up to her house.
- Anything that would confuse a first-time player is fixed before the hand-back.

## Who it is for
Collins, kindergarten age, who may be autistic. She has some speech and picks up language as whole lines from TV. The game is meant to grow that.
- She plays alone on a tablet and does not want an adult stepping in. The game has to carry itself.
- She gives up when she cannot tell what to do next.
- She loves animals, so the animal friends stay at the center.
- It is working if, within 30 days, she is saying lines from the game.
Parents are the buyers. The store version must work for other children like her.

## Design rules
1. She always knows what to do next. Every step has one clear thing to do, said out loud and shown. After about 4 seconds without a tap, the hand points and the target glows. After about 10, the line is said once more, then the game stays quiet with the hand still showing. Never a screen with nothing to do, and never words she has to read. Each part ends clearly and moves on by itself. Keep the timings in one place so I can tune them.
2. Write lines the way a TV show does. Pick 8 to 10 "keeper lines" we hope she takes into real life: short, useful, in her own voice. Each keeper is said at the same moment, the same way, on every play, by Collins or the same animal. Keep every recording replaceable by line id, because I may re-record the keepers.
3. Every line has to sound right when she repeats it. Say it from her point of view or as "let's": "I did it!", not "You did it!"; "Let's find the word school!", not "Can you find the word school?"
4. Never test her speech; nothing requires talking. On the most familiar lines, pause a second or two before the last word ("One, two, ... three!") and then say it anyway.
5. Reuse a frame with one word swapped ("Let's find the lion" / "Let's find a seat") so lines can start to come apart and recombine.
6. Same opening, same order, same goodbye, like an episode she rewatches. Change one small thing per play, and announce it before it happens.
7. Nothing to lose: no timers, no fail states, no lost stars. A wrong tap gets a gentle redo, then the answer shown.
8. What she will copy in real life (bus stop, steps, rail, seat, driver) looks and works like the real thing, with the reason attached ("I hold the rail. Nice and safe!"). The magic lives at school.
9. Praise is in her voice, and at the big moments it names what she did ("I waited for the bus!"). Learning opens the next place, friend, or job.
10. Calm screens: no flashing, no sudden loud sounds, big targets, single taps. The hold-to-go-Home button stays as the only hold.
Before the store, not in this build: a parent page behind a grown-up gate (keeper lines to listen for, sound settings); the 3D library and fonts shipped inside the game so it plays offline; no accounts, ads, or analytics, ever.

## Decisions from Angel

1. Words on the screen are still an open question. Angel has not answered. The morning chips, the day strip, the caption, and My Words still show words. They stay for now.
2. The rail keeper is "I hold the rail. Nice and safe!" The game says `c_rail_safe`. The older line `c_rail` stays in the bank and is not spoken.
3. Home is a press-and-hold of about one second. That is the only hold. Erasing the day is a tap on Start fresh, then Yes or Not now.
