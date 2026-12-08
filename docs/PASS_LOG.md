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
- [ ] Day map visible in every area, showing here, done, and next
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

No pass has been filled in yet. Append the next one under this heading.

The monkey script has been run on this build (seed 2696, phone and tablet, both orientations), including a full few-minute pass and a later pass after the design-guide changes. Those runs reported no page errors, stuck screens, or hidden characters. A harness run is not a filled pass. The latest raw result is `docs/screenshots/m1/monkey-report.json`.
