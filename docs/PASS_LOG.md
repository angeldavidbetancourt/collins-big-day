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

#### Fixes made
-
```

## Passes

No pass has been filled in yet. Append the next one under this heading.

The monkey script was run once on this build (seed 2696, 180000 ms, phone and tablet, both orientations). It reported no page errors, stuck screens, or hidden characters. That run is only a harness check. It is not a filled pass. The raw result is `docs/screenshots/m1/monkey-report.json`.
