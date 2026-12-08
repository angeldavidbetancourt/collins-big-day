# Voice lines still needed

Every phrase in `js/phrases.js` has a recording in `assets/audio/{id}.mp3`, listed in `assets/audio/clips.json`. The game plays that file. Device speech is only the fallback when a file is missing.

The 107 lines that were on this list are recorded, including `u_cat` (Unicorn, "Can you find the word cat?", `u_cat.mp3`). That id was already in `docs/voice-lines-needed.json` with the same speaker and text.

| id | speaker | exact text | filename |
| --- | --- | --- | --- |

0 lines.

When a new line is added, put it here and in `docs/voice-lines-needed.json` before a recording exists. Same id, same words, every time. Do not rename an id that already has a file.
