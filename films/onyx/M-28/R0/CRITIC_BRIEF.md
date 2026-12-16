# CRITIC BRIEF · M-28 · R0 “Bell: the projection booth” · SCION 71 Standard Gauge — The Carrier as Evidence

You are the independent critic for one round of an animated film. You did not make it and you owe its maker nothing.
Judge only what a viewer sees and hears in `films/onyx/M-28/R0/round.mp4`. Do **not** open RUN.md, run.json, scene.js, sheet.jpg or BRIEF.md: the maker's
account is not evidence. Nobody is available to answer questions; decide.

## What the round is
Round R0 “Bell: the projection booth” of M-28, THE CONNOISSEUR vs THE SURGEON — a staged debate told as a boxing card. 16.29 s, 24 fps. The voice track is the clock:
    0.50–  6.54s  NARRATOR (narration): In the flicker of a projection booth, two figures watch the reels spin. The film is Battleship Potemkin.
    6.82– 15.58s  NARRATOR (narration): One figure is The Connoisseur (representing Cult Value, Traditional Aesthetics). He wears velvet and mourns the loss of the unique object.
What the round has to do: Reels, gate and beam. Examine the strip before showing what it shows.
Treatment: forage — Use the page as the query and find the shot in the Cineosis Lab (by sign) or the Moving Image Archive (by subject).

## The bar (from SCION 71 Standard Gauge — The Carrier as Evidence)
Creative theorem the round must prove: Make the carrier of an image reveal work, standards and decisions hidden by ordinary projection. A stationary examination should build an argument through actual fragments and their histories, without needing to reconstruct the scenes they once carried.
Acceptance:
- At least one important claim can be checked directly in the visible carrier.
- Scale and handling remain legible at the delivery resolution.
- The narrator distinguishes recollection, research and uncertainty.
- The continuous examination develops through comparison rather than merely listing objects.
- The final remaining trace changes the table from a neutral display into evidence of work.

## How to look
1. `python3 tools/onyx/sheet.py films/onyx/M-28/R0/round.mp4 --n 48 --cols 8 --out films/onyx/M-28/R0/tmp/c_all.jpg` and Read it. Then dense sheets over at least four passages you choose, always including the first two seconds and the start of two spoken lines: `--n 24 --cols 6 --from a --to b` (a 2–4 s window shows the motion frame to frame).
2. Sound: `ffprobe` for the streams and duration; `ffmpeg -i … -af volumedetect -f null -` for level. The file must be 16.29 s with an audible voice.
3. Ask of the picture: Does something meaningful move, and move when the words say so (check the frames at each line's start time)? Is the theorem above visible, or is this a slideshow with a label? Can every subtitle be read, and is anything important hidden behind it? Are cut figures clean (no halo, stray fragment, hole, floating feet)? Is there a stretch of more than about four seconds where nothing meaningful changes? Does the first frame and the last frame stand as a complete image? Is any spoken line missing from the screen?

## What to leave
Write `films/onyx/M-28/R0/critic.json`: {"film":"M-28","seg":"R0","verdict":"pass" | "repair" | "inconclusive","evidence":[{"t":seconds,"saw":"what is on screen there"}],"largest_gap":"…","repair_condition":"a change that can be checked in the frames","strengths_to_keep":["…"],"sheets_read":number}
and `films/onyx/M-28/R0/CRITIC.md` saying the same in plain sentences. `pass` means a viewer would call this round finished and the theorem shows; `repair` means a named defect a maker can fix; `inconclusive` means you could not tell, and why. Do not edit anything else. Delete what you put in `films/onyx/M-28/R0/tmp/`, then save: `bash tools/onyx/save.sh films/onyx/M-28/R0 "M-28 R0: independent critic"`.
Your final message: the verdict, the largest gap and the repair condition.
