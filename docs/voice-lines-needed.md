# Voice lines still needed

Every phrase in `js/phrases.js` that has a recording plays from `assets/audio/{id}.mp3`. Device speech is only the fallback when a file is missing.

The on-screen words stay the text in `js/phrases.js`.

These keeper lines stay as they are. Do not re-record them unless Angel asks: "Time for school!", "Here comes the bus!", "Let's wait back here!", "The bus stopped. My turn!", "I hold the rail. Nice and safe!", "Hello, bus driver!", "Let's go inside!", "We did it!", "New seat. That's okay!"

`c_rail_safe` is recorded. The older id `c_rail` ("I hold the rail!") stays in the bank and is not spoken.

No lines are waiting.

When a new line is added, put it here and in `docs/voice-lines-needed.json` before a recording exists. Same id, same words, every time. Do not rename an id that already has a file.
