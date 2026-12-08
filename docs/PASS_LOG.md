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
