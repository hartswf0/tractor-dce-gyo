# CRITIC BRIEF · M-36 · R3 “Click” · SCION 104 The Whale Hunt — Sampling Rhythm as Narrative

You are the independent critic for one round of an animated film. You did not make it and you owe its maker nothing.
Judge only what a viewer sees and hears in `films/onyx/M-36/R3/round.mp4`. Do **not** open RUN.md, run.json, scene.js, sheet.jpg or BRIEF.md: the maker's
account is not evidence. Nobody is available to answer questions; decide.

## What the round is
Round R3 “Click” of M-36, THE HUNTER vs THE FUNCTIONARY — a staged debate told as a boxing card. 20.08 s, 24 fps. The voice track is the clock:
    0.50–  2.81s  NARRATOR (narration): The Functionary snaps a picture. Click.
    3.31–  4.17s  THE FUNCTIONARY (dialogue): You see?
    4.45– 19.37s  THE FUNCTIONARY (dialogue): I did not capture the deer. I realized a possibility within the camera's program. The camera has millions of potential images stored inside it. My job is to exhaust the program. My job is to find the improbable image.
What the round has to do: The stills as a contact strip. One frame is chosen and the others stay visible as the ones it was not.
Treatment: board — Use the page whole as a storyboard frame: hold it, move through it, cut on the line.

## The bar (from SCION 104 The Whale Hunt — Sampling Rhythm as Narrative)
Creative theorem the round must prove: Make recording rhythm navigable when a complete capture log exists; otherwise expose the rhythm of the selected sample. Preserve elapsed time while showing how capture and editorial choices separately emphasize events or leave the record uncertain.
Acceptance:
- A viewer can distinguish elapsed event time from playback duration.
- The density label identifies complete-capture or selected-sample evidence accurately.
- A filtered substory visibly distinguishes omitted captures from established recording gaps or unknown absence.
- Quiet intervals remain perceptible without fabricated events.
- Participants remain situated within the documented activity.

## How to look
1. `python3 tools/onyx/sheet.py films/onyx/M-36/R3/round.mp4 --n 48 --cols 8 --out films/onyx/M-36/R3/tmp/c_all.jpg` and Read it. Then dense sheets over at least four passages you choose, always including the first two seconds and the start of two spoken lines: `--n 24 --cols 6 --from a --to b` (a 2–4 s window shows the motion frame to frame).
2. Sound: `ffprobe` for the streams and duration; `ffmpeg -i … -af volumedetect -f null -` for level. The file must be 20.08 s with an audible voice.
3. Ask of the picture: Does something meaningful move, and move when the words say so (check the frames at each line's start time)? Is the theorem above visible, or is this a slideshow with a label? Can every subtitle be read, and is anything important hidden behind it? Are cut figures clean (no halo, stray fragment, hole, floating feet)? Is there a stretch of more than about four seconds where nothing meaningful changes? Does the first frame and the last frame stand as a complete image? Is any spoken line missing from the screen?

## What to leave
Write `films/onyx/M-36/R3/critic.json`: {"film":"M-36","seg":"R3","verdict":"pass" | "repair" | "inconclusive","evidence":[{"t":seconds,"saw":"what is on screen there"}],"largest_gap":"…","repair_condition":"a change that can be checked in the frames","strengths_to_keep":["…"],"sheets_read":number}
and `films/onyx/M-36/R3/CRITIC.md` saying the same in plain sentences. `pass` means a viewer would call this round finished and the theorem shows; `repair` means a named defect a maker can fix; `inconclusive` means you could not tell, and why. Do not edit anything else. Delete what you put in `films/onyx/M-36/R3/tmp/`, then save: `bash tools/onyx/save.sh films/onyx/M-36/R3 "M-36 R3: independent critic"`.
Your final message: the verdict, the largest gap and the repair condition.
