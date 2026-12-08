# Voice lines still needed

Every phrase in `js/phrases.js` that has a recording plays from `assets/audio/{id}.mp3`. Device speech is only the fallback when a file is missing.

The letter lines are recorded: `let_apple`, `let_dog`, `let_egg`, `let_fish`, `let_hat`. On screen the words stay "A for apple." and the same pattern for D, E, F, and H. The apple recording says "A. For apple." and the egg recording says "Ee for egg."

The morning lines are recorded too: `c_pack` "Backpack on!", `c_door` "I open the door!", `c_path` "I walk down the path!", and `c_line` "I wait behind the line!"

| id | speaker | exact text | filename |
| --- | --- | --- | --- |
| m_hi | Mermaid | Hello, friend! The water is calm. | m_hi.mp3 |
| t_hi | Teacher | Hi, Collins! Come in. | t_hi.mp3 |

2 lines.

When a new line is added, put it here and in `docs/voice-lines-needed.json` before a recording exists. Same id, same words, every time. Do not rename an id that already has a file.
