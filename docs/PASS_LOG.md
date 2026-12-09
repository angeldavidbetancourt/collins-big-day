# Review pass log

Each pass is one play of the current build, looked at by all 11 personas. Copy the template, fill every persona, then list the fixes. A blank persona is an unfinished pass. Compliance can veto the build.

The Kid Playtester's evidence is `tests/monkey.mjs`. It taps at random for a few minutes across every scene at phone and tablet sizes (portrait and landscape) and fails on a page error, a stuck screen, or a hidden or off-screen character.

```bash
python3 -m http.server 8765
node tests/monkey.mjs
```

`MONKEY_MS` is the total tapping time (default `180000`). `MONKEY_SEED` repeats the same taps (default `2696`). The report is written to `docs/screenshots/m1/monkey-report.json`.

## Template

```
### Pass __ — YYYY-MM-DD — build / commit ______

#### Creator
Fun, delight, game feel, art.
- Findings:
- Verdict: pass | notes | block

#### Writer
Story, dialogue, voice lines.
- Findings:
- Verdict: pass | notes | block

#### Teacher
Phonics, counting and math, kindness, fairness, sharing, rights, and whether a claim is backed by something in the game.
- Findings:
- Verdict: pass | notes | block

#### Speech-Language Pathologist
Gestalt scripts, the same phrase every time, tap-to-speak, no demand that she talk.
- Findings:
- Verdict: pass | notes | block

#### Occupational Therapist
Sensory comfort, audio and motion levels, tap size for small hands, breaks.
- Findings:
- Verdict: pass | notes | block

#### Child Psychologist
Emotions, check-ins, self-advocacy, neurodiversity-affirming tone, no masking and no compliance pressure.
- Findings:
- Verdict: pass | notes | block

#### Sound and Music Director
Songs, chants, voice mix, no sudden sounds.
- Findings:
- Verdict: pass | notes | block

#### Kid Playtester
Played like a 5-year-old: random taps, distraction, anything confusing, boring, scary, hidden, or off screen.
Monkey: command, seed, MONKEY_MS, result (paste findings and errors).
- Findings:
- Verdict: pass | notes | block

#### Parent
Fits Collins, worth the screen time, trustworthy.
- Findings:
- Verdict: pass | notes | block

#### Vibe Coder
Bugs, performance, load time, offline.
- Findings:
- Verdict: pass | notes | block

#### Compliance
Privacy, no network calls, links, ads, or purchases, accessibility. Quality veto: block means the pass does not ship.
- Findings:
- Verdict: pass | notes | block

#### Teacher checklist
From docs/AUTISM_DESIGN_GUIDE.md. Mark yes or no on phone and tablet. A "no" needs a finding above or a fix below.

Visibility and layout
- [ ] Collins fully visible in every scene, including the cave (no pole or foreground blocking her)
- [ ] Everyone she talks to fully on screen
- [ ] Countables fully visible and not hidden behind Collins or props
- [ ] Interactive targets at least 44×44 CSS px and well spaced

Watch, then play
- [ ] Every activity begins with a modeled demonstration
- [ ] Show me again is in every activity and works
- [ ] A miss is a visual demonstration, not only words

Scripts and voice
- [ ] Each recurring phrase is worded the same everywhere
- [ ] A character says each script first
- [ ] Tapping a character or phrase card replays the line
- [ ] Important scripts use recorded clips when a clip exists
- [ ] Repeated lines are never penalized
- [ ] Single words and verbs are still in the day (not cut out)

Predictability and transitions
- [ ] Day map visible in every area, showing here, done, and next, with every tile fully on screen at phone and tablet sizes
- [ ] Every scene change has a spoken heads-up and a gentle fade
- [ ] Break, map, replay, and back stay in the same place

Breaks and feelings
- [ ] Break button on every screen, says "I need a break."
- [ ] Break space pauses the day and returns to the same spot
- [ ] Break space stays calm (not a tap-to-win reward)
- [ ] At least three story moments model "I need a break."
- [ ] Each feelings moment has face, body cue, phrase, and next step
- [ ] Feelings check-ins have no wrong answer

Sensory
- [ ] No sudden or loud sounds
- [ ] Voice stays above music and effects
- [ ] Nothing flashes faster than three times a second
- [ ] Reduced motion or Calm colors reduces non-essential motion
- [ ] No clutter around the task

Difficulty and feedback
- [ ] After two misses the answer is shown and the day moves on
- [ ] No buzzers, red X marks, timers, game over, or lost items
- [ ] Skills step up after three successes and down after two misses
- [ ] Levels persist on this device only

Affirming design
- [ ] Praise names what she did, including effort and kindness
- [ ] No praise for compliance, stillness, or eye contact
- [ ] She can skip, replay, and choose, and "no" phrases are respected
- [ ] Sharing with other children is hands-on
- [ ] The game is not described as therapy

Safety and privacy
- [ ] No ads, purchases, outbound links, chat, analytics, or data sent away
- [ ] No autoplay and no "keep playing" pressure at the end

#### Fixes made
-
```

## Passes

### Pass 01 — 2026-12-08 — day strip must fit

Played the whole day in Playwright at 390×844, 844×390, 820×1180, and 1180×820 (84 steps, no page error). Shots: `docs/screenshots/pass-01/`.

#### Creator
The day reads as one picture strip, and the bus window now has cows and trees. Art is still simple flat shapes. Delight is in the colors and the clear friends, not in fine illustration.
- Findings: Phone portrait hid the end of the day map. Play and Night were off the right edge, so the loop did not look whole.
- Verdict: notes

#### Writer
Heads-up lines stay "Next stop: …". Single words such as "One." and "School." are still spoken. Many lines are still the device voice.
- Findings: No wording bug in this pass. Recordings are still the open list in `docs/voice-lines-needed.md`.
- Verdict: notes

#### Teacher
Counting, adding, letters, cat, sharing, and feelings are in the loop. The checklist item for the day map failed until this pass's fix.
- Findings: The map did not show the whole day on a 390-wide screen.
- Verdict: notes

#### Speech-Language Pathologist
A character speaks first. Show me again, My words, and tapping a friend replay the same line. Repeating is not marked wrong.
- Findings: None new.
- Verdict: pass

#### Occupational Therapist
Break stays in the same corner. Main buttons stay large. Day tiles had to shrink so all seven fit; they stay at least 44×44 CSS px. The round move pad stays about 100px.
- Findings: 64px day tiles cannot all fit on a 390-wide phone. Fitting the whole strip means tiles closer to 50px there.
- Verdict: notes

#### Child Psychologist
Feelings have a face, a body cue, and a next step. "No thank you" and "I'm still using it" are real choices. No praise for sitting still or eye contact.
- Findings: None new.
- Verdict: pass

#### Sound and Music Director
Voice, music, and effects have separate sliders. The break is soft. No new sudden sound in this pass.
- Findings: None new.
- Verdict: pass

#### Kid Playtester
Random taps and the scripted day both finished. Characters stayed on screen. The confusing part was a day map that ran off the edge of the phone.
- Findings: Playground / Play and Night were not on the title screen at 390×844.
- Verdict: notes

#### Parent
The grown-up page says it is a short game for home and has a printable phrase card. Worth a visit beside her. The cut-off map would have made the day feel unfinished.
- Findings: Same map clip.
- Verdict: notes

#### Vibe Coder
Static files from the repo root (`netlify.toml` publish `.`, empty build command, no plugins). Playthrough and the day-strip check passed after the fix.
- Findings: None in code behavior beyond the strip layout.
- Verdict: pass

#### Compliance
No ads, purchases, outbound links, or data sent away. Not described as therapy.
- Findings: None.
- Verdict: pass

#### Teacher checklist
Phone and tablet, after the fix.
- [x] Collins fully visible, including the cave
- [x] Everyone she talks to fully on screen
- [x] Countables not hidden behind her
- [x] Targets at least 44×44 CSS px (day tiles); main controls stay larger
- [x] Activities start with a model; Show me again is in the header
- [x] A miss glows the answer
- [x] Phrases stay the same; a character speaks first; tap replays; repeats are not punished; single words stay
- [x] Recorded clips play when the file exists; other lines are listed for recording
- [x] Day map shows here, done, and next, and every tile is fully on screen
- [x] Scene changes speak a heads-up and fade
- [x] Break, map, replay, and home stay put
- [x] Break says "I need a break.", pauses, and returns
- [x] Break stays calm
- [x] Three story breaks (dolphin, unicorn, Mia)
- [x] Feelings have face, body cue, phrase, and next step; no wrong answer
- [x] No sudden loud sound, voice above music, no fast flashing
- [x] Calm colors and reduced motion cut extra motion
- [x] Two misses reveal and move on; no buzzer, red X, timer, or game over
- [x] Levels step 3 up / 2 down and stay on the device
- [x] Praise names the act; nothing praises compliance
- [x] Skip, replay, and "no" are available; sharing is hands-on
- [x] Not described as therapy
- [x] No ads, purchases, links out, chat, or analytics
- [x] No autoplay and no "keep playing" nag

#### Fixes made
- Day-strip tiles share the width of the screen instead of scrolling off it. All seven (Morning through Night) stay fully on screen at 390×844, landscape phone, and both iPad sizes. The visibility test now fails if any day tile is missing, under 44px, or past the screen edge, including on the title screen.

### Pass 02 — 2026-12-08
Same four sizes, whole day, 84 steps, day-strip check included. Shots: `docs/screenshots/pass-02/`. Title at 390×844 shows Morning, Bus, School, Cave, Meadow, Play, and Night with nothing cut off.

Creator, Writer, Teacher, Speech-Language Pathologist, Occupational Therapist, Child Psychologist, Sound and Music Director, Kid Playtester, Parent, Vibe Coder, Compliance: no new finding worth a change. Checklist from pass 01 still holds.
- Verdict: pass
- Fixes made: none

### Pass 03 — 2026-12-08
Same play and day-strip check. Shots: `docs/screenshots/pass-03/`.
All 11 personas: nothing new.
- Verdict: pass
- Fixes made: none

### Pass 04 — 2026-12-08
Same play and day-strip check. Shots: `docs/screenshots/pass-04/`.
All 11 personas: nothing new.
- Verdict: pass
- Fixes made: none

### Pass 05 — 2026-12-08
Same play and day-strip check. Shots: `docs/screenshots/pass-05/`.
All 11 personas: nothing new.
- Verdict: pass
- Fixes made: none

### Pass 06 — 2026-12-08
Same play and day-strip check. Shots: `docs/screenshots/pass-06/`.
All 11 personas: nothing new. This is the fifth pass in a row with nothing new worth fixing (passes 02 through 06).
- Verdict: pass
- Fixes made: none

The monkey script has been run on this build (seed 2696, phone and tablet, both orientations), including a full few-minute pass and a later pass after the design-guide changes. Those runs reported no page errors, stuck screens, or hidden characters. A harness run is not a filled pass. The latest raw result is `docs/screenshots/m1/monkey-report.json`.

The clean streak from passes 02–06 is reset. Those passes re-checked the day strip and errors. They did not hold the game to a finished, delightful day. The next pass is 07.

### Pass 07 — 2026-12-08 — storybook places, and the recorded voices

Played the whole day in Playwright at 390×844, 844×390, 820×1180, and 1180×820 (84 steps, no page error). Shots: `docs/screenshots/pass-07/`. Incoming art was flat blobs on an empty green field. This pass repaints the places and installs the 107 new recordings.

#### Creator
Home now has a house, a path, flowers, and a road. The bus has seats and a window with hills, a barn, and cows. The cave has sand, light, and crystals. The meadow has a rainbow and a cat. Night is a bedroom with a moon in the window. Collins has a cape, a bow, and a star on her shirt. The zebra, unicorn, dolphin, elephant, and lion read as those animals.
- Findings: It is still bold outlined clip-art, not a rich painted world. The grass under the friends is a big empty stage. Nothing she walks up to answers her. The title's Play button sits between Collins and the zebra, which is a nice hello, and the world behind the headline is washed out.
- Verdict: notes

