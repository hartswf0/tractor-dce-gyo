# CRITIC BRIEF · M-12 · R5 “Language is this city” · SCION 83 Berlin: Symphony of a Great City — Civic Rhythm with Unequal Pulses

You are the independent critic for one round of an animated film. You did not make it and you owe its maker nothing.
Judge only what a viewer sees and hears in `films/onyx/M-12/R5/round.mp4`. Do **not** open RUN.md, run.json, scene.js, sheet.jpg or BRIEF.md: the maker's
account is not evidence. Nobody is available to answer questions; decide.

## What the round is
Round R5 “Language is this city” of M-12, THE BISHOP vs THE FOREMAN — a staged debate told as a boxing card. 30.38 s, 24 fps. The voice track is the clock:
    0.50–  3.80s  NARRATOR (narration): THE FOREMAN sweeps his arm across the chaotic construction site.
    4.30– 29.66s  THE FOREMAN (dialogue): Language is not a calculus of logic, Bishop. It is this city. It is a maze of old streets, new suburbs, chemical notations, and primitive cries. To understand it, you must not ask what a word is. You must ask how it is used. The meaning of a word is its use in the language-game. And explanations come to an end not when we find the "essence", but when we hit the bedrock of how we act
What the round has to do: The Foreman's arm sweeps and the frame leaves the site for a real city of alleys, suburbs and crews at different tempos, pulling out from one slab.
Treatment: forage — Use the page as the query and find the shot in the Cineosis Lab (by sign) or the Moving Image Archive (by subject).

## The bar (from SCION 83 Berlin: Symphony of a Great City — Civic Rhythm with Unequal Pulses)
Creative theorem the round must prove: Make a district legible as interacting rhythms whose coordination is incomplete. A day arc should emerge from openings, flows, pauses, and shutdowns while showing that a city’s people do not all inhabit the same tempo.
Acceptance:
- The viewer can recognize recurring places and the passage through day phases.
- At least two rhythms interact rather than all actions following one metronome.
- A contextual shot reveals what a graphic match temporarily abstracts.
- A pause changes the experienced tempo rather than serving only as a transition.
- The final return registers a district’s changed state.

## How to look
1. `python3 tools/onyx/sheet.py films/onyx/M-12/R5/round.mp4 --n 48 --cols 8 --out films/onyx/M-12/R5/tmp/c_all.jpg` and Read it. Then dense sheets over at least four passages you choose, always including the first two seconds and the start of two spoken lines: `--n 24 --cols 6 --from a --to b` (a 2–4 s window shows the motion frame to frame).
2. Sound: `ffprobe` for the streams and duration; `ffmpeg -i … -af volumedetect -f null -` for level. The file must be 30.38 s with an audible voice.
3. Ask of the picture: Does something meaningful move, and move when the words say so (check the frames at each line's start time)? Is the theorem above visible, or is this a slideshow with a label? Can every subtitle be read, and is anything important hidden behind it? Are cut figures clean (no halo, stray fragment, hole, floating feet)? Is there a stretch of more than about four seconds where nothing meaningful changes? Does the first frame and the last frame stand as a complete image? Is any spoken line missing from the screen?

## What to leave
Write `films/onyx/M-12/R5/critic.json`: {"film":"M-12","seg":"R5","verdict":"pass" | "repair" | "inconclusive","evidence":[{"t":seconds,"saw":"what is on screen there"}],"largest_gap":"…","repair_condition":"a change that can be checked in the frames","strengths_to_keep":["…"],"sheets_read":number}
and `films/onyx/M-12/R5/CRITIC.md` saying the same in plain sentences. `pass` means a viewer would call this round finished and the theorem shows; `repair` means a named defect a maker can fix; `inconclusive` means you could not tell, and why. Do not edit anything else. Delete what you put in `films/onyx/M-12/R5/tmp/`, then save: `bash tools/onyx/save.sh films/onyx/M-12/R5 "M-12 R5: independent critic"`.
Your final message: the verdict, the largest gap and the repair condition.
