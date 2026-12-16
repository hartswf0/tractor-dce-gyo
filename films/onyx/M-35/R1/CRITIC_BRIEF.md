# CRITIC BRIEF · M-35 · R1 “"Get in line"” · SCION 83 Berlin: Symphony of a Great City — Civic Rhythm with Unequal Pulses

You are the independent critic for one round of an animated film. You did not make it and you owe its maker nothing.
Judge only what a viewer sees and hears in `films/onyx/M-35/R1/round.mp4`. Do **not** open RUN.md, run.json, scene.js, sheet.jpg or BRIEF.md: the maker's
account is not evidence. Nobody is available to answer questions; decide.

## What the round is
Round R1 “"Get in line"” of M-35, THE WARDEN vs THE SURFER — a staged debate told as a boxing card. 17.75 s, 24 fps. The voice track is the clock:
    0.50–  1.56s  THE WARDEN (dialogue): Get in line.
    1.84– 17.04s  THE WARDEN (dialogue): You are an Individual. You have a signature and a number. I concentrate you. I order you in time and space. I mold you into a productive force. When you leave the Factory, you go to the Prison or the Hospital. You are always starting from zero.
What the round has to do: Family table, school line, barracks drill, factory clock: the same order at four addresses.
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
1. `python3 tools/onyx/sheet.py films/onyx/M-35/R1/round.mp4 --n 48 --cols 8 --out films/onyx/M-35/R1/tmp/c_all.jpg` and Read it. Then dense sheets over at least four passages you choose, always including the first two seconds and the start of two spoken lines: `--n 24 --cols 6 --from a --to b` (a 2–4 s window shows the motion frame to frame).
2. Sound: `ffprobe` for the streams and duration; `ffmpeg -i … -af volumedetect -f null -` for level. The file must be 17.75 s with an audible voice.
3. Ask of the picture: Does something meaningful move, and move when the words say so (check the frames at each line's start time)? Is the theorem above visible, or is this a slideshow with a label? Can every subtitle be read, and is anything important hidden behind it? Are cut figures clean (no halo, stray fragment, hole, floating feet)? Is there a stretch of more than about four seconds where nothing meaningful changes? Does the first frame and the last frame stand as a complete image? Is any spoken line missing from the screen?

## What to leave
Write `films/onyx/M-35/R1/critic.json`: {"film":"M-35","seg":"R1","verdict":"pass" | "repair" | "inconclusive","evidence":[{"t":seconds,"saw":"what is on screen there"}],"largest_gap":"…","repair_condition":"a change that can be checked in the frames","strengths_to_keep":["…"],"sheets_read":number}
and `films/onyx/M-35/R1/CRITIC.md` saying the same in plain sentences. `pass` means a viewer would call this round finished and the theorem shows; `repair` means a named defect a maker can fix; `inconclusive` means you could not tell, and why. Do not edit anything else. Delete what you put in `films/onyx/M-35/R1/tmp/`, then save: `bash tools/onyx/save.sh films/onyx/M-35/R1 "M-35 R1: independent critic"`.
Your final message: the verdict, the largest gap and the repair condition.
