# CRITIC BRIEF · M-22 · R2 “The live circuit” · SCION 8 Ivan Sutherland — Constraint Sketchpad Swarm

You are the independent critic for one round of an animated film. You did not make it and you owe its maker nothing.
Judge only what a viewer sees and hears in `films/onyx/M-22/R2/round.mp4`. Do **not** open RUN.md, run.json, scene.js, sheet.jpg or BRIEF.md: the maker's
account is not evidence. Nobody is available to answer questions; decide.

## What the round is
Round R2 “The live circuit” of M-22, THE SYMBOLIST vs THE VISUALIZER — a staged debate told as a boxing card. 45.79 s, 24 fps. The voice track is the clock:
    0.50– 12.04s  NARRATOR (narration): On the other side of the screen stands the Visualizer (representing Geometric Thinking, or Interactive Graphics). She holds a glowing tablet where lines and shapes dance in real-time.
   12.54– 13.65s  THE VISUALIZER (dialogue): You are blind.
   13.93– 22.29s  THE VISUALIZER (dialogue): You stare at symbols like R and C and V, but you cannot see the behavior of the system. You are like a musician reading sheet music but never hearing the song.
   22.79– 31.99s  NARRATOR (narration): She taps her tablet. A circuit diagram comes to life. Instead of static symbols, each component displays a live graph of its voltage and current.
   32.49– 33.12s  THE VISUALIZER (dialogue): Look.
   33.40– 45.06s  THE VISUALIZER (dialogue): You don't need to calculate the transfer function. You can see it. You can grab a slider and watch the waveform change. You can spot the glitch instantly because it looks wrong. This is not just a picture; it is a tool for understanding.
What the round has to do: She taps and each component grows its own moving graph. Drag a slider and every waveform answers.
Treatment: cut — Cut the figures out of the existing pages and puppet them.

## The bar (from SCION 8 Ivan Sutherland — Constraint Sketchpad Swarm)
Creative theorem the round must prove: Build an animation interface in which the animator changes relationships rather than manually repairing every dependent point. The user should move a hand and the rest of the constrained body should respond coherently.
Acceptance:
Constraint residuals within declared tolerances; no hidden teleporting; manipulations stable under small pointer changes; solvable/unsolvable states clearly identified.

## How to look
1. `python3 tools/onyx/sheet.py films/onyx/M-22/R2/round.mp4 --n 48 --cols 8 --out films/onyx/M-22/R2/tmp/c_all.jpg` and Read it. Then dense sheets over at least four passages you choose, always including the first two seconds and the start of two spoken lines: `--n 24 --cols 6 --from a --to b` (a 2–4 s window shows the motion frame to frame).
2. Sound: `ffprobe` for the streams and duration; `ffmpeg -i … -af volumedetect -f null -` for level. The file must be 45.79 s with an audible voice.
3. Ask of the picture: Does something meaningful move, and move when the words say so (check the frames at each line's start time)? Is the theorem above visible, or is this a slideshow with a label? Can every subtitle be read, and is anything important hidden behind it? Are cut figures clean (no halo, stray fragment, hole, floating feet)? Is there a stretch of more than about four seconds where nothing meaningful changes? Does the first frame and the last frame stand as a complete image? Is any spoken line missing from the screen?

## What to leave
Write `films/onyx/M-22/R2/critic.json`: {"film":"M-22","seg":"R2","verdict":"pass" | "repair" | "inconclusive","evidence":[{"t":seconds,"saw":"what is on screen there"}],"largest_gap":"…","repair_condition":"a change that can be checked in the frames","strengths_to_keep":["…"],"sheets_read":number}
and `films/onyx/M-22/R2/CRITIC.md` saying the same in plain sentences. `pass` means a viewer would call this round finished and the theorem shows; `repair` means a named defect a maker can fix; `inconclusive` means you could not tell, and why. Do not edit anything else. Delete what you put in `films/onyx/M-22/R2/tmp/`, then save: `bash tools/onyx/save.sh films/onyx/M-22/R2 "M-22 R2: independent critic"`.
Your final message: the verdict, the largest gap and the repair condition.
