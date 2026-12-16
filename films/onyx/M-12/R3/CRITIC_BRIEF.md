# CRITIC BRIEF · M-12 · R3 “Five red apples” · SCION 92 Hands of Bresson — Gesture Evidence Before a Generalization

You are the independent critic for one round of an animated film. You did not make it and you owe its maker nothing.
Judge only what a viewer sees and hears in `films/onyx/M-12/R3/round.mp4`. Do **not** open RUN.md, run.json, scene.js, sheet.jpg or BRIEF.md: the maker's
account is not evidence. Nobody is available to answer questions; decide.

## What the round is
Round R3 “Five red apples” of M-12, THE BISHOP vs THE FOREMAN — a staged debate told as a boxing card. 46.88 s, 24 fps. The voice track is the clock:
    0.50–  8.98s  THE BISHOP (dialogue): But surely, inside the assistant's mind, the image of the slab arose? He understood the meaning—which is the object—and thus he acted
    9.48– 11.75s  THE FOREMAN (dialogue): You are obsessed with the furniture of the mind
   12.03– 46.16s  THE FOREMAN (dialogue): Let us try an experiment. Send a man to the shop. Give him a slip of paper marked "five red apples". The shopkeeper opens the drawer marked "apples". He looks at a colour chart for "red". He recites the numbers one to five. He hands over the fruit. Where, pray tell, is the meaning of the word "five" in that drawer? Can he point to the "five"? No. "Five" is not an object. It is a procedure. It is a gear in the machine of counting. If you look for the meaning of "five" as if it were a "slab", you are looking for a ghost
What the round has to do: The shopkeeper's hands are the evidence: drawer, colour chart, count to five. Cut real hands doing a counted routine under the Foreman's lines.
Treatment: forage — Use the page as the query and find the shot in the Cineosis Lab (by sign) or the Moving Image Archive (by subject).

## The bar (from SCION 92 Hands of Bresson — Gesture Evidence Before a Generalization)
Creative theorem the round must prove: Use a small set of hand actions to make a precise claim about how cinema distributes intention, obligation, or knowledge, then include a case that resists the claim. The essay must retain enough scene context for the viewer to judge the proposed relation.
Acceptance:
- The essay makes one bounded, contestable claim rather than a list of motifs.
- Context allows viewers to distinguish similar gestures with different consequences.
- At least one resisting case changes or limits the claim.
- Repetition directs attention without hiding source discontinuity.
- Narration never asserts a character’s interior state beyond what the evidence supports.

## How to look
1. `python3 tools/onyx/sheet.py films/onyx/M-12/R3/round.mp4 --n 48 --cols 8 --out films/onyx/M-12/R3/tmp/c_all.jpg` and Read it. Then dense sheets over at least four passages you choose, always including the first two seconds and the start of two spoken lines: `--n 24 --cols 6 --from a --to b` (a 2–4 s window shows the motion frame to frame).
2. Sound: `ffprobe` for the streams and duration; `ffmpeg -i … -af volumedetect -f null -` for level. The file must be 46.88 s with an audible voice.
3. Ask of the picture: Does something meaningful move, and move when the words say so (check the frames at each line's start time)? Is the theorem above visible, or is this a slideshow with a label? Can every subtitle be read, and is anything important hidden behind it? Are cut figures clean (no halo, stray fragment, hole, floating feet)? Is there a stretch of more than about four seconds where nothing meaningful changes? Does the first frame and the last frame stand as a complete image? Is any spoken line missing from the screen?

## What to leave
Write `films/onyx/M-12/R3/critic.json`: {"film":"M-12","seg":"R3","verdict":"pass" | "repair" | "inconclusive","evidence":[{"t":seconds,"saw":"what is on screen there"}],"largest_gap":"…","repair_condition":"a change that can be checked in the frames","strengths_to_keep":["…"],"sheets_read":number}
and `films/onyx/M-12/R3/CRITIC.md` saying the same in plain sentences. `pass` means a viewer would call this round finished and the theorem shows; `repair` means a named defect a maker can fix; `inconclusive` means you could not tell, and why. Do not edit anything else. Delete what you put in `films/onyx/M-12/R3/tmp/`, then save: `bash tools/onyx/save.sh films/onyx/M-12/R3 "M-12 R3: independent critic"`.
Your final message: the verdict, the largest gap and the repair condition.
