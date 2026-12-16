# CRITIC BRIEF · M-25 · R5 “Wander interestingly” · SCION 91 Watchtower of Turkey — Momentum Across an Honest Discontinuity

You are the independent critic for one round of an animated film. You did not make it and you owe its maker nothing.
Judge only what a viewer sees and hears in `films/onyx/M-25/R5/round.mp4`. Do **not** open RUN.md, run.json, scene.js, sheet.jpg or BRIEF.md: the maker's
account is not evidence. Nobody is available to answer questions; decide.

## What the round is
Round R5 “Wander interestingly” of M-25, THE PLANNER vs THE DRIFTER — a staged debate told as a boxing card. 18.75 s, 24 fps. The voice track is the clock:
    0.50–  2.35s  THE PLANNER (dialogue): So we should just wander aimlessly?
    2.85–  3.93s  THE DRIFTER (dialogue): Not aimlessly.
    4.21– 18.03s  THE DRIFTER (dialogue): We should wander interestingly. We should collect stepping stones because they are novel, not because they lead somewhere. We should be like the treasure hunter who stops counting photographs in the newspaper because he sees the message: Stop counting. We should be open.
What the round has to do: Each find is kept and counted. The path has a hub she can return to.
Treatment: make — No page exists yet for this film: the swarm draws the figure from the script.

## The bar (from SCION 91 Watchtower of Turkey — Momentum Across an Honest Discontinuity)
Creative theorem the round must prove: Carry the viewer’s bodily sense of direction across discontinuous places while periodically restoring enough context to recognize the leap. A transition should transfer momentum and attention, not counterfeit one continuous documentary journey.
Acceptance:
- Transitions carry readable direction or attention at normal speed.
- At least one leap remains perceptible as a change of place.
- The contextual rest reveals an activity rather than merely slowing the score.
- Speed changes do not produce broken bodily motion or hidden continuity claims.
- The ending’s stillness gains force from the preceding momentum.

## How to look
1. `python3 tools/onyx/sheet.py films/onyx/M-25/R5/round.mp4 --n 48 --cols 8 --out films/onyx/M-25/R5/tmp/c_all.jpg` and Read it. Then dense sheets over at least four passages you choose, always including the first two seconds and the start of two spoken lines: `--n 24 --cols 6 --from a --to b` (a 2–4 s window shows the motion frame to frame).
2. Sound: `ffprobe` for the streams and duration; `ffmpeg -i … -af volumedetect -f null -` for level. The file must be 18.75 s with an audible voice.
3. Ask of the picture: Does something meaningful move, and move when the words say so (check the frames at each line's start time)? Is the theorem above visible, or is this a slideshow with a label? Can every subtitle be read, and is anything important hidden behind it? Are cut figures clean (no halo, stray fragment, hole, floating feet)? Is there a stretch of more than about four seconds where nothing meaningful changes? Does the first frame and the last frame stand as a complete image? Is any spoken line missing from the screen?

## What to leave
Write `films/onyx/M-25/R5/critic.json`: {"film":"M-25","seg":"R5","verdict":"pass" | "repair" | "inconclusive","evidence":[{"t":seconds,"saw":"what is on screen there"}],"largest_gap":"…","repair_condition":"a change that can be checked in the frames","strengths_to_keep":["…"],"sheets_read":number}
and `films/onyx/M-25/R5/CRITIC.md` saying the same in plain sentences. `pass` means a viewer would call this round finished and the theorem shows; `repair` means a named defect a maker can fix; `inconclusive` means you could not tell, and why. Do not edit anything else. Delete what you put in `films/onyx/M-25/R5/tmp/`, then save: `bash tools/onyx/save.sh films/onyx/M-25/R5 "M-25 R5: independent critic"`.
Your final message: the verdict, the largest gap and the repair condition.
