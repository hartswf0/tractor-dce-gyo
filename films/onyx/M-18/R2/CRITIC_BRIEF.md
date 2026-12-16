# CRITIC BRIEF · M-18 · R2 “"Define this"” · SCION 61 Matter — Material Affordance Chain [Provisional Reference]

You are the independent critic for one round of an animated film. You did not make it and you owe its maker nothing.
Judge only what a viewer sees and hears in `films/onyx/M-18/R2/round.mp4`. Do **not** open RUN.md, run.json, scene.js, sheet.jpg or BRIEF.md: the maker's
account is not evidence. Nobody is available to answer questions; decide.

## What the round is
Round R2 “"Define this"” of M-18, THE TAXONOMIST vs THE INTERPRETER — a staged debate told as a boxing card. 52.29 s, 24 fps. The voice track is the clock:
    0.50– 17.38s  NARRATOR (narration): The other figure is wading thigh-deep in the swamp, actively reshaping the mud. She is THE INTERPRETER (representing Procedural Semantics/SHRDLU). She wears a toolbelt filled with subroutines, specialists, and pointers. To her, the world is a construction site.
   17.88– 20.73s  THE INTERPRETER (dialogue): You are sorting index cards while the building burns.
   21.01– 25.86s  THE INTERPRETER (dialogue): You think meaning is a label you attach to a word. I tell you, meaning is a program you run.
   26.36– 28.20s  NARRATOR (narration): She picks up a red cube from the mud.
   28.70– 29.64s  THE INTERPRETER (dialogue): Define this.
   30.14– 30.88s  THE TAXONOMIST (dialogue): Easy.
   31.16– 35.04s  THE TAXONOMIST (dialogue): Noun. Physical Object. Inanimate. Red. Rectangular.
   35.54– 36.29s  THE INTERPRETER (dialogue): Useless.
   36.57– 51.57s  THE INTERPRETER (dialogue): That is just data. Here is what "Red Cube" means to me: Call the Noun Group Specialist. Activate the Search Routine. Scan the database for objects with property Block. Filter for property Red. Assign variable X1. If found, proceed. If not, trigger the "I don't understand" subroutine.
What the round has to do: She lifts a red cube out of the mud. His answer is a list beside it; hers is a hand that searches, grasps and moves it.
Treatment: make — No page exists yet for this film: the swarm draws the figure from the script.

## The bar (from SCION 61 Matter — Material Affordance Chain [Provisional Reference])
Creative theorem the round must prove: Make one material behavior lead to another through observable transformation: pressure, folding, wetting, adhesion or release. Treat resemblance as a way to discover what materials can do, while keeping their different properties visible.
Acceptance:
- The spectator can distinguish at least three material responses.
- Each return or residue follows an action visible in its own scene.
- The analogical cut does not masquerade as a documented physical transition.
- Sound communicates contact and recovery rather than a generic atmosphere.
- The last comparison changes how the opening action is understood.

## How to look
1. `python3 tools/onyx/sheet.py films/onyx/M-18/R2/round.mp4 --n 48 --cols 8 --out films/onyx/M-18/R2/tmp/c_all.jpg` and Read it. Then dense sheets over at least four passages you choose, always including the first two seconds and the start of two spoken lines: `--n 24 --cols 6 --from a --to b` (a 2–4 s window shows the motion frame to frame).
2. Sound: `ffprobe` for the streams and duration; `ffmpeg -i … -af volumedetect -f null -` for level. The file must be 52.29 s with an audible voice.
3. Ask of the picture: Does something meaningful move, and move when the words say so (check the frames at each line's start time)? Is the theorem above visible, or is this a slideshow with a label? Can every subtitle be read, and is anything important hidden behind it? Are cut figures clean (no halo, stray fragment, hole, floating feet)? Is there a stretch of more than about four seconds where nothing meaningful changes? Does the first frame and the last frame stand as a complete image? Is any spoken line missing from the screen?

## What to leave
Write `films/onyx/M-18/R2/critic.json`: {"film":"M-18","seg":"R2","verdict":"pass" | "repair" | "inconclusive","evidence":[{"t":seconds,"saw":"what is on screen there"}],"largest_gap":"…","repair_condition":"a change that can be checked in the frames","strengths_to_keep":["…"],"sheets_read":number}
and `films/onyx/M-18/R2/CRITIC.md` saying the same in plain sentences. `pass` means a viewer would call this round finished and the theorem shows; `repair` means a named defect a maker can fix; `inconclusive` means you could not tell, and why. Do not edit anything else. Delete what you put in `films/onyx/M-18/R2/tmp/`, then save: `bash tools/onyx/save.sh films/onyx/M-18/R2 "M-18 R2: independent critic"`.
Your final message: the verdict, the largest gap and the repair condition.