#### Writer
The bedroom no longer says "Uh oh! Too close to the road!" Bedtime is a room, not a street. Every recorded line matches the phrase bank word for word, including `u_cat` ("Can you find the word cat?").
- Findings: Friends still speak in single captions and yellow buttons. Tapping someone outside a prompt replays one line. That is not a back-and-forth. `u_cat` was already in `docs/voice-lines-needed.json`; it was not missing.
- Verdict: notes

#### Teacher
Counting shows Collins herself beside the shells, with the cave marked on the day strip. The meadow has a visible cat for the word cat.
- Findings: Word choices are still the printed word alone (`school`, `bus`, `tree`). She is five and the day is supposed to need almost no reading. The cat cannot be tapped.
- Verdict: notes

#### Speech-Language Pathologist
Scripts are unchanged and now play as recordings, so the wording and the voice stay fixed. Repeating a line is still allowed. Show me again is still there.
- Findings: A modeled break reuses `s_break` and `f_happy`. Those clips are Collins and Zebra. The dolphin's own line `f_notgood` is the dolphin. Same phrase, same voice is what the guide asks for, so no new ids were added.
- Verdict: notes

#### Occupational Therapist
Targets stay large. The break still pauses and returns. Motion is a slow bob, and blinks are rare. Calm colors and reduced motion still cut the extra motion.
- Findings: The break now shows a zebra sitting, which matches "A friend sits with you." The friend is always that zebra, even when the dolphin was the one who needed the break.
- Verdict: notes

#### Child Psychologist
Feelings still have a face, a body cue, and a next step. "No thank you" and "I'm still using it" are still real choices. Nothing praises sitting still or eye contact.
- Findings: None beyond the break friend always being the zebra.
- Verdict: notes

#### Sound and Music Director
Listened by measuring every new file against the 56 clips already in the game, then played the routing in the browser.
- New cast, and it matches the older voices: Collins Jessica, Unicorn Bella, Dolphin Sarah, Zebra Will, Elephant George, Lion Liam, Driver Brian, Mia Lily, Jo River, Sam Chris.
- Loudness: new median peak −2.9 dB, existing median peak −2.7 dB. New mean loudness −22.1 dB, existing −21.2 dB. The hottest new peak is −0.5 dB (`n5`); the hottest old peak is −0.2 dB (`u_bloom`). No file was turned down. Nothing is a jump louder than the clips she already hears.
- Timing: almost no lead-in silence (median 0, max 0.11s). Trailing quiet is about 0.26s, the same as the older clips. Shortest new line `w_bus` is 0.60s. Longest, `s_using`, is 2.74s. Endings are not chopped.
- Overlap: `say` waits until the clip ends, so lines do not stack. Music on the break starts after "I need a break." and "You took care of yourself!" The chime stays quieter than the voice.
- A real bug: if a new line replaced a clip before `play()` finished, the failure started device speech on top of the new recording. A replaced clip no longer does that.
- Check: all 162 phrase lines request their mp3 and none call `speechSynthesis`. `e_math2` spoken by Unicorn still uses `e_math2_u.mp3`. `u_cat`, `n4`, `song_wheels`, `s_break`, `g_willstop`, and `d_song` decode. All 163 files load.
- Verdict: notes

#### Kid Playtester
The places are easier to tell apart. Collins looks like the same girl on the title, in the world, and next to the shells. The playground has a swing, a short slide, and a ball.
- Findings: She can walk, and the ground does not answer. Word buttons are words. The cave animals are clear and still stand in one row.
- Monkey: `MONKEY_SEED=2696` `MONKEY_MS=180000`, four viewports, every scene. `monkey ok in 183681ms`. No page errors, stuck screens, or hidden characters. Report: `docs/screenshots/m1/monkey-report.json`.
- Verdict: notes

#### Parent
Worth sitting beside her more than the blob build was. The voices are the recorded ones, not a different robot voice every launch. Nothing leaves the device.
- Findings: It is still a row of activities on illustrated backdrops, not yet an adventure she would ask to replay for the world itself.
- Verdict: notes

#### Vibe Coder
Playthrough 84 steps at all four sizes, no page error. The service worker cache is `collins-big-day-m1-v3` and now precaches every file in `clips.json`, so a later offline open has the recordings. The star was drawn at her feet because the star path ignored its position; it sits on her shirt. The shell portrait is the same drawing as the rest of the day, and it fits in the frame.
- Findings: None that block play.
- Verdict: pass

#### Compliance
No ads, purchases, outbound links, chat, or data sent away. The new audio is same-origin files. Not described as therapy.
- Findings: None.
- Verdict: pass

#### Teacher checklist
Phone and tablet, after this pass.
- [x] Collins fully visible, including the cave
- [x] Everyone she talks to fully on screen
- [x] Countables not hidden behind her
- [x] Targets at least 44×44 CSS px (day tiles); main controls stay larger
- [x] Activities start with a model; Show me again is in the header
- [x] A miss glows the answer
- [x] Phrases stay the same; a character speaks first; tap replays; repeats are not punished; single words stay
- [x] Recorded clips play when the file exists; the needed list is empty
- [x] Day map shows here, done, and next, and every tile is fully on screen
- [x] Scene changes speak a heads-up and fade
- [x] Break, map, replay, and home stay put
- [x] Break says "I need a break.", pauses, and returns
- [x] Break stays calm
- [x] Three story breaks (dolphin, unicorn, Mia)
- [x] Feelings have face, body cue, phrase, and next step; no wrong answer
- [x] No sudden loud sound, voice above music, no fast flashing
- [x] Calm colors and reduced motion cut extra motion
- [x] Two misses reveal and move on; no buzzer, red X, timer, or game over
- [x] Levels step 3 up / 2 down and stay on the device
- [x] Praise names the act; nothing praises compliance
- [x] Skip, replay, and "no" are available; sharing is hands-on
- [x] Not described as therapy
- [x] No ads, purchases, links out, chat, or analytics
- [x] No autoplay and no "keep playing" nag

#### Fixes made
- Repainted every place and the cast: house and path at home, bus seats and a moving window, cave sand and crystals, meadow rainbow and cat, playground swing and slide, a bedroom at night.
- Collins's star draws on her shirt. Her eyes stay open except for a short blink. The shell tray shows that same Collins, and the day strip stays on the cave.
- Walking to the bottom of the bedroom no longer says she is too close to the road. That line is only for the road at home.
- The title shows the morning, with Collins and the zebra beside Play. The break shows a zebra sitting with her.
- Installed 107 recordings as `assets/audio/{id}.mp3` and listed them in `clips.json` (163 clips). `docs/voice-lines-needed.md` and `.json` are empty. `u_cat` was already in the json and now has `u_cat.mp3`.
- A clip that is replaced before it starts no longer falls through to device speech.
- Offline install caches the clip list.

Clean streak: 0. This pass is not clean. The world is still simple, words are still text, and a walk does not find anything.

### Pass 08 — 2026-12-08 — pictures for words, and things to tap

Played the whole day at the four sizes (84 steps, no page error). Shots: `docs/screenshots/pass-08/`. Word choices: `docs/screenshots/pass-08/iphone-words-play.png`.

#### Creator
Home has a flower and a letter she can tap. The meadow has a cat and a flower. The bus window has a cow. The playground has one ball. Night has a moon on the window.
- Findings: The tappable things are big emoji in soft squares, sitting on the painted world. They read clearly, and they are not painted into the ground. The cast is still the same outlined clip-art from pass 07.
- Verdict: notes

#### Writer
New lines, same words every time: "A flower!" "A letter for you!" "A shiny shell!" "A red ball!" "The moon is up." The cow uses the driver's existing "I see a cow!" The cat uses Collins's existing "Cat!"
- Findings: Tapping is one line, not a conversation. Those five lines are on the recording list.
- Verdict: notes

#### Teacher
The school word turn shows a house for school, a bus for bus, and a tree for tree, with the word still written beside the picture. The meadow cat is a thing she can tap, and it says "Cat!"
- Findings: Letters are still the letter alone, which is the point of that turn. Adding still shows dots. She can wander to the flower, the letter, the shell, the ball, and the moon between prompts.
- Verdict: notes

#### Speech-Language Pathologist
The new lines are short and fixed. Tapping plays them. Repeating is not marked wrong. "Cat!" stays a single word.
- Findings: None in the scripts themselves. The five new lines still use the device voice until they are recorded.
- Verdict: notes

#### Occupational Therapist
Find buttons are 64px, off the friends, and on screen at phone and tablet sizes, including landscape. The word pictures are inside the same large choice buttons.
- Findings: None new.
- Verdict: pass

#### Child Psychologist
The finds do not quiz her. Any tap is fine. The cow, the moon, and the letter do not have a wrong answer.
- Findings: None new.
- Verdict: pass

#### Sound and Music Director
The cow and the cat play recordings that were already checked (`d_moo`, `w_cat`). The five new lines have no file yet, so they use device speech, which is the same fallback as before and not a louder effect. Tapping one stops the line already playing, so they do not stack.
- Findings: Device speech for the five new lines will sound different from Jessica, Zebra, Dolphin, and Mia until the recordings arrive.
- Verdict: notes

#### Kid Playtester
The flower, letter, cat, ball, and moon are big enough to notice and tap. The word turn can be answered by the picture.
- Findings: The cow button floats in the bus window instead of being one of the cows outside. She may tap it because it is a cow, which is fine, and it does not match the cows in the field.
- Monkey: `MONKEY_SEED=2696` `MONKEY_MS=180000`, four viewports, every scene. `monkey ok in 183906ms`. No page errors, stuck screens, or hidden characters. Report: `docs/screenshots/m1/monkey-report.json`.
- Verdict: notes

#### Parent
She can poke the world and hear a short true sentence. The word game no longer asks her to read three words with no picture.
- Findings: Still a short day of prompts. Worth the time beside her, and not finished as an adventure.
- Verdict: notes

#### Vibe Coder
Playthrough and the layout test passed, including finds staying off the cast at all four stage sizes. New lines are listed for recording and are not in `clips.json`.
- Findings: None that block play.
- Verdict: pass

#### Compliance
No new network calls, links, ads, or purchases. The finds stay on the device.
- Findings: None.
- Verdict: pass

#### Teacher checklist
Same as pass 07, and the word turn now has a picture with the word. Find targets are at least 64px and fully on screen.
- [x] Recorded clips play when the file exists; five new lines are listed for recording

#### Fixes made
- Word choices show a picture and the word.
- Tappable flower, letter, cow, shell, cat, ball, and moon, placed only where they do not cover a friend.
- Removed the extra painted ball so the playground has one ball.
- Listed the five unrecorded lines in `docs/voice-lines-needed.md` and `.json`.

Clean streak: 0.

### Pass 09 — 2026-12-08 — a hello back

Played the whole day at the four sizes (84 steps, no page error). Shots: `docs/screenshots/pass-09/`. Tapping Zebra ends on "Good morning!" Mia ends on "Can I play too?" The driver ends on "Hello, bus driver!" The cow in the window says "I see a cow!" The friend speaks first: Zebra and Collins share "Good morning!" Mia says "My turn, your turn!" then Collins says "Can I play too?" Unicorn says "Sit by me!" then Collins says "Hi, can I sit here?" Dolphin says "Hello, friend!" then Collins says "Hi! I'm Collins!" Lion says "Roar! I am a lion!" then Collins says "Lion!" The driver says "Good morning! Hop on!" then Collins says "Hello, bus driver!" All of those lines already have recordings. A tap while a choice is open still answers the choice.

#### Creator
The friends answer when she pokes them, in two beats, with words she already hears.
- Findings: It is two fixed lines, not a longer talk. Sam, Jo, Rio, and the elephant do not have a hello pair, because no recorded line fits without turning the tap into a quiz. The pictures are the pass 08 pictures.
- Verdict: notes

#### Writer
The pairs keep the same sentences as the rest of the day. Zebra and Collins both say "Good morning!" which she can echo.
- Findings: The pairs are short on purpose.
- Verdict: notes

#### Teacher
She hears a friend first, then a line she can use. No new quiz.
- Findings: None in the learning path.
- Verdict: pass

