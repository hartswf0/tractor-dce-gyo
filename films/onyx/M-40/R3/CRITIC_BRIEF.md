# CRITIC BRIEF · M-40 · R3 “The accidental agreement” · SCION 58 Laughs! — Audible Contagion

You are the independent critic for one round of an animated film. You did not make it and you owe its maker nothing.
Judge only what a viewer sees and hears in `films/onyx/M-40/R3/round.mp4`. Do **not** open RUN.md, run.json, scene.js, sheet.jpg or BRIEF.md: the maker's
account is not evidence. Nobody is available to answer questions; decide.

## What the round is
Round R3 “The accidental agreement” of M-40, THE MONAD vs THE CACOPHONY — a staged debate told as a boxing card. 28.17 s, 24 fps. The voice track is the clock:
    0.50– 12.06s  NARRATOR (narration): But amidst the chaos, something strange happens. The Jovial Man hears a phrase from the Doctrine Man. A random fluctuation aligns their frequencies. They stop shouting. They listen.
   12.56– 13.60s  THE SILENT GUEST (dialogue): A miracle.
   13.88– 15.15s  THE SILENT GUEST (dialogue): An agreement.
   15.65– 27.46s  NARRATOR (narration): From this unexpected collision of signals, a new idea is born. It is not a repetition of the old. It is Naivete—the newborn, the unpredicted. It lands on the table like a bird.
What the round has to do: Two loops fall into phase by chance, and each man turns because the other paused.
Treatment: cut — Cut the figures out of the existing pages and puppet them.

## The bar (from SCION 58 Laughs! — Audible Contagion)
Creative theorem the round must prove: Build a changing acoustic chain from individually situated laughter, allowing rhythm to spread between shots while retaining the difference between people laughing together and an editor making separate recordings answer one another.
Acceptance:
- The film establishes separate source situations before building a composite rhythm.
- The sound chain develops through onset, overlap, recovery and rest.
- The critic can distinguish shared source laughter from montage-created exchange.
- At least one quiet interval contributes to the film's movement.
- No person becomes an unconsenting target through the adjacent image.

## How to look
1. `python3 tools/onyx/sheet.py films/onyx/M-40/R3/round.mp4 --n 48 --cols 8 --out films/onyx/M-40/R3/tmp/c_all.jpg` and Read it. Then dense sheets over at least four passages you choose, always including the first two seconds and the start of two spoken lines: `--n 24 --cols 6 --from a --to b` (a 2–4 s window shows the motion frame to frame).
2. Sound: `ffprobe` for the streams and duration; `ffmpeg -i … -af volumedetect -f null -` for level. The file must be 28.17 s with an audible voice.
3. Ask of the picture: Does something meaningful move, and move when the words say so (check the frames at each line's start time)? Is the theorem above visible, or is this a slideshow with a label? Can every subtitle be read, and is anything important hidden behind it? Are cut figures clean (no halo, stray fragment, hole, floating feet)? Is there a stretch of more than about four seconds where nothing meaningful changes? Does the first frame and the last frame stand as a complete image? Is any spoken line missing from the screen?

## What to leave
Write `films/onyx/M-40/R3/critic.json`: {"film":"M-40","seg":"R3","verdict":"pass" | "repair" | "inconclusive","evidence":[{"t":seconds,"saw":"what is on screen there"}],"largest_gap":"…","repair_condition":"a change that can be checked in the frames","strengths_to_keep":["…"],"sheets_read":number}
and `films/onyx/M-40/R3/CRITIC.md` saying the same in plain sentences. `pass` means a viewer would call this round finished and the theorem shows; `repair` means a named defect a maker can fix; `inconclusive` means you could not tell, and why. Do not edit anything else. Delete what you put in `films/onyx/M-40/R3/tmp/`, then save: `bash tools/onyx/save.sh films/onyx/M-40/R3 "M-40 R3: independent critic"`.
Your final message: the verdict, the largest gap and the repair condition.
