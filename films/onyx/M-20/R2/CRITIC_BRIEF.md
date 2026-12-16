# CRITIC BRIEF · M-20 · R2 “The Valentine's seed” · SCION 48 State Machines — Characters That Can Refuse

You are the independent critic for one round of an animated film. You did not make it and you owe its maker nothing.
Judge only what a viewer sees and hears in `films/onyx/M-20/R2/round.mp4`. Do **not** open RUN.md, run.json, scene.js, sheet.jpg or BRIEF.md: the maker's
account is not evidence. Nobody is available to answer questions; decide.

## What the round is
Round R2 “The Valentine's seed” of M-20, THE SIMULATOR vs THE SIMULACRUM — a staged debate told as a boxing card. 48.50 s, 24 fps. The voice track is the clock:
    0.50– 12.36s  NARRATOR (narration): The other figure is THE SIMULACRUM (representing Generative Agents and LLMs). She holds no script, but a Memory Stream—a swirling log of everything that has ever happened in Smallville.
   12.86– 13.89s  THE SIMULACRUM (dialogue): He is boring.
   14.17– 15.07s  THE SIMULACRUM (dialogue): Watch this.
   15.57– 22.23s  NARRATOR (narration): She whispers a single thought into the ear of an agent named Isabella: "I want to throw a Valentine's Day party."
   22.51– 28.83s  NARRATOR (narration): She does not write a script. She does not program a "Party Mode." She simply plants the seed in the Memory Stream.
   29.11– 47.77s  NARRATOR (narration): Isabella wakes up. She checks her memory. She reflects: I want to throw a party. She plans: I need decorations. I need guests. She walks to the cafe. She sees Tom. She does not run a "Greet" subroutine. She retrieves her memory of Tom. She generates dialogue: "Hey Tom, are you free on the 14th?"
What the round has to do: One whisper, then Isabella's pause before she acts. The wait is where the reflection shows.
Treatment: cut — Cut the figures out of the existing pages and puppet them.

## The bar (from SCION 48 State Machines — Characters That Can Refuse)
Creative theorem the round must prove: Turn a cast into actors who perceive, choose, resist and remember, instead of puppets that obey buttons unconditionally.
Acceptance:
No unreachable/absorbing unintended states; choices conditioned on declared state; locomotion continuity; refusal has visual consequence; player can understand but not necessarily control.

## How to look
1. `python3 tools/onyx/sheet.py films/onyx/M-20/R2/round.mp4 --n 48 --cols 8 --out films/onyx/M-20/R2/tmp/c_all.jpg` and Read it. Then dense sheets over at least four passages you choose, always including the first two seconds and the start of two spoken lines: `--n 24 --cols 6 --from a --to b` (a 2–4 s window shows the motion frame to frame).
2. Sound: `ffprobe` for the streams and duration; `ffmpeg -i … -af volumedetect -f null -` for level. The file must be 48.50 s with an audible voice.
3. Ask of the picture: Does something meaningful move, and move when the words say so (check the frames at each line's start time)? Is the theorem above visible, or is this a slideshow with a label? Can every subtitle be read, and is anything important hidden behind it? Are cut figures clean (no halo, stray fragment, hole, floating feet)? Is there a stretch of more than about four seconds where nothing meaningful changes? Does the first frame and the last frame stand as a complete image? Is any spoken line missing from the screen?

## What to leave
Write `films/onyx/M-20/R2/critic.json`: {"film":"M-20","seg":"R2","verdict":"pass" | "repair" | "inconclusive","evidence":[{"t":seconds,"saw":"what is on screen there"}],"largest_gap":"…","repair_condition":"a change that can be checked in the frames","strengths_to_keep":["…"],"sheets_read":number}
and `films/onyx/M-20/R2/CRITIC.md` saying the same in plain sentences. `pass` means a viewer would call this round finished and the theorem shows; `repair` means a named defect a maker can fix; `inconclusive` means you could not tell, and why. Do not edit anything else. Delete what you put in `films/onyx/M-20/R2/tmp/`, then save: `bash tools/onyx/save.sh films/onyx/M-20/R2 "M-20 R2: independent critic"`.
Your final message: the verdict, the largest gap and the repair condition.