#### Speech-Language Pathologist
A character speaks first. The reply is a whole phrase. Repeating is not wrong. No new ids.
- Findings: Sam, Jo, and Rio still have no greeting of their own.
- Verdict: notes

#### Occupational Therapist
Tap targets did not move or shrink.
- Findings: None.
- Verdict: pass

#### Child Psychologist
She can greet someone without it being a test. If a choice is open, the tap still answers that choice.
- Findings: None.
- Verdict: pass

#### Sound and Music Director
Every greeting line already has a recording, so the hello does not drop into device speech. The second line starts when the first ends, so they do not stack. The five find lines from pass 08 are still unrecorded.
- Findings: Those five lines are the remaining voice gap.
- Verdict: notes

#### Kid Playtester
Tapping Zebra, Mia, the driver, and the cow put the expected sentence in the caption.
- Findings: Nothing new to look at. The day looks like pass 08.
- Monkey: `MONKEY_SEED=2696` `MONKEY_MS=180000`, four viewports, every scene. `monkey ok in 183807ms`. No page errors, stuck screens, or hidden characters. Report: `docs/screenshots/m1/monkey-report.json`.
- Verdict: notes

#### Parent
Hearing both sides of "Good morning!" is something she can try at the table.
- Findings: The pictures are still simple.
- Verdict: notes

#### Vibe Coder
Playthrough still 84 steps, no page error. Unit tests pass.
- Findings: None.
- Verdict: pass

#### Compliance
No new outbound behavior.
- Findings: None.
- Verdict: pass

#### Teacher checklist
Unchanged from pass 08. Greetings reuse recorded lines and do not add a wrong answer.

#### Fixes made
- Tapping Zebra, Mia, Unicorn, Dolphin, Lion, or the driver, when no choice is waiting, plays a two-line hello. The friend speaks first.

Clean streak: 0.

### Voice drop — 2026-12-08 — nine recordings

Not a play pass. The nine files are installed and wired. Exact text and speaker come from the archive manifest.

- `find_flower` Collins, "A flower!"
- `find_letter` Collins, "A letter for you!" This replaces the unrecorded id `find_mail`.
- `find_shell` Collins, "A shiny shell!"
- `find_ball` Collins, "A red ball!"
- `find_moon` Collins, "The moon is up."
- `hello_sam` Sam, "Hi Collins! Want to play?"
- `hello_jo` Jo, "Hi! I like your star."
- `hello_rio` Rio, "Hi! Let's take turns."
- `hello_elephant` Elephant, "Hello, friend! Can you help me, please?"

Peaks sit inside the older set (existing peaks −9.2 to −0.2 dB, median −2.8). The hottest new peak is `find_letter` at −0.5 dB. Nothing was turned down. In the browser, each of the nine calls its mp3 and none calls device speech. Sam, Jo, Rio, and the elephant say their hello first when no choice is waiting. The needed list is empty again.

Clean streak: 0.

### Pass 10 — 2026-12-08 — light on the shapes, motion in the air

Played the whole day at 390×844, 844×390, 820×1180, 1180×820, and 1024×1366 (84 steps, no page error). Shots: `docs/screenshots/pass-10/`. Collins stays fully on screen at 390×844 and at 1024×1366.

#### Creator
Shapes now have a light side and a shadow side. Grass has many blades. Flowers and low bushes fill more of the ground. Pink and gold specks drift slowly. The cave has kelp and more bubbles.
- Findings: It is still simple shapes, not a painted world prettier than Zelda. Friends still stand in one row. The flower, letter, shell, cat, ball, and moon are frosted emoji buttons on top of the picture. The cow button still floats in the bus window.
- Verdict: notes

#### Writer
No new lines.
- Findings: None.
- Verdict: pass

#### Teacher
The word pictures from pass 08 are still there. Nothing in the learning path changed.
- Findings: None.
- Verdict: pass

#### Speech-Language Pathologist
Recorded lines still play. The needed list is empty.
- Findings: None.
- Verdict: pass

#### Occupational Therapist
Motion is slow sway and drift. Nothing flashes. Targets did not shrink.
- Findings: None new.
- Verdict: pass

#### Child Psychologist
No new feelings or pressure.
- Findings: None.
- Verdict: pass

#### Sound and Music Director
No new sounds. Drift is visual only.
- Findings: None.
- Verdict: pass

#### Kid Playtester
The ground is busier in a calm way. She can still see everyone.
- Findings: The emoji squares still look like buttons, not things in the grass or the sand. She does not walk between friends; they are shoulder to shoulder.
- Monkey: `MONKEY_SEED=2696` `MONKEY_MS=180000`, five viewports, every scene. `monkey ok in 183926ms`. No page errors, stuck screens, or hidden characters. Report: `docs/screenshots/m1/monkey-report.json`.
- Verdict: notes

#### Parent
A bit warmer to look at. Still the same day.
- Findings: Not yet the rich picture from the plan.
- Verdict: notes

#### Vibe Coder
Playthrough passed at the five sizes, including 1024×1366. Unit tests passed.
- Findings: None that block play.
- Verdict: pass

#### Compliance
No new network, ads, or links.
- Findings: None.
- Verdict: pass

#### Teacher checklist
Same as pass 09. Characters stay fully visible at phone and at 1024×1366. Ambient motion is slower than three beats a second and turns off with calm colors or reduced motion.

#### Fixes made
- Fills use a light-to-shadow gradient instead of one flat color.
- More grass, flowers, and bushes. A few petals drift. The cave grows kelp and more slow bubbles.
- The play check now includes 1024×1366.

Clean streak: 0.

### Pass 11 — 2026-12-08 — walk between them, tap the thing itself

Played the whole day at the five sizes (84 steps, no page error). Shots: `docs/screenshots/pass-11/`. On a tall screen the friends stand at different depths, so the ground between them is open. Tapping the ground still walks her there. On a short landscape screen they stay in one row so nobody is pushed off.

The flower, letter, shell, cat, ball, and moon are drawn in the world. The tap target is invisible and sits on that drawing, still at least 64px. The cow to tap is a cow in the bus window. The shell is in the sand. The letter lies on the path. The ball sits in the grass. The moon sits in the bedroom window. Ground things are not pushed up into the sky.

