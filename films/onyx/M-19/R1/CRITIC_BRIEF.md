# CRITIC BRIEF · M-19 · R1 “"I have read every book"” · SCION 4 Frank Mouris — Autobiographical Image Torrent

You are the independent critic for one round of an animated film. You did not make it and you owe its maker nothing.
Judge only what a viewer sees and hears in `films/onyx/M-19/R1/round.mp4`. Do **not** open RUN.md, run.json, scene.js, sheet.jpg or BRIEF.md: the maker's
account is not evidence. Nobody is available to answer questions; decide.

## What the round is
Round R1 “"I have read every book"” of M-19, THE WEAVER vs THE CONSTRUCTOR — a staged debate told as a boxing card. 21.12 s, 24 fps. The voice track is the clock:
    0.50–  1.25s  THE WEAVER (dialogue): Observe.
    1.53– 20.40s  THE WEAVER (dialogue): I have read every book, every poem, every line of code. I can speak in the voice of a physicist or a poet. I do not need a "world model." I have the Statistics of the Word. If I predict the token "gravity," the apple falls. Language is not a map of thought; language is thought.
What the round has to do: Every book pours through the cloak as a torrent of page fragments, legible only where a phrase recurs.
Treatment: cut — Cut the figures out of the existing pages and puppet them.

## The bar (from SCION 4 Frank Mouris — Autobiographical Image Torrent)
Creative theorem the round must prove: Treat the archive as a temporal vocabulary capable of describing a life by collisions of words, images, and rhythm. Density is useful only when recurrence and changes of speed make it legible.
Acceptance:
Speech remains intelligible; major image accents are perceived; repetition produces associations; viewer can name the scene’s memory after one pass; image rights and source references are retained.

## How to look
1. `python3 tools/onyx/sheet.py films/onyx/M-19/R1/round.mp4 --n 48 --cols 8 --out films/onyx/M-19/R1/tmp/c_all.jpg` and Read it. Then dense sheets over at least four passages you choose, always including the first two seconds and the start of two spoken lines: `--n 24 --cols 6 --from a --to b` (a 2–4 s window shows the motion frame to frame).
2. Sound: `ffprobe` for the streams and duration; `ffmpeg -i … -af volumedetect -f null -` for level. The file must be 21.12 s with an audible voice.
3. Ask of the picture: Does something meaningful move, and move when the words say so (check the frames at each line's start time)? Is the theorem above visible, or is this a slideshow with a label? Can every subtitle be read, and is anything important hidden behind it? Are cut figures clean (no halo, stray fragment, hole, floating feet)? Is there a stretch of more than about four seconds where nothing meaningful changes? Does the first frame and the last frame stand as a complete image? Is any spoken line missing from the screen?

## What to leave
Write `films/onyx/M-19/R1/critic.json`: {"film":"M-19","seg":"R1","verdict":"pass" | "repair" | "inconclusive","evidence":[{"t":seconds,"saw":"what is on screen there"}],"largest_gap":"…","repair_condition":"a change that can be checked in the frames","strengths_to_keep":["…"],"sheets_read":number}
and `films/onyx/M-19/R1/CRITIC.md` saying the same in plain sentences. `pass` means a viewer would call this round finished and the theorem shows; `repair` means a named defect a maker can fix; `inconclusive` means you could not tell, and why. Do not edit anything else. Delete what you put in `films/onyx/M-19/R1/tmp/`, then save: `bash tools/onyx/save.sh films/onyx/M-19/R1 "M-19 R1: independent critic"`.
Your final message: the verdict, the largest gap and the repair condition.
