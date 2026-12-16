# CRITIC BRIEF · M-12 · R0 “Bell: the site at the edge of the city” · SCION 44 Multiplane Parallax — Spatial Collage Swarm

You are the independent critic for one round of an animated film. You did not make it and you owe its maker nothing.
Judge only what a viewer sees and hears in `films/onyx/M-12/R0/round.mp4`. Do **not** open RUN.md, run.json, scene.js, sheet.jpg or BRIEF.md: the maker's
account is not evidence. Nobody is available to answer questions; decide.

## What the round is
Round R0 “Bell: the site at the edge of the city” of M-12, THE BISHOP vs THE FOREMAN — a staged debate told as a boxing card. 37.83 s, 24 fps. The voice track is the clock:
    0.50– 16.65s  NARRATOR (narration): On the outskirts of an ancient city—a sprawling labyrinth of twisting alleyways, modern boulevards, and haphazard extensions—two figures stand amidst a dusty construction site. The ground is littered with building stones: blocks, pillars, slabs, and beams.
   16.93– 37.13s  NARRATOR (narration): One figure is THE BISHOP, a man of solemn demeanor, robed in the heavy velvet of classical antiquity. He gestures with a pointed finger, as if baptizing the world with nouns. The other is THE FOREMAN, a restless pragmatic figure in work boots, his pockets bristling with slide rules, glue pots, and crumpled diagrams.
What the round has to do: Push through the page's planes (rubble, stones, the two men, the old city behind) and set a front and a profile for each fighter before anyone speaks.
Treatment: board — Use the page whole as a storyboard frame: hold it, move through it, cut on the line.

## The bar (from SCION 44 Multiplane Parallax — Spatial Collage Swarm)
Creative theorem the round must prove: Make flat historical illustrations support meaningful navigable depth without fabricating spatial relations incoherently.
Acceptance:
Near layers move more strongly than far ones; occlusions remain coherent; scale/focus changes meaningful; no unacceptable foreground stretching.

## How to look
1. `python3 tools/onyx/sheet.py films/onyx/M-12/R0/round.mp4 --n 48 --cols 8 --out films/onyx/M-12/R0/tmp/c_all.jpg` and Read it. Then dense sheets over at least four passages you choose, always including the first two seconds and the start of two spoken lines: `--n 24 --cols 6 --from a --to b` (a 2–4 s window shows the motion frame to frame).
2. Sound: `ffprobe` for the streams and duration; `ffmpeg -i … -af volumedetect -f null -` for level. The file must be 37.83 s with an audible voice.
3. Ask of the picture: Does something meaningful move, and move when the words say so (check the frames at each line's start time)? Is the theorem above visible, or is this a slideshow with a label? Can every subtitle be read, and is anything important hidden behind it? Are cut figures clean (no halo, stray fragment, hole, floating feet)? Is there a stretch of more than about four seconds where nothing meaningful changes? Does the first frame and the last frame stand as a complete image? Is any spoken line missing from the screen?

## What to leave
Write `films/onyx/M-12/R0/critic.json`: {"film":"M-12","seg":"R0","verdict":"pass" | "repair" | "inconclusive","evidence":[{"t":seconds,"saw":"what is on screen there"}],"largest_gap":"…","repair_condition":"a change that can be checked in the frames","strengths_to_keep":["…"],"sheets_read":number}
and `films/onyx/M-12/R0/CRITIC.md` saying the same in plain sentences. `pass` means a viewer would call this round finished and the theorem shows; `repair` means a named defect a maker can fix; `inconclusive` means you could not tell, and why. Do not edit anything else. Delete what you put in `films/onyx/M-12/R0/tmp/`, then save: `bash tools/onyx/save.sh films/onyx/M-12/R0 "M-12 R0: independent critic"`.
Your final message: the verdict, the largest gap and the repair condition.