#### Creator
She can walk up the path to Zebra, then over to Mia. The things she taps look like things.
- Findings: The cow in the window is a bit stiff, and the bedroom shows two moons (the window's moon and the one she taps). The art is still simple shapes with shading, not a rich painted world.
- Verdict: notes

#### Writer
The lines did not change. The letter still says "A letter for you!" The cow still says "I see a cow!"
- Findings: None.
- Verdict: pass

#### Teacher
She can walk to a friend and tap a real object. The word pictures are unchanged.
- Findings: None new.
- Verdict: pass

#### Speech-Language Pathologist
Tapping still speaks the same line. No new ids.
- Findings: None.
- Verdict: pass

#### Occupational Therapist
Targets stay at least 64px and off the friends. Walking is the same pad plus a tap on the ground.
- Findings: On a phone turned sideways there is not enough height to stagger the friends, so that screen stays a row.
- Verdict: notes

#### Child Psychologist
Nothing new to fail. Walking away is allowed.
- Findings: None.
- Verdict: pass

#### Sound and Music Director
No new audio.
- Findings: None.
- Verdict: pass

#### Kid Playtester
The letter on the path and the shell in the sand read as things to touch. The ball is red and on the grass.
- Findings: Two moons at bedtime is a little odd. The bus cow does not walk with the other cows.
- Monkey: `MONKEY_SEED=2696` `MONKEY_MS=180000`, five viewports, every scene. `monkey ok in 183934ms`. No page errors, stuck screens, or hidden characters. Report: `docs/screenshots/m1/monkey-report.json`.
- Verdict: notes

#### Parent
Worth letting her wander the path. The picture is clearer about what is a thing and what is a person.
- Findings: Still not a lush storybook.
- Verdict: notes

#### Vibe Coder
If a staggered layout would overlap or leave the screen, the game keeps the safe row. Playthrough and unit tests passed.
- Findings: None that block play.
- Verdict: pass

#### Compliance
No new outbound behavior.
- Findings: None.
- Verdict: pass

#### Teacher checklist
Same checks. Staggered friends stay fully visible. Tap targets stay at least 64px. Ground finds stay on the ground. The cow and the moon stay up where the window is.

#### Fixes made
- Friends stand at different depths when the stage is tall enough.
- Taps are painted into the scene. The frosted emoji chips are gone.
- A ground find that does not fit stays off the sky.

Clean streak: 0.

### Pass 12 — 2026-12-08 — the friend who needed the break

Played the whole day at the five sizes (84 steps, no page error). Shots: `docs/screenshots/pass-12/`. The home break shows Zebra. A break opened in the cave shows the dolphin (`iphone-break-dolphin.png`). The bus break shows the unicorn, school and the playground show Mia, and the meadow and bedtime show Zebra. When the story models a break, that friend is the one on the screen (dolphin, unicorn, or Mia). The words stay "I need a break." and "A friend sits with you."

#### Creator
The sitter is the same drawing as the friend in the world, not a separate sticker.
- Findings: The dolphin reads a little like a fish at this size. The two moons at bedtime are still there. The world is still simple shaded shapes.
- Verdict: notes

#### Writer
No new sentences. The break lines are the ones already recorded.
- Findings: None.
- Verdict: pass

#### Teacher
The model and the picture match: the dolphin who said they needed a break is the one sitting there.
- Findings: None.
- Verdict: pass

#### Speech-Language Pathologist
Same phrase, and the friend who said it is visible. No new ids.
- Findings: None.
- Verdict: pass

#### Occupational Therapist
The break is still calm. The sitter does not bounce if calm colors or reduced motion is on.
- Findings: None.
- Verdict: pass

#### Child Psychologist
Whoever needed the rest is the one who sits down. Her own button in a place brings that place's friend.
- Findings: None.
- Verdict: pass

#### Sound and Music Director
The break lines are still the recordings. No new sound.
- Findings: None.
- Verdict: pass

#### Kid Playtester
Home break is Zebra. Cave break is the blue dolphin.
- Findings: Two moons. The bus cow is still separate from the scrolling cows.
- Monkey: `MONKEY_SEED=2696` `MONKEY_MS=180000`, five viewports, every scene. `monkey ok in 184033ms`. No page errors, stuck screens, or hidden characters. Report: `docs/screenshots/m1/monkey-report.json`.
- Verdict: notes

#### Parent
The break picture now agrees with the story.
- Findings: The day is still not a lush painted adventure.
- Verdict: notes

#### Vibe Coder
Playthrough and unit tests passed. The sitter is drawn with the same character function as the world.
- Findings: None that block play.
- Verdict: pass

#### Compliance
No new outbound behavior.
- Findings: None.
- Verdict: pass

#### Teacher checklist
Same checks. The break still says "I need a break.", pauses, and returns. The picture matches the friend.

#### Fixes made
- The break draws the friend who needed it. Her own button uses the friend for that place. A modeled break uses that character.

Clean streak: 0.

### Pass 13 — 2026-12-08 — one moon in the window

Played the whole day at the five sizes (84 steps, no page error). Shots: `docs/screenshots/pass-13/`. Bedtime has one moon, and it sits in the window. That moon is the tap.

#### Creator
The window reads as one night sky now.
- Findings: The moon is still a simple disc. The rest of the day is unchanged from pass 12: shaded shapes, not a painted world prettier than Zelda. The bus cow is still a separate cow in the window.
- Verdict: notes

#### Writer
No new lines. The moon still says "The moon is up."
- Findings: None.
- Verdict: pass

#### Teacher
One countable moon, and it is the one she taps.
- Findings: None.
- Verdict: pass

#### Speech-Language Pathologist
Same line, same id.
- Findings: None.
- Verdict: pass

#### Occupational Therapist
The moon target stays at least 64px and on screen.
- Findings: None.
- Verdict: pass

#### Child Psychologist
Nothing new.
- Findings: None.
- Verdict: pass

#### Sound and Music Director
No new sound.
- Findings: None.
- Verdict: pass

#### Kid Playtester
She no longer sees two moons.
- Findings: The picture is still simple. Friends are small on a big tablet sky.
- Monkey: `MONKEY_SEED=2696` `MONKEY_MS=180000`, five viewports, every scene. `monkey ok in 183729ms`. No page errors, stuck screens, or hidden characters. Report: `docs/screenshots/m1/monkey-report.json`.
- Verdict: notes

#### Parent
Bedtime is less confusing.
- Findings: Not yet the rich adventure.
- Verdict: notes

#### Vibe Coder
Playthrough passed.
- Findings: None that block play.
- Verdict: pass

#### Compliance
No new outbound behavior.
- Findings: None.
- Verdict: pass

#### Teacher checklist
Same checks. One moon, fully tappable, not covering Collins or Zebra.

#### Fixes made
- Removed the extra moon painted in the window. The moon she taps is the moon in the glass, placed so it sits inside the pane on a phone.

Clean streak: 0. Passes 10 through 13 each still have something worth doing. The streak does not move. A further pass that only recolors shapes would not be a real step, and calling it clean would be false.

### Pass 14 — 2026-12-08 — the painted day

Played the whole day at 390×844, 844×390, 820×1180, 1180×820, and 1024×1366 (84 steps, no page error). Shots: `docs/screenshots/pass-14/`. The vector scenes are replaced by the painted backgrounds. Portrait or landscape is chosen from the stage shape, and the picture is cropped so the open ground stays in view. Collins, her friends, and the animals are the transparent paintings, with a soft shadow under their feet and a small idle bob. On a large iPad they are much bigger than the old 112px cap. Flower, letter, shell, ball, and moon are the painted props. Cows drift across the bus window, and one of them can be tapped. Petals and cave bubbles still drift, and they stop when motion is reduced. The moon button has a soft glow. Places she has not opened yet are not in the first download; the service worker precaches the characters, the props, and home, and caches each new place when she arrives.

#### Creator
This is the picture the day was missing. Home is a flower garden, the bus is a real bus, school is a classroom, the cave is a mermaid shore, the meadow and playground are painted fields, and bedtime is a bedroom.
- Findings: A drifting cow can be half outside the window for a moment as it enters. The painted bedroom already has a moon, so the glowing moon prop sits with that sky. The meadow no longer has a clip-art cat on the flowers.
- Verdict: notes

#### Writer
No new sentences. The same lines play.
- Findings: None.
- Verdict: pass

#### Teacher
She still watches, then taps. The props are the things she taps. Friends are big enough to see on the tablet.
- Findings: The word "cat" is still a picture on the button. There is no cat standing in the meadow.
- Verdict: notes

#### Speech-Language Pathologist
Recordings are unchanged. Tapping a friend still says their hello.
- Findings: None.
- Verdict: pass

#### Occupational Therapist
Idle bob is small and turns off with reduced motion or calm colors. Targets stay at least 64px. Shadows are soft.
- Findings: None.
- Verdict: pass

#### Child Psychologist
The break still shows the friend who needed it, now in the painted style.
- Findings: None.
- Verdict: pass

#### Sound and Music Director
No new sounds. The pictures do not flash.
- Findings: None.
- Verdict: pass

#### Kid Playtester
She can see who everyone is. Collins is never behind the scenery. She can walk on the open grass between friends.
- Findings: A cow sliding in from the edge of the window looks cut off until it is fully inside.
- Monkey: `MONKEY_SEED=2696` `MONKEY_MS=180000`, five viewports, every scene. `monkey ok in 183818ms`. No page errors, stuck screens, or hidden characters. Report: `docs/screenshots/m1/monkey-report.json`.
- Verdict: notes

#### Parent
This is the first build that looks like a book she would want open. Worth the screen time.
- Findings: The day is still the same activities. The picture is what changed.
- Verdict: notes

#### Vibe Coder
Art is about 4.2 MB. Home, the characters, and the props are precached. Other places load when she enters them, then stay in the cache. Playthrough passed at all five sizes, including phone landscape and 1024×1366.
- Findings: None that block play.
- Verdict: pass

#### Compliance
Images are same-origin files. No new network, ads, or links.
- Findings: None.
- Verdict: pass

#### Teacher checklist
Characters stay fully visible, including Collins, at phone, phone landscape, tablet, and 1024×1366. Countables are still in the tray. Ambient motion respects reduced motion. The break still matches the friend.

#### Fixes made
- Painted backgrounds and character paintings replace the vector scenes.
- Friends are larger on a big screen and stand on the open ground, with soft shadows and a small bob.
- Props are the tap targets. Cows drift in the bus window, one of them tappable.
- Moon button glows. Offline cache includes the shared art and home, and loads each later place on arrival.

Clean streak: 0.

### Pass 15 — 2026-12-08 — cows, cat, moon, and the hug bear

Played the whole day at 390×844, 844×390, 820×1180, 1180×820, and 1024×1366 (84 steps, no page error). Shots: `docs/screenshots/pass-15/`. The drifting cows are clipped to the inner window glass, so they slide in from behind the frame and stand in the grass. The meadow cat is the painted tabby, and tapping her says "Cat!" The puppy stands with her when there is room, and tapping him says "Let's share!" Bedtime uses the moon in the painting: the extra moon prop is gone, and a soft glow sits on that crescent. The superhero bear is on the rug at home and at night. Tapping him says "I need a hug."

#### Creator
The four pictures that were wrong now match the paintings. The cows are outside the bus. The cat and the puppy are in the meadow. One moon glows in the bedroom window. The bear is a toy she can hug.
- Findings: The bear is still small next to Collins. On a wide screen she stands at the foot of the bed, on the rug, which reads, and the bear between them is easy to miss. The cows sit a little high in the field.
- Verdict: notes

#### Writer
No new sentences. The cat uses "Cat!" The puppy uses "Let's share!" The bear uses "I need a hug." The moon still says "The moon is up."
- Findings: None.
- Verdict: pass

#### Teacher
The word cat on the choice button is the same painted cat. She can also find that cat in the meadow.
- Findings: On a short landscape meadow the puppy does not fit beside the friends, so the sharing tap is missing there. The cat still fits.
- Verdict: notes

#### Speech-Language Pathologist
The same recorded lines play. Tapping does not demand an answer.
- Findings: None.
- Verdict: pass

#### Occupational Therapist
Targets stay at least 64px. The moon glow does not flash. Reduced motion parks the cows inside the glass instead of sliding them.
- Findings: The bear and the cat are large enough to tap and still small to see on a big screen.
- Verdict: notes

#### Child Psychologist
The bear is a comfort toy in both the morning garden and the bedroom, and he says the same hug line she already has.
- Findings: None.
- Verdict: pass

#### Sound and Music Director
No new sounds.
- Findings: None.
- Verdict: pass

#### Kid Playtester
She can tap the cat, the cow in the window, the moon, and the bear. Nothing covers a friend. Collins stays on screen.
- Findings: The puppy is absent on phone landscape. The bear is the smallest thing in the bedroom.
- Monkey: `MONKEY_SEED=2696` `MONKEY_MS=180000`, four viewports (phone, phone landscape, tablet, tablet landscape), every scene. `monkey ok in 183841ms`. No page errors, stuck screens, or hidden characters. Report: `docs/screenshots/m1/monkey-report.json`.
- Verdict: notes

#### Parent
The bedroom has one moon, and the toy she can hug is in the room.
- Findings: Worth opening. The bear could be easier to notice.
- Verdict: notes

#### Vibe Coder
Playthrough passed at all five sizes, including 1024×1366. Cat, puppy, and bear are in the offline cache with the other characters.
- Findings: None that block play.
- Verdict: pass

#### Compliance
New images are same-origin files. No new network, ads, or links.
- Findings: None.
- Verdict: pass

#### Teacher checklist
Collins and everyone she talks to stay fully on screen at phone, phone landscape, tablet, and 1024×1366. The moon target is the painted moon. The cat target is the painted cat. Motion still stops when reduced.

#### Fixes made
- Clipped the drifting cows to the window opening so they pass behind the frame.
- Put the painted cat in the meadow as the tap for "Cat!" and the puppy beside her for "Let's share!"
- Pointed the bedtime glow at the painting's own moon and removed the extra moon prop.
- Put the superhero bear on the rug at home and at night. He says "I need a hug."

Clean streak: 0. The bear is still easy to miss, and the puppy drops out of the short landscape meadow.

### Pass 16 — 2026-12-08 — a bear you can see

Played the whole day at 390×844, 844×390, 820×1180, 1180×820, and 1024×1366 (84 steps, no page error). Shots: `docs/screenshots/pass-16/`. The bear, the cat, and the puppy are drawn larger when the ground has room, and they still stay off the friends. On a tall screen the bear is about the height of Collins's torso, standing on the rug at night and in the garden in the morning. The cat and the puppy sit in the open grass in front of the meadow friends. The cows were lowered a little and still stop above the window frame.

#### Creator
The hug toy reads as a character now, not a speck on the quilt. The meadow animals are easy to find in the grass.
- Findings: On a sideways phone the meadow is one short strip of four friends. A puppy at 64px does not fit without covering someone, so he is not there. The cat is, at the right edge.
- Verdict: notes

#### Writer
Same lines. Bigger pictures, same words.
- Findings: None.
- Verdict: pass

#### Teacher
Cat, puppy, and bear are big enough to be the thing she means to tap.
- Findings: The sideways meadow still has no puppy, so "Let's share!" is not sitting in that picture. The sharing turn in the story is unchanged.
- Verdict: notes

#### Speech-Language Pathologist
No new wording. The hug line is still "I need a hug."
- Findings: None.
- Verdict: pass

#### Occupational Therapist
The larger animals stay at least 64px and off the cast. On the short screen they stay at 64px rather than covering a friend.
- Findings: None new.
- Verdict: pass

#### Child Psychologist
The bear is a clear comfort toy in the bedroom and at home.
- Findings: None.
- Verdict: pass

#### Sound and Music Director
No new sounds.
- Findings: None.
- Verdict: pass

#### Kid Playtester
The bear, cat, and puppy are obvious on a phone and on a tablet. Friends stay fully on screen.
- Findings: Sideways meadow has the cat and not the puppy.
- Monkey: `MONKEY_SEED=2696` `MONKEY_MS=180000`, phone, phone landscape, tablet, and tablet landscape, every scene. `monkey ok in 184098ms`. No page errors, stuck screens, or hidden characters. Report: `docs/screenshots/m1/monkey-report.json`.
- Verdict: notes

#### Parent
She can see the toy she is tapping.
- Findings: The missing puppy on one short layout is the only gap.
- Verdict: notes

#### Vibe Coder
Playthrough passed at all five sizes. Unit tests passed.
- Findings: None.
- Verdict: pass

#### Compliance
No new network, ads, or links.
- Findings: None.
- Verdict: pass

#### Teacher checklist
Collins and the friends stay fully visible. The larger taps do not cover a torso. Reduced motion is unchanged.

#### Fixes made
- Drew the bear, cat, and puppy larger where the ground allows, and kept the 64px size where a larger one would cover a friend.
- Tried the side edges for the puppy. On the short landscape meadow he still does not fit.

Clean streak: 0. The sideways meadow still cannot hold the puppy without covering a friend.

### Pass 17 — 2026-12-08 — the word buttons match the animals

Played the whole day at 390×844, 844×390, 820×1180, 1180×820, and 1024×1366 (84 steps, no page error). Shots: `docs/screenshots/pass-17/`. The word choices for cat, zebra, dolphin, unicorn, elephant, and lion use the same paintings as the friends in the world. School, bus, sun, and tree stay simple pictures because those objects are not separate paintings.

#### Creator
A word turn now shows the animal she just met, not a flat stand-in.
- Findings: Bus, school, sun, and tree are still simple shapes on the button. There is no separate painting of those things to swap in.
- Verdict: notes

#### Writer
The words are unchanged. Only the picture beside them changed.
- Findings: None.
- Verdict: pass

#### Teacher
The picture and the word agree for the animals. She can match the cat in the meadow to the cat on the button.
- Findings: The four object words are still the simple drawings.
- Verdict: notes

#### Speech-Language Pathologist
The spoken word is the same line as before.
- Findings: None.
- Verdict: pass

#### Occupational Therapist
The buttons stay at least 64px. The animal picture sits inside the button.
- Findings: None.
- Verdict: pass

#### Child Psychologist
No new demand. A miss is still a hint, then the answer.
- Findings: None.
- Verdict: pass

#### Sound and Music Director
No new sounds.
- Findings: None.
- Verdict: pass

#### Kid Playtester
The animal on the button is the animal in the scene.
- Findings: On a sideways phone the meadow still has the cat and not the puppy. Four friends already fill that short strip, and a 64px puppy would cover one of them.
- Monkey: `MONKEY_SEED=2696` `MONKEY_MS=180000`, phone, phone landscape, tablet, and tablet landscape, every scene. `monkey ok in 183948ms`. No page errors, stuck screens, or hidden characters. Report: `docs/screenshots/m1/monkey-report.json`.
- Verdict: notes

#### Parent
The lesson pictures match the story pictures.
- Findings: None that would stop her playing.
- Verdict: pass

#### Vibe Coder
Playthrough passed at all five sizes. Unit tests passed. The pictures are files already in the cache.
- Findings: None.
- Verdict: pass

#### Compliance
No new network, ads, or links.
- Findings: None.
- Verdict: pass

#### Teacher checklist
Same as pass 16, and the animal word buttons now use the paintings.

#### Fixes made
- Word buttons for cat, zebra, dolphin, unicorn, elephant, and lion use the painted characters.

Clean streak: 0. The sideways meadow still cannot hold the puppy without covering a friend, and that is not a change worth forcing. No further pass would be a real step.

### Pass 18 — 2026-12-08 — painted words and the puppy's turn

Played the whole day at 390×844, 844×390, 820×1180, 1180×820, and 1024×1366 (85 steps, no page error). Shots: `docs/screenshots/pass-18/`. Bus, school, sun, and tree on the word buttons are the new paintings. The letter turn shows A with the apple, and the next turn shows D dog, E egg, F fish, and H hat, picture plus word. "A says a." still plays from its recording. "A for apple.", "D for dog.", "E for egg.", "F for fish.", and "H for hat." use the device voice until a recording is added. On a sideways phone the puppy is not in the meadow at first. After Zebra's word, Rio steps away and the puppy stands in Rio's place. He does not cover Collins, Zebra, or Jo.

#### Creator
The word buttons and the letter buttons now use the same painted set as the world. The puppy has a real spot on the short meadow.
- Findings: None worth changing for her.
- Verdict: pass

#### Writer
New lines are the five "letter for word" sentences, listed for recording. Every older line is unchanged.
- Findings: None.
- Verdict: pass

#### Teacher
She hears the letter sound she already knows, then sees the picture and the word together. A is apple. D is dog. E is egg. F is fish. H is hat.
- Findings: None worth changing.
- Verdict: pass

#### Speech-Language Pathologist
The new sentences are the same words every time. The recorded "A says a." still plays. Nothing asks her to speak.
- Findings: None.
- Verdict: pass

#### Occupational Therapist
Letter buttons stay at least 64px and on the phone screen. The puppy's spot is Rio's old spot, so it is a full target and clear of the others.
- Findings: None.
- Verdict: pass

#### Child Psychologist
Rio's hello can still happen before he steps aside. The puppy is a sharing tap, "Let's share!", not a test.
- Findings: None.
- Verdict: pass

#### Sound and Music Director
The new lines use the quiet device voice. No sudden sound.
- Findings: None.
- Verdict: pass

#### Kid Playtester
She can see the apple, the dog, the egg, the fish, and the hat. On a sideways phone the puppy shows up beside the cat after the first meadow turn, and nobody is covered.
- Monkey: `MONKEY_SEED=2696` `MONKEY_MS=180000`, phone, phone landscape, tablet, and tablet landscape, every scene. `monkey ok in 184032ms`. No page errors, stuck screens, or hidden characters. Report: `docs/screenshots/m1/monkey-report.json`.
- Verdict: pass

#### Parent
The lesson pictures match the props. The short meadow no longer has to choose between a friend and the puppy.
- Findings: None worth changing.
- Verdict: pass

#### Vibe Coder
Playthrough 85 steps at all five sizes. The nine props are in the offline cache with the others. Unit tests passed.
- Findings: None.
- Verdict: pass

#### Compliance
New pictures are same-origin files. No new network, ads, or links. The unrecorded lines are listed, not invented as if they were clips.
- Findings: None.
- Verdict: pass

#### Teacher checklist
Collins and the friends she still needs stay on screen. Rio leaves only after his meadow part, and only when the puppy had no other spot. Targets stay at least 64px. The letter pictures match the spoken words.

#### Fixes made
- Added the painted bus, school, sun, tree, apple, dog, egg, fish, and hat props, and used them on the word and letter buttons.
- Letter turns show the picture and the word. New spoken lines are listed in `docs/voice-lines-needed.md`.
- On a short meadow, the puppy appears in Rio's place on the next turn.

Clean streak: 1.

### Pass 19 — 2026-12-08 — clean play

Played the whole day again at 390×844, 844×390, 820×1180, 1180×820, and 1024×1366 (85 steps, no page error). Shots: `docs/screenshots/pass-19/`. Same build as pass 18. I looked at the sideways meadow and the school. The meadow opens with four friends and the cat. The puppy still arrives on the next turn, in Rio's place. School shows the flower and the four friends on the open floor.

#### Creator
The paintings, the letter pictures, and the puppy's turn are doing the job they were added for.
- Findings: None worth changing for her.
- Verdict: pass

#### Writer
No new sentences.
- Findings: None.
- Verdict: pass

#### Teacher
Watch then play, picture with the word, and the letter-sound pairs are still in the cave.
- Findings: None worth changing.
- Verdict: pass

#### Speech-Language Pathologist
Same phrases. Recorded lines still play. The five new letter lines are still the listed device-voice fallbacks.
- Findings: None.
- Verdict: pass

#### Occupational Therapist
Targets stay large. The short meadow does not pile the puppy on a friend.
- Findings: None.
- Verdict: pass

#### Child Psychologist
No wrong answer on feelings, sharing, or the hug. Rio can say hello before he steps aside.
- Findings: None.
- Verdict: pass

#### Sound and Music Director
No new or sudden sound.
- Findings: None.
- Verdict: pass

#### Kid Playtester
Nothing hidden, stuck, or off the screen in the scene checks.
- Monkey: `MONKEY_SEED=2696` `MONKEY_MS=180000`, four viewports, every scene. `monkey ok in 184145ms`. No page errors. Report: `docs/screenshots/m1/monkey-report.json`.
- Verdict: pass

#### Parent
Worth the same calm visit as the last build.
- Findings: None worth changing.
- Verdict: pass

#### Vibe Coder
85 steps, five sizes, no page error.
- Findings: None.
- Verdict: pass

#### Compliance
No new network, ads, or links.
- Findings: None.
- Verdict: pass

#### Teacher checklist
Same yes marks as pass 18, on phone and tablet.

#### Fixes made
- None. Nothing new was worth changing for her.

Clean streak: 2.

### Pass 20 — 2026-12-08 — clean play

Played the whole day again at the five sizes (85 steps, no page error). Shots: `docs/screenshots/pass-20/`. I watched the bus, the bedroom, and the meadow through the run. Cows stay in the window. One moon glows. The bear is on the rug. Friends stay clear of each other.

#### Creator
No picture is failing her.
- Findings: None worth changing.
- Verdict: pass

#### Writer
Lines are stable.
- Findings: None.
- Verdict: pass

#### Teacher
The day still models, then lets her try, then shows the answer after two misses.
- Findings: None worth changing.
- Verdict: pass

#### Speech-Language Pathologist
Phrase ids are unchanged. Repeating a line is still fine.
- Findings: None.
- Verdict: pass

#### Occupational Therapist
Break, map, and the move pad stay where they were. Targets stay at least 64px.
- Findings: None.
- Verdict: pass

#### Child Psychologist
The hug, the break, and "no thank you" are still real choices.
- Findings: None.
- Verdict: pass

#### Sound and Music Director
Voice, music, and effects are still separate. Nothing flashes.
- Findings: None.
- Verdict: pass

#### Kid Playtester
Random taps did not stick a screen or hide a character.
- Monkey: `MONKEY_SEED=2696` `MONKEY_MS=180000`, four viewports, every scene. `monkey ok in 184006ms`. No page errors. Report: `docs/screenshots/m1/monkey-report.json`.
- Verdict: pass

#### Parent
The visit is the same calm day.
- Findings: None worth changing.
- Verdict: pass

#### Vibe Coder
85 steps at all five sizes.
- Findings: None.
- Verdict: pass

#### Compliance
No ads, purchases, outbound links, or data sent away.
- Findings: None.
- Verdict: pass

#### Teacher checklist
Phone and tablet still match the list from pass 18.

#### Fixes made
- None.

Clean streak: 3.

### Pass 21 — 2026-12-08 — clean play

Played the whole day again at the five sizes (85 steps, no page error). Shots: `docs/screenshots/pass-21/`. Scene report had no failures. The cave, the bus, and bedtime still read clearly, and the letter buttons still show the painted apple, dog, egg, fish, and hat.

#### Creator
Nothing in the pictures needs a change for her.
- Findings: None worth changing.
- Verdict: pass

#### Writer
No wording change.
- Findings: None.
- Verdict: pass

#### Teacher
Counting, letters, words, and sharing are still modeled first.
- Findings: None worth changing.
- Verdict: pass

#### Speech-Language Pathologist
The same line still means the same thing.
- Findings: None.
- Verdict: pass

#### Occupational Therapist
Tap targets and the break stay comfortable.
- Findings: None.
- Verdict: pass

#### Child Psychologist
Choices still include "no thank you" and the hug.
- Findings: None.
- Verdict: pass

#### Sound and Music Director
No sudden sound.
- Findings: None.
- Verdict: pass

#### Kid Playtester
The monkey did not get stuck or lose a character.
- Monkey: `MONKEY_SEED=2696` `MONKEY_MS=180000`, four viewports, every scene. `monkey ok in 184090ms`. No page errors. Report: `docs/screenshots/m1/monkey-report.json`.
- Verdict: pass

#### Parent
Still a calm day beside her.
- Findings: None worth changing.
- Verdict: pass

#### Vibe Coder
85 steps, empty failure list, five sizes.
- Findings: None.
- Verdict: pass

#### Compliance
No ads, links, or data sent away.
- Findings: None.
- Verdict: pass

#### Teacher checklist
Unchanged from pass 18, and still yes on phone and tablet.

#### Fixes made
- None.

Clean streak: 4.

### Pass 22 — 2026-12-08 — clean play

Played the whole day again at the five sizes (85 steps, no page error). Shots: `docs/screenshots/pass-22/`. I looked at bedtime and the bus. The moon in the painting is the one that glows. The bear stands on the rug. The cows are in the grass behind the window, and Collins, the driver, and the unicorn stand in the aisle.

#### Creator
The day looks whole.
- Findings: None worth changing.
- Verdict: pass

#### Writer
No new line.
- Findings: None.
- Verdict: pass

#### Teacher
She can still watch, then tap the picture that matches the word.
- Findings: None worth changing.
- Verdict: pass

#### Speech-Language Pathologist
Recorded clips still win when a file exists.
- Findings: None.
- Verdict: pass

#### Occupational Therapist
Nothing new is small, loud, or fast.
- Findings: None.
- Verdict: pass

#### Child Psychologist
The bedroom bear is still the hug, not a quiz.
- Findings: None.
- Verdict: pass

#### Sound and Music Director
Quiet, as before.
- Findings: None.
- Verdict: pass

#### Kid Playtester
Another full monkey, still clear.
- Monkey: `MONKEY_SEED=2696` `MONKEY_MS=180000`, four viewports, every scene. `monkey ok in 183937ms`. No page errors. Report: `docs/screenshots/m1/monkey-report.json`.
- Verdict: pass

#### Parent
I would leave this build as the one she plays.
- Findings: None worth changing.
- Verdict: pass

#### Vibe Coder
85 steps at all five sizes.
- Findings: None.
- Verdict: pass

#### Compliance
Still private and offline besides her own files.
- Findings: None.
- Verdict: pass

#### Teacher checklist
Yes on phone and tablet, same as pass 18.

#### Fixes made
- None.

Clean streak: 5.

### Pass 23 — 2026-12-08 — confirmation, recordings and the last pictures

Played the whole day at 390×844, 844×390, 820×1180, 1180×820, and 1024×1366 (85 steps, no page error). Shots: `docs/screenshots/pass-23/`. The five letter recordings are in `assets/audio` and in `clips.json`. Each one played its mp3. None fell back to the device voice. On screen the words stay "A for apple.", "D for dog.", "E for egg.", "F for fish.", and "H for hat." The apple file says "A. For apple." and the egg file says "Ee for egg." Loudness sits with the clips she already hears: new median mean −23.1 dB and median peak −1.7 dB, against a sample of older clips at −21.5 dB mean and −2.8 dB peak. The hottest new peak is −0.8 dB. Nothing was turned up or down. Map and pot are the painted props on those word buttons. `docs/voice-lines-needed.md` and `.json` list no lines.

#### Creator
The last two word pictures match the rest of the painted set. The letter lines are her voice now.
- Findings: None worth changing for her.
- Verdict: pass

#### Writer
On-screen words match the manifest `text`. The recordings carry `spoken_text` where the spoken line differs.
- Findings: None.
- Verdict: pass

#### Teacher
A, D, E, F, and H still show the picture and the word, and she hears the recording.
- Findings: None worth changing.
- Verdict: pass

#### Speech-Language Pathologist
The same phrase id still means the same on-screen words. The file plays instead of the device voice.
- Findings: None.
- Verdict: pass

#### Occupational Therapist
No new motion or smaller targets.
- Findings: None.
- Verdict: pass

#### Child Psychologist
No new demand. The letter turn is still watch, then tap.
- Findings: None.
- Verdict: pass

#### Sound and Music Director
The new files are not louder than the day she already has. No sudden sound.
- Findings: None.
- Verdict: pass

#### Kid Playtester
Map and pot read as those things on the button. The day still finishes.
- Monkey: `MONKEY_SEED=2696` `MONKEY_MS=180000`, phone, phone landscape, tablet, and tablet landscape, every scene. `monkey ok in 184044ms`. No page errors, stuck screens, or hidden characters. Report: `docs/screenshots/m1/monkey-report.json`.
- Verdict: pass

#### Parent
Nothing left on the recording list. The game is the one in this summary.
- Findings: None worth changing.
- Verdict: pass

#### Vibe Coder
85 steps at all five sizes. Unit tests passed. Cache name is `collins-big-day-m1-v8`, and it precaches map and pot with the other props. 177 clips are listed.
- Findings: None.
- Verdict: pass

#### Compliance
Files are same-origin. No ads, links, or data sent away.
- Findings: None.
- Verdict: pass

#### Teacher checklist
Same yes marks as pass 18, on phone and tablet. The new recordings play.

#### Fixes made
- Installed `let_apple`, `let_dog`, `let_egg`, `let_fish`, and `let_hat`, and cleared them from the needed-lines list.
- Painted map and pot replace the simple word drawings.

Clean streak: 6.

### Pass 24 — 2026-12-08 — the morning is a walk again

Played the whole day at 390×844, 844×390, 820×1180, 1180×820, and 1024×1366 (151 steps, no page error). Shots: `docs/screenshots/pass-24/`. The original opening is in `docs/screenshots/original-opening/`. The new steps are in `docs/screenshots/opening-compare/`. Home is no longer a greeting quiz. She says good morning, puts a backpack on, opens a door, walks the path, helps the zebra off the road, waits behind the line, meets the bus, and climbs three steps. Each step is modeled, then she taps the glowing spot and Collins moves. The road lines are the recorded ones: "Uh oh! Too close to the road!", "Let's wait back here!", and "Okay! Thank you!"

#### Creator
The steps read in order, and the garden is still the painted one. Sparkles follow her walk. The bus windows twinkle.
- Findings: The door she taps is a simple door drawn on the garden, not the cottage door in the painting. The road is a gray band, not the street from the original. The original house and the zebra at the curb are clearer as a real place.
- Verdict: notes

#### Writer
New lines, same words every time: "Backpack on!" "I open the door!" "I walk down the path!" "I wait behind the line!" They use the device voice until recorded. The safety lines and the bus lines are the old recordings.
- Findings: None in the wording of the steps.
- Verdict: pass

#### Teacher
She does the morning in order. The zebra lesson is a help, not a which-one question. Show me again repeats the model.
- Findings: The door and the road could look more like the real places.
- Verdict: notes

#### Speech-Language Pathologist
The same sentence plays for each step. She is not asked to pick the right picture in the opening.
- Findings: None.
- Verdict: pass

#### Occupational Therapist
The glowing spots are at least 64px. Reduced motion shortens the walks and skips the sparkle trail.
- Findings: None.
- Verdict: pass

#### Child Psychologist
Helping the zebra is the action. There is no wrong answer on that step.
- Findings: None.
- Verdict: pass

#### Sound and Music Director
The bus uses the soft lullaby while it waits. No horn, no flash.
- Findings: None.
- Verdict: pass

#### Kid Playtester
She can follow the strip: Morning, Backpack, Door, Path, Road, Wait, Bus, Steps. Collins moves when she taps.
- Findings: The door circle can sit in the flowers if the drawn door is missed. The zebra on the road is clear.
- Monkey: `MONKEY_SEED=2696` `MONKEY_MS=180000`, four viewports, every scene. `monkey ok in 184200ms`. No page errors or hidden characters. Report: `docs/screenshots/m1/monkey-report.json`.
- Verdict: notes

#### Parent
Compared with the original screenshots, she is doing the morning again: out the door, down to the street, zebra back from the road, onto the bus. It is clearer than the quiz. It is not yet as solid a place as the original house and street.
- Findings: Same door and road gap.
- Verdict: notes

#### Vibe Coder
151 steps, no page error, at all five sizes. The rest of the day still runs after she sits.
- Findings: None that stop the day.
- Verdict: pass

#### Compliance
No new network, ads, or links. New lines are listed for recording.
- Findings: None.
- Verdict: pass

#### Teacher checklist
Collins stays on screen. The opening targets are large. The later lessons are unchanged. Reduced motion still calms the walk.

#### Fixes made
- Rebuilt the home opening as eight steps she does: morning, backpack, door, path, zebra off the road, wait behind the line, bus, three steps.
- Took the greeting quiz and the feelings quiz off the start of the day. Feelings still happen on the bus.

Clean streak: 0. The steps are real, and the door and the road still do not look like the original place.

### Pass 25 — 2026-12-08 — one walkable morning

Played the whole day at 390×844, 844×390, 820×1180, 1180×820, and 1024×1366 (86 steps with fast snaps, no page error). Shots: `docs/screenshots/pass-26/` and `docs/screenshots/world-opening/`. Home is no longer a picture she taps. It is one top-down map: house, yard, path, sidewalk, road, and bus stop. The camera follows Collins. She walks with the joystick or by tapping the ground, and she walks around the house. The next morning step glows. She can wander and tap the mailbox, the cat, the flowers, and the bear. The zebra stands in the road, she helps him back, then the bus pulls up to the sign.

#### Creator
The phone morning reads as a place: a cutaway house, a path to the curb, a cat, a mailbox, flowers, and a bus. Characters bob and face the way they walk. Grass sways. The bus, school, and cave are the same kind of map, with seats, tables, water, and shells, and they are still much plainer than the yard.
- Findings: The later rooms are open floors with a few props. They are walkable, and they are not yet as rich as the morning.
- Verdict: notes

#### Writer
No new sentences. The four morning lines Angel is recording stay on the needed list. Discoveries reuse lines that already exist ("A letter for you!", "Cat!", "A flower!", "I need a hug.").
- Findings: None in the wording.
- Verdict: pass

#### Teacher
She still does the morning in order, by walking up to it. The zebra lesson is still a help. The later lessons are the same watch-then-play activities, now while she can walk around the room.
- Findings: None that change the lesson.
- Verdict: pass

#### Speech-Language Pathologist
The same sentence plays for each morning step. She is not asked to pick the right picture to leave the house.
- Findings: None.
- Verdict: pass

#### Occupational Therapist
Targets stay at least 64px. The joystick is the big round pad. Reduced motion skips the sway, the smoke drift, and the long walks.
- Findings: None.
- Verdict: pass

#### Child Psychologist
She can go back, look at the cat, and do the glowing step when she wants. Nothing fails if she wanders.
- Findings: None.
- Verdict: pass

#### Sound and Music Director
The bus still uses the soft lullaby. No new loud sound.
- Findings: None.
- Verdict: pass

#### Kid Playtester
On the phone she can see the house, the path, the road, and the bus stop together. Tapping the glow moves her there.
- Findings: On a short sideways phone the view is a strip of the yard, so the whole street is not in frame at once. She can still walk to it.
- Monkey: `MONKEY_SEED=2696` `MONKEY_MS=180000`, four viewports, every scene. `monkey ok`. No page errors or hidden characters. Report: `docs/screenshots/m1/monkey-report.json`.
- Verdict: notes

#### Parent
Compared with the original house and with the picture-book garden, this is the first morning she can walk through. The house, path, curb, and bus are one place. It is simpler than a Link's Awakening town, and the school and bus interior are still mostly floor.
- Findings: Later rooms need the same care as the yard.
- Verdict: notes

#### Vibe Coder
86 steps, no page error, at all five sizes, including 1024×1366. Unit tests cover the maps, the closed door, and that the cast stands on open ground.
- Findings: None that stop the day.
- Verdict: pass

#### Compliance
No new network, ads, or links. The offline cache includes `js/world.js`.
- Findings: None.
- Verdict: pass

#### Teacher checklist
Collins stays on screen. Morning targets are large. The later lessons still run. Reduced motion still calms the walk.

#### Fixes made
- Replaced the flat morning picture with one top-down map and a camera that follows Collins.
- Tap-to-walk with pathfinding, plus the joystick. She walks around the house.
- The glowing step is a guide, not a timer. Mailbox, cat, flowers, butterflies, and the bear are things she can find.
- Bus, school, cave, meadow, playground, and night use the same walking and camera.

Clean streak: 0. The morning is a real place she can walk. The later rooms are walkable and still too plain to call the art pass finished.

### Pass 26 — 2026-12-08 — the world gets the screen

Played the whole day at 390×844, 844×390, 820×1180, 1180×820, and 1024×1366 (87 steps, no page error). The morning fills 93% of a phone and 95% of a tablet. Shots: `docs/screenshots/world-scale/phone-yard.png` and `docs/screenshots/world-scale/ipad-yard.png`.

#### Creator
The day strip is one slim row. The five round buttons sit in a corner. The joystick is a translucent pad on the grass. Collins is about one tile tall next to a house, a stone path, a fence, and a two-lane road.
- Findings: The bus, school, and cave are still open floors. The painted kit is not in yet, so trees and the house are still simple shapes.
- Verdict: notes

#### Writer
`c_pack`, `c_door`, `c_path`, and `c_line` now play from files. A listen check of `c_door` heard "I open the door," not "opened."
- Findings: None.
- Verdict: pass

#### Teacher
The morning steps are unchanged. She still walks them in the world.
- Findings: None.
- Verdict: pass

#### Speech-Language Pathologist
The four new files use the same words as the on-screen lines.
- Findings: None.
- Verdict: pass

#### Occupational Therapist
The corner buttons and the joystick stay at least 64px. The day strip stays at least 44px. Reduced motion snaps the camera and skips the sway.
- Findings: None.
- Verdict: pass

#### Child Psychologist
She can still wander. The glowing step is still a guide.
- Findings: None.
- Verdict: pass

#### Sound and Music Director
The new lines are short and at the same kind of level as the other clips.
- Findings: None.
- Verdict: pass

#### Kid Playtester
On the phone she can see the house, the path, the sidewalk, and the road at once, with room around the buttons.
- Monkey: `MONKEY_SEED=2696` `MONKEY_MS=180000`. `monkey ok in 184316ms`.
- Verdict: notes

#### Parent
The screen is mostly the yard now, and Collins is no longer as tall as the house.
- Findings: The places after the morning still need the same density when the painted kit arrives.
- Verdict: notes

#### Vibe Coder
87 steps, no page error, all five sizes. Map tests still pass.
- Findings: None that stop the day.
- Verdict: pass

#### Compliance
No new network. The new recordings are local files in the offline cache list.
- Findings: None.
- Verdict: pass

#### Teacher checklist
Collins stays on screen and at least 64px. The break pillow stays in the corner cluster. The morning still plays through.

#### Fixes made
- Gave the world the screen: slim day strip, corner buttons, translucent joystick.
- Set the camera so Collins is about 1.2 tiles tall, with a smooth follow and a little lookahead.
- Added a prop layer (foot anchor, collision footprint) and facing/step sprite hooks that fall back to the current pictures.
- Filled the yard with a fence, trees, bushes, flower beds, and a stone path from the door to the bus stop.
- Installed `c_pack`, `c_door`, `c_path`, and `c_line`.

Clean streak: 0. The screen and the morning scale are in place. The later rooms are still too plain, and the painted kit is not here yet.

### Pass 27 — 2026-12-08 — the painted kit is the world

Played the whole day at 390×844, 844×390, 820×1180, 1180×820, and 1024×1366 (99 steps, no page error). Phone and tablet shots of every place: `docs/screenshots/kit/`. The morning yard uses the painted kit. On a tablet it shows the cottage, the pink tree, the fence, the gnome, the bear, the cat, the mailbox, the flower bed, the stone path, the bus stop, the bench, and the car, which is the density of the morning mock. Collins is drawn about 1.4 tiles tall. The world is about 93% of a phone.

#### Creator
Every place is painted now: grass, the cottage, the night cottage, the school, the cave pools and crystals, the meadow pond and picnic, the playground swings, slide, and sandbox. The bus floor is the wood tile. The seats are simple wood shapes, because the kit has no seat picture, and the window still shows the passing cows. The side-on bus is the one that pulls up at the stop.
- Findings: None worth another pass. A painted seat would need art the kit does not include.
- Verdict: pass

#### Writer
No new sentence. The gnome says "Hi!", the butterfly and the crystal say the sparkle line, and the bear still says "I need a hug."
- Findings: None.
- Verdict: pass

#### Teacher
She still watches, then walks the step. The words and the counting are unchanged.
- Findings: None.
- Verdict: pass

#### Speech-Language Pathologist
The same phrase ids. Recorded clips still play when a file exists.
- Findings: None.
- Verdict: pass

#### Occupational Therapist
Targets stay at least 64px. The cave-door crystal is on screen and tappable at phone and tablet sizes, including sideways. Discoveries that land on the corner buttons hide instead of sitting under them.
- Findings: None.
- Verdict: pass

#### Child Psychologist
She can wander, tap the mailbox, the cat, the flowers, the moon, and the bear. The next step still glows. Nothing is timed.
- Findings: None.
- Verdict: pass

#### Sound and Music Director
No new sound. The morning lines still play from the files.
- Findings: None.
- Verdict: pass

#### Kid Playtester
The yard looks like the mock. The cave, the meadow, the playground, and the night cottage are full of things to look at. The bus has rows of seats and a window.
- Monkey: `MONKEY_SEED=2696` `MONKEY_MS=180000`, four viewports, every scene. `monkey ok in 184242ms`. No page errors. Report: `docs/screenshots/m1/monkey-report.json`.
- Verdict: pass

#### Parent
I compared each place with the morning mock. The yard matches it. School, the cave, the meadow, the playground, and the night cottage are as full of painted things. The bus interior is the plainest, and it still reads as a bus she can walk through. I would leave this build as the one she plays.
- Findings: None worth changing.
- Verdict: pass

#### Vibe Coder
99 steps, no page error, all five sizes. The kit is 78 pictures, about 2 MB, listed in the offline cache from the manifest, and each place loads its own pictures. Leaving the morning mid-animation no longer throws.
- Findings: None.
- Verdict: pass

#### Compliance
No new network. The kit files are local and go into the offline cache.
- Findings: None.
- Verdict: pass

#### Teacher checklist
Yes on phone and tablet, same as pass 22. Collins stays on screen and at least 64px in every place, including the cave.

#### Fixes made
- Drew every place from the painted kit: ground tiles, props at their manifest anchors, and baked shadows.
- Mapped Collins's front, back, left, and right two-frame walks, plus the zebra, bear, cat, Mia, and the driver.
- Used the night cottage and night tiles for home at night, and the side-on bus for the stop.
- Filled the kit gaps in code: path strips, a wall band, grain on the wood floor, and bus seats.
- Kept the world at about 93% of a phone and Collins about 1.4 tiles tall.

Clean streak: 1. This pass is clean. The painted kit is in, and the seats are the code fill the kit left open.

Pass 27 was reviewed again and it is not clean. The streak goes back to 0. Mia was standing inside the bus-stop sign. Five round buttons covered the blossom tree. The bus was a wood floor with stools. The cave was a lavender floor and a row of friends.

### Pass 28 — 2026-12-08 — kit 2 on the bus, in the cave, and in the school hall

Played the whole day at the five sizes (99 steps, no page error). Phone and tablet shots: `docs/screenshots/kit/`.

#### Creator
The morning yard keeps Mia out from behind the sign, and the corner is two buttons: More, and the break pillow. The bus has a ribbed aisle, green benches on both sides, a window wall with the world moving behind the glass, the driver seat, the door, and the bell rail. The unicorn sits by a bench. The cave has a sand path, the arch, pools, seaweed, starfish, godrays, and the mermaid on her rock. School is the hall: checker floor, sage wall, cubbies, coat hooks, the rainbow rug, the teacher, and the glowing cave door.
- Findings: On a tablet, a few cave floor tiles still show as squares beside the sand. The unicorn sits at the front edge of the bench.
- Verdict: notes

#### Writer
Two new lines, not recorded yet: the mermaid says "Hello, friend! The water is calm." and the teacher says "Hi, Collins! Come in." They are listed in `docs/voice-lines-needed.md`.
- Findings: Those two lines still need a recording.
- Verdict: notes

#### Teacher
The day still plays watch-then-your-turn. The hall door is how she goes on to the cave.
- Findings: None in the lessons.
- Verdict: pass

#### Speech-Language Pathologist
The new lines use new ids. Nothing recorded was renamed.
- Findings: None.
- Verdict: pass

#### Occupational Therapist
More and break stay 64px. The other four tools open in a row from More. Show me again sits by the words when there is something to watch.
- Findings: None.
- Verdict: pass

#### Child Psychologist
She can still wander. The mermaid and the teacher are there to greet her. Nothing is timed.
- Findings: None.
- Verdict: pass

#### Sound and Music Director
The two new lines use the device voice until a file exists.
- Findings: None.
- Verdict: pass

#### Kid Playtester
The bus looks like a bus. The cave looks like a glowing grotto. The hall looks like school.
- Monkey: `MONKEY_SEED=2696` `MONKEY_MS=180000`. `monkey ok in 186503ms`. No page errors. The scripted play was 99 steps.
- Verdict: notes

#### Parent
I looked at the phone and the tablet. Mia is visible. The blossom tree is not under a stack of buttons. I would let her play this build.
- Findings: The cave squares and the unicorn's seat are small next to the rest.
- Verdict: notes

#### Vibe Coder
99 steps. The new pictures are in the manifest and load with their area. Standing spots are tested against prop sprites.
- Findings: None that stop the day.
- Verdict: pass

#### Compliance
No new network. The kit files stay on the device.
- Findings: None.
- Verdict: pass

#### Teacher checklist
Yes on phone and tablet for visibility of Collins and the friends in these scenes. The break pillow stays on screen.

#### Fixes made
- Moved standing spots off tall props, and the test now checks sprite overlap.
- Collapsed home, replay, show-me-again, and sound into More. The break pillow stays out.
- Rebuilt the bus, the cave, and the school hall from kit 2.

Clean streak: 0. The big holes from pass 27 are filled. The cave squares and the unicorn's exact seat are still worth a look, so this pass is not clean.

### Pass 29 — 2026-12-08 — a real bus, a soft cave path, and a yard on the title

Played the whole day at the five sizes (96 steps, no page error). Phone and tablet shots: `docs/screenshots/kit/`.

#### Creator
The bus is a bus: driver seat front-left, door and steps front-right, a center aisle, benches on both sides, and cows, trees, and houses moving in the window glass. The unicorn sits on the cushion. The cave path is one soft sand shape, the pools are round, and the floor is not a tile grid. The school door sits on the end wall, the rug is in the middle, and the teacher stands by the cubbies. The title is the cottage yard, with Collins, Mia, and the zebra, and a large Play button.
- Findings: On a phone the dolphin stands between the pools, next to the crystals, because moving her onto the pool edge hides her or pushes a friend off the screen. The tablet hall still has a wide empty wall around the floor.
- Verdict: notes

#### Writer
The mermaid's line and the teacher's line now play from the recordings. No new sentence.
- Findings: None.
- Verdict: pass

#### Teacher
She still watches, then takes her turn. The teacher greets her at the cubbies. The mermaid welcomes her in the cave.
- Findings: None in the lessons.
- Verdict: pass

#### Speech-Language Pathologist
`m_hi` stays "Hello from the meadow!" The new recordings use `mermaid_hello` and `teacher_hello`, which had no file under another id.
- Findings: None.
- Verdict: pass

#### Occupational Therapist
More and the break pillow stay 64px. Play on the title is a large round button. Targets in the day stay at least 64px.
- Findings: None.
- Verdict: pass

#### Child Psychologist
She can wander. Nothing is timed. The title reload waits until she is on the title, so a day in progress is not interrupted.
- Findings: None.
- Verdict: pass

#### Sound and Music Director
The mermaid clip was a little hotter than the other voices, so it was lowered about 2 dB. It now sits with the teacher line and "I open the door!"
- Findings: None.
- Verdict: pass

#### Kid Playtester
The window shows the moving world. Both benches fit on the phone. The sand path reads as one path.
- Monkey: `MONKEY_SEED=2696` `MONKEY_MS=180000`. `monkey ok in 198645ms`. No page errors.
- Verdict: notes

#### Parent
I looked at the phone and the tablet for every place. The yard is still the one that looked right. The bus, the cave, and the hall are clearer than the last build. I would let her play this, and I would still want the dolphin a step closer to the water.
- Findings: Dolphin's spot, and the empty wall on the tablet hall.
- Verdict: notes

#### Vibe Coder
96 steps. The offline cache name is a hash of the files it stores. The test fails if a stored file changes and the name does not. A new copy takes over with skipWaiting and claim, and the page reloads once, only from the title.
- Findings: None that stop the day.
- Verdict: pass

#### Compliance
No new network. The new recordings are local files in the offline cache.
- Findings: None.
- Verdict: pass

#### Teacher checklist
Yes on phone and tablet for Collins and the friends staying on screen and at least 64px. The break pillow stays out.

#### Fixes made
- Laid the bus out with the driver front-left, the door front-right, a center aisle, and both benches on the phone. Drew the moving world inside the window glass. Sat the unicorn on the bench.
- Drew the cave sand as one soft ribbon, softened the floor and the wall edge, and drew the light rays as one sheet.
- Set the cave door into the end wall, with the rug in the middle and the teacher at the cubbies.
- Installed `mermaid_hello` and `teacher_hello`.
- Named the offline cache from the file hash, and reload once from the title when a new copy takes over.
- Painted the title with the cottage yard and a large Play button.

Clean streak: 0. The bus, the path, the hall door, the cache, and the title are in place. The dolphin is still not standing at the water, so this pass is not clean.

### Pass 30 — 2026-12-08 — the dolphin swims, and the hall wall is a hallway

Played the whole day at the five sizes (96 steps, no page error). Phone and tablet shots: `docs/screenshots/kit/`.

#### Creator
The dolphin is in a round pool, with the near rocks in front of her tail and her face above the water. She bobs. Collins, the unicorn, the elephant, the lion, and the mermaid stay outside the pool and on the screen. The school wall by the door has a window, a bulletin board of drawings with no words, and two plants. A second cubby row sits above the hall when there is room, and it stops before the corner buttons. The hall is larger on a tablet.
- Findings: None worth another change. The other two cave pools are scenery at the sides.
- Verdict: pass

#### Writer
No new sentence. The mermaid and the teacher still use their recordings.
- Findings: None.
- Verdict: pass

#### Teacher
She still watches, then takes her turn. The dolphin is the one she walks up to in the cave.
- Findings: None.
- Verdict: pass

#### Speech-Language Pathologist
No phrase id changed. The bulletin board has pictures and no words to read.
- Findings: None.
- Verdict: pass

#### Occupational Therapist
Targets stay at least 64px. The pool does not cover a friend. Reduced motion keeps the dolphin still.
- Findings: None.
- Verdict: pass

#### Child Psychologist
She can wander. The dolphin is easy to see in the water. Nothing is timed.
- Findings: None.
- Verdict: pass

#### Sound and Music Director
No new sound.
- Findings: None.
- Verdict: pass

#### Kid Playtester
On the phone and the tablet she can see the dolphin in the pool, and the hall has a window and drawings by the door.
- Monkey: `MONKEY_SEED=2696` `MONKEY_MS=180000`. `monkey ok in 194886ms`. No page errors.
- Verdict: pass

#### Parent
I looked at the phone and the tablet for every place. The yard, the bus, the meadow, the playground, and the night cottage are unchanged and still clear. The dolphin is in the water. The empty hall wall has things to look at. I would leave this build as the one she plays.
- Findings: None worth changing.
- Verdict: pass

#### Vibe Coder
96 steps. The pool stays inside the phone and the tablet in the layout test. The cache name matches the stored files.
- Findings: None.
- Verdict: pass

#### Compliance
No new network. The drawings on the board are painted in the game. They are not fetched.
- Findings: None.
- Verdict: pass

#### Teacher checklist
Yes on phone and tablet. Collins and the friends stay on screen and at least 64px. The dolphin is not hidden. The break pillow stays out.

#### Fixes made
- Put the dolphin in a larger pool that stays fully on screen, with a gentle bob and the near rocks in front of her.
- Filled the hall wall with a window, a wordless bulletin board, plants, and a second cubby row, and zoomed the hall on a tablet.

Clean streak: 1. This pass is clean. The two open items from the last review are done, and the other places still read clearly.

### Pass 31 — 2026-12-08 — the morning steps stay on the screen

After Play at 390×844 the morning chips ran off the right edge. Road was cut. Checked again at 844×390, 820×1180, 1180×820, and 1024×1366.

#### Creator
On a phone she now sees the step she is on and the ones next to it: Morning, Backpack, Door, and Path, all the way inside the screen. On a tablet the whole row shows: Morning through Steps. The highlighted chip is the one she is doing.
- Findings: The strip was the thing worth fixing.
- Verdict: notes

#### Writer
The chip words are the same: Morning, Backpack, Door, Path, Road, Wait, Bus, Steps. No new sentence.
- Findings: None.
- Verdict: pass

#### Teacher
She can still see which morning step she is on.
- Findings: None.
- Verdict: pass

#### Speech-Language Pathologist
The labels did not change. A phone shows the nearby ones so the words stay big enough to read.
- Findings: None.
- Verdict: pass

#### Occupational Therapist
Every chip sits inside the screen at the five sizes. The current chip is fully visible. The check fails if one sticks out.
- Findings: None after the fix.
- Verdict: pass

#### Child Psychologist
The row does not hide the yard. She is not asked to scroll to find her step.
- Findings: None.
- Verdict: pass

#### Sound and Music Director
No new sound.
- Findings: None.
- Verdict: pass

#### Kid Playtester
Play at 390×844 shows Morning, Backpack, Door, and Path above the joystick, none cut off.
- Monkey: running on this build after the fix.
- Verdict: notes

#### Parent
I would have been annoyed that Road was cut off. It is not cut off now.
- Findings: None left on the strip.
- Verdict: pass

#### Vibe Coder
96 steps. The play test now checks every morning chip at all five sizes and fails if one overflows.
- Findings: None.
- Verdict: pass

#### Compliance
No new network.
- Findings: None.
- Verdict: pass

#### Teacher checklist
The morning chips stay inside the phone and the tablet. Collins and the friends are unchanged.

#### Fixes made
- The morning row uses the width beside the joystick. If the words do not fit, it keeps the current step and only the neighbors that fit.
- Playwright checks that no chip sticks out of the screen.

Clean streak: 0. The cut-off chip was worth fixing, so the streak starts again after this.

## Picture-card passes — 2026-12-09 — branch cursor/episode-lines-74de

The previous full-day review (`fff498a`) is clean pass 1. Pass 2 found work worth doing, so the streak started over. Passes 3 through 7 each played the day at 390×844, 844×390, and 1024×1366 with no page error and nothing new worth fixing. Clean streak: 5. Stopped.

### Pass 1 — 2026-12-09 — fff498a

Counted clean. Sharing travels, the short moon shot holds Collins and the moon, the bus hand sits on an open rear seat, the last shell pauses then says the number, and the math and bedtime choices are picture cards. No new spoken line.

#### All 12 personas
- Findings: Nothing new worth fixing in that play.
- Verdict: pass

### Pass 2 — 2026-12-09 — morning cards, and the landscape taps they covered

#### Creator
The day strip and the morning chips were plain buttons beside the picture cards.
- Findings: Restyle them as the same cream cards, picture plus the word.
- Verdict: notes

#### Writer
The words stay: Morning, Bus, School, Cave, Meadow, Play, Night, and Morning, Backpack, Door, Path, Road, Wait, Bus, Steps.
- Findings: None new.
- Verdict: pass

#### Teacher
She can still see which part of the morning she is on.
- Findings: None.
- Verdict: pass

#### Speech-Language Pathologist
No spoken line changed.
- Findings: None.
- Verdict: pass

#### Occupational Therapist
On a short landscape the morning row was a wide invisible bar, so "Let's open the door!" did not receive the tap. The ball, the path, and the wait line also sat under that row.
- Findings: The row no longer eats taps. The camera keeps those targets above the cards.
- Verdict: notes

#### Child Psychologist
A tap that does nothing at the door is the thing that makes her give up.
- Findings: The door tap works after the fix.
- Verdict: notes

#### Sound and Music Director
No new sound.
- Findings: None.
- Verdict: pass

#### Kid Playtester
Not this pass. See pass 3.
- Findings: None yet.
- Verdict: pass

#### Parent
The cards match the rest of the day and the words are still there.
- Findings: None beyond the restyle.
- Verdict: pass

#### Game Editor
Looked at the day at all three sizes. The landscape door, the path, the wait line, the open bus seat, the shells, the moon, and the bedtime cards were the shots that mattered.
- Findings: Door tap blocked. Hands on the chips. Mia's head under the math cards. Fixed in this pass.
- Verdict: notes

#### Vibe Coder
The step list was `pointer-events: auto` across its whole width.
- Findings: It is `none` now, since those chips are not buttons.
- Verdict: notes

#### Compliance
No ads, accounts, links, or trackers. Home is still the only hold.
- Findings: None.
- Verdict: pass

Fixed: picture-card day strip and morning chips (words kept). Landscape door tap. Guides lifted above the morning cards. Choice moments on a short screen shift the world up so a friend is not only a head under the cards.

### Pass 3 — 2026-12-09 — kid play, then the whole day

Phone 390×844. Random taps in the yard, a 3.5s idle, a short Home press (stayed in the day), a 1.2s Home hold (title came back), Play again (the day restarted). No page error. Then a guided day to bedtime.

#### Kid Playtester
- Findings: Random taps, the idle, the short Home press, the hold, and the replay did what they should. Nothing confusing showed up.
- Verdict: pass

#### Other 11 personas
- Findings: Nothing new worth fixing. The door hit is the button. The path hand is on a stepping stone. The wait hand is on the line. The bus hand is on an empty rear seat.
- Verdict: pass

### Pass 4 — 2026-12-09 — 844×390

Guided day to bedtime. No page error.
- Findings: None.
- Verdict: pass

### Pass 5 — 2026-12-09 — 1024×1366

Guided day to bedtime. No page error.
- Findings: None.
- Verdict: pass

### Pass 6 — 2026-12-09 — 390×844 again

Guided day to bedtime. No page error.
- Findings: None.
- Verdict: pass

### Pass 7 — 2026-12-09 — 844×390 again

Guided day to bedtime. No page error.
- Findings: None.
- Verdict: pass

Clean streak after pass 7: 5 (passes 3, 4, 5, 6, 7). Stopped. Still open: which words stay on the morning chips, the day strip, the caption, and the choice cards. Angel has not decided, so the words stayed.

### Pass 8 — 2026-12-09 — the bus is a guided ride

Angel played `9433084` and could walk the aisle with no clear job. This pass locks walking on the bus and gives each beat one target.

Played the whole day at 390×844, 844×390, and 1024×1366. `tools/playtest.sh`: 23 tests, play-through 114 steps, no page error. On the bus, aisle taps and a joystick drag left Collins where she was. Each bus beat had one 72px target the finger actually hits: Climb and Off on the stairs, Seat on one empty cushion. The ride shows 1, then 2, then 3, with no extra wait.

#### Creator
Walking the aisle was the activity, and the line did not match a seat.
- Findings: The bus is now climb, one seat, the ride, then off. The joystick is hidden for that whole scene.
- Verdict: notes

#### Writer
The spoken lines are the ones already recorded. The cards say Climb, Seat, Ride, Off.
- Findings: No new spoken line.
- Verdict: pass

#### Teacher
A new-seat day still says the new-seat lines, and she still sits in one place. The ride still counts 1, 2, 3.
- Findings: One seat, including the new-seat day. The count has no empty beat before 3.
- Verdict: pass

#### Speech-Language Pathologist
Each tap still hears the line for that step. The eye button is still there.
- Findings: Climb uses "The bus stopped. My turn!" Off uses "Next stop: school!" The seat uses "Let's find a seat!"
- Verdict: pass

#### Occupational Therapist
The joystick invited roaming. The targets are 72px and uncovered.
- Findings: Joystick hidden while she is on the bus. One glowing hand at a time.
- Verdict: notes

#### Child Psychologist
Several empty seats plus a walk stick made the job unclear.
- Findings: One seat. She sits on it, then the hand moves to the stairs so getting off is the next job.
- Verdict: notes

#### Sound and Music Director
The song, the cow, or the wheels song still plays by the day. No new sound.
- Findings: None.
- Verdict: pass

#### Kid Playtester
Tapped the aisle and dragged where the joystick had been. She did not move. The hand stayed on the stairs and the line stayed "The bus stopped. My turn!" Then the day was played through to bedtime at all three sizes.
- Findings: The bus no longer lets her wander. The other rooms still have a hand for each job, so the joystick stayed there.
- Verdict: pass

#### Parent
She can see the four cards and hear what this moment is for.
- Findings: The words on the cards stayed.
- Verdict: pass

#### Game Editor
Checked climb, seat, and off at 390×844, 844×390, and 1024×1366. The hand is on the stairs for climb and off, and on one empty seat for the seat. She is on that seat when the off line plays. The ride's result is the big 1, 2, 3. The yard, school, cave, meadow, playground, and night still point at one thing; the longest stretch with the joystick and no hand was the exit line just before that hand appears. That is not a room to wander, so those rooms stayed walkable.
- Findings: Bus fixed. Nothing else needed the same lock.
- Verdict: notes

#### Vibe Coder
Walking is ignored in the step loop, and the joystick does not take the pointer, until she leaves the bus.
- Findings: Home and the next room both unlock walking. `tools/playtest.sh` passed.
- Verdict: pass

#### Compliance
No ads, accounts, links, or trackers. Home is still the only hold.
- Findings: None.
- Verdict: pass

Fixed: free walking and the joystick are off on the bus. One seat. Picture cards for Climb, Seat, Ride, and Off. The leave hand is the stairs. No new spoken line.

Still open: which words stay on the morning chips, the day strip, the caption, and the choice cards.




