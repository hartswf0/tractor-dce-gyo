# M-12 R4 "The bloated command" · SCION 93 What Is Neorealism? — Counterfactual Cuts from Shared Material

Supporting swarm: 94 (Chuck Jones: a constraint that changes the performance). Treatment: cut. Prompt SHA-1 `06584de841ed742068077fcda9e388a48bdf2ec4`.
Output: `round.mp4`, 1280×720, 24 fps, 1134 frames (measured with ffprobe -count_frames), H.264 + AAC, 47.25 s, 8.6 MB (after the repair render).
One agent played the maker roles in turn: comparative researcher, the paired editors, alignment engineer, sound/narration editor.
No critic role was played here. An independent critic reviews the file after this.

## Thesis and protected invariants
**Thesis.** The mason's swing is staged once, as one continuous source take cut from page 6. It is then cut twice from that
same take. Cut A, under "Slab!", runs 1.9 s and keeps only the raise, the blow and the next slab coming down. Cut B, under
"Bring me a slab", runs 4.2 s and also keeps the raised wait and Builder B lifting and holding his slab. Each of its four
words rides one of those retained pieces. Both cuts end in the same blow on the same stone. The length differs, and so does
who gets screen time: Builder B's work gets 1.4 s in A and 3.3 s in B. The viewer sees that difference before the diagnostic
spells it out.

**Protected conditions (from the swarm), and how they are held:**
- Both cuts draw from the same declared source pool. Every picture is cut from `media/ch12_THE-BISHOP-vs-THE-FOREMAN/6.png`
  (`build_assets.py`, `assets/assets.json`). Every playback calls the one function `drawTake(ctx, s)` in `take.js` with a source time.
  `check.mjs` verifies that each EDL lies inside the 7.0 s take and is in source order.
- No new performance or event secretly favours one version. The take is a function of source time only. The jaws follow the
  round's voice by the same rule in every playback. During the cuts the Bishop speaks, so the Foreman's jaw is still in both.
  The command words use the same type, position and appearance rule in both cuts. The blow has one synthesized sound sample at
  the same gain in every playback. There is no music anywhere.
- Diagnostic synchronization stays separate from ordinary playback. The diagnostic is a different screen: near-black,
  JetBrains Mono, and labelled "DIAGNOSTIC · SOURCE-TIME ALIGNMENT · NOT PLAYBACK". Ordinary playback is always the drawn
  page with a small slate ("CUT A · 1.9 s", "CUT B · 4.2 s", "SOURCE TAKE · uncut", "REPLAY · source 2.45–6.70 s").
- No verdict. The one original sentence is a question. Nothing on screen claims that either cut is the correct form of
  realism or of language, and nothing on screen speaks for the Bishop's or the Foreman's motives.

## What is on screen and why (round seconds)
| t | words | picture |
|---|---|---|
| 0–0.5 | — | page 6 whole, as drawn except for the page's own white speed arcs, which the plate no longer carries (the scene draws its own during the strike): the Bishop's view and the Foreman's view, a complete image |
| 0.5–7.8 | "You reduce… signaling. Like a train signalman pulling levers. But what of the sentence?" | slow push to the Bishop; his jaw follows his voice; the Foreman's "!" flicks on "signaling" (3.0); the Bishop's pointing arm pulls down twice like a lever on "pulling" (5.2) and "levers" (5.6); his thought-cloud swells on "sentence" (7.2) |
| 8.06–9.96 | "If you shout 'Slab!'" | **cut A** plays in the shared frame (Builder B left, the mason right): raise, a jump cut to the top of the swing, the blow, crack, chips and dust, then B's slab coming down. The blow lands on the spoken "Slab!" (8.82), and **SLAB!** appears on that frame |
| 10.0–14.1 | "it is merely a degenerate, broken fragment of the true thought: 'Bring me a slab'" | camera to the Bishop's cloud, now empty. The orange SLAB! from cut A flies into the last of four dashed slots on "broken" (11.1); "Bring", "me", "a" fill the slots on the words (13.2–13.9); SLAB! becomes "slab" on the word (14.1) |
| 14.5–18.7 | "The mind must surely reconstruct the full grammar for the logic to hold" | **cut B** plays: BRING (lift), ME (B lifting his slab), A (the held raise, B waiting), SLAB (the same blow, 17.35), then B setting down. Same blow, 4.2 s instead of 1.9 s |
| 19.3 | "Nonsense!" | close on the Foreman; his own "!" balloon pops |
| 22.2–29.3 | "Does the stone mason need to think '…' every time he swings his arm? No." | a hard cut (repair: this was a 6-frame dip to black) to **the source take uncut** (7.0 s, with a running source clock in the slate): the raise, a long hold under the quoted sentence, the blow on "swings" (27.05) |
| 29.6–35.5 | "The action is the thought. You call 'Slab!' a degenerate sentence? I call 'Bring me a slab' a bloated command." | **diagnostic**: two monitors, a source-time axis with the annotated intervals (mason: rest/lift/hold/strike/impact/settle; Builder B: grips/lifts/waits/sets down/done); cut A's three retained pieces fly down to a 1.9 s output bar on "You call" (30.0); cut B's five pieces with their words fly down to a 4.2 s bar on "I call" (32.8) |
| 35.5–39.5 | "To say they have the same 'sense' is simply to say they do the same work." | synchronized sweep of source time (×1.7): each monitor plays its cut where the cut retains the frame and goes dark, hatched "OMITTED IN A/B", where it does not; cursors run on both output bars. On "same work" (39.0) the shared blow interval (source 4.40–5.30) and both monitors are framed in orange |
| 40.0–42.5 | "In the heat of the work, the language is the labor." | the one original question over the dimmed diagnostic: *"With the same blow in both cuts, whose work did each cut make the event: the mason's swing, or the carrying and waiting around it?"* |
| 43.0–47.25 | "It is woven into the action, not hovering above it like a cloud" | **replay** of source 2.45–6.70 at normal speed on the whole page. Builder B's lift and wait, which cut A had omitted, play again. The cloud's four words fall out of it into the work they name: Bring, me and a onto B and his slab, slab onto the blow (45.3). The cloud is left empty; the last frame is the whole page with an empty cloud, a complete image |

