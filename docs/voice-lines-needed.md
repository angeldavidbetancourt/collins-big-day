# Voice lines still needed

Every phrase in `js/phrases.js` that has a recording plays from `assets/audio/{id}.mp3`. Device speech is only the fallback when a file is missing.

The find lines and hellos are recorded: `find_flower`, `find_letter`, `find_shell`, `find_ball`, `find_moon`, `hello_sam`, `hello_jo`, `hello_rio`, `hello_elephant`. `find_letter` says "A letter for you!" in Collins's voice.

| id | speaker | exact text | filename |
| --- | --- | --- | --- |

0 lines.

When a new line is added, put it here and in `docs/voice-lines-needed.json` before a recording exists. Same id, same words, every time. Do not rename an id that already has a file.
