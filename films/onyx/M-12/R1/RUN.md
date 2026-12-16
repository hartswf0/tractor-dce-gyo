# M-12 R1 "The golden thread" · SCION 1 Terry Gilliam — Comic Cutout Metamorphosis

Supporting swarm: SCION 33 (IK, contact and reach). Treatment: cut. Prompt SHA-1 `3f221eb3bb78354c6d49091839168feb1c3b4c42`.
Output: `round.mp4`, 1280×720, 24 fps, 655 frames, H.264 + AAC, 27.29 s. Run by one agent playing the maker roles in turn
(archivist, cutout surgeon, comedy director, mechanics builder, sound editor). No critic role was played here: an independent critic reviews afterwards.

## Thesis
Page 1 already shows the Bishop pointing at the slab. The one fragment we move is that pointing arm. Every time the finger lands, a brass museum plaque
and a gold thread snap onto what it touched. Then the finger cannot stop. It labels the ruins, then itself, then the Foreman, then the child.
At the end a gilt museum frame drops round the whole building site and a label reads REALITY. His theory of naming has turned the world into an exhibit, and he is inside it.

The round would be bland if plaques simply faded in one by one while nothing else changed. The escalation (windmill spin,
telescoping reach, the finger turning on its owner, the poke at the Foreman, the frame) is what is meant to stop that.

**Protected invariants**
- Only the Bishop's arm moves. His body, face and mouth, the Foreman, and the page art all stay exactly as printed. The one added figure is the child, who rises from behind the slab on "child" and after that moves only his eye-beams.
- Numerical invariant: on every straight-reach landing, the fingertip of the solved pose sits on the target's contact point. Measured with the solver's equations in Python: the error is 0.00 page px on all 10 straight landings. The DESIRE landing is a bent-wrist point at himself and is reach-limited, so it misses by 169 px by design.
- Timing invariant: every landing and plaque is tied to a spoken word in `gag.json`, not to a typed second. The phrase edges come from silences measured in the voice envelope (12 of 12 phrases matched).
- Something you can only judge by watching: whether the windmill spin reads as "spinning" the golden thread, and whether the final frame lands as a punchline rather than as decoration.

## What is on screen and why
| t (s) | word | what happens |
|---|---|---|
| 0–0.75 | — | the page as printed: the Bishop points at the slab (complete opening image) |
| 1.04 | "Observe." | the finger rises: attention |
| 1.7–3.3 | "Here is the essence of language." | the raised finger wags (lecturing) |
| 3.98 | "I point," | the arm jabs down and the finger taps the slab: TOK! |
| 4.3–5.4 | "and I utter the sound:" | the finger stays pressed on the slab and trembles (resistance) |
| 5.60 | "Slab." | the SLAB plaque slams on; the first gold thread runs from his mouth to it, with a glint travelling down it |
| 6.7 | "golden" | the finger lifts off; the thread stays |
| 8.35–9.11 | "instantly spun" | the arm windmills once round the shoulder pivot (and stretches wide while it does). The thread is twisted into a two-strand helix by it |
| 9.72 / 10.31 | "sound" / "object" | the finger bends back to his mouth, then taps the slab (the plaque jumps) |
| 12.17 | "thing." | the arm swings over his head and taps the broken pillar behind him: PILLAR |
| 12.87 / 13.77 / 14.49 | "sentence" / "necklace" / "names." | ARCH, TOWER, then BEAM, reached with the forearm telescoped to 3.6× across the site. On "necklace" the threads leave his mouth and re-string from plaque to plaque in the order the names were spoken |
| 16.41 | "child" | a child pops up from behind the slab (cut from page 3, regraded warm) |
| 19.04 | "object," | a long reach back to the slab; the child's eyes beam onto the SLAB plaque |
| 20.85 | "desire" | the wrist card flips and the finger points at its owner: DESIRE on his robe |
| 21.55 | "rejection," | the forearm telescopes 5× to poke the scowling Foreman: REJECTION |
| 22.93 | "child," | the child gets a plaque: CHILD |
| 23.23 | "seeing" | the child's eye-beams fan out to every plaque |
| 24.83 | "sound" | the finger bends back to his mouth |
| 26.11 | "reality" | last tap on the slab (TOK!) and a gilt museum frame drops round the whole picture |
| 26.6–27.29 | (voice ends) | the museum label REALITY / NAMED BY THE BISHOP snaps onto the bottom rail and the image holds (complete closing image) |

