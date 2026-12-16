# CRITIC BRIEF · M-14 · R0 “Bell: the edge of the forest” · SCION 73 A Walk Through H — Narrated Passage Between Maps

You are the independent critic for one round of an animated film. You did not make it and you owe its maker nothing.
Judge only what a viewer sees and hears in `films/onyx/M-14/R0/round.mp4`. Do **not** open RUN.md, run.json, scene.js, sheet.jpg or BRIEF.md: the maker's
account is not evidence. Nobody is available to answer questions; decide.

## What the round is
Round R0 “Bell: the edge of the forest” of M-14, THE NAVIGATOR vs THE CARTOGRAPHER — a staged debate told as a boxing card. 28.38 s, 24 fps. The voice track is the clock:
    0.50– 11.32s  NARRATOR (narration): The forest of Language is dense. It is a tangled thicket of words, recursive vines, and deep roots of meaning. Two explorers stand at the edge, preparing to chart a path through.
   11.60– 27.64s  NARRATOR (narration): One is The Cartographer (representing Transformational Grammar, Context-Free Rules). He carries a stack of transparent overlays and a compass fixed on "Deep Structure." He believes the forest is an illusion hiding a perfect, logical grid below.
What the round has to do: Start on the Cartographer's maps and let the forest behind them stay half hidden, so the overlays look clearer than the thing they chart.
Treatment: board — Use the page whole as a storyboard frame: hold it, move through it, cut on the line.

## The bar (from SCION 73 A Walk Through H — Narrated Passage Between Maps)
Creative theorem the round must prove: Make a narrated journey emerge from relations between maps whose scales, purposes and reliability differ. The viewer should experience movement and uncertainty even when the source images are still surfaces.
Acceptance:
- The journey has a readable task, obstacle and changed destination or understanding.
- Map transitions preserve at least one perceivable anchor.
- The narrator's revision affects the route instead of functioning as literary decoration.
- Different map purposes influence what they reveal or omit.
- The final surface view reinterprets the journey without claiming it happened in a real surveyed place.

## How to look
1. `python3 tools/onyx/sheet.py films/onyx/M-14/R0/round.mp4 --n 48 --cols 8 --out films/onyx/M-14/R0/tmp/c_all.jpg` and Read it. Then dense sheets over at least four passages you choose, always including the first two seconds and the start of two spoken lines: `--n 24 --cols 6 --from a --to b` (a 2–4 s window shows the motion frame to frame).
2. Sound: `ffprobe` for the streams and duration; `ffmpeg -i … -af volumedetect -f null -` for level. The file must be 28.38 s with an audible voice.
3. Ask of the picture: Does something meaningful move, and move when the words say so (check the frames at each line's start time)? Is the theorem above visible, or is this a slideshow with a label? Can every subtitle be read, and is anything important hidden behind it? Are cut figures clean (no halo, stray fragment, hole, floating feet)? Is there a stretch of more than about four seconds where nothing meaningful changes? Does the first frame and the last frame stand as a complete image? Is any spoken line missing from the screen?

## What to leave
Write `films/onyx/M-14/R0/critic.json`: {"film":"M-14","seg":"R0","verdict":"pass" | "repair" | "inconclusive","evidence":[{"t":seconds,"saw":"what is on screen there"}],"largest_gap":"…","repair_condition":"a change that can be checked in the frames","strengths_to_keep":["…"],"sheets_read":number}
and `films/onyx/M-14/R0/CRITIC.md` saying the same in plain sentences. `pass` means a viewer would call this round finished and the theorem shows; `repair` means a named defect a maker can fix; `inconclusive` means you could not tell, and why. Do not edit anything else. Delete what you put in `films/onyx/M-14/R0/tmp/`, then save: `bash tools/onyx/save.sh films/onyx/M-14/R0 "M-14 R0: independent critic"`.
Your final message: the verdict, the largest gap and the repair condition.
