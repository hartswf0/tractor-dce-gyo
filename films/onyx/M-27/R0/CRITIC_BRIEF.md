# CRITIC BRIEF · M-27 · R0 “Bell: the telegraph office” · SCION 17 South Park — Repeatable Graphic Grammar

You are the independent critic for one round of an animated film. You did not make it and you owe its maker nothing.
Judge only what a viewer sees and hears in `films/onyx/M-27/R0/round.mp4`. Do **not** open RUN.md, run.json, scene.js, sheet.jpg or BRIEF.md: the maker's
account is not evidence. Nobody is available to answer questions; decide.

## What the round is
Round R0 “Bell: the telegraph office” of M-27, THE TRANSMITTER vs THE RITUALIST — a staged debate told as a boxing card. 22.50 s, 24 fps. The voice track is the clock:
    0.50–  7.66s  NARRATOR (narration): In a nineteenth-century telegraph office, where the air hums with the click-clack of Morse code, two figures stand over a machine.
    7.94– 21.76s  NARRATOR (narration): One is The Transmitter, representing the Transmission View of Communication. He wears a conductor's uniform and holds a stopwatch. He sees communication as the movement of messages across space for the purpose of control.
What the round has to do: The key's click sets the cutting pattern. Shapes move on the Morse rhythm.
Treatment: board — Use the page whole as a storyboard frame: hold it, move through it, cut on the line.

## The bar (from SCION 17 South Park — Repeatable Graphic Grammar)
Creative theorem the round must prove: Sustain strong comic staging and rapid throughput from a deliberately restricted visual grammar. Limited animation should function as expressive style, not a technical excuse.
Acceptance:
Dialogue speaker always legible; recurring assets consistent; mouth movement not distractingly synthetic; timing carries jokes; scenes can be revised without redrawing everything.

## How to look
1. `python3 tools/onyx/sheet.py films/onyx/M-27/R0/round.mp4 --n 48 --cols 8 --out films/onyx/M-27/R0/tmp/c_all.jpg` and Read it. Then dense sheets over at least four passages you choose, always including the first two seconds and the start of two spoken lines: `--n 24 --cols 6 --from a --to b` (a 2–4 s window shows the motion frame to frame).
2. Sound: `ffprobe` for the streams and duration; `ffmpeg -i … -af volumedetect -f null -` for level. The file must be 22.50 s with an audible voice.
3. Ask of the picture: Does something meaningful move, and move when the words say so (check the frames at each line's start time)? Is the theorem above visible, or is this a slideshow with a label? Can every subtitle be read, and is anything important hidden behind it? Are cut figures clean (no halo, stray fragment, hole, floating feet)? Is there a stretch of more than about four seconds where nothing meaningful changes? Does the first frame and the last frame stand as a complete image? Is any spoken line missing from the screen?

## What to leave
Write `films/onyx/M-27/R0/critic.json`: {"film":"M-27","seg":"R0","verdict":"pass" | "repair" | "inconclusive","evidence":[{"t":seconds,"saw":"what is on screen there"}],"largest_gap":"…","repair_condition":"a change that can be checked in the frames","strengths_to_keep":["…"],"sheets_read":number}
and `films/onyx/M-27/R0/CRITIC.md` saying the same in plain sentences. `pass` means a viewer would call this round finished and the theorem shows; `repair` means a named defect a maker can fix; `inconclusive` means you could not tell, and why. Do not edit anything else. Delete what you put in `films/onyx/M-27/R0/tmp/`, then save: `bash tools/onyx/save.sh films/onyx/M-27/R0 "M-27 R0: independent critic"`.
Your final message: the verdict, the largest gap and the repair condition.
