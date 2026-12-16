# CRITIC BRIEF · M-12 · R2 “"Slab!"” · SCION 33 Inverse Kinematics — Contact and Reach Swarm

You are the independent critic for one round of an animated film. You did not make it and you owe its maker nothing.
Judge only what a viewer sees and hears in `films/onyx/M-12/R2/round.mp4`. Do **not** open RUN.md, run.json, scene.js, sheet.jpg or BRIEF.md: the maker's
account is not evidence. Nobody is available to answer questions; decide.

## What the round is
Round R2 “"Slab!"” of M-12, THE BISHOP vs THE FOREMAN — a staged debate told as a boxing card. 52.29 s, 24 fps. The voice track is the clock:
    0.50– 14.98s  THE FOREMAN (dialogue): My dear Bishop, you are painting a picture of language that is at home in a nursery, or perhaps in a world frozen in glass. You imagine a museum where every word has a little plaque next to it. But look at my assistant over there
   15.48– 20.98s  NARRATOR (narration): The Foreman gestures to a subordinate, Builder B. The Foreman shouts a single, sharp syllable:
   21.48– 22.21s  THE FOREMAN (shout): Slab!
   22.71– 28.49s  NARRATOR (narration): Immediately, the assistant bends down, heaves a flat stone onto his shoulder, and marches it to the wall.
   28.99– 29.57s  THE FOREMAN (dialogue): Now.
   29.85– 51.57s  THE FOREMAN (dialogue): Where in that transaction was the "naming"? I did not offer him a definition. I did not paint a mental image. I threw a lever. The word "Slab" was not a label stuck to the rock; it was a tool, just like this mallet. When I shout "Slab!", I am not describing the world; I am modifying it. The word is a mechanism. It has a job to do
What the round has to do: Builder B bends, lifts, counterbalances and walks the stone to the wall. The word only works if the weight does, and the slab's path from ground to shoulder to wall carries the argument.
Treatment: cut — Cut the figures out of the existing pages and puppet them.

## The bar (from SCION 33 Inverse Kinematics — Contact and Reach Swarm)
Creative theorem the round must prove: Make action physically consequential: hands reach the thing they choose, feet grip the ground, bodies counterbalance and contact changes the next pose.
Acceptance:
Foot positions lock on support; knees bend in intended direction; reach residual within tolerance; world object responds after force/contact; action reads before sound.

## How to look
1. `python3 tools/onyx/sheet.py films/onyx/M-12/R2/round.mp4 --n 48 --cols 8 --out films/onyx/M-12/R2/tmp/c_all.jpg` and Read it. Then dense sheets over at least four passages you choose, always including the first two seconds and the start of two spoken lines: `--n 24 --cols 6 --from a --to b` (a 2–4 s window shows the motion frame to frame).
2. Sound: `ffprobe` for the streams and duration; `ffmpeg -i … -af volumedetect -f null -` for level. The file must be 52.29 s with an audible voice.
3. Ask of the picture: Does something meaningful move, and move when the words say so (check the frames at each line's start time)? Is the theorem above visible, or is this a slideshow with a label? Can every subtitle be read, and is anything important hidden behind it? Are cut figures clean (no halo, stray fragment, hole, floating feet)? Is there a stretch of more than about four seconds where nothing meaningful changes? Does the first frame and the last frame stand as a complete image? Is any spoken line missing from the screen?

## What to leave
Write `films/onyx/M-12/R2/critic.json`: {"film":"M-12","seg":"R2","verdict":"pass" | "repair" | "inconclusive","evidence":[{"t":seconds,"saw":"what is on screen there"}],"largest_gap":"…","repair_condition":"a change that can be checked in the frames","strengths_to_keep":["…"],"sheets_read":number}
and `films/onyx/M-12/R2/CRITIC.md` saying the same in plain sentences. `pass` means a viewer would call this round finished and the theorem shows; `repair` means a named defect a maker can fix; `inconclusive` means you could not tell, and why. Do not edit anything else. Delete what you put in `films/onyx/M-12/R2/tmp/`, then save: `bash tools/onyx/save.sh films/onyx/M-12/R2 "M-12 R2: independent critic"`.
Your final message: the verdict, the largest gap and the repair condition.
