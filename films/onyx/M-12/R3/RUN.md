# M-12 R3 "Five red apples" · SCION 92 Hands of Bresson — Gesture Evidence Before a Generalization

Support: SCION 85 Jeanne Dielman (routine as a measuring instrument). Treatment: forage. Prompt SHA-1 8268b4e84d718e342906e614dc19cbbf3591fff2.
Output: `round.mp4`, 1280×720, 24 fps, 1125 frames (46.875 s), H.264 with the voice track. Revision: the commit that holds this file.
The voices are synthetic (Kokoro-82M). The independent critic has not run yet. Acceptance is pending.

## Thesis (one bounded, contestable claim)

In the shop routine, the hand reaches a thing for "apples" (a label on a drawer) and for "red" (a swatch on a chart). For "five" it only repeats one step and stops. So "five" shows up as a procedure the hands carry out, not as something they can point to.

**Resisting case (K1), kept on screen:** for "apples" and "red" the Bishop's picture does work, because the hand goes to an object. The claim is therefore limited to "five". It is not a claim about every word. The round says this twice: as "RESISTING CASE · K1" cards in the drawer and chart passages (green "thing ✓"), and as "LIMIT · K1 limits C1" at 41 s.

## Protected invariants I named

- No archive excerpt is passed off as the shop in the script. Each one has a tag that says what it really is: "a tray, not an apple drawer"; "a note, not fruit"; "a finger over beans in a palm"; the shop excerpt is a register counter from a 1947 money film.
- Gestures from different films are never joined into one continuous action. Each excerpt sits in its own framed panel with its own source tag, and the cuts between them are hard.
- Each excerpt plays at its declared source speed (1×). Where the scene holds a frame, the frame says so (LAST FRAME HELD). Where the count clip loops inside the gear, the label says "looped (marked)". The replay is marked "REPLAY · same interval · 1×".
- The colour chart is drawn, not archival, and is labelled DRAWN DEMONSTRATION. The slip of paper is drawn and labelled DRAWN.
- Narration and markers never give a character an interior state. The Bishop's mental-image claim is shown as **his** claim ("THE BISHOP: an image arises in the mind", "MEANING = THE OBJECT ?"), not as fact.
- Sound: the only sound is the essay's synthetic voice. Archive sound is not used, and every excerpt label says "archive sound not used".
- Every claim marker points at a real excerpt and an interval inside it. `setup()` checks this and throws if one does not.

## What is on screen and why (times are where the voice puts them)

- **0–9.5 s, the Bishop, film page 3.** The camera moves from the Bishop to the boy to the slab. The slab is cut out of the page (SAM 2) and rises on "arose". A dashed line, marked as the Bishop's claim, runs from the boy's eye to the slab. "MEANING = THE OBJECT ?" pulses on "object". On "acted", an arrow goes from the slab to the boy.
- **9.5–12 s, the Foreman.** The camera pans to the Foreman at the edge of the same page. On "furniture" the museum plaques are ringed one after another and the slab greys and sinks.
- **12.1 s, "Let us try an experiment".** Hard cut to page 4 seen whole (the shop, the drawers, the Bishop), with a tag that reads "EXPERIMENT".
- **13.5–16 s, "Send a man to the shop".** EX1 is a real counter with a cash register and a customer's arm holding bills. This is the lead-in that shows who is present.
- **16–19 s, the slip.** A drawn slip lies over page 4 panel 1. "five", "red" and "apples" are each underlined as they are spoken. The routine rail appears at the top (SCION 85): SLIP · DRAWER · CHART · COUNT · HAND OVER.
- **19–22.4 s, "opens the drawer marked apples".** On the left is EX2, the NCR tray, which opens just after "opens". On the right is page 4's APPLES drawer, ringed on "apples". The card reads "RESISTING CASE · K1". The rail shows "thing ✓".
- **22.4–24.9 s, "colour chart for red".** On the left is the drawn chart: an apple slides along the swatches and stops on red on the word "red". On the right is page 4's RED CHART drawer. The card is K1 again, and the rail shows "thing ✓".
- **24.9–27.3 s, "recites the numbers one to five".** EX3 is a finger over beans in a palm. The numerals 1–5 land across "one to five". The rail shows "no thing".
- **27.3–28.9 s, "hands over the fruit".** EX4 is a note passing from one hand to another. The two hands meet on "fruit". A thin orange bar shows how long the contact is held ("contact held … s", counting up while the hands touch). The card reads "CLAIM · C1 ← EX3, EX4".
- **28.9–32.5 s, "Where … in that drawer?".** The camera pushes into page 4's drawers. A dashed search frame sweeps down and settles on NUMBERS / EMPTY.
- **32.5–35.4 s, "Can he point to the five? No."** EX3 replays (marked). The count runs again and a dashed empty circle reads "the 'five' to point at". "NO" is stamped on "No.". Below, a similar hand gives a different result: a still of the EX2 hand on its labelled tray ("apples" ✓) next to the finger on the beans ("five" ✗).
- **35.4–41.3 s, "not an object … a procedure … a gear in the machine of counting".** An empty box labelled "an OBJECT called 'five'" is crossed out on "object". A five-toothed gear (EX3 playing in its hub) steps 1→5 on "procedure". On "gear", the DRAWER, CHART and HAND OVER gears mesh and turn. Then the LIMIT card appears.
- **41.3–46.9 s, "… as if it were a slab, you are looking for a ghost".** Page 4 panel 3 shows the Bishop and the smoke. On "five" the smoke word FIVE is ringed. On "slab" the cut slab from page 3 is lowered into the empty drawer, and on "ghost" it blurs into smoke. The camera then pulls back to the whole of page 4. The round ends on that complete page, back in the first scene's wider context and not on a general claim about all hands.

