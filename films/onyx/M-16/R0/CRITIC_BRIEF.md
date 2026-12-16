# CRITIC BRIEF · M-16 · R0 “Bell: the Library of Mind” · SCION 74 The Falls — A World Emerging From a Directory

You are the independent critic for one round of an animated film. You did not make it and you owe its maker nothing.
Judge only what a viewer sees and hears in `films/onyx/M-16/R0/round.mp4`. Do **not** open RUN.md, run.json, scene.js, sheet.jpg or BRIEF.md: the maker's
account is not evidence. Nobody is available to answer questions; decide.

## What the round is
Round R0 “Bell: the Library of Mind” of M-16, THE ARCHIVIST vs THE WIZARD — a staged debate told as a boxing card. 29.25 s, 24 fps. The voice track is the clock:
    0.50–  7.64s  NARRATOR (narration): In the vast Library of Mind, where the books of the world are kept, two scholars are arguing about how to organize the shelves.
    7.92– 28.54s  NARRATOR (narration): One is The Archivist (representing Predicate Calculus/Uniform Proof Procedures). He is a creature of immense patience and zero imagination. He insists that every fact must be written on a standard index card, and every question must be answered by blindly shuffling the entire deck until a logical match is found.
What the round has to do: Enter by the shelving system: the catalogue first, the two scholars found inside it.
Treatment: board — Use the page whole as a storyboard frame: hold it, move through it, cut on the line.

## The bar (from SCION 74 The Falls — A World Emerging From a Directory)
Creative theorem the round must prove: Make a coherent strange world emerge through a finite sequence of records whose omissions and cross-references matter. The directory's rules should create narrative pressure while individual cases keep exceeding their categories.
Acceptance:
- The records produce a shared world without requiring a separate exposition scene.
- At least two cross-references reward the viewer's memory.
- An omission has a consequence beyond creating an air of mystery.
- The recurring format permits variation in duration, image and tone.
- The final schema change follows from the cases rather than an arbitrary twist.

## How to look
1. `python3 tools/onyx/sheet.py films/onyx/M-16/R0/round.mp4 --n 48 --cols 8 --out films/onyx/M-16/R0/tmp/c_all.jpg` and Read it. Then dense sheets over at least four passages you choose, always including the first two seconds and the start of two spoken lines: `--n 24 --cols 6 --from a --to b` (a 2–4 s window shows the motion frame to frame).
2. Sound: `ffprobe` for the streams and duration; `ffmpeg -i … -af volumedetect -f null -` for level. The file must be 29.25 s with an audible voice.
3. Ask of the picture: Does something meaningful move, and move when the words say so (check the frames at each line's start time)? Is the theorem above visible, or is this a slideshow with a label? Can every subtitle be read, and is anything important hidden behind it? Are cut figures clean (no halo, stray fragment, hole, floating feet)? Is there a stretch of more than about four seconds where nothing meaningful changes? Does the first frame and the last frame stand as a complete image? Is any spoken line missing from the screen?

## What to leave
Write `films/onyx/M-16/R0/critic.json`: {"film":"M-16","seg":"R0","verdict":"pass" | "repair" | "inconclusive","evidence":[{"t":seconds,"saw":"what is on screen there"}],"largest_gap":"…","repair_condition":"a change that can be checked in the frames","strengths_to_keep":["…"],"sheets_read":number}
and `films/onyx/M-16/R0/CRITIC.md` saying the same in plain sentences. `pass` means a viewer would call this round finished and the theorem shows; `repair` means a named defect a maker can fix; `inconclusive` means you could not tell, and why. Do not edit anything else. Delete what you put in `films/onyx/M-16/R0/tmp/`, then save: `bash tools/onyx/save.sh films/onyx/M-16/R0 "M-16 R0: independent critic"`.
Your final message: the verdict, the largest gap and the repair condition.