House subtitles are on throughout. The command words and cloud words are shown as well; they do not replace the subtitles.

## The swarm's native primitives in the code
- **Shared source take graph.** `TAKE` and `ACTIONS` in `take.js` are the take and its annotated intervals. `mason(s)`, `builder(s)` and `shake(s)` give the pose at source time s. `drawTake(ctx, s, A)` draws the take: the plate, Builder B's legs and upper body with his slab, the Foreman's body, the mallet, two arms aimed at the moving grip, the strike ghosts and speed arcs, the crack, the chips and the dust.
- **Two explicit edit-decision lists.** `EDL.A` and `EDL.B` in `take.js` hold `[source in, source out, command word]` triples. `edlAt(e, u)` maps output time to source time; `edlDur`. `srcAt(t)` in `scene.js` is the only place where round time becomes source time.
- **Retained and omitted action intervals.** `check.mjs` computes them (`edl.json` → `cuts.*.retained/omitted`, plus seconds retained per annotated action). The diagnostic draws them in `drawDiagnostic`: white boxes for retained, hatching for omitted.
- **Source-time alignment map.** `edlOut(e, s)` maps source time to output time, or null if the cut omits that frame. `check.mjs` round-trips every retained frame through `edlOut`/`edlAt` (max error 0). The diagnostic shows it as trapezoid connectors from source boxes to output bars, and `monitor()` plays both cuts synchronized on source time.
- **Narrative-goal and peripheral-event annotations.** `ACTIONS[].kind` is `goal` (mason) or `peripheral` (Builder B). They are coloured orange and blue on the diagnostic axis.
- **Matched audio-level and commentary states.** `commandLayer()` is the same command-word rule for both cuts. `build_sound.py` places one blow sample at the same gain at `edl.json → round.blows`. `sound.json` holds the measured levels. `rec.controlled` in `edl.json` records the controlled variables.
- **Equal-duration variant.** `EDL.Aeq` is A's priorities padded to B's 4.2 s, from the same take: 0.6–1.7 and 3.9–7.0, which drops B's lift and most of the wait. It keeps 2.8 s of B's work against 3.3 s in B. `check.mjs` verifies its length equals B's. It is **not** played in the round (see gaps).
- **Swarm 94 (a constraint that changes the performance).** The constraint is "the swing must wait for each word". Under it the same raise turns into a held pose with four beats. Without it, the raise is a single beat followed by a jump cut to the blow.
- **Base crew.** Voice as clock: `cues.js` `makeCues()` estimates word times from each speaker's loudness envelope (character position mapped onto voiced frames, with phrase openings snapped to voiced-run starts), and every cue in `setup()` comes from it. The jaws use `api.sprite(... jaw)` keyed to `api.env()`. Masks come from SAM 2 through `tools/onyx/cut.py`'s `sam2()`, with hand-placed split polygons (`build_assets.py`). Occlusion is the draw order in `drawTake` (legs < upper body; body < mallet < far arm < near arm). Provenance is in `assets/assets.json` (page, prompts, predicted IoU, box, pivots, rights).

