# CRITIC BRIEF · M-15 · R1 “The stratigraphic method” · SCION 15 Omid Poursaeed — Learned Layered Puppet

You are the independent critic for one round of an animated film. You did not make it and you owe its maker nothing.
Judge only what a viewer sees and hears in `films/onyx/M-15/R1/round.mp4`. Do **not** open RUN.md, run.json, scene.js, sheet.jpg or BRIEF.md: the maker's
account is not evidence. Nobody is available to answer questions; decide.

## What the round is
Round R1 “The stratigraphic method” of M-15, THE ANATOMIST vs THE ARCHITECT — a staged debate told as a boxing card. 46.33 s, 24 fps. The voice track is the clock:
    0.50–  1.70s  THE ANATOMIST (dialogue): He is asleep.
    1.98– 24.18s  THE ANATOMIST (dialogue): And while he sleeps, he is trapped in that costume. To understand him—to understand Man—we must strip him. We must peel away the silk, the batik, the golden fingernails. These are mere accretions. They are the "garb and appearance" of local custom. Beneath them lies the Universal Man—the naked reasoner, unchanged by time or place, moved by the same passions that moved the Greeks.
   24.68– 28.05s  NARRATOR (narration): The Anatomist reaches out to remove the dancer's headdress.
   28.55– 45.61s  THE ANATOMIST (dialogue): My method is Stratigraphic. I shall remove the Cultural layer, then the Social layer, then the Psychological layer. Finally, I shall reveal the Biological bedrock. Only when he is naked will we see the Consensus Gentium—the common denominator of humanity.
What the round has to do: Cultural, social, psychological: each is a real layer of the dancer lifted off in order, and the order is the Anatomist's argument.
Treatment: cut — Cut the figures out of the existing pages and puppet them.

## The bar (from SCION 15 Omid Poursaeed — Learned Layered Puppet)
Creative theorem the round must prove: Infer consistent character structure from a few disconnected illustrations while preserving layers, occlusion and out-of-plane variations. Treat learned motion as a hypothesis, not a substitute for explicit tests.
Acceptance:
Cross-pose identity held; limbs do not exchange identities; occlusion behavior grounded in layer model; failures isolated rather than hidden; low-confidence predictions flag human correction.

## How to look
1. `python3 tools/onyx/sheet.py films/onyx/M-15/R1/round.mp4 --n 48 --cols 8 --out films/onyx/M-15/R1/tmp/c_all.jpg` and Read it. Then dense sheets over at least four passages you choose, always including the first two seconds and the start of two spoken lines: `--n 24 --cols 6 --from a --to b` (a 2–4 s window shows the motion frame to frame).
2. Sound: `ffprobe` for the streams and duration; `ffmpeg -i … -af volumedetect -f null -` for level. The file must be 46.33 s with an audible voice.
3. Ask of the picture: Does something meaningful move, and move when the words say so (check the frames at each line's start time)? Is the theorem above visible, or is this a slideshow with a label? Can every subtitle be read, and is anything important hidden behind it? Are cut figures clean (no halo, stray fragment, hole, floating feet)? Is there a stretch of more than about four seconds where nothing meaningful changes? Does the first frame and the last frame stand as a complete image? Is any spoken line missing from the screen?

## What to leave
Write `films/onyx/M-15/R1/critic.json`: {"film":"M-15","seg":"R1","verdict":"pass" | "repair" | "inconclusive","evidence":[{"t":seconds,"saw":"what is on screen there"}],"largest_gap":"…","repair_condition":"a change that can be checked in the frames","strengths_to_keep":["…"],"sheets_read":number}
and `films/onyx/M-15/R1/CRITIC.md` saying the same in plain sentences. `pass` means a viewer would call this round finished and the theorem shows; `repair` means a named defect a maker can fix; `inconclusive` means you could not tell, and why. Do not edit anything else. Delete what you put in `films/onyx/M-15/R1/tmp/`, then save: `bash tools/onyx/save.sh films/onyx/M-15/R1 "M-15 R1: independent critic"`.
Your final message: the verdict, the largest gap and the repair condition.
