# Voice lines still needed

Every phrase in `js/phrases.js` that has a recording plays from `assets/audio/{id}.mp3`. Device speech is only the fallback when a file is missing.

The letter lines are recorded: `let_apple`, `let_dog`, `let_egg`, `let_fish`, `let_hat`. On screen the words stay "A for apple." and the same pattern for D, E, F, and H. The apple recording says "A. For apple." and the egg recording says "Ee for egg."

| id | speaker | exact text | filename |
| --- | --- | --- | --- |
| c_pack | Collins | Backpack on! | c_pack.mp3 |
| c_door | Collins | I open the door! | c_door.mp3 |
| c_path | Collins | I walk down the path! | c_path.mp3 |
| c_line | Collins | I wait behind the line! | c_line.mp3 |

4 lines.

When a new line is added, put it here and in `docs/voice-lines-needed.json` before a recording exists. Same id, same words, every time. Do not rename an id that already has a file.