## The swarm's native primitives, and where they live in `scene.js`

- **Authorized excerpt IDs with context intervals:** `EXCERPTS` (id, title, year, source in-point, context sentence). `drawExcerpt()` prints `MIA <id> · src m:ss.s · 1×` live under every panel.
- **Gesture phases (approach, contact, hold, release, plus shut/opens for the tray):** `EXCERPTS[*].phases`. `drawExcerpt()` draws them as a coloured bar with a playhead and names the current phase. "Refusal" is in `PHASE_COL` but no excerpt has one.
- **Object and interlocutor relationships:** the excerpt tags ("who is present: a customer, a register") and EX4's two hands.
- **Claim-to-evidence and counterexample links:** `CLAIMS` (C1 with its evidence intervals, and K1, which limits C1). `setup()` checks them. The on-screen cards carry the ids (C1 ← EX3, EX4; K1; K1 limits C1).
- **Source sound vs essay sound:** the essay sound is `voice.wav` only. Source sound is declared unused in every label.
- **Comparison layout with source/time labels:** the `drawExcerpt()` + `pageCrop()` pairs in `drawerScene()` and `chartScene()`.
- **The voice as clock (SCION 47):** `beats()` finds the pauses in `seg.env` for each line and splits it into sentences (14 for the Foreman's long line). `cue()` places a word inside its sentence by character position. Every cue in `B` comes from these, and none is typed in by hand. `subs()` draws house-style subtitles timed to the same beats (`subtitles = false`). All spoken words are shown.
- **Routine as a measuring instrument (SCION 85):** `routineRail()` shows a fixed five-step order. The deviation it measures is that one slot has no thing ("no thing" in red).
- **Restrained duration marker:** `handScene()` shows "contact held … s".
- **Procedure figure:** `gear()` and `procScene()`.
- **Cut-outs (SCION 30/29):** `assets/slab.png` was cut from page 3 by `cut.py` (SAM 2, predicted IoU 0.981), and `assets/p3_plate.jpg` is page 3 with the slab painted out. Both are recorded in `assets/assets.json`.
- **Provenance (SCION 54):** each `assets/x_*/frames.json` keeps the source id, title, year, page, interval and reported rights.

## Hard proof passage and what it showed

Before the full round I rendered 24.5–35.5 s on its own: count, hand-over, the drawers, and the replay with "NO". I looked at a 24-frame sheet of it. It showed:

- The 1–5 numerals land on "one to five".
- The hands of EX4 meet on "fruit".
- The house subtitle cards had been changing by length rather than by sentence, so they drifted up to one sentence away from the picture. Example: at 26.5 s the subtitle still read "colour chart" while the count was on screen.

I fixed this by writing `beats()`/`subs()` so the cards change on the voice's own pauses. After that the passage read as intended, so I built the rest around it.

## Looking at the full render, and what I fixed

I looked at the 24-frame `sheet.jpg`, dense sheets of 0–12.5, 12–24.5, 32.5–36.5 (the busiest four seconds) and 35.4–46.9, and full-size stills at 8.7, 11.1, 43.6, 46.85 and 0 s. Fixes made from those looks:

- The camera on page 3 lost the lifted slab off the top of the frame. It is now top-anchored.
- "MEANING = THE OBJECT ?" sat on the frame edge. It now sits under the slab.
- The "and so he acts" label was hidden behind the subtitle band. It was moved above the boy.
- The slip's three words overlapped ("redapples"). They are now laid out by measuring.
- The colour-chart title was under the apple. It was moved.
- The "PROCEDURE" label ran off the right edge, and the LIMIT card overlapped it. Both were moved.
- The C1 claim card was on screen for only 0.4 s. It now appears from "one" and stays through the hand-over.
- The ghost-passage label covered the Bishop's face. It now sits under the ringed FIVE.
- The end label is faded out before the last frame, so the round ends on the clean page.

## Sources

Moving Image Archive, fetched with `forage.py`. The archive's records report public-domain collection footage. That is reported, not checked.

| excerpt | clip id | title | year | interval in source (s) | used | page |
|---|---|---|---|---|---|---|
| EX1 | 4313fbcd-4620-5f00-89c1-113c36d4b4ab | What Is Money? | 1947 | 358.892–372.405, cut 4.6–11.6 of the clip | 13.5–16 s | movingimagearchive.com/sources/what-is-money?clip=4313fbcd… |
| EX2 | dd470e66-675f-57ce-8262-42f4535a66b8 | Banks And Credits | 1948 | 39.506–44.311 | 19–22.4 s; one still at 32.8–35.4 s | movingimagearchive.com/sources/banks-and-credits-71c83c4f?clip=dd470e66… |
| EX3 | 904dbb6a-bc95-5a89-ba3b-6d49736ed5d9 | Science and Agriculture: The Soy Bean | 1952 | 33.634–36.803 | 24.9–27.3 s; replay 32.5–35.4 s; looped in gear hub 35.4–41.3 s | movingimagearchive.com/sources/science-and-agriculture-the-soy-bean-e141ea90?clip=904dbb6a… |
| EX4 | c33d39ad-836b-52cf-b434-5d5677d4217e | What Is Money? | 1947 | 189.256–193.427 | 27.3–28.9 s | movingimagearchive.com/sources/what-is-money?clip=c33d39ad… |

- The film's own pages 3 and 4 are in `media/ch12_THE-BISHOP-vs-THE-FOREMAN/`. The slab cut and the painted plate are from page 3.
- No WarGames or other feature-film material is used.
- I searched the lab and the archive by sign "Mark" and by subject (shop, grocer, apples, drawer, colour chart, counting hands). I also looked at about 240 thumbnails and 18 fetched clips. No shot showed a shop drawer marked apples, a colour chart in use, or a count of five apples. That is why the excerpts are stand-ins for the same kind of gesture, and why each tag says what it really is.

## Substitutions for tools that were not here

- **Remotion (SCION 27):** not installed. The house `render.mjs` (Playwright canvas + ffmpeg) compiles the scene from `scene.js`, `seg.json` and the voice.
- **Gesture annotation:** no tracker or pose model. The phases were annotated by me from frame sheets of each clip, at 12 fps, and stored in `EXCERPTS`.
- **Alpha matting (SCION 31):** not needed. The slab edge is hard ink.
- **Occlusion (SCION 45):** only the slab is layered. It has a glow on page 3 and is blurred into smoke on page 4. No contact shadow is needed because it never touches a surface while visible.

## Evidence list

- Round is 1125 frames, 1280×720, 24 fps, 46.875 s, with audio (mean −26.7 dB, max −4.0 dB). **watched**: ffprobe/volumedetect measured on the final file.
- Every spoken line is on screen as a subtitle, in sentences that change on the voice's pauses. **watched**: final sheets.
- The 1–5 numerals land across "one to five"; the EX4 hands meet on "fruit"; the tray opens just after "opens"; the apple stops on red on "red". **watched**: dense sheets and the proof sheet.
- "NO" lands on "No."; the gear steps on "procedure" and the extra gears mesh on "gear". **watched**: dense sheet 32.5–36.5 and sheet 35.4–46.9.
- The slab is lowered on "slab" and blurs on "ghost"; the round ends on the whole page 4. **watched**: sheet 41.2–46.9 and the still at 46.85.
- No subtitle covers a face, hand or prop that matters, and the subtitle band (below y≈590) is kept clear of the evidence panels. **watched**. In the page passages, the page's own drawn caption at the bottom sometimes sits under the subtitle. It is page art, not evidence.
- The slab cut has no halo, fragment or hole. **watched** on magenta and in the frames.
- The claim graph check (`setup()` throws on a bad link) ran on every render. **rendered, not watched**: a structural check, not a perceptual one.
- Replayed segments keep their source speed: EX3's replay uses the same 1× mapping. **rendered, not watched** frame by frame against the source. It follows from the code (clip time = scene time − offset).
- Listening to the voice against the picture. **not done**: I did not listen. The sync comes from the envelope pauses and was checked in frames only.
- Independent critic. **not done**: that review comes after this file.

## Gaps I know about

- None of the archive excerpts is a real grocer's routine. EX2 is a bank posting tray, EX3 is soybeans in a field, and EX4 passes money, not fruit. The essay depends on the tags being read. A viewer who ignores them could take these for the shop.
- The colour chart is a drawn demonstration, not footage. "red" therefore rests on a drawing, and the resisting case K1 is half archival (EX2) and half drawn.
- EX3's finger does not visibly count five separate beans. The 1–5 numerals are the essay's marker laid over a finger moving among beans, not something the hand is shown doing.
- Word cues inside sentences are placed by character position, not by forced alignment. They can be off by about 0.2–0.3 s.
- No "context-expanded comparison cut" was made as a separate file (SCION 92 deliverable). The comparison layouts in the round are the only version.
- Some on-screen labels are small (11–13 px mono) and may be hard to read at phone size.
- The museum passage (0–12 s) is camera moves, a lifted slab and markers on one page. The Bishop's mouth does not move.
