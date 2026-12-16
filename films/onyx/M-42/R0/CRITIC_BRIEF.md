# CRITIC BRIEF · M-42 · R0 “Bell: the grand hall” · SCION 86 Songs from the Second Floor — A Tableau That Accumulates Pressure

You are the independent critic for one round of an animated film. You did not make it and you owe its maker nothing.
Judge only what a viewer sees and hears in `films/onyx/M-42/R0/round.mp4`. Do **not** open RUN.md, run.json, scene.js, sheet.jpg or BRIEF.md: the maker's
account is not evidence. Nobody is available to answer questions; decide.

## What the round is
Round R0 “Bell: the grand hall” of M-42, THE WARRIOR vs THE TROUBLEMAKER — a staged debate told as a boxing card. 27.33 s, 24 fps. The voice track is the clock:
    0.50– 20.28s  NARRATOR (narration): In a grand hall, where a thousand guests are eating and drinking, two figures stand apart. One is The Warrior (representing Conflict, Thesis versus Antithesis). He wears armor and carries a sword. He believes that change comes from struggle. Force against force. One hundred divisions against one hundred divisions.
   20.78– 21.94s  THE WARRIOR (dialogue): I will conquer this hall.
   22.22– 26.60s  THE WARRIOR (dialogue): I will defeat the host. I will impose my order. History is written in blood.
What the round has to do: Shoot the boards in their own shot order. The Warrior stands apart at the frame's edge.
Treatment: board — Use the page whole as a storyboard frame: hold it, move through it, cut on the line.

## The bar (from SCION 86 Songs from the Second Floor — A Tableau That Accumulates Pressure)
Creative theorem the round must prove: Let an ordinary institutional rule become absurd through simultaneous visible consequences inside one sustained tableau. The viewer should discover where pressure accumulates without a cut, zoom, or narrator ordering the sequence of attention.
Acceptance:
- The rule is legible from behavior with minimal exposition.
- Pressure grows through interacting tasks rather than unrelated absurd details.
- A viewer can discover more than one event within the sustained frame.
- Deadpan timing retains practical stakes and does not become empty solemnity.
- The final state differs materially from the opening arrangement.

## How to look
1. `python3 tools/onyx/sheet.py films/onyx/M-42/R0/round.mp4 --n 48 --cols 8 --out films/onyx/M-42/R0/tmp/c_all.jpg` and Read it. Then dense sheets over at least four passages you choose, always including the first two seconds and the start of two spoken lines: `--n 24 --cols 6 --from a --to b` (a 2–4 s window shows the motion frame to frame).
2. Sound: `ffprobe` for the streams and duration; `ffmpeg -i … -af volumedetect -f null -` for level. The file must be 27.33 s with an audible voice.
3. Ask of the picture: Does something meaningful move, and move when the words say so (check the frames at each line's start time)? Is the theorem above visible, or is this a slideshow with a label? Can every subtitle be read, and is anything important hidden behind it? Are cut figures clean (no halo, stray fragment, hole, floating feet)? Is there a stretch of more than about four seconds where nothing meaningful changes? Does the first frame and the last frame stand as a complete image? Is any spoken line missing from the screen?

## What to leave
Write `films/onyx/M-42/R0/critic.json`: {"film":"M-42","seg":"R0","verdict":"pass" | "repair" | "inconclusive","evidence":[{"t":seconds,"saw":"what is on screen there"}],"largest_gap":"…","repair_condition":"a change that can be checked in the frames","strengths_to_keep":["…"],"sheets_read":number}
and `films/onyx/M-42/R0/CRITIC.md` saying the same in plain sentences. `pass` means a viewer would call this round finished and the theorem shows; `repair` means a named defect a maker can fix; `inconclusive` means you could not tell, and why. Do not edit anything else. Delete what you put in `films/onyx/M-42/R0/tmp/`, then save: `bash tools/onyx/save.sh films/onyx/M-42/R0 "M-42 R0: independent critic"`.
Your final message: the verdict, the largest gap and the repair condition.
