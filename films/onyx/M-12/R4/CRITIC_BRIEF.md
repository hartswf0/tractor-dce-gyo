# CRITIC BRIEF · M-12 · R4 “The bloated command” · SCION 93 What Is Neorealism? — Counterfactual Cuts from Shared Material

You are the independent critic for one round of an animated film. You did not make it and you owe its maker nothing.
Judge only what a viewer sees and hears in `films/onyx/M-12/R4/round.mp4`. Do **not** open RUN.md, run.json, scene.js, sheet.jpg or BRIEF.md: the maker's
account is not evidence. Nobody is available to answer questions; decide.

## What the round is
Round R4 “The bloated command” of M-12, THE BISHOP vs THE FOREMAN — a staged debate told as a boxing card. 47.25 s, 24 fps. The voice track is the clock:
    0.50– 18.80s  THE BISHOP (dialogue): You reduce the grandeur of human speech to mere signaling. Like a train signalman pulling levers. But what of the sentence? If you shout "Slab!", it is merely a degenerate, broken fragment of the true thought: "Bring me a slab". The mind must surely reconstruct the full grammar for the logic to hold
   19.30– 20.16s  THE FOREMAN (dialogue): Nonsense!
   20.44– 46.54s  THE FOREMAN (dialogue): Does the stone mason need to think "I am now striking the chisel with the mallet in order to split the stone" every time he swings his arm? No. The action is the thought. You call "Slab!" a degenerate sentence? I call "Bring me a slab" a bloated command. To say they have the same "sense" is simply to say they do the same work. In the heat of the work, the language is the labor. It is woven into the action, not hovering above it like a cloud
What the round has to do: Cut the mason's swing twice from the same figures, once under 'Slab!' and once under 'Bring me a slab'. Same work, different length.
Treatment: cut — Cut the figures out of the existing pages and puppet them.

## The bar (from SCION 93 What Is Neorealism? — Counterfactual Cuts from Shared Material)
Creative theorem the round must prove: Show how two edits of the same recorded material redistribute importance, duration, and peripheral life. The comparison must isolate an editorial choice well enough that the viewer can experience its consequence before hearing a general theory.
Acceptance:
- Both versions are independently watchable and answer the stated editorial question.
- The source pool and differences can be inspected without hidden additions.
- A viewer notices a change in what or whom the scene treats as consequential.
- Comparison tools clarify an experienced difference rather than substitute for one.
- The essay distinguishes observable editing choices from claims about historical motives or whole movements.

## How to look
1. `python3 tools/onyx/sheet.py films/onyx/M-12/R4/round.mp4 --n 48 --cols 8 --out films/onyx/M-12/R4/tmp/c_all.jpg` and Read it. Then dense sheets over at least four passages you choose, always including the first two seconds and the start of two spoken lines: `--n 24 --cols 6 --from a --to b` (a 2–4 s window shows the motion frame to frame).
2. Sound: `ffprobe` for the streams and duration; `ffmpeg -i … -af volumedetect -f null -` for level. The file must be 47.25 s with an audible voice.
3. Ask of the picture: Does something meaningful move, and move when the words say so (check the frames at each line's start time)? Is the theorem above visible, or is this a slideshow with a label? Can every subtitle be read, and is anything important hidden behind it? Are cut figures clean (no halo, stray fragment, hole, floating feet)? Is there a stretch of more than about four seconds where nothing meaningful changes? Does the first frame and the last frame stand as a complete image? Is any spoken line missing from the screen?

## What to leave
Write `films/onyx/M-12/R4/critic.json`: {"film":"M-12","seg":"R4","verdict":"pass" | "repair" | "inconclusive","evidence":[{"t":seconds,"saw":"what is on screen there"}],"largest_gap":"…","repair_condition":"a change that can be checked in the frames","strengths_to_keep":["…"],"sheets_read":number}
and `films/onyx/M-12/R4/CRITIC.md` saying the same in plain sentences. `pass` means a viewer would call this round finished and the theorem shows; `repair` means a named defect a maker can fix; `inconclusive` means you could not tell, and why. Do not edit anything else. Delete what you put in `films/onyx/M-12/R4/tmp/`, then save: `bash tools/onyx/save.sh films/onyx/M-12/R4 "M-12 R4: independent critic"`.
Your final message: the verdict, the largest gap and the repair condition.
