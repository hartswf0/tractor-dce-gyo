# CRITIC BRIEF · M-26 · R4 “The forearm smash” · SCION 94 Chuck Jones: The Evolution of an Artist — A Constraint That Changes the Performance

You are the independent critic for one round of an animated film. You did not make it and you owe its maker nothing.
Judge only what a viewer sees and hears in `films/onyx/M-26/R4/round.mp4`. Do **not** open RUN.md, run.json, scene.js, sheet.jpg or BRIEF.md: the maker's
account is not evidence. Nobody is available to answer questions; decide.

## What the round is
Round R4 “The forearm smash” of M-26, THE PROMOTER vs THE SEMIOLOGIST — a staged debate told as a boxing card. 23.71 s, 24 fps. The voice track is the clock:
    0.50– 11.14s  NARRATOR (narration): Suddenly, the hero—a clean-cut man with a noble jaw—grabs Thauvin and delivers a "forearm smash" to his chest. Thauvin collapses in a heap of quivering jelly.
   11.64– 12.38s  THE SEMIOLOGIST (dialogue): There!
   12.66– 23.00s  THE SEMIOLOGIST (dialogue): The forearm smash! It is the ultimate sign of catastrophe. It is grandiloquent. It is excessive. It is the pure gesture that separates Good from Evil.
What the round has to do: Wind-up, blow, collapse into jelly. Excessive and exact, with the pose held past comfort.
Treatment: cut — Cut the figures out of the existing pages and puppet them.

## The bar (from SCION 94 Chuck Jones: The Evolution of an Artist — A Constraint That Changes the Performance)
Creative theorem the round must prove: Demonstrate that an explicit character constraint can turn a busy gag into a legible decision and a distinctive performance. The essay must compare concrete alternatives and show what changes, rather than treating artistic maturation as a vague progression toward polish.
Acceptance:
- The setup and objective are legible before the gag resolves.
- At least one variant makes a thought-to-action transition visible through gaze and timing.
- The character rule changes the chosen action rather than merely its visual style.
- The final gag works without explanatory commentary or borrowed character recognition.
- The essay distinguishes demonstrated effects from untested historical explanations.

## How to look
1. `python3 tools/onyx/sheet.py films/onyx/M-26/R4/round.mp4 --n 48 --cols 8 --out films/onyx/M-26/R4/tmp/c_all.jpg` and Read it. Then dense sheets over at least four passages you choose, always including the first two seconds and the start of two spoken lines: `--n 24 --cols 6 --from a --to b` (a 2–4 s window shows the motion frame to frame).
2. Sound: `ffprobe` for the streams and duration; `ffmpeg -i … -af volumedetect -f null -` for level. The file must be 23.71 s with an audible voice.
3. Ask of the picture: Does something meaningful move, and move when the words say so (check the frames at each line's start time)? Is the theorem above visible, or is this a slideshow with a label? Can every subtitle be read, and is anything important hidden behind it? Are cut figures clean (no halo, stray fragment, hole, floating feet)? Is there a stretch of more than about four seconds where nothing meaningful changes? Does the first frame and the last frame stand as a complete image? Is any spoken line missing from the screen?

## What to leave
Write `films/onyx/M-26/R4/critic.json`: {"film":"M-26","seg":"R4","verdict":"pass" | "repair" | "inconclusive","evidence":[{"t":seconds,"saw":"what is on screen there"}],"largest_gap":"…","repair_condition":"a change that can be checked in the frames","strengths_to_keep":["…"],"sheets_read":number}
and `films/onyx/M-26/R4/CRITIC.md` saying the same in plain sentences. `pass` means a viewer would call this round finished and the theorem shows; `repair` means a named defect a maker can fix; `inconclusive` means you could not tell, and why. Do not edit anything else. Delete what you put in `films/onyx/M-26/R4/tmp/`, then save: `bash tools/onyx/save.sh films/onyx/M-26/R4 "M-26 R4: independent critic"`.
Your final message: the verdict, the largest gap and the repair condition.
