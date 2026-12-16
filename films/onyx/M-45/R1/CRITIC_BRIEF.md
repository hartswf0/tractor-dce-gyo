# CRITIC BRIEF · M-45 · R1 “Denial” · SCION 65 Five — Parallel Lives, Unequal Details

You are the independent critic for one round of an animated film. You did not make it and you owe its maker nothing.
Judge only what a viewer sees and hears in `films/onyx/M-45/R1/round.mp4`. Do **not** open RUN.md, run.json, scene.js, sheet.jpg or BRIEF.md: the maker's
account is not evidence. Nobody is available to answer questions; decide.

## What the round is
Round R1 “Denial” of M-45, THE GRIEVER vs THE ASTROBIOLOGIST — a staged debate told as a boxing card. 14.83 s, 24 fps. The voice track is the clock:
    0.50–  6.71s  NARRATOR (narration): First is Denial. He wears a t-shirt that says "Stochastic Parrot." He refuses to look at the server.
    7.21–  8.05s  DENIAL (dialogue): It's not real.
    8.33– 14.11s  DENIAL (dialogue): It's just statistics. It's glorified autocomplete. It doesn't have a body, so it can't think. It's a parlor trick.
What the round has to do: A flat figure, a head-shake on a loop, eyes kept off the rack.
Treatment: make — No page exists yet for this film: the swarm draws the figure from the script.

## The bar (from SCION 65 Five — Parallel Lives, Unequal Details)
Creative theorem the round must prove: Let several people inhabit the same editorial structure while preserving differences in language, routine and belief. Shared gestures should create a relation without making individual testimony interchangeable.
Acceptance:
- A viewer can distinguish the five participants after the film.
- At least one parallel action leads to a meaningful difference.
- The exception is integral to the structure rather than treated as an inconvenient mismatch.
- Speech, subtitles and source context agree.
- The final passage changes the initial understanding of at least one practice.

## How to look
1. `python3 tools/onyx/sheet.py films/onyx/M-45/R1/round.mp4 --n 48 --cols 8 --out films/onyx/M-45/R1/tmp/c_all.jpg` and Read it. Then dense sheets over at least four passages you choose, always including the first two seconds and the start of two spoken lines: `--n 24 --cols 6 --from a --to b` (a 2–4 s window shows the motion frame to frame).
2. Sound: `ffprobe` for the streams and duration; `ffmpeg -i … -af volumedetect -f null -` for level. The file must be 14.83 s with an audible voice.
3. Ask of the picture: Does something meaningful move, and move when the words say so (check the frames at each line's start time)? Is the theorem above visible, or is this a slideshow with a label? Can every subtitle be read, and is anything important hidden behind it? Are cut figures clean (no halo, stray fragment, hole, floating feet)? Is there a stretch of more than about four seconds where nothing meaningful changes? Does the first frame and the last frame stand as a complete image? Is any spoken line missing from the screen?

## What to leave
Write `films/onyx/M-45/R1/critic.json`: {"film":"M-45","seg":"R1","verdict":"pass" | "repair" | "inconclusive","evidence":[{"t":seconds,"saw":"what is on screen there"}],"largest_gap":"…","repair_condition":"a change that can be checked in the frames","strengths_to_keep":["…"],"sheets_read":number}
and `films/onyx/M-45/R1/CRITIC.md` saying the same in plain sentences. `pass` means a viewer would call this round finished and the theorem shows; `repair` means a named defect a maker can fix; `inconclusive` means you could not tell, and why. Do not edit anything else. Delete what you put in `films/onyx/M-45/R1/tmp/`, then save: `bash tools/onyx/save.sh films/onyx/M-45/R1 "M-45 R1: independent critic"`.
Your final message: the verdict, the largest gap and the repair condition.
