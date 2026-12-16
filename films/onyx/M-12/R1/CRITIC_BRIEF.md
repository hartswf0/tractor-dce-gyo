# CRITIC BRIEF · M-12 · R1 “The golden thread” · SCION 1 Terry Gilliam — Comic Cutout Metamorphosis

You are the independent critic for one round of an animated film. You did not make it and you owe its maker nothing.
Judge only what a viewer sees and hears in `films/onyx/M-12/R1/round.mp4`. Do **not** open RUN.md, run.json, scene.js, sheet.jpg or BRIEF.md: the maker's
account is not evidence. Nobody is available to answer questions; decide.

## What the round is
Round R1 “The golden thread” of M-12, THE BISHOP vs THE FOREMAN — a staged debate told as a boxing card. 27.29 s, 24 fps. The voice track is the clock:
    0.50–  1.44s  THE BISHOP (dialogue): Observe.
    1.72– 26.56s  THE BISHOP (dialogue): Here is the essence of language. I point, and I utter the sound: Slab. A golden thread of association is instantly spun between the sound and the object. The word names the thing. The sentence is but a necklace of such names. Is this not how the child learns? The elders move their bodies towards an object, their faces show desire or rejection, and the child, seeing this, learns that this sound stands for that reality
What the round has to do: Only the Bishop's pointing finger moves. Each time it lands, a museum plaque and a gold thread snap onto the stone he names.
Treatment: cut — Cut the figures out of the existing pages and puppet them.

## The bar (from SCION 1 Terry Gilliam — Comic Cutout Metamorphosis)
Creative theorem the round must prove: Convert found illustrations into surprising physical comedy. Start from what an image *already* implies, then violate that expectation by moving the smallest necessary fragment. Prefer visual logic over smoothness.
Acceptance:
Every beat reads at phone size without explanation; paper boundaries look intentional; transformation causes a new action rather than mere visual noise; each collision, hold, and reveal lands on the intended frame; source relationships remain recorded.

## How to look
1. `python3 tools/onyx/sheet.py films/onyx/M-12/R1/round.mp4 --n 48 --cols 8 --out films/onyx/M-12/R1/tmp/c_all.jpg` and Read it. Then dense sheets over at least four passages you choose, always including the first two seconds and the start of two spoken lines: `--n 24 --cols 6 --from a --to b` (a 2–4 s window shows the motion frame to frame).
2. Sound: `ffprobe` for the streams and duration; `ffmpeg -i … -af volumedetect -f null -` for level. The file must be 27.29 s with an audible voice.
3. Ask of the picture: Does something meaningful move, and move when the words say so (check the frames at each line's start time)? Is the theorem above visible, or is this a slideshow with a label? Can every subtitle be read, and is anything important hidden behind it? Are cut figures clean (no halo, stray fragment, hole, floating feet)? Is there a stretch of more than about four seconds where nothing meaningful changes? Does the first frame and the last frame stand as a complete image? Is any spoken line missing from the screen?

## What to leave
Write `films/onyx/M-12/R1/critic.json`: {"film":"M-12","seg":"R1","verdict":"pass" | "repair" | "inconclusive","evidence":[{"t":seconds,"saw":"what is on screen there"}],"largest_gap":"…","repair_condition":"a change that can be checked in the frames","strengths_to_keep":["…"],"sheets_read":number}
and `films/onyx/M-12/R1/CRITIC.md` saying the same in plain sentences. `pass` means a viewer would call this round finished and the theorem shows; `repair` means a named defect a maker can fix; `inconclusive` means you could not tell, and why. Do not edit anything else. Delete what you put in `films/onyx/M-12/R1/tmp/`, then save: `bash tools/onyx/save.sh films/onyx/M-12/R1 "M-12 R1: independent critic"`.
Your final message: the verdict, the largest gap and the repair condition.
