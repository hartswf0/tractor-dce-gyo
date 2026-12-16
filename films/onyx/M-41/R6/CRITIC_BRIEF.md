# CRITIC BRIEF · M-41 · R6 “The silver burns” · SCION 59 Ball — Graphic Constancy Across Sources

You are the independent critic for one round of an animated film. You did not make it and you owe its maker nothing.
Judge only what a viewer sees and hears in `films/onyx/M-41/R6/round.mp4`. Do **not** open RUN.md, run.json, scene.js, sheet.jpg or BRIEF.md: the maker's
account is not evidence. Nobody is available to answer questions; decide.

## What the round is
Round R6 “The silver burns” of M-41, THE BROTHER vs THE MONEY CHANGER — a staged debate told as a boxing card. 22.33 s, 24 fps. The voice track is the clock:
    0.50–  8.99s  NARRATOR (narration): He takes the thirty pieces of silver. But this time, the substitution fails. The exchange does not stop the sacrifice; it enables it.
    9.49– 10.60s  THE MONEY-CHANGER (dialogue): I am innocent!
   10.88– 13.49s  THE MONEY-CHANGER (dialogue): I followed the rule! I tried to be a wise man!
   13.99– 21.63s  NARRATOR (narration): But the silver burns his hand. The Joker has turned up a skull. The cycle of exchange has collapsed back into the cycle of blood.
What the round has to do: The coin turns over once more and is a skull.
Treatment: make — No page exists yet for this film: the swarm draws the figure from the script.

## The bar (from SCION 59 Ball — Graphic Constancy Across Sources)
Creative theorem the round must prove: Hold one graphic anchor perceptually steady while its material, scale and social purpose change across images. The viewer should feel continuity of form and increasing instability of meaning without needing a digital morph.
Acceptance:
- The common anchor remains perceptually stable across the opening transitions.
- Material differences survive the common framing.
- The irregular object adds interest without being forcibly corrected.
- The contextual release changes the meaning of the sequence.
- The exit from the anchor provides a clear ending rather than an arbitrary final image.

## How to look
1. `python3 tools/onyx/sheet.py films/onyx/M-41/R6/round.mp4 --n 48 --cols 8 --out films/onyx/M-41/R6/tmp/c_all.jpg` and Read it. Then dense sheets over at least four passages you choose, always including the first two seconds and the start of two spoken lines: `--n 24 --cols 6 --from a --to b` (a 2–4 s window shows the motion frame to frame).
2. Sound: `ffprobe` for the streams and duration; `ffmpeg -i … -af volumedetect -f null -` for level. The file must be 22.33 s with an audible voice.
3. Ask of the picture: Does something meaningful move, and move when the words say so (check the frames at each line's start time)? Is the theorem above visible, or is this a slideshow with a label? Can every subtitle be read, and is anything important hidden behind it? Are cut figures clean (no halo, stray fragment, hole, floating feet)? Is there a stretch of more than about four seconds where nothing meaningful changes? Does the first frame and the last frame stand as a complete image? Is any spoken line missing from the screen?

## What to leave
Write `films/onyx/M-41/R6/critic.json`: {"film":"M-41","seg":"R6","verdict":"pass" | "repair" | "inconclusive","evidence":[{"t":seconds,"saw":"what is on screen there"}],"largest_gap":"…","repair_condition":"a change that can be checked in the frames","strengths_to_keep":["…"],"sheets_read":number}
and `films/onyx/M-41/R6/CRITIC.md` saying the same in plain sentences. `pass` means a viewer would call this round finished and the theorem shows; `repair` means a named defect a maker can fix; `inconclusive` means you could not tell, and why. Do not edit anything else. Delete what you put in `films/onyx/M-41/R6/tmp/`, then save: `bash tools/onyx/save.sh films/onyx/M-41/R6 "M-41 R6: independent critic"`.
Your final message: the verdict, the largest gap and the repair condition.
