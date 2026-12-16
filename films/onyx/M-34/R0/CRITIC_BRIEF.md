# CRITIC BRIEF · M-34 · R0 “Bell: the bank of the Rhine” · SCION 77 Baraka — Contemplative Counterpoint Across Scales

You are the independent critic for one round of an animated film. You did not make it and you owe its maker nothing.
Judge only what a viewer sees and hears in `films/onyx/M-34/R0/round.mp4`. Do **not** open RUN.md, run.json, scene.js, sheet.jpg or BRIEF.md: the maker's
account is not evidence. Nobody is available to answer questions; decide.

## What the round is
Round R0 “Bell: the bank of the Rhine” of M-34, THE ENGINEER vs THE WOODCUTTER — a staged debate told as a boxing card. 21.46 s, 24 fps. The voice track is the clock:
    0.50–  8.64s  NARRATOR (narration): In a forest near the Rhine river, the air is thick with the smell of pine and the hum of high-voltage wires. Two figures stand on the bank.
    8.92– 20.74s  NARRATOR (narration): One is The Engineer (representing Instrumental, Modern Technology). He wears a hard hat and holds a blueprint of a hydroelectric dam. He sees the river as a source of energy potential.
What the round has to do: River, pines, the hum of wires. Long holds and no people yet.
Treatment: forage — Use the page as the query and find the shot in the Cineosis Lab (by sign) or the Moving Image Archive (by subject).

## The bar (from SCION 77 Baraka — Contemplative Counterpoint Across Scales)
Creative theorem the round must prove: Make an ordinary human action and a larger environmental process alter each other’s felt scale through duration, framing, and sound. Photographic attention must create the relation before any symbolic explanation or musical crescendo supplies one.
Acceptance:
- The images remain worth attending to when the score is temporarily muted.
- Scale changes clarify relationships without hiding where actions occur.
- At least one transition is carried by observed duration rather than an effect.
- The practical context of the human action remains legible.
- The critic can name a difference the sequence preserves as well as its visual affinity.

## How to look
1. `python3 tools/onyx/sheet.py films/onyx/M-34/R0/round.mp4 --n 48 --cols 8 --out films/onyx/M-34/R0/tmp/c_all.jpg` and Read it. Then dense sheets over at least four passages you choose, always including the first two seconds and the start of two spoken lines: `--n 24 --cols 6 --from a --to b` (a 2–4 s window shows the motion frame to frame).
2. Sound: `ffprobe` for the streams and duration; `ffmpeg -i … -af volumedetect -f null -` for level. The file must be 21.46 s with an audible voice.
3. Ask of the picture: Does something meaningful move, and move when the words say so (check the frames at each line's start time)? Is the theorem above visible, or is this a slideshow with a label? Can every subtitle be read, and is anything important hidden behind it? Are cut figures clean (no halo, stray fragment, hole, floating feet)? Is there a stretch of more than about four seconds where nothing meaningful changes? Does the first frame and the last frame stand as a complete image? Is any spoken line missing from the screen?

## What to leave
Write `films/onyx/M-34/R0/critic.json`: {"film":"M-34","seg":"R0","verdict":"pass" | "repair" | "inconclusive","evidence":[{"t":seconds,"saw":"what is on screen there"}],"largest_gap":"…","repair_condition":"a change that can be checked in the frames","strengths_to_keep":["…"],"sheets_read":number}
and `films/onyx/M-34/R0/CRITIC.md` saying the same in plain sentences. `pass` means a viewer would call this round finished and the theorem shows; `repair` means a named defect a maker can fix; `inconclusive` means you could not tell, and why. Do not edit anything else. Delete what you put in `films/onyx/M-34/R0/tmp/`, then save: `bash tools/onyx/save.sh films/onyx/M-34/R0 "M-34 R0: independent critic"`.
Your final message: the verdict, the largest gap and the repair condition.
