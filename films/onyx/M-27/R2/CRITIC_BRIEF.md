# CRITIC BRIEF · M-27 · R2 “The man reading on the train” · SCION 85 Jeanne Dielman — Routine as a Sensitive Measuring Instrument

You are the independent critic for one round of an animated film. You did not make it and you owe its maker nothing.
Judge only what a viewer sees and hears in `films/onyx/M-27/R2/round.mp4`. Do **not** open RUN.md, run.json, scene.js, sheet.jpg or BRIEF.md: the maker's
account is not evidence. Nobody is available to answer questions; decide.

## What the round is
Round R2 “The man reading on the train” of M-27, THE TRANSMITTER vs THE RITUALIST — a staged debate told as a boxing card. 47.75 s, 24 fps. The voice track is the clock:
    0.50– 15.72s  NARRATOR (narration): The other figure is The Ritualist, representing the Ritual View of Communication, or Culture. She wears ceremonial robes and holds a newspaper, not to read it, but to hold it. She sees communication as the maintenance of society in time.
   16.22– 17.88s  THE RITUALIST (dialogue): You are obsessed with distance.
   18.16– 23.21s  THE RITUALIST (dialogue): You think the miracle is getting the message there. I think the miracle is that we share the message at all.
   23.71– 25.11s  NARRATOR (narration): She opens her newspaper.
   25.61– 28.05s  THE RITUALIST (dialogue): Look at this man reading the paper on the train.
   28.33– 47.04s  THE RITUALIST (dialogue): He is not learning anything new. He reads the same stories every day: the corruption of politics, the danger of foreign powers, the heroics of the home team. He is not transmitting information; he is attending a mass. He is participating in a ritual that confirms his view of the world. He is saying: I am part of this tribe. This is our reality.
What the round has to do: Commuters with the same paper on the same morning. Give the routine a stable duration so it can be recognised as a rite.
Treatment: forage — Use the page as the query and find the shot in the Cineosis Lab (by sign) or the Moving Image Archive (by subject).

## The bar (from SCION 85 Jeanne Dielman — Routine as a Sensitive Measuring Instrument)
Creative theorem the round must prove: Train the viewer to notice a small deviation by first giving ordinary work a stable, intelligible duration and order. The deviation must redistribute effort and attention, not simply announce itself with music or an insert.
Acceptance:
- The critic can reconstruct the routine after the first two passages.
- The third passage’s difference is visible before any explanation.
- The deviation changes subsequent work rather than functioning as a decorative anomaly.
- Duration conveys effort and attention without arbitrary dead time.
- The ending preserves an unresolved practical state rather than importing a sensational payoff.

## How to look
1. `python3 tools/onyx/sheet.py films/onyx/M-27/R2/round.mp4 --n 48 --cols 8 --out films/onyx/M-27/R2/tmp/c_all.jpg` and Read it. Then dense sheets over at least four passages you choose, always including the first two seconds and the start of two spoken lines: `--n 24 --cols 6 --from a --to b` (a 2–4 s window shows the motion frame to frame).
2. Sound: `ffprobe` for the streams and duration; `ffmpeg -i … -af volumedetect -f null -` for level. The file must be 47.75 s with an audible voice.
3. Ask of the picture: Does something meaningful move, and move when the words say so (check the frames at each line's start time)? Is the theorem above visible, or is this a slideshow with a label? Can every subtitle be read, and is anything important hidden behind it? Are cut figures clean (no halo, stray fragment, hole, floating feet)? Is there a stretch of more than about four seconds where nothing meaningful changes? Does the first frame and the last frame stand as a complete image? Is any spoken line missing from the screen?

## What to leave
Write `films/onyx/M-27/R2/critic.json`: {"film":"M-27","seg":"R2","verdict":"pass" | "repair" | "inconclusive","evidence":[{"t":seconds,"saw":"what is on screen there"}],"largest_gap":"…","repair_condition":"a change that can be checked in the frames","strengths_to_keep":["…"],"sheets_read":number}
and `films/onyx/M-27/R2/CRITIC.md` saying the same in plain sentences. `pass` means a viewer would call this round finished and the theorem shows; `repair` means a named defect a maker can fix; `inconclusive` means you could not tell, and why. Do not edit anything else. Delete what you put in `films/onyx/M-27/R2/tmp/`, then save: `bash tools/onyx/save.sh films/onyx/M-27/R2 "M-27 R2: independent critic"`.
Your final message: the verdict, the largest gap and the repair condition.
