# CRITIC BRIEF · M-12 · DEC “Decision” · SCION 43 Collage Graph Rewriting — Identity Change Swarm

You are the independent critic for one round of an animated film. You did not make it and you owe its maker nothing.
Judge only what a viewer sees and hears in `films/onyx/M-12/DEC/round.mp4`. Do **not** open RUN.md, run.json, scene.js, sheet.jpg or BRIEF.md: the maker's
account is not evidence. Nobody is available to answer questions; decide.

## What the round is
Round DEC “Decision” of M-12, THE BISHOP vs THE FOREMAN — a staged debate told as a boxing card. 9.00 s, 24 fps. The voice track is the clock:
    0.50–  3.80s  PRESENTER (presenter): Decision. The Foreman, ninety-two. The Bishop, thirty-five.
What the round has to do: On the verdict pages the plaques fall off the stones and are retyped as tools in a toolbox: a rewrite with a cause.
Treatment: board — Use the page whole as a storyboard frame: hold it, move through it, cut on the line.

## The bar (from SCION 43 Collage Graph Rewriting — Identity Change Swarm)
Creative theorem the round must prove: Create a grammar for images becoming new actors, tools, buildings and environments, while retaining editorial cause and authorial intention.
Acceptance:
Every rewrite meets preconditions; source rights and identity relationships retained; no impossible state unless intentionally licensed by a rule; viewer follows the transformation.

## How to look
1. `python3 tools/onyx/sheet.py films/onyx/M-12/DEC/round.mp4 --n 48 --cols 8 --out films/onyx/M-12/DEC/tmp/c_all.jpg` and Read it. Then dense sheets over at least four passages you choose, always including the first two seconds and the start of two spoken lines: `--n 24 --cols 6 --from a --to b` (a 2–4 s window shows the motion frame to frame).
2. Sound: `ffprobe` for the streams and duration; `ffmpeg -i … -af volumedetect -f null -` for level. The file must be 9.00 s with an audible voice.
3. Ask of the picture: Does something meaningful move, and move when the words say so (check the frames at each line's start time)? Is the theorem above visible, or is this a slideshow with a label? Can every subtitle be read, and is anything important hidden behind it? Are cut figures clean (no halo, stray fragment, hole, floating feet)? Is there a stretch of more than about four seconds where nothing meaningful changes? Does the first frame and the last frame stand as a complete image? Is any spoken line missing from the screen?

## What to leave
Write `films/onyx/M-12/DEC/critic.json`: {"film":"M-12","seg":"DEC","verdict":"pass" | "repair" | "inconclusive","evidence":[{"t":seconds,"saw":"what is on screen there"}],"largest_gap":"…","repair_condition":"a change that can be checked in the frames","strengths_to_keep":["…"],"sheets_read":number}
and `films/onyx/M-12/DEC/CRITIC.md` saying the same in plain sentences. `pass` means a viewer would call this round finished and the theorem shows; `repair` means a named defect a maker can fix; `inconclusive` means you could not tell, and why. Do not edit anything else. Delete what you put in `films/onyx/M-12/DEC/tmp/`, then save: `bash tools/onyx/save.sh films/onyx/M-12/DEC "M-12 DEC: independent critic"`.
Your final message: the verdict, the largest gap and the repair condition.
