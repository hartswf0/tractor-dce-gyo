# CRITIC BRIEF · M-38 · R0 “Bell: the dusty road” · SCION 2 Lotte Reiniger — Articulated Shadow Theater

You are the independent critic for one round of an animated film. You did not make it and you owe its maker nothing.
Judge only what a viewer sees and hears in `films/onyx/M-38/R0/round.mp4`. Do **not** open RUN.md, run.json, scene.js, sheet.jpg or BRIEF.md: the maker's
account is not evidence. Nobody is available to answer questions; decide.

## What the round is
Round R0 “Bell: the dusty road” of M-38, THE PRODUCER vs THE PARASITE — a staged debate told as a boxing card. 26.83 s, 24 fps. The voice track is the clock:
    0.50– 14.68s  NARRATOR (narration): On a dusty road, a giant crawls on his hands and knees. He is The Producer (representing Matter, Energy, Infrastructure). He has immense strength but cannot walk. He is Tantalus, dying of hunger beside a banquet he cannot reach.
   14.96– 26.11s  NARRATOR (narration): He sees a figure stumbling blindly nearby. This is The Parasite (representing Information, Voice, Superstructure). He has eyes but no strength. He has a voice but no food.
What the round has to do: Two shapes in dust: one low and huge, one upright and feeling the air.
Treatment: make — No page exists yet for this film: the swarm draws the figure from the script.

## The bar (from SCION 2 Lotte Reiniger — Articulated Shadow Theater)
Creative theorem the round must prove: Make emotional action legible through contour, positive/negative space and precisely limited articulation. Preserve the beauty of silhouettes: never rescue weak action with internal textures.
Acceptance:
Thumbs and hands remain distinguishable in grasp poses; limbs do not detach; shadow objects do not merge into unreadable blobs; point of support stays stable; relationships read with all color removed.

## How to look
1. `python3 tools/onyx/sheet.py films/onyx/M-38/R0/round.mp4 --n 48 --cols 8 --out films/onyx/M-38/R0/tmp/c_all.jpg` and Read it. Then dense sheets over at least four passages you choose, always including the first two seconds and the start of two spoken lines: `--n 24 --cols 6 --from a --to b` (a 2–4 s window shows the motion frame to frame).
2. Sound: `ffprobe` for the streams and duration; `ffmpeg -i … -af volumedetect -f null -` for level. The file must be 26.83 s with an audible voice.
3. Ask of the picture: Does something meaningful move, and move when the words say so (check the frames at each line's start time)? Is the theorem above visible, or is this a slideshow with a label? Can every subtitle be read, and is anything important hidden behind it? Are cut figures clean (no halo, stray fragment, hole, floating feet)? Is there a stretch of more than about four seconds where nothing meaningful changes? Does the first frame and the last frame stand as a complete image? Is any spoken line missing from the screen?

## What to leave
Write `films/onyx/M-38/R0/critic.json`: {"film":"M-38","seg":"R0","verdict":"pass" | "repair" | "inconclusive","evidence":[{"t":seconds,"saw":"what is on screen there"}],"largest_gap":"…","repair_condition":"a change that can be checked in the frames","strengths_to_keep":["…"],"sheets_read":number}
and `films/onyx/M-38/R0/CRITIC.md` saying the same in plain sentences. `pass` means a viewer would call this round finished and the theorem shows; `repair` means a named defect a maker can fix; `inconclusive` means you could not tell, and why. Do not edit anything else. Delete what you put in `films/onyx/M-38/R0/tmp/`, then save: `bash tools/onyx/save.sh films/onyx/M-38/R0 "M-38 R0: independent critic"`.
Your final message: the verdict, the largest gap and the repair condition.
