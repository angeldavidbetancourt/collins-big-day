# Collins' Big Day — game plan

A calm, top-down day for Collins, age 5, kindergarten, possibly autistic, a gestalt language learner who learns by watching. Fun first. No enemies, no damage, no fail screen, no timer, no points to lose.

The day is one loop she can see:

**Morning at home → bus ride → school → mermaid cave → rainbow meadow → playground → home for bedtime.**

The day strip at the top is that path. The glowing stop is where she is. Any stop can be tapped again later. Nothing locks.

## How she plays

- The picture is a small top-down scene. She moves with the round pad or by tapping the ground. Targets are big (at least 64px). She does not have to stand on a pixel.
- Friends stand in a row that the layout fits on a phone, a phone on its side, and an iPad. Background houses, trees, and cave pillars stay in the band above their heads, so a pillar cannot cover her. Characters are drawn after the scenery, front-to-back by their feet.
- Counting shells (and any other counting set) opens a tray. Collins stands in her own column. The shells are buttons beside her, never under her sprite or under the bars.
- Every activity is **watch, then play**. A friend does it once, with the same words every time. **Show me again** (the eye) replays that demonstration. Then **Your turn!** She answers with taps. Speech is never required.
- A miss is quiet. The friend shows the answer again (the right card glows; the same sentence plays). A second miss shows the answer, says **"You tried so hard!"**, and the day moves on. Three successes in a row step that skill up. Two misses step it back. Nothing goes below the first rung. Levels live in `localStorage` only and reset from **Grown-up** (hold **Hold to start fresh**).

## What she is learning

She already knows colors, shapes, and counting to 10. The day starts with easy wins and grows.

| Skill | First rung | Later |
| --- | --- | --- |
| Counting | to 12 | 15, then 20 |
| Adding | 1 + 1 with dots | 2 + 1, 3 + 2, 4 + 3 |
| Letters | A, M, S | more letters on the card |
| Letter sounds | "M says mmm." | S, then A, with the ABC chant |
| Words | school, then animal words | bus, sun, and more pictures |

Colors and shapes stay in the pictures (red cape, yellow bus, the round sun). They are not quizzes.

## Phrase bank (same words every time)

All lines live in `js/phrases.js`. The full list is `docs/phrase-bank.json`. Lines that still need a Jessica (or character) recording are `docs/voice-lines-needed.json`. Drop a file in as `assets/audio/{id}.mp3` and add the name to `assets/audio/clips.json`.

Scripts she can carry out of the game, collected on **My words** once she has heard them:

- Morning: "Good morning!" "Can you help me, please?"
- Bus: "Hi, can I sit here?" "Thank you!"
- School: "My name is Collins." "Can I play too?"
- Cave and meadow: "Are you okay?" "Let's take turns." "I need a break." "Your body is yours." "No thank you."
- Playground: "My turn, please." "You can have a turn." "Stop, I don't like that." "That's not fair!"
- Sharing: "Do you want to share?" "Let's share!" "One for you, one for me." "I'm still using it. You can have it next."
- Feelings: "I feel happy." "I feel sad." "I feel mad." "I feel scared." "My tummy hurts." "I don't feel good." "I need a hug." "I need help."
- Night: "I had a big day!" "I love you."
- Praise, always the same: "Wonderful!" "Magic!" "You did it!" "Beautiful!" "You counted all the shells!" "Great job helping!" "You tried so hard!" "That was so kind!" "Great job taking turns!" "You took care of yourself!"

Chants: "Let's count together!" and "A, B, C, D, E, F, G!" Songs on the bus: wheels, twinkle, or a quiet look out the window.

## Feelings and breaks

The pillow button is on every screen. It says **"I need a break."** in Collins's voice, then **"You took care of yourself!"** The break is a dim room and a slow breath (still if she prefers reduced motion or calm colors), with soft music, and **I'm ready**, which returns to the same spot.

Animals get overwhelmed too. In the cave the dolphin says "I don't feel good." and "I need a break.", they rest, and the dolphin comes back with "I feel happy."

Morning, after the bus, and at bedtime she taps a face. Every face is a fine answer. The matching sentence plays, then the next kind step (a hug, help, or a break).

## Sharing

Collins is an only child. Mia, Sam, Jo, and Rio (different skin tones, hair, and clothes) are at home, school, the meadow, and the playground.

She watches both scripts: sharing, and "I'm still using it. You can have it next." Either tap is kind. If she shares, she gives apples, crayons, or balls one by one ("One for you, one for me."). The meadow is six apples for Jo and Rio. The lion's moment uses "That's not fair!" and then a fair split. The swing is "My turn, please." then "You can have a turn." A bump is "Stop, I don't like that." and the friend stops.

## Praise and stickers

Warm lines from the list above, a soft chime, and a sticker in her book (heart, apple, bus, shell, star, letter, flower, moon). At bedtime she can place one in her room. Stickers stay on the device until a grown-up resets the day.

## The day, beat by beat

1. **Home.** Hello. Feelings. Share a snack with Mia or keep using it. Good morning with Zebra. "Can you help me, please?" The road says "Uh oh! Too close to the road!" and walks her back. Then the bus.
2. **Bus.** Driver, three steps, a song, wave and count out the window, "Hi, can I sit here?" with Unicorn, a little bump, "Thank you!", feelings, school.
3. **School.** "My name is Collins." "Can I play too?" The word *school*. Crayons with Mia and Sam. The door becomes the cave.
4. **Cave.** Dolphin's break. The word *dolphin*. Shells, counted in the tray. Adding with dots. ABC chant and a letter sound. Unicorn, elephant, lion words. "Your body is yours." A fair share. The magic door.
5. **Meadow.** Rainbow, zebra word, six apples with Jo and Rio.
6. **Playground.** Swing turns, "Stop, I don't like that.", a fair share, another sum. Home.
7. **Night.** Feelings. "I had a big day!" "I love you." A sticker. **All done**, with every part of the day ready to play again.

## Sound, access, and privacy

- First tap unlocks sound. The round speaker button mutes. Hear-that-again replays the last line. Tapping a friend replays their line.
- No ads, accounts, chat, links out, analytics, or CDN fonts. Nothing is sent off the device. Progress is `localStorage` key `collins-big-day-v2`.
- `prefers-reduced-motion` stops sway, drifting scenery, and the breathing scale. Words still change from "In" to "Out".
- Installable: `manifest.webmanifest` and `sw.js` cache the game and the clips for offline play. Paths are relative so GitHub Pages works under `/collins-big-day/`.

## Milestones

**M1.** Done. Playable day, phrase bank, recorded clips plus speech fallback, break, feelings, sharing, adaptive levels, stickers, day strip, phone and iPad checks.

**M2.** The bus window shows trees and cows drifting by, and the count on the bus is cows, not shells. Recordings for every unrecorded line are listed in `docs/voice-lines-needed.md` for Angel to record and drop in. A softer drawing pass can still go further.

**M3.** Bedtime shows a wall where placed stickers sit. The meadow asks for the word cat. Grown-up settings include the phrase card (plain language, printable, no account).

**M4.** Not wrapped in Capacitor yet, on purpose. The site is a static folder (see `netlify.toml`, publish `.`, no plugins). No store listing, no tracking, no purchases. Nothing personal leaves the device.

**M5.** Counting through 20 and the ABC chant are in the game as speech until the recordings in `docs/voice-lines-needed.md` are added.