House subtitles stay on. The scene sets no words of its own except the plaques and the label.

## How each native primitive exists in the project
- **Engraved figures.** The printed Bishop and Foreman stay on `assets/plate.jpg`, which is page 1 cropped to the stage window x 300–2230, y 385–1471. The child is `assets/child_warm.png`. Drawn in `draw()`.
- **Source-image crops.** `tools/onyx/cut.py` (SAM 2) made `arm.png`, `slab.png` and `child.png`. `build_assets.py` derives `sleeve.png`, `hand.png`, `plate.jpg` and `child_warm.png` from them. Every file is in `assets/assets.json` with its page, prompts, box and parent cut.
- **Pivot / card joints.** `drawArm()` draws three cards. The shoulder card is never stretched. The forearm card turns on the shoulder pivot (page 1046,911) and telescopes along its own length. The wrist card has its own pivot (cut px 222,140). `armPose()` interpolates poses. The solver in `setup()` (`pose()`) is a two-bone reach with a telescoping first bone (SCION 33): it puts the fingertip on the target.
- **Matte layers.** The draw order in `draw()` is plate → `drawChild()` (clipped) → `slab.png` re-laid in its own place as a matte, so the child really comes from behind the slab → arm → threads → plaques → impact marks → frame. (Before the repair the arm sat above the threads and plaques; see Repair below.) Plaques and the arm carry contact shadows (paper lifted off paper).
- **Substitution objects.** `drawPlaque()` makes the brass plaques: they slam in at 1.55× over 3 frames and then ring. `drawFrame()` makes the gilt frame and the REALITY label. The child pops in rather than fading in.
- **Semantic transformation graph.** `gag.json` holds the targets, labels and operators (raise, wag, land, press, name, point, spin, necklace, emerge, eyes, frame), each anchored to a spoken word. `build_timeline.py` resolves it to `timeline.json`. `drawGraph()` draws the graph itself as gold threads, from spokes to the mouth to the necklace chain.
- **Held frames and impact sound.** `armPose()` animates the puppet on twos (`TW = 12`) and never skips a contact frame. Each landing gets a short recoil. `impactLines()` adds comic action lines at the fingertip and the plaque, and `tok()` adds the orange TOK! in the page's own sound-word style. `build_sound.py` synthesises the effects from the same `timeline.json`: wood-block tok on landings, brass tink on plaques, paper whoosh on swings, a whirr on the spin, a cork pop for the child, five rising tinks for the necklace, and a clunk plus bell for the frame. They are mixed about 10 dB under the voice into `round.wav`.
- **Operator vocabulary used.** Enlarge (telescoping), replace (plaques), emerge (the child), invert (the wrist flip), interrupt (the poke at the Foreman). Not used: detach, hatch, swallow, enter.

## Hard proof passage and what it showed
I rendered the proof first, from 3.4 to 11.2 s (`tmp/proof.mp4`, since deleted), covering the tap, the SLAB plaque, the first thread, the spin and the second tap. Looking at it showed two problems:
1. The SLAB plaque sat inside the 2-line subtitle box. Two-line subtitle cards start at y ≈ 573, not 590. I moved the plaque up and left to page (1265,1182), which is screen y ≈ 527.
2. The gold thread vanished against the dusty background at phone size. I gave it a dark ink under-stroke and made it thicker (6 px gold over 10 px ink, in page px).

From the first full-round stills I made more changes:
- The CHILD plaque was hiding ARCH, so I moved ARCH up onto the aqueduct and CHILD to the right of the child's head.
- The REALITY label covered the page's own speech balloon, so I moved it to the bottom rail, where it lands after the subtitles end.
- The windmill was hard to read, so the forearm now stretches out (k + 0.8) during the spin.
- The label's subline overflowed, so I shortened it.