## Hard proof passage
Before the round, I rendered 7.6–18.9 s (272 frames, cut A → the cloud → cut B) with the voice to a scratch file. I read a 24-frame sheet of it.
It showed that the passage works: the blow of A falls on "Slab!", the cloud fragment reads as a sentence with three empty
slots, and B visibly takes longer over the same blow, with its words riding its pieces.
It also showed two faults, both repaired before the full render. First, the page's own lettering "Bring me a slab" was still
in the cloud when the camera arrived, so the "fragment" was preceded by the whole sentence. The cloud is now emptied before
cut A, while the camera is away. Second, the flying SLAB! and the slot's SLAB! were drawn twice for a few frames. The slot now
fills only when the flight lands.
Earlier stills had also shown three asset faults. A uint8 overflow made every card nearly transparent. Full-size inpainting
smeared dark ink blotches into the plate; it is now a 1/6-size fill with ink suppressed next to the hole. The cloud words
overlapped; they are now laid out from measured widths.

## Sources
- `media/ch12_THE-BISHOP-vs-THE-FOREMAN/6.png` (project-owned figure page) is the only picture source. From it come the plate,
  the Foreman (body, far arm, near arm, mallet), Builder B (legs, upper body with slab), the Bishop's arm and face, the thought
  cloud (as drawn and emptied) and the "!" balloon. The repainted parts are listed in `assets/assets.json`: the torso under the
  near arm (flat colours plus Telea), the mallet handle under the fists, the cloud's lettering, and the plate holes.
- `voice.wav`: synthetic voices (Kokoro-82M), as supplied.
- Blow sound: newly synthesized in `build_sound.py` (numpy thump, crack and grit). No recordings, no music.
- No archive clips were used. Nothing else came from outside.

## Substitutions (tools not here)
- Remotion → `tools/onyx/render.mjs` with `scene.js` (rendered with `--audio round.wav`).
- Shooting a continuous original scene → a puppet performance of the page-6 figures, staged as a pure function of source time (`take.js`). It is staged material, not footage.
- An NLE / EDL format → the JS EDL arrays and `edl.json`.
- A forced aligner → envelope-based word cues (`cues.js`).
- An interactive comparison view → a rendered, timed diagnostic. There is no interaction.
- Loudness meter (LUFS) → RMS per window in `sound.json`.

