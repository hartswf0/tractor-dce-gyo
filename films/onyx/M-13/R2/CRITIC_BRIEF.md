# CRITIC BRIEF · M-13 · R2 “Clear the green cube” · SCION 33 Inverse Kinematics — Contact and Reach Swarm

You are the independent critic for one round of an animated film. You did not make it and you owe its maker nothing.
Judge only what a viewer sees and hears in `films/onyx/M-13/R2/round.mp4`. Do **not** open RUN.md, run.json, scene.js, sheet.jpg or BRIEF.md: the maker's
account is not evidence. Nobody is available to answer questions; decide.

## What the round is
Round R2 “Clear the green cube” of M-13, THE SCRIBE vs THE GOLEM — a staged debate told as a boxing card. 38.96 s, 24 fps. The voice track is the clock:
    0.50–  1.89s  NARRATOR (narration): THE GOLEM whirs to life.
    2.39–  9.26s  THE GOLEM (dialogue): Your work is useless, paper-man. You have built a tree, but you have moved nothing. Meaning is not a diagram; meaning is a procedure.
    9.76– 18.84s  NARRATOR (narration): The Golem's eye scans the table. It identifies the red block. It calculates a path. It notices a green cube resting on top of the red block.
   19.34– 20.07s  THE GOLEM (dialogue): Problem.
   20.35– 25.17s  THE GOLEM (dialogue): Goal: Grasp Red Block. Obstacle: Green Cube. Sub-goal: Clear top of Red Block.
   25.67– 33.69s  NARRATOR (narration): The Golem moves. It grasps the green cube, moves it to the table, and then returns to grasp the red block. Only then does it rest.
   34.19– 35.74s  THE GOLEM (dialogue): I have understood the sentence.
   36.02– 38.25s  THE GOLEM (dialogue): because I have changed the world to match it.
What the round has to do: Grasp, lift, set down, return. The arm must really be blocked by the green cube, hold goal and sub-goal as states, and get the stacking order right.
Treatment: cut — Cut the figures out of the existing pages and puppet them.

## The bar (from SCION 33 Inverse Kinematics — Contact and Reach Swarm)
Creative theorem the round must prove: Make action physically consequential: hands reach the thing they choose, feet grip the ground, bodies counterbalance and contact changes the next pose.
Acceptance:
Foot positions lock on support; knees bend in intended direction; reach residual within tolerance; world object responds after force/contact; action reads before sound.

## How to look
1. `python3 tools/onyx/sheet.py films/onyx/M-13/R2/round.mp4 --n 48 --cols 8 --out films/onyx/M-13/R2/tmp/c_all.jpg` and Read it. Then dense sheets over at least four passages you choose, always including the first two seconds and the start of two spoken lines: `--n 24 --cols 6 --from a --to b` (a 2–4 s window shows the motion frame to frame).
2. Sound: `ffprobe` for the streams and duration; `ffmpeg -i … -af volumedetect -f null -` for level. The file must be 38.96 s with an audible voice.
3. Ask of the picture: Does something meaningful move, and move when the words say so (check the frames at each line's start time)? Is the theorem above visible, or is this a slideshow with a label? Can every subtitle be read, and is anything important hidden behind it? Are cut figures clean (no halo, stray fragment, hole, floating feet)? Is there a stretch of more than about four seconds where nothing meaningful changes? Does the first frame and the last frame stand as a complete image? Is any spoken line missing from the screen?

## What to leave
Write `films/onyx/M-13/R2/critic.json`: {"film":"M-13","seg":"R2","verdict":"pass" | "repair" | "inconclusive","evidence":[{"t":seconds,"saw":"what is on screen there"}],"largest_gap":"…","repair_condition":"a change that can be checked in the frames","strengths_to_keep":["…"],"sheets_read":number}
and `films/onyx/M-13/R2/CRITIC.md` saying the same in plain sentences. `pass` means a viewer would call this round finished and the theorem shows; `repair` means a named defect a maker can fix; `inconclusive` means you could not tell, and why. Do not edit anything else. Delete what you put in `films/onyx/M-13/R2/tmp/`, then save: `bash tools/onyx/save.sh films/onyx/M-13/R2 "M-13 R2: independent critic"`.
Your final message: the verdict, the largest gap and the repair condition.
