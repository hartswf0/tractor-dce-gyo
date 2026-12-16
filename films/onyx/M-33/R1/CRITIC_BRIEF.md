# CRITIC BRIEF · M-33 · R1 “"We are birthing a god"” · SCION 89 Wes Anderson / Robert Yeoman — Geometry That Times an Encounter

You are the independent critic for one round of an animated film. You did not make it and you owe its maker nothing.
Judge only what a viewer sees and hears in `films/onyx/M-33/R1/round.mp4`. Do **not** open RUN.md, run.json, scene.js, sheet.jpg or BRIEF.md: the maker's
account is not evidence. Nobody is available to answer questions; decide.

## What the round is
Round R1 “"We are birthing a god"” of M-33, THE SINGULARITARIAN vs THE KIN MAKER — a staged debate told as a boxing card. 10.08 s, 24 fps. The voice track is the clock:
    0.50–  1.24s  THE SINGULARITARIAN (dialogue): Behold.
    1.52–  9.38s  THE SINGULARITARIAN (dialogue): We are birthing a god. It will be smarter than us. It will be faster than us. We must align it with "Human Values." We must make sure it serves us. It is the ultimate tool.
What the round has to do: His world is a pyramid drawn dead centre, and he stands on its axis.
Treatment: cut — Cut the figures out of the existing pages and puppet them.

## The bar (from SCION 89 Wes Anderson / Robert Yeoman — Geometry That Times an Encounter)
Creative theorem the round must prove: Make a geometric frame behave like a schedule that characters try to follow and then disrupt. Symmetry must create an expectation whose violation changes an encounter, rather than functioning as a decorative style preset.
Acceptance:
- The opening geometry establishes an understandable expectation about arrivals and placement.
- The camera move supplies necessary new spatial information.
- The disruption changes characters’ routes and relations.
- The scene remains readable without ornamental color grading or title cards.
- Sound and performance timing make the final offscreen arrival consequential.

## How to look
1. `python3 tools/onyx/sheet.py films/onyx/M-33/R1/round.mp4 --n 48 --cols 8 --out films/onyx/M-33/R1/tmp/c_all.jpg` and Read it. Then dense sheets over at least four passages you choose, always including the first two seconds and the start of two spoken lines: `--n 24 --cols 6 --from a --to b` (a 2–4 s window shows the motion frame to frame).
2. Sound: `ffprobe` for the streams and duration; `ffmpeg -i … -af volumedetect -f null -` for level. The file must be 10.08 s with an audible voice.
3. Ask of the picture: Does something meaningful move, and move when the words say so (check the frames at each line's start time)? Is the theorem above visible, or is this a slideshow with a label? Can every subtitle be read, and is anything important hidden behind it? Are cut figures clean (no halo, stray fragment, hole, floating feet)? Is there a stretch of more than about four seconds where nothing meaningful changes? Does the first frame and the last frame stand as a complete image? Is any spoken line missing from the screen?

## What to leave
Write `films/onyx/M-33/R1/critic.json`: {"film":"M-33","seg":"R1","verdict":"pass" | "repair" | "inconclusive","evidence":[{"t":seconds,"saw":"what is on screen there"}],"largest_gap":"…","repair_condition":"a change that can be checked in the frames","strengths_to_keep":["…"],"sheets_read":number}
and `films/onyx/M-33/R1/CRITIC.md` saying the same in plain sentences. `pass` means a viewer would call this round finished and the theorem shows; `repair` means a named defect a maker can fix; `inconclusive` means you could not tell, and why. Do not edit anything else. Delete what you put in `films/onyx/M-33/R1/tmp/`, then save: `bash tools/onyx/save.sh films/onyx/M-33/R1 "M-33 R1: independent critic"`.
Your final message: the verdict, the largest gap and the repair condition.
