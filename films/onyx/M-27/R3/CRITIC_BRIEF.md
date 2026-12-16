# CRITIC BRIEF · M-27 · R3 “Reality is produced” · SCION 43 Collage Graph Rewriting — Identity Change Swarm

You are the independent critic for one round of an animated film. You did not make it and you owe its maker nothing.
Judge only what a viewer sees and hears in `films/onyx/M-27/R3/round.mp4`. Do **not** open RUN.md, run.json, scene.js, sheet.jpg or BRIEF.md: the maker's
account is not evidence. Nobody is available to answer questions; decide.

## What the round is
Round R3 “Reality is produced” of M-27, THE TRANSMITTER vs THE RITUALIST — a staged debate told as a boxing card. 19.00 s, 24 fps. The voice track is the clock:
    0.50–  6.38s  THE TRANSMITTER (dialogue): But that's not efficient. That's just... hanging out. Real communication is about sending data.
    6.88–  8.26s  THE RITUALIST (dialogue): Real communication,
    8.54– 18.28s  THE RITUALIST (dialogue): is the symbolic process whereby reality is produced, maintained, repaired, and transformed. Reality isn't "out there" waiting to be labeled. We build it. We draw maps.
What the round has to do: Her four verbs (produced, maintained, repaired, transformed) are four rewrites of the same office.
Treatment: cut — Cut the figures out of the existing pages and puppet them.

## The bar (from SCION 43 Collage Graph Rewriting — Identity Change Swarm)
Creative theorem the round must prove: Create a grammar for images becoming new actors, tools, buildings and environments, while retaining editorial cause and authorial intention.
Acceptance:
Every rewrite meets preconditions; source rights and identity relationships retained; no impossible state unless intentionally licensed by a rule; viewer follows the transformation.

## How to look
1. `python3 tools/onyx/sheet.py films/onyx/M-27/R3/round.mp4 --n 48 --cols 8 --out films/onyx/M-27/R3/tmp/c_all.jpg` and Read it. Then dense sheets over at least four passages you choose, always including the first two seconds and the start of two spoken lines: `--n 24 --cols 6 --from a --to b` (a 2–4 s window shows the motion frame to frame).
2. Sound: `ffprobe` for the streams and duration; `ffmpeg -i … -af volumedetect -f null -` for level. The file must be 19.00 s with an audible voice.
3. Ask of the picture: Does something meaningful move, and move when the words say so (check the frames at each line's start time)? Is the theorem above visible, or is this a slideshow with a label? Can every subtitle be read, and is anything important hidden behind it? Are cut figures clean (no halo, stray fragment, hole, floating feet)? Is there a stretch of more than about four seconds where nothing meaningful changes? Does the first frame and the last frame stand as a complete image? Is any spoken line missing from the screen?

## What to leave
Write `films/onyx/M-27/R3/critic.json`: {"film":"M-27","seg":"R3","verdict":"pass" | "repair" | "inconclusive","evidence":[{"t":seconds,"saw":"what is on screen there"}],"largest_gap":"…","repair_condition":"a change that can be checked in the frames","strengths_to_keep":["…"],"sheets_read":number}
and `films/onyx/M-27/R3/CRITIC.md` saying the same in plain sentences. `pass` means a viewer would call this round finished and the theorem shows; `repair` means a named defect a maker can fix; `inconclusive` means you could not tell, and why. Do not edit anything else. Delete what you put in `films/onyx/M-27/R3/tmp/`, then save: `bash tools/onyx/save.sh films/onyx/M-27/R3 "M-27 R3: independent critic"`.
Your final message: the verdict, the largest gap and the repair condition.
