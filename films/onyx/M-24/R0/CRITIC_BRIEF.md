# CRITIC BRIEF · M-24 · R0 “Bell: the temple courtyard” · SCION 76 Sacred — Distributed Witness, Local Ritual Logic

You are the independent critic for one round of an animated film. You did not make it and you owe its maker nothing.
Judge only what a viewer sees and hears in `films/onyx/M-24/R0/round.mp4`. Do **not** open RUN.md, run.json, scene.js, sheet.jpg or BRIEF.md: the maker's
account is not evidence. Nobody is available to answer questions; decide.

## What the round is
Round R0 “Bell: the temple courtyard” of M-24, THE FUNCTIONALIST vs THE SYMBOLIST — a staged debate told as a boxing card. 21.17 s, 24 fps. The voice track is the clock:
    0.50–  7.97s  NARRATOR (narration): In a temple courtyard in Bali, under the glare of torches and the clang of gamelan bells, two observers watch a performance.
    8.25– 20.47s  NARRATOR (narration): One is The Functionalist (representing Durkheim, Malinowski, Radcliffe-Brown). He carries a clipboard and a stopwatch. He sees the ritual as a social glue, a mechanism for maintaining order.
What the round has to do: Torches, bells, a crowd in layers. The observers sit at the edge of the frame, not its centre.
Treatment: board — Use the page whole as a storyboard frame: hold it, move through it, cut on the line.

## The bar (from SCION 76 Sacred — Distributed Witness, Local Ritual Logic)
Creative theorem the round must prove: Construct a shared passage through preparation, threshold, and aftermath while allowing participants’ different accounts and local ritual sequences to resist a universal explanation. Distributed production must leave a visible chain of situated witnesses.
Acceptance:
- Viewers can distinguish the two events and who supplied their context.
- At least one locally meaningful sequence survives intact.
- An editorial bridge suggests a question without claiming shared doctrine.
- Translation and sound do not falsely relocate an utterance or response.
- Restricted access is handled through an honest point of view, not synthetic replacement.

## How to look
1. `python3 tools/onyx/sheet.py films/onyx/M-24/R0/round.mp4 --n 48 --cols 8 --out films/onyx/M-24/R0/tmp/c_all.jpg` and Read it. Then dense sheets over at least four passages you choose, always including the first two seconds and the start of two spoken lines: `--n 24 --cols 6 --from a --to b` (a 2–4 s window shows the motion frame to frame).
2. Sound: `ffprobe` for the streams and duration; `ffmpeg -i … -af volumedetect -f null -` for level. The file must be 21.17 s with an audible voice.
3. Ask of the picture: Does something meaningful move, and move when the words say so (check the frames at each line's start time)? Is the theorem above visible, or is this a slideshow with a label? Can every subtitle be read, and is anything important hidden behind it? Are cut figures clean (no halo, stray fragment, hole, floating feet)? Is there a stretch of more than about four seconds where nothing meaningful changes? Does the first frame and the last frame stand as a complete image? Is any spoken line missing from the screen?

## What to leave
Write `films/onyx/M-24/R0/critic.json`: {"film":"M-24","seg":"R0","verdict":"pass" | "repair" | "inconclusive","evidence":[{"t":seconds,"saw":"what is on screen there"}],"largest_gap":"…","repair_condition":"a change that can be checked in the frames","strengths_to_keep":["…"],"sheets_read":number}
and `films/onyx/M-24/R0/CRITIC.md` saying the same in plain sentences. `pass` means a viewer would call this round finished and the theorem shows; `repair` means a named defect a maker can fix; `inconclusive` means you could not tell, and why. Do not edit anything else. Delete what you put in `films/onyx/M-24/R0/tmp/`, then save: `bash tools/onyx/save.sh films/onyx/M-24/R0 "M-24 R0: independent critic"`.
Your final message: the verdict, the largest gap and the repair condition.