## Evidence
- 1134 frames, 1280×720, 24 fps, 47.25 s, H.264 + AAC: **measured** (ffprobe -count_frames).
- `check.mjs`: both EDLs inside the take, in order, blow retained, alignment map round-trips, A= equals B in length, playbacks do not overlap. All pass. **Measured**, not watched.
- Full-round 24-frame `sheet.jpg` of the final render, with every beat in the table present in order and subtitles readable: **watched**.
- Dense sheet 8.0–12.0 s (the busiest four seconds: cut A's blow, the camera move, the fragment's flight) on the final render: **watched**.
- Exact frames 0, 660, 1040 and 1133 of the final render, extracted by frame index: **watched**. Frame 0 is the whole page; frame 1133 is the whole page with an empty cloud.
- Blow lands on "Slab!": by construction, the blow is at 8.816 = the estimated cue. Seen on the dense sheet, but sheet labels can run ahead of the frame, so this is **watched approximately**. The cue itself is an estimate.
- Diagnostic layout, sweep, "OMITTED" states, shared-interval frame, question card: **watched** as stills from the scene (31.5, 34.5, 37.6, 39.3, 41.2) and on the final sheet.
- Replay with falling words (43.6–45.4): **watched** as stills before the final render and on the final sheet.
- Cut B 14.5–18.7 frame by frame: **watched** in the proof-passage sheet (pre-repair render; the repairs did not touch cut B's frames).
- Sound levels (voice RMS −21.5 dB, mix peak 0.83, same blow sample at gain 0.32 in all four playbacks): **measured**. Listening: **not done**. The RMS of the blow windows differs (−20.3 / −21.1 / −24.4 / −23.6 dB) because the voice under each blow differs, not the blow.
- Independent critic review: **not done** (reserved for the critic).
- Equal-duration variant played: **not done** (defined and checked only).

## Known gaps
- The equal-duration variant A= is defined and length-checked but never played, so the main claim (attention moves, not just length) is not yet tested at equal runtime.
- The plate is now an exemplar fill (see Repair). Up close it has a few blocky patch seams in the dust beside the mason and a slightly abrupt end to the steel column where the dust now covers it; the page's own white speed arcs are gone from the plate, so the first and last frames are not the page exactly as drawn.
- The mason's arms are rigid cards that rotate and stretch at the shoulders. In the raised hold the far arm is shortened by about 13% (read as foreshortening) and the joints at the sleeves are visible on close viewing. The torso behind the near arm is a hand-painted patch.
- Builder B only lifts, holds and sets his slab down in place; he does not walk or bring it anywhere.
- Word cues are estimated from the voice envelope and may be a few frames off.
- Text in the diagnostic is small (13–15 px mono) and dense; the A/B monitors are 427×240.
- The cloud and command words are set in house type (Merriweather / Inter), not the page's comic lettering.
- The sound was never listened to; there is no ambience between blows.
- The independent critic's verdict was "repair"; the repair below has not been independently re-reviewed.

## Repair (after the independent critique)
**What the critic found.** Verdict "repair". Largest gap: the holes left by cutting the figures out were never cleaned. A
hard-edged, blurred rectangle with dark vertical smear strokes sat beside the mason in almost every frame that shows him
(first frame, cut A, cut B, the uncut take, the replay, the last frame), and a pale square sat by Builder B's feet. In the
close cuts it was the biggest flat area in the shot. Second: the picture dropped to full black for 6 frames (22.17–22.42 s)
in the middle of the Foreman's sentence. Minor: on the diagnostic, "src 5.20 · sync ×1.7" overlapped "out 3.30" beside
the B label, and the "shared by A and B" line was too faint.

**The cause.** Not the cards: the plate. The first `build_assets.py` built one big hole (every SAM figure mask, all of
Builder B including a piece of the ground slab, an impact box, and a top-hat "streak" mask inside a straight-edged polygon
that also caught windows and buildings), dilated it, replaced all dark ink within 30 px of it with dust colour, and filled it
with a Telea fill made at 1/6 size and scaled back up. That erased the steel column, the scaffolding and the slab edge,
left the polygon's straight edge visible as a rectangle, left stubs of the column as vertical smears, and put a pale fill
where Builder B's mask had taken part of the slab although his legs never move, so no card ever covers it. The black dip
was a deliberate `fillRect('#000')` in `scene.js` for the 0.27 s before the uncut take.

**What changed.**
- New `build_plate.py` makes the plate from the saved cards (their alpha is the mask), so the hole is only what moves: the
  Foreman (body, closed with the arms so the gap between arm and torso goes too), the mallet, Builder B's upper body and
  the Bishop's arm, plus the page's speed-arc band (hand-drawn curve) and its impact splash. Builder B's legs are static
  and stay as drawn, so the slab by his feet is no longer cut. The Foreman's torso interior that no lean ever uncovers is
  kept out of the fill and out of the source.
- The fill is exemplar inpainting at full size: 15 px patches of the page's own drawing, from the same panel only, in an
  onion-peel order weighted to strong edges; a target with almost no ink may only take almost ink-free sources, so no
  bricks or scaffolding are dropped into open dust. No blur, no dust-colour wash. `build_assets.py` no longer makes the plate.
  Three settings were tried and looked at as plate crops: 15 px with a strong edge term (dark brick blocks copied from the
  Foreman's own vest, because the arm–torso gap was still "known"), 21 px (more brick fragments), and the kept one.
- `scene.js`: the black dip is gone; the uncut take enters on a hard cut (the pose at source 6.8 and 0.0 is the same rest,
  so it reads as the slate appearing). The playhead readout moved to the free column right of the source axis, the
  "out" readouts sit inside each monitor's corner, and the "shared by A and B" line is larger, on a dark backing, and fully
  up about 0.3 s before "same work".
- Timing is untouched: `check.mjs` writes an identical `edl.json` (blows at 8.816, 17.351, 27.045, 45.3 s), and
  `round.wav` was reused.

**What I saw afterwards.** **Watched** on the new render: exact frames 0, 221 (9.2 s), 384 (16.0 s), 480 (20.0 s), 600
(25.0 s) and 1133 (47.2 s). Left of the mason there is continuous dust, scaffolding and city with no rectangular edge and
no vertical smear strokes; the slab by Builder B's feet is drawn as on the page. Up close (full-size frame at 16.0 s) a few
blocky patch seams remain in the dust, and the steel column stops where the fill's dust begins; neither reads as a hole at
playback size. The hand-painted torso patch on the mason's side (a card, not the plate) is still visible in the raised
hold. **Measured**: `blackdetect` (d=0.04, pix_th=0.08) finds no black interval in 0–47.25 s; ffprobe counts 1134 frames.
**Watched**: a dense sheet 21.4–23.0 s shows the cut into the source take with no black frame; the diagnostic at 36.6 and
38.5 s has no overlapping labels; the new 24-frame `sheet.jpg` shows every beat of the table in order. Cut A's blow still
lands at 8.82 s and cut B's at 17.35 s (same EDL and cue output as before).

This repair has not been independently re-reviewed.
