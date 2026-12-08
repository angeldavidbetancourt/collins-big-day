# Voice lines still needed

Every phrase in `js/phrases.js` that has a recording plays from `assets/audio/{id}.mp3`. Device speech is only the fallback when a file is missing.

The find lines and hellos are recorded: `find_flower`, `find_letter`, `find_shell`, `find_ball`, `find_moon`, `hello_sam`, `hello_jo`, `hello_rio`, `hello_elephant`. `find_letter` says "A letter for you!" in Collins's voice.

| id | speaker | exact text | filename |
| --- | --- | --- | --- |
| let_apple | Collins | A for apple. | let_apple.mp3 |
| let_dog | Collins | D for dog. | let_dog.mp3 |
| let_egg | Collins | E for egg. | let_egg.mp3 |
| let_fish | Collins | F for fish. | let_fish.mp3 |
| let_hat | Collins | H for hat. | let_hat.mp3 |

5 lines. Until each file is in `assets/audio/` and listed in `clips.json`, the game speaks it with the device voice. `ph_a` ("A says a.") still plays from its recording on the A turn.

When a new line is added, put it here and in `docs/voice-lines-needed.json` before a recording exists. Same id, same words, every time. Do not rename an id that already has a file.
