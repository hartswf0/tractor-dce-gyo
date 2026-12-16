# CRITIC BRIEF · M-27 · R1 “The speed of a horse” · SCION 79 The Qatsi Trilogy — Three Regimes of Technological Time

You are the independent critic for one round of an animated film. You did not make it and you owe its maker nothing.
Judge only what a viewer sees and hears in `films/onyx/M-27/R1/round.mp4`. Do **not** open RUN.md, run.json, scene.js, sheet.jpg or BRIEF.md: the maker's
account is not evidence. Nobody is available to answer questions; decide.

## What the round is
Round R1 “The speed of a horse” of M-27, THE TRANSMITTER vs THE RITUALIST — a staged debate told as a boxing card. 20.42 s, 24 fps. The voice track is the clock:
    0.50–  1.75s  THE TRANSMITTER (dialogue): Speed is everything.
    2.03– 19.71s  THE TRANSMITTER (dialogue): Before the telegraph, information moved at the speed of a horse. Now, it moves at the speed of light. We can send the price of pork from Chicago to New York in seconds. We can control markets. We can unite the nation. Communication is transportation without the body.
What the round has to do: Rider, wire, train: three speeds of the same message, with momentum carried across the cuts.
Treatment: forage — Use the page as the query and find the shot in the Cineosis Lab (by sign) or the Moving Image Archive (by subject).

## The bar (from SCION 79 The Qatsi Trilogy — Three Regimes of Technological Time)
Creative theorem the round must prove: Make technological time perceptible through three distinct relations: accelerated infrastructure, the duration of embodied work, and the circulation of transformed images. A shared original musical argument must join them without treating communities as stages on one ladder of progress.
Acceptance:
- A viewer can distinguish the temporal logic of all three movements.
- The embodied task disrupts the montage instead of merely decorating it.
- Altered images have a legible status and recoverable source lineage.
- Music changes its relation to action rather than supplying constant urgency.
- The final ordinary view feels changed without asserting a predetermined theory of progress.

## How to look
1. `python3 tools/onyx/sheet.py films/onyx/M-27/R1/round.mp4 --n 48 --cols 8 --out films/onyx/M-27/R1/tmp/c_all.jpg` and Read it. Then dense sheets over at least four passages you choose, always including the first two seconds and the start of two spoken lines: `--n 24 --cols 6 --from a --to b` (a 2–4 s window shows the motion frame to frame).
2. Sound: `ffprobe` for the streams and duration; `ffmpeg -i … -af volumedetect -f null -` for level. The file must be 20.42 s with an audible voice.
3. Ask of the picture: Does something meaningful move, and move when the words say so (check the frames at each line's start time)? Is the theorem above visible, or is this a slideshow with a label? Can every subtitle be read, and is anything important hidden behind it? Are cut figures clean (no halo, stray fragment, hole, floating feet)? Is there a stretch of more than about four seconds where nothing meaningful changes? Does the first frame and the last frame stand as a complete image? Is any spoken line missing from the screen?

## What to leave
Write `films/onyx/M-27/R1/critic.json`: {"film":"M-27","seg":"R1","verdict":"pass" | "repair" | "inconclusive","evidence":[{"t":seconds,"saw":"what is on screen there"}],"largest_gap":"…","repair_condition":"a change that can be checked in the frames","strengths_to_keep":["…"],"sheets_read":number}
and `films/onyx/M-27/R1/CRITIC.md` saying the same in plain sentences. `pass` means a viewer would call this round finished and the theorem shows; `repair` means a named defect a maker can fix; `inconclusive` means you could not tell, and why. Do not edit anything else. Delete what you put in `films/onyx/M-27/R1/tmp/`, then save: `bash tools/onyx/save.sh films/onyx/M-27/R1 "M-27 R1: independent critic"`.
Your final message: the verdict, the largest gap and the repair condition.