## Sources (all from this project)
- `media/ch12_THE-BISHOP-vs-THE-FOREMAN/1.png` page 1: the stage plate, the Bishop's arm (box 980,830–1300,1060) and the slab (box 990,1120–1900,1450).
- `media/ch12_THE-BISHOP-vs-THE-FOREMAN/3.png` page 3: the child (box 1720,950–2090,1435). Page 3's museum plaques and gold threads were the visual model for the plaques and threads, which are drawn in code, not cut.
- Voice: `voice.wav`. These are synthetic voices (Kokoro-82M) and are not human recordings.
- Sound effects: synthesised in `build_sound.py` with fixed seeds. No recordings were used.
- No archive clips were used and `forage.py` was not run. The research link in the prompt (YouTube, the 1974 cutout demonstration) was **not inspected**: no video was fetched or viewed.

## Substitutions for tools that were not here
- **Remotion** (SCION 27): replaced by the house `render.mjs` plus data-driven choreography (`gag.json` → `timeline.json`). Recasting a beat means editing JSON.
- **Forced alignment / viseme timing** (SCION 47): there is no aligner. Phrase edges are measured from voice silences; word onsets inside a phrase are estimated by syllable count. Landings can therefore be off by up to about ±0.15 s.
- **A cutout rig tool** (Gilliam's cards and brass fasteners, or something like Moho or After Effects puppet tools): replaced by canvas card transforms in `drawArm()`.
- **Alpha matting** (SCION 31): not needed. There is no hair, smoke or glow edge on the moving pieces; the child's hair edge is SAM's feathered mask.
- **A sound library**: effects synthesised in numpy (no scipy). They are not real foley.
- **Audio route:** `render.mjs --audio round.wav`. The kit's `assemble.py` prefers `round.wav` over `voice.wav` when it joins the film.

## Deliverable-contract items (SCION 1 §8) within tonight's one-round scope
- Replayable gag: `round.mp4`. Cutout and substitution manifest: `assets/assets.json` + `gag.json`. Source ledger: the Sources section above.
- Frame/timecode critic notes: **not done**. That is the independent critic's job, after this run.
- Three alternate final beats. These are **not rendered** and are written down only:
  1. On "reality", the SLAB plaque flips like a card and reads REALITY, with no frame.
  2. The last plaque snaps onto the finger itself: FINGER. The pointer gets named and the arm drops dead.
  3. The child's eye-beams turn round onto the Bishop, and a plaque reading BISHOP snaps onto his mitre: the namer is named.
- Mobile operator page with one-tap preview: **not done** (outside the one-round scope).

## Evidence
- **watched:** the 24-frame sheet of the final render (`sheet.jpg`).
- **watched:** a dense sheet of the final render over 19.4–23.4 s, the busiest four seconds (DESIRE, REJECTION, CHILD).
- **watched:** the last frame (gilt frame with label) and a crop at 20.9 s (the DESIRE pose; no hole or halo at the shoulder).
- **watched (earlier render, before the spin-width and label fixes):** dense sheets over 0–4.5 s and 7.9–10.5 s. These showed: Observe raise at about 0.8–1.0 s, the wag, the tap at 4.0 s with TOK!, and the spin passing through about 8.4–9.1 s.
- **watched:** stills at 8.55, 8.7 and 9.3 s after the spin fix. The thread shows two strands after the spin.
- **watched:** subtitle legibility in the frames above. All plaques are above y ≈ 560, so nothing important sits behind the subtitle box. The final label shows only after the subtitles end. The CHILD plaque and the child's head are above the band.
- **measured:** 655 video frames (ffprobe count), 27.29 s, 1280×720, h264 + aac. Mean volume −24.1 dB, max −6.8 dB. Effects peak 0.47 against a voice peak 0.58 in `round.wav`. `assets/` is 2.3 MB.
- **measured:** the fingertip contact invariant (0.00 px on straight landings, from the solver equations, not from rendered pixels).
- **rendered, not watched:** the motion between the sampled frames at normal speed. I looked at contact sheets and stills; I did not watch a playback.
- **rendered, not heard:** the sound mix. I cannot listen, so its placement is structurally verified from `timeline.json` and its loudness is measured, but how it sounds is unknown.
- **not done:** independent critic review; a human viewing; the operator page.

## Known gaps
- Word timing is estimated, not aligned. A tap can land a few frames early or late on its word ("child", "desire" and "reality" are the most likely).
- The windmill spin is quick (0.76 s) and drawn on twos, so it may read as a flicker rather than a spin at phone size. Only a playback can tell.
- The DESIRE pose (wrist flipped back toward his own robe) can read as a fold of sleeve rather than as "pointing at himself" in a single frame.
- By the end, the necklace of threads crossing the frame reads more like lacing than like a necklace.
- Where the arm was painted out of the plate (TELEA inpaint), the patch is soft dust next to the shoulder stub. It shows when the arm is away from the rest pose.
- The forearm stretched to 5× is visibly smeared paper. That is meant as a Gilliam liberty, but a viewer may read it as a defect.
- The page's own "OBSERVE! THE ESSENCE..." balloon stays on screen for the whole round. It matches the first line but is never released.
- I did not inspect the research reference video.

## Repair (after independent critique)
**What the critic found.** Verdict "repair". Largest gap: the puppeted arm was drawn on top of the plaques it creates. ARCH landed at 13.0 s and was then hidden by the stretched sleeve (only "..CH" showing) from about 13.6 to 18.7 s and again from about 21.5 to 24.5 s; around 18.8 s the hand half-covered SLAB. Repair condition: in the frames at 14.8, 16.0, 18.85, 22.5 and 23.5 s every landed plaque must be fully legible, and no plaque may be more than half covered for longer than 0.5 s after it lands. Optional: one visible event in 6.5–12.2 s, where the thread was not seen to change.

**Reproduced.** Stills of the unrepaired scene at 14.8, 18.85 and 22.5 s showed the same thing: "..CH" under the sleeve at 14.8 and 22.5, "SLA" under the hand at 18.85, and the BEAM plaque's lower edge under the sleeve at 22.5.

**Cause.** Not the arm's route but the paint order. `draw()` painted the arm after the threads and plaques, so the tool sat above everything it had made. Any pose that crosses a landed name (the long telescoped holds to BEAM, over the child, and to the Foreman) hid it, and so did every future pose; re-routing single poses would only have moved the problem. The same order also explains the optional note: during the windmill (8.35–9.11 s) the forearm lay across the first thread, so the thread's twist into two strands, which was there, was mostly painted over. A before/after crop at 8.7 and 9.3 s shows the arm covering most of the mouth-to-SLAB thread before, and the whole twisted thread visible after.

**What changed.** One change in `scene.js`, `draw()`: `drawArm(ctx, armPose(t, api))` now runs straight after the slab matte, before the mouth rings, `drawGraph()` (threads), `drawEyes()` and `drawPlaque()`. The impact lines at the fingertip, the TOK! and the gilt frame stay on top. Rule, written as a comment in the code: the arm is the tool and the names are what it makes, so the puppet goes under the semantic layer. Choreography, timing, poses, assets, plaque positions and sound are unchanged; `round.wav` is reused as it was.

**What I saw afterwards (watched, final render).**
- Stills at 14.8, 16.0, 18.85, 22.5 and 23.5 s: every plaque that has landed by then (SLAB, PILLAR, ARCH, TOWER, BEAM, then DESIRE, REJECTION, CHILD) is fully legible; the sleeve passes behind ARCH and BEAM and the hand passes behind SLAB.
- Extra stills at 13.6, 17.5, 21.0, 21.6 and 24.2 s, and dense 24-frame sheets over 13–17 s and 20.5–24.5 s: no landed plaque is covered by the arm in any sampled frame. The only things still drawn over a plaque are short-lived marks: the TOK! at 26.1 s overlaps the end of DESIRE for under 0.55 s, as before, and the slam-in of each plaque covers the fingertip for its first 3 frames.
- Stills at 8.7 and 9.3 s: the twisting gold thread from the mouth to SLAB is now visible over the windmilling arm. I added no new event in 6.5–12.2 s; the existing spin is what now shows.
- The 24-frame sheet of the whole round (`sheet.jpg`, remade) and stills at 26.3 and 27.25 s: the opening page, the gilt frame and the REALITY label are unchanged and still complete images.
- Measured: `round.mp4` is 655 video frames (ffprobe count), 1280×720, 24 fps, H.264 + AAC, rendered with `render.mjs --audio round.wav`.

**Costs of the change (watched).** With the threads above it, the arm now reads a little less crisply where many threads cross it, and in the final pose the hand by the slab is partly under threads. The fingertip at the BEAM and REJECTION landings tucks a few pixels under the plaque's edge, which reads as pinning the plaque on. The stretched sleeve still reads as smeared fabric (the critic's second optional note); that was not changed.

This repair has not been independently re-reviewed.

