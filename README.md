# Collins' Big Day

A calm day of play for Collins. She walks a small top-down world from morning at home, onto the bus, through school and a mermaid cave, out to a meadow and a playground, and home for bed.

She watches a friend do each activity, then has a turn. There is no fail screen and no timer. A pillow button on every screen says **I need a break** and waits with her.

## Play

On a phone, tablet, or computer, open:

**https://angeldavidbetancourt.github.io/collins-big-day/**

That address serves this folder from GitHub Pages (the Actions workflow `.github/workflows/pages.yml` publishes the `main` branch). Paths are relative, so the same files work in a subfolder.

Locally:

```bash
python3 -m http.server 8765
```

Then open `http://127.0.0.1:8765/`.

The top strip is the day, in pictures. A change of place is spoken first ("Next stop: the bus!") and fades in slowly. The eye shows the demonstration again. The arrow hears the last line. The pillow is always "I need a break." **My words** plays a phrase when she taps the card. **Grown-up** has voice, music, and sound levels, calm colors, skill levels, and a phrase card you can print. **Start fresh** on the Grown-up page asks once, then erases progress on this device. Home, during the day, is a short hold.

## Checks

```bash
npm test
```

That runs the level and layout tests. The browser pass needs Playwright:

```bash
npm install --no-save playwright@1.49.1
npx playwright install chromium
python3 -m http.server 8765
node tests/play.mjs http://127.0.0.1:8765/index.html?fast=1
```

Screenshots from that pass are in `docs/screenshots/m1/`.

## Notes

- Spoken lines that already have a recording play the MP3 in `assets/audio/`. Anything else uses the device's own speech until a recording is added. The list to record is `docs/voice-lines-needed.json`. The full phrase bank is `docs/phrase-bank.json` and `js/phrases.js`.
- The older 3D story is kept at `legacy/index-3d.html`. The game you play is `index.html`.
- Design notes: `docs/GAME_PLAN.md`. What the repo used to be: `docs/STATUS.md`.
- Nothing in the game calls out to the network except its own files. There are no accounts, ads, or purchases.
