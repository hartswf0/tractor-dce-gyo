# CRITIC BRIEF · M-23 · R2 “The Zande boy's toe” · SCION 65 Five — Parallel Lives, Unequal Details

You are the independent critic for one round of an animated film. You did not make it and you owe its maker nothing.
Judge only what a viewer sees and hears in `films/onyx/M-23/R2/round.mp4`. Do **not** open RUN.md, run.json, scene.js, sheet.jpg or BRIEF.md: the maker's
account is not evidence. Nobody is available to answer questions; decide.

## What the round is
Round R2 “The Zande boy's toe” of M-23, THE PLAIN MAN vs THE ANTHROPOLOGIST — a staged debate told as a boxing card. 50.25 s, 24 fps. The voice track is the clock:
    0.50– 20.50s  NARRATOR (narration): The other figure is The Anthropologist (representing Cultural Interpretivism, after Geertz). He wears spectacles and carries a notebook filled with scribbles about Zande witches and Navaho hermaphrodites. He believes that "Common Sense" is not a raw truth, but a cultural story we tell ourselves to keep the chaos at bay.
   21.00– 23.48s  THE ANTHROPOLOGIST (dialogue): You think you are seeing reality neat.
   23.76– 40.52s  THE ANTHROPOLOGIST (dialogue): But you are wearing glasses you cannot feel. You say, "Rain wets, come inside." But the Zande boy who stubs his toe says, "Witchcraft!" Is he blind? No. He sees the stump. But his common sense tells him that stumps don't hurt people unless there is malice involved.
   41.02– 42.27s  NARRATOR (narration): The Plain Man scoffs.
   42.77– 49.51s  THE PLAIN MAN (dialogue): Witchcraft is nonsense. It's superstition. Common sense is what's left when you strip away the nonsense.
What the round has to do: The same stubbed toe told twice from the same figures, once as carelessness and once as witchcraft, at equal length.
Treatment: cut — Cut the figures out of the existing pages and puppet them.

## The bar (from SCION 65 Five — Parallel Lives, Unequal Details)
Creative theorem the round must prove: Let several people inhabit the same editorial structure while preserving differences in language, routine and belief. Shared gestures should create a relation without making individual testimony interchangeable.
Acceptance:
- A viewer can distinguish the five participants after the film.
- At least one parallel action leads to a meaningful difference.
- The exception is integral to the structure rather than treated as an inconvenient mismatch.
- Speech, subtitles and source context agree.
- The final passage changes the initial understanding of at least one practice.

## How to look
1. `python3 tools/onyx/sheet.py films/onyx/M-23/R2/round.mp4 --n 48 --cols 8 --out films/onyx/M-23/R2/tmp/c_all.jpg` and Read it. Then dense sheets over at least four passages you choose, always including the first two seconds and the start of two spoken lines: `--n 24 --cols 6 --from a --to b` (a 2–4 s window shows the motion frame to frame).
2. Sound: `ffprobe` for the streams and duration; `ffmpeg -i … -af volumedetect -f null -` for level. The file must be 50.25 s with an audible voice.
3. Ask of the picture: Does something meaningful move, and move when the words say so (check the frames at each line's start time)? Is the theorem above visible, or is this a slideshow with a label? Can every subtitle be read, and is anything important hidden behind it? Are cut figures clean (no halo, stray fragment, hole, floating feet)? Is there a stretch of more than about four seconds where nothing meaningful changes? Does the first frame and the last frame stand as a complete image? Is any spoken line missing from the screen?

## What to leave
Write `films/onyx/M-23/R2/critic.json`: {"film":"M-23","seg":"R2","verdict":"pass" | "repair" | "inconclusive","evidence":[{"t":seconds,"saw":"what is on screen there"}],"largest_gap":"…","repair_condition":"a change that can be checked in the frames","strengths_to_keep":["…"],"sheets_read":number}
and `films/onyx/M-23/R2/CRITIC.md` saying the same in plain sentences. `pass` means a viewer would call this round finished and the theorem shows; `repair` means a named defect a maker can fix; `inconclusive` means you could not tell, and why. Do not edit anything else. Delete what you put in `films/onyx/M-23/R2/tmp/`, then save: `bash tools/onyx/save.sh films/onyx/M-23/R2 "M-23 R2: independent critic"`.
Your final message: the verdict, the largest gap and the repair condition.
