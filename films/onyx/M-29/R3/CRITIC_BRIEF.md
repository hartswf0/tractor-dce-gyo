# CRITIC BRIEF · M-29 · R3 “Angelus Novus” · SCION 69 A Movie — Borrowed Continuity, Exposed Construction

You are the independent critic for one round of an animated film. You did not make it and you owe its maker nothing.
Judge only what a viewer sees and hears in `films/onyx/M-29/R3/round.mp4`. Do **not** open RUN.md, run.json, scene.js, sheet.jpg or BRIEF.md: the maker's
account is not evidence. Nobody is available to answer questions; decide.

## What the round is
Round R3 “Angelus Novus” of M-29, THE CHRONICLER vs THE RAGPICKER — a staged debate told as a boxing card. 37.58 s, 24 fps. The voice track is the clock:
    0.50–  4.98s  NARRATOR (narration): The Chronicler points to a painting on the wall: Paul Klee's Angelus Novus.
    5.48–  6.86s  THE CHRONICLER (dialogue): A lovely image.
    7.14–  9.64s  THE CHRONICLER (dialogue): An angel flying toward the future.
   10.14– 36.86s  THE RAGPICKER (dialogue): No! Look at his eyes. He is staring backward. Where you see a chain of events, he sees one single catastrophe which keeps piling wreckage upon wreckage and hurls it in front of his feet. He wants to stay, awaken the dead, and make whole what has been smashed. But a storm is blowing from Paradise. It has caught his wings with such violence he cannot close them. The storm propels him into the future to which his back is turned, while the pile of debris before him grows sky-high. This storm is what we call progress.
What the round has to do: Wreckage that piles toward the lens while the angel is blown backward. Demolition and storm, some of it run in reverse.
Treatment: forage — Use the page as the query and find the shot in the Cineosis Lab (by sign) or the Moving Image Archive (by subject).

## The bar (from SCION 69 A Movie — Borrowed Continuity, Exposed Construction)
Creative theorem the round must prove: Construct a compelling but visibly manufactured chain of anticipation, apparent action and response from unrelated recordings, then expose the assumptions that made the chain seem continuous. The film must both use and question montage's power.
Acceptance:
- The initial chain creates a legible expectation without claiming documentary continuity.
- The interruption has a precise function rather than looking like a playback failure.
- The later wider views alter the earlier apparent relations.
- Sound contributes an independent argument or reversal.
- The critic can point to a specific unsupported inference that the work itself makes visible.

## How to look
1. `python3 tools/onyx/sheet.py films/onyx/M-29/R3/round.mp4 --n 48 --cols 8 --out films/onyx/M-29/R3/tmp/c_all.jpg` and Read it. Then dense sheets over at least four passages you choose, always including the first two seconds and the start of two spoken lines: `--n 24 --cols 6 --from a --to b` (a 2–4 s window shows the motion frame to frame).
2. Sound: `ffprobe` for the streams and duration; `ffmpeg -i … -af volumedetect -f null -` for level. The file must be 37.58 s with an audible voice.
3. Ask of the picture: Does something meaningful move, and move when the words say so (check the frames at each line's start time)? Is the theorem above visible, or is this a slideshow with a label? Can every subtitle be read, and is anything important hidden behind it? Are cut figures clean (no halo, stray fragment, hole, floating feet)? Is there a stretch of more than about four seconds where nothing meaningful changes? Does the first frame and the last frame stand as a complete image? Is any spoken line missing from the screen?

## What to leave
Write `films/onyx/M-29/R3/critic.json`: {"film":"M-29","seg":"R3","verdict":"pass" | "repair" | "inconclusive","evidence":[{"t":seconds,"saw":"what is on screen there"}],"largest_gap":"…","repair_condition":"a change that can be checked in the frames","strengths_to_keep":["…"],"sheets_read":number}
and `films/onyx/M-29/R3/CRITIC.md` saying the same in plain sentences. `pass` means a viewer would call this round finished and the theorem shows; `repair` means a named defect a maker can fix; `inconclusive` means you could not tell, and why. Do not edit anything else. Delete what you put in `films/onyx/M-29/R3/tmp/`, then save: `bash tools/onyx/save.sh films/onyx/M-29/R3 "M-29 R3: independent critic"`.
Your final message: the verdict, the largest gap and the repair condition.
