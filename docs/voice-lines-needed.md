# Voice lines still needed

Every phrase in `js/phrases.js` that has a recording plays from `assets/audio/{id}.mp3`. Device speech is only the fallback when a file is missing.

The 73 lines that were waiting now have recordings. They are in `assets/audio/` and listed in `assets/audio/clips.json`. The on-screen words stay the text in `js/phrases.js`. A few recordings say the sound a little differently (B says buh, C says kuh, S says sss) and the sum recordings pause before the answer. The caption still shows the phrase-bank line, including the `...` in the sums.

These keeper lines stay as they are. Do not re-record them: "Time for school!", "Here comes the bus!", "Let's wait back here!", "The bus stopped. My turn!", "I hold the rail!", "Hello, bus driver!", "Let's go inside!", "We did it!"

No lines are waiting.

When a new line is added, put it here and in `docs/voice-lines-needed.json` before a recording exists. Same id, same words, every time. Do not rename an id that already has a file.
