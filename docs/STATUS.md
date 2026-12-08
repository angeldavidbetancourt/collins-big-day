# Collins' Big Day — status (Milestone 1)

This is a snapshot of the repo as it stood on the branch `cursor/collins-big-day-53a4` (same commit as `main`, `9e3f5d4`) and what Milestone 1 changed.

## What was already here

A single-file 3D story, `index.html` (now `legacy/index-3d.html`), plus `voice.json` (17 base64 MP3s) and a GitHub Pages workflow.

- **Engine:** Three.js r160 loaded from jsDelivr / unpkg. Google Fonts (Titan One, Andika) from a CDN. Both break the offline / no-third-party rule.
- **Play:** A scripted camera ride. Collins walks out of her house, meets Zebra, waits back from the road, boards the bus (three steps), rides to school, finds the word *school*, and the classroom becomes a mermaid cave. Dolphin, Elephant, Unicorn, and Lion teach words and tiny sums. A portal opens a rainbow meadow. Hold Home to rest.
- **Cast:** Collins (brown curls, red bow, blue suit, red cape, gold star), Zebra, Unicorn, Dolphin, Elephant, Lion, the bus driver, fairies.
- **Lines:** `const LINES` in the 3D file. `voice.json` covered 17 early lines. Angel's later archive (`final/*.mp3`) covers the full story line list (56 clips).
- **Learning:** school, dolphin, unicorn, elephant, lion, zebra; 1+1, 2+1, 1+2; count 3 shells. After two misses, wrong choices faded. There is a "Try again!" line. No day map, no free replay, no feelings, no sharing scripts, no break button.
- **Save:** `localStorage` key `collins-big-day-3d-1` stores sound on/off only.
- **Branches:** `main` and `cursor/collins-big-day-53a4` are the same commit. `gh-pages` is an older snapshot of the 3D file (behind by the Pages workflow and the lion framing commit). The new game is built on the newer commit, not on `gh-pages`.

## Bugs in the 3D build

- **Shells behind Collins.** Later commits moved her aside and aimed the camera, and Angel still saw the shells covered. The 3D shells live on the cave floor in the same space as her body.
- **Collins behind a cave pillar.** She can spawn where a column draws over her.
- **Animals off screen.** On a phone the camera can frame the room so the friend she needs is outside the picture.
- **CDN required.** With no network the 3D world shows "could not start."
- **Bus is a transition.** The ride is a camera move, not a scene she plays.

## What Milestone 1 ships

A new top-down game at `index.html` (plain HTML, CSS, and JS, no build step, no CDN). The 3D file is kept at `legacy/index-3d.html` so that work is not thrown away. It is not the game we publish.

Recorded clips live in `assets/audio/*.mp3` (~2 MB) with `clips.json`. The loader plays a clip when the file is listed and uses `speechSynthesis` otherwise.

See `docs/GAME_PLAN.md` for the full design and the milestones after this one.
