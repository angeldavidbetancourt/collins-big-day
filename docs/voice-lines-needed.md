# Voice lines still needed

Every phrase in `js/phrases.js` that has a recording plays from `assets/audio/{id}.mp3`. Device speech is only the fallback when a file is missing.

The on-screen words stay the text in `js/phrases.js`.

These keeper lines stay as they are. Do not re-record them unless Angel asks: "Time for school!", "Here comes the bus!", "Let's wait back here!", "The bus stopped. My turn!", "Hello, bus driver!", "Let's go inside!", "We did it!", "New seat. That's okay!"

Angel changed the rail keeper. The old id `c_rail` ("I hold the rail!") stays in the bank and is not spoken. The game now says a new id.

| id | speaker | exact text | filename |
| --- | --- | --- | --- |
| c_rail_safe | Collins | I hold the rail. Nice and safe! | c_rail_safe.mp3 |

1 line.

When a new line is added, put it here and in `docs/voice-lines-needed.json` before a recording exists. Same id, same words, every time. Do not rename an id that already has a file.
