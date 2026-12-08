# Voice lines still needed

Every phrase in `js/phrases.js` that has a recording plays from `assets/audio/{id}.mp3`. Device speech is only the fallback when a file is missing.

The letter lines are recorded: `let_apple`, `let_dog`, `let_egg`, `let_fish`, `let_hat`. On screen the words stay "A for apple." and the same pattern for D, E, F, and H. The apple recording says "A. For apple." and the egg recording says "Ee for egg."

The morning lines are recorded too: `c_pack` "Backpack on!", `c_door` "I open the door!", `c_path` "I walk down the path!", and `c_line` "I wait behind the line!"

These keeper lines stay as they are. Do not re-record them: "Time for school!", "Here comes the bus!", "Let's wait back here!", "The bus stopped. My turn!", "I hold the rail!", "Hello, bus driver!", "Let's go inside!", "We did it!"

Collins already says the numbers One through Ten (`n1`–`n10`). The dolphin lines below are the same counts in the dolphin's voice. Jessica's voice is Collins. The friend lines use that friend's voice.

| id | speaker | exact text | filename |
| --- | --- | --- | --- |
| goal_seat | Collins | Let's find a seat! | goal_seat.mp3 |
| goal_sit | Collins | Let's sit down! | goal_sit.mp3 |
| goal_line | Collins | Let's line up! | goal_line.mp3 |
| goal_swing | Collins | Let's take a turn! | goal_swing.mp3 |
| goal_moon | Collins | Let's find the moon! | goal_moon.mp3 |
| goal_shells | Dolphin | Let's count the shells! | goal_shells.mp3 |
| goal_star | Mermaid | Let's find the starfish! | goal_star.mp3 |
| goal_b | Zebra | Let's find B! | goal_b.mp3 |
| goal_hook | Teacher | Let's hang up the backpack! | goal_hook.mp3 |
| goal_share | Mia | Let's share! | goal_share.mp3 |
| try_this | Collins | Let's try this one. | try_this.mp3 |
| i_did_it | Collins | I did it! | i_did_it.mp3 |
| b_says_b | Collins | B says /b/. | b_says_b.mp3 |
| c_says_k | Collins | C says /k/. | c_says_k.mp3 |
| s_says_s | Collins | S says /s/. | s_says_s.mp3 |
| letter_b | Collins | B. | letter_b.mp3 |
| letter_c | Collins | C. | letter_c.mp3 |
| letter_s | Collins | S. | letter_s.mp3 |
| word_ball | Collins | Ball. | word_ball.mp3 |
| word_bear | Collins | Bear. | word_bear.mp3 |
| word_bucket | Collins | Bucket. | word_bucket.mp3 |
| word_shell | Collins | Shell. | word_shell.mp3 |
| word_star | Collins | Starfish. | word_star.mp3 |
| d_splash | Dolphin | Splash! | d_splash.mp3 |
| dolphin_1 | Dolphin | One! | dolphin_1.mp3 |
| dolphin_2 | Dolphin | Two! | dolphin_2.mp3 |
| dolphin_3 | Dolphin | Three! | dolphin_3.mp3 |
| dolphin_4 | Dolphin | Four! | dolphin_4.mp3 |
| dolphin_5 | Dolphin | Five! | dolphin_5.mp3 |
| dolphin_6 | Dolphin | Six! | dolphin_6.mp3 |
| dolphin_7 | Dolphin | Seven! | dolphin_7.mp3 |
| dolphin_8 | Dolphin | Eight! | dolphin_8.mp3 |
| dolphin_9 | Dolphin | Nine! | dolphin_9.mp3 |
| dolphin_10 | Dolphin | Ten! | dolphin_10.mp3 |

35 lines.

When a new line is added, put it here and in `docs/voice-lines-needed.json` before a recording exists. Same id, same words, every time. Do not rename an id that already has a file.
