# CRITIC BRIEF · M-21 · R2 “"You are frozen"” · SCION 7 Peter Foldès — Drawn Metamorphosis

You are the independent critic for one round of an animated film. You did not make it and you owe its maker nothing.
Judge only what a viewer sees and hears in `films/onyx/M-21/R2/round.mp4`. Do **not** open RUN.md, run.json, scene.js, sheet.jpg or BRIEF.md: the maker's
account is not evidence. Nobody is available to answer questions; decide.

## What the round is
Round R2 “"You are frozen"” of M-21, THE ORACLE vs THE CHILD — a staged debate told as a boxing card. 28.21 s, 24 fps. The voice track is the clock:
    0.50– 14.30s  NARRATOR (narration): The other entity is THE CHILD, representing Adaptive Systems, Level 4 Knowledge. It is a messy, shifting cloud of code, constantly rewriting itself. It holds a toy block in one hand and a question mark in the other.
   14.80– 16.00s  THE CHILD (dialogue): You are frozen.
   16.28– 27.48s  THE CHILD (dialogue): You know the rules of grammar, but you do not know that a "steeple" is two green cubes and a pyramid. You know logic, but you do not know that if I drop a butterfly wing on a table, the table will not break.
What the round has to do: The cloud gathers into two green cubes and a pyramid, a steeple, and holds the block out.
Treatment: cut — Cut the figures out of the existing pages and puppet them.

## The bar (from SCION 7 Peter Foldès — Drawn Metamorphosis)
Creative theorem the round must prove: Use progressive transformation of drawn forms as narrative consequence. Every in-between should sustain shape identity long enough for the change to be felt.
Acceptance:
The transformation reads in grayscale; no unintended topological flips; key recognitions persist at planned frames; hand-authored exceptions override visibly bad interpolation.

## How to look
1. `python3 tools/onyx/sheet.py films/onyx/M-21/R2/round.mp4 --n 48 --cols 8 --out films/onyx/M-21/R2/tmp/c_all.jpg` and Read it. Then dense sheets over at least four passages you choose, always including the first two seconds and the start of two spoken lines: `--n 24 --cols 6 --from a --to b` (a 2–4 s window shows the motion frame to frame).
2. Sound: `ffprobe` for the streams and duration; `ffmpeg -i … -af volumedetect -f null -` for level. The file must be 28.21 s with an audible voice.
3. Ask of the picture: Does something meaningful move, and move when the words say so (check the frames at each line's start time)? Is the theorem above visible, or is this a slideshow with a label? Can every subtitle be read, and is anything important hidden behind it? Are cut figures clean (no halo, stray fragment, hole, floating feet)? Is there a stretch of more than about four seconds where nothing meaningful changes? Does the first frame and the last frame stand as a complete image? Is any spoken line missing from the screen?

## What to leave
Write `films/onyx/M-21/R2/critic.json`: {"film":"M-21","seg":"R2","verdict":"pass" | "repair" | "inconclusive","evidence":[{"t":seconds,"saw":"what is on screen there"}],"largest_gap":"…","repair_condition":"a change that can be checked in the frames","strengths_to_keep":["…"],"sheets_read":number}
and `films/onyx/M-21/R2/CRITIC.md` saying the same in plain sentences. `pass` means a viewer would call this round finished and the theorem shows; `repair` means a named defect a maker can fix; `inconclusive` means you could not tell, and why. Do not edit anything else. Delete what you put in `films/onyx/M-21/R2/tmp/`, then save: `bash tools/onyx/save.sh films/onyx/M-21/R2 "M-21 R2: independent critic"`.
Your final message: the verdict, the largest gap and the repair condition.
