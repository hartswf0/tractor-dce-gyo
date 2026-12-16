# CRITIC BRIEF · M-43 · R3 “Jupiter as Amphitryon” · SCION 16 JibJab — Recastable Performance Studio

You are the independent critic for one round of an animated film. You did not make it and you owe its maker nothing.
Judge only what a viewer sees and hears in `films/onyx/M-43/R3/round.mp4`. Do **not** open RUN.md, run.json, scene.js, sheet.jpg or BRIEF.md: the maker's
account is not evidence. Nobody is available to answer questions; decide.

## What the round is
Round R3 “Jupiter as Amphitryon” of M-43, THE SPECTATOR vs THE PARASITE — a staged debate told as a boxing card. 25.08 s, 24 fps. The voice track is the clock:
    0.50– 12.14s  NARRATOR (narration): Suddenly, the scene shifts. We are no longer in Moliere's play; we are in the court of Amphitryon. Jupiter descends from the sky. He takes the form of Amphitryon. He sleeps with Alcmene.
   12.64– 13.77s  THE PARASITE (dialogue): This is the limit.
   14.05– 24.37s  THE PARASITE (dialogue): The parasite has become God. He has become the General Equivalent. He can be anything—a bull, a swan, a shower of gold. He occupies all positions. He is the White Domino. He is Power itself.
What the round has to do: The husband's performance replayed with the god's face fitted to it, then the forms run on: bull, swan, gold.
Treatment: cut — Cut the figures out of the existing pages and puppet them.

## The bar (from SCION 16 JibJab — Recastable Performance Studio)
Creative theorem the round must prove: Make one exceptionally directed performance accept multiple cast identities without reshooting. Recasting is an artistic capability, not a novelty overlay.
Acceptance:
No floating faces; correct neck/head relation at profile; hat crosses in front of face on the right frames; lighting and grain feel intentional; original acting survives every recast.

## How to look
1. `python3 tools/onyx/sheet.py films/onyx/M-43/R3/round.mp4 --n 48 --cols 8 --out films/onyx/M-43/R3/tmp/c_all.jpg` and Read it. Then dense sheets over at least four passages you choose, always including the first two seconds and the start of two spoken lines: `--n 24 --cols 6 --from a --to b` (a 2–4 s window shows the motion frame to frame).
2. Sound: `ffprobe` for the streams and duration; `ffmpeg -i … -af volumedetect -f null -` for level. The file must be 25.08 s with an audible voice.
3. Ask of the picture: Does something meaningful move, and move when the words say so (check the frames at each line's start time)? Is the theorem above visible, or is this a slideshow with a label? Can every subtitle be read, and is anything important hidden behind it? Are cut figures clean (no halo, stray fragment, hole, floating feet)? Is there a stretch of more than about four seconds where nothing meaningful changes? Does the first frame and the last frame stand as a complete image? Is any spoken line missing from the screen?

## What to leave
Write `films/onyx/M-43/R3/critic.json`: {"film":"M-43","seg":"R3","verdict":"pass" | "repair" | "inconclusive","evidence":[{"t":seconds,"saw":"what is on screen there"}],"largest_gap":"…","repair_condition":"a change that can be checked in the frames","strengths_to_keep":["…"],"sheets_read":number}
and `films/onyx/M-43/R3/CRITIC.md` saying the same in plain sentences. `pass` means a viewer would call this round finished and the theorem shows; `repair` means a named defect a maker can fix; `inconclusive` means you could not tell, and why. Do not edit anything else. Delete what you put in `films/onyx/M-43/R3/tmp/`, then save: `bash tools/onyx/save.sh films/onyx/M-43/R3 "M-43 R3: independent critic"`.
Your final message: the verdict, the largest gap and the repair condition.
