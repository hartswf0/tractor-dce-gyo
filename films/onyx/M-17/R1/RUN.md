# M-17 R1 "The Storyteller" · SCION 43 Collage Graph Rewriting, Identity Change Swarm (lead) · SCION 26 (support)

One run, one sitting, one maker. I played the roles of world-grammar designer, archive forager, transformation dramaturg,
geometry/matte compositor and rule verifier in turn. I did not play the independent critic, and no other agent was started.
Prompt SHA-1: `eb04ba9d0190b824d4e3795664ffbca7f61cb2fb`.

## Thesis and what would make it bland
**Thesis.** The Storyteller is a rewriting grammar you can watch. Labels cut from the film's own pages become typed tokens.
They ride the machine's two discs, are put into a typed sentence and swapped by rule, and are merged into a tale that the
machine feeds out. Every token keeps a visible thread to the page it was cut from.
**Defining passage.** "the jaguar, the coyote, the mother-in-law": each tag lifts out of page 8, leaving a hole, and locks
into a FIGURE slot on the word that names it.
**Bland would be** a slideshow of page 8 with the words read over it, or tokens drifting around with no reason and no source.

## Protected invariants
Numerical, checked by `test.mjs` at all 344 frames. Last run: 59 passed, 0 failed.
1. **Intake.** At every ENTER, the target slot is at the disc's twelve-o'clock intake. Worst error: 0.0000°. The slot is empty when the token arrives.
2. **No teleport.** Sampled at 240 Hz, no token moves more than 15 px in one step. Largest step: 13.1 px.
3. **Typed sentence.** The sentence alternates FIGURE·ACTION·FIGURE·ACTION·FIGURE·ACTION at every frame. Every swap exchanges two tokens of the same type, and only after all six are in the row.
4. **Conservation.** At most one token per slot and per row position at any frame.
5. **Merge precondition.** The locked sentence carries the motif tags of TALE (animal, kin, taboo-act). The final order is jaguar · hunt · coyote · copulate · mother-in-law · die.
6. **Contracts.** Each lock falls 0 to 0.45 s after the start of the word that names it.
7. **Provenance.** Every node has a box inside its page, an asset on disk, and a record in `assets/assets.json` naming that page.

**Artistic achievement judged only by viewing:** whether a viewer with the sound off reads "the machine takes named pieces
of the pages and arranges them into a tale", and whether that reading feels like cause and effect rather than decoration.
That judgement belongs to the critic.

## What is on screen, and why
- **0 – 1.72 s, page 1 as drawn ("Behold.").** The Mechanic's card arm is a cut puppet (SAM 2 cut, page 1). It lifts and presents the card toward the machine on "Behold.", and the card catches the light.
  - Her chin block on the page drops with the voice envelope, and the machine on the page warms.
  - The hole the arm leaves is filled from the server rack 150 page-px to its left.
  - The camera pushes into the machine, then cuts hard on "The Storyteller".
- **1.72 – 4.4 s, the machine.** The machine (cut from page 10) stands between two discs, FIGURES and ACTIONS. Each disc's hub is the machine's own gear (page 10), and each has three typed slots and an intake pawl.
  - On "It does not wait" the discs start turning.
  - The Bard's ghost wisps (page 1, the Muse or "inspiration") drift up to the machine. They are rejected as untyped ("MUSE · untyped · no slot"; rule EXIT) and blow away.
- **4.4 – 7.9 s.** On "It takes the finite figures", page 8's tag column slides in at top left. Its three figure tags flash on "figures".
  - JAGUAR, COYOTE and MOTHER-IN-LAW lift out of it one by one. Each leaves a dark hole and carries a caption with its page and pixel box ("p8 · 1574,300") and a dashed thread back to the hole.
  - Each locks into a FIGURE slot on its word, while the disc turns 120° between words.
- **7.9 – 10.3 s.** On "and the finite actions", page 4's strip slides in at top right. HUNT is torn from its Jocasta entry; COPULATE and DIE come from page 8 and cross over the machine. They lock on "to hunt", "to copulate" and "to die".
- **10.3 – 11.8 s ("and it arranges them").** The tokens drop from the spinning discs into a sentence row whose positions are typed FIGURE / ACTION. Three same-type swaps rearrange it in view.
- **11.8 – 12.5 s.** "Click" locks the row (orange bracket). "Whir" spins the discs fast, the machine judders, and the six tokens are pulled into its mouth (MERGE).
- **12.5 – 14.33 s ("A story is born").** Page 2's tale strip, "JAGUAR-COYOTE-MOTHER TABOO TALE.", feeds out of the front panel while the camera pushes in. A lineage caption reads "TALE · page 2 · 1657,1050 <- 6 tokens (page 8 ×5, page 4 ×1)". The last 0.7 s holds on machine, strip and empty discs.
- **Rule trace.** A three-line log of the rules as they fire runs at the top centre (SPLIT, ENTER, EXIT, SWAP, LOCK, MERGE, EMIT). It fades out during the final push.
- **Sound.** `round.wav` is voice.wav untouched, plus sounds synthesized from the same events:
  - ratchet ticks from each disc tooth passing the pawl, which run together into the whir;
  - a paper snap on each lift and a clack on each lock;
  - a heavy clack and thunk on the row lock, a motor hum on MERGE, a paper feed and a small bell when the strip lands;
  - an airy breath as the Muse is rejected.

## The swarm's native primitives, in the code
`grammar.js` is pure (no canvas, no clock). `scene.js` draws what it says. `test.mjs` checks it.
- **Typed entity graph.** `NODES` holds 9 nodes: 3 FIGURE, 3 ACTION, MUSE, MACHINE, TALE. Each has an id, a type, motif tags and `src {page, box, inset}`. Helpers: `node()`, `TOKENS`, `discOf()`, `tokenSize()`.
- **replace / merge / split / enter / exit rules.** `build(seg).R` lists every rule firing:
  - `split` lifts a fragment from its page;
  - `enter` puts it in a disc slot;
  - `exit` rejects the MUSE;
  - `drop` places it in the sentence row;
  - `replace` swaps two same-typed tokens;
  - `lock` fixes the sentence;
  - `merge` turns the sentence into TALE;
  - `emit` sends TALE out of the mouth.

  Each firing carries a `why` (its precondition in words). Its state effects are computed by `token(id, t)`, `order(t)` and `theta(disc, t)`. `typesAlternate()` is the row's type check.
- **Semantic motif tags.** `NODES[*].tags`. The merge precondition (test 5) requires the TALE's tags in the sentence.
- **Visual anchors.** `INSET` and `pageToInset()` give where each fragment sits on its page. `DISC`, `slotAngle()` and `INTAKE` give the slots. `ROW` and `rowX()` give the row positions. `MOUTH` is page 10's front panel, mapped through `MACHINE`.
- **Scene-event contracts.** `contracts(seg)` returns every cue as the start time of line 5 (from `seg.json`) plus a measured word offset. Nothing is typed in absolute seconds, so a re-voiced line moves the whole grammar with it.
- **Time base, coordinates, versions.**
  - Time base: seconds from the segment start, 24 fps.
  - Coordinates: page pixels (2881×1621) for sources, 1280×720 screen pixels for the stage.
  - The disc angle is a function of t, so pose is a pure function of t.
  - Dependency boundaries: assets come from `prep_assets.py` and `cut.py` (`assets.json`), timing from `seg.json`, sound from `events.mjs` → `sfx.py`.

## Hard proof passage (built and looked at before the full round)
4.0 – 7.8 s ("It takes the finite figures — the jaguar, the coyote, the mother-in-law"), rendered with `--from 4.0 --to 7.8` and read as a 24-frame sheet.
**What it showed:**
- The lift-from-page / hole / thread / lock-on-word chain reads frame to frame, and the disc turns its next empty slot to the intake between words.
- The tokens were too small at first, so I raised the scale from 0.42 to 0.50 and enlarged the insets from 150 to 170 px.

**What the tests caught in the full grammar afterwards:**
- swaps were starting before the last tokens had landed in the row (a 400 px jump);
- the long action flights and the drops were too fast (more than 200 px per frame).

I repaired these by timing (staggered drops, swaps only after all six land, sine easing, early launch for the two long flights) until test 2 passed.

**Other repairs after looking:**
- black edge in shot A: the camera focus is now clamped;
- a rectangular dark band and a flat cut base under the machine: the base now fades into a contact shadow;
- the end composition and the overlays during the push;
- the blurry inpainted smear where the card had been: the hole is now refilled from the neighbouring rack.

## Word timing (how the contracts were measured)
I took the line times from `seg.json`. Word offsets inside line 5 were measured on the audio, not typed by guess:
1. I re-synthesized the line phrase by phrase with the same Kokoro voice (af_nova). The synthesis of the whole line is 11.88 s long, the same as the line in `voice.wav`.
2. I aligned the joined phrases to `voice.wav` by DTW on log-mel features.
3. I cross-checked against fricative energy (/dʒ/ of "jaguar" at 5.86 s, /z/ of "arranges" at 11.05 s, the click of "Click" at 11.83 s).

Resulting word starts (s): Storyteller 1.75 · jaguar 5.86 · coyote 6.52 · mother-in-law 7.00 · actions 8.30 · hunt ≈ 8.96 · copulate 9.22 · die 9.94 · arranges 10.36 · Click 11.80 · Whir 12.12 · A story 12.54 · born 13.17. Error is about ±0.1 s.

## Sources (all reported rights: project-own page art; record per file in `assets/assets.json`)
| asset | page | box (page px) | how |
|---|---|---|---|
| machine.png | 10 | 983,217 – 1915,1411 | SAM 2 box, keep-largest; interior holes filled (prep_assets.py) |
| gear.png → gear_disc.png | 10 | 1563,736 – 1806,982 | SAM 2; ellipse trimmed and un-foreshortened to a circle |
| tok_jaguar / coyote / mil / copulate / die .png | 8 | 1574,300 · 1503,419 · 1467,556 · 1489,706 · 1501,862 (top-left corners) | SAM 2 box per tag |
| tok_hunt.png | 4 | 978,768 – 1074,812 | torn-rectangle crop ×2 (seed 17) |
| tale_strip.png | 2 | 1657,1050 – 2037,1401 | SAM 2 box |
| mech_arm.png | 1 | 2016,464 – 2210,917 | SAM 2 box + 3 pos / 2 neg points; holes filled |
| ghost.png | 1 | 385,60 – 925,430 | brightness and low-saturation matte (smoke edge) |
| inset_p8.jpg, inset_p4.jpg, hall.jpg, p1.jpg | 8, 4, 1, 1 | see assets.json | crops / resize / blur |

- No archive clips were used: forage.py was not needed, because the round is built entirely from the film's own pages. WarGames was not used.
- The voice is synthetic (Kokoro-82M, af_nova), made by voice.py. The sound effects are synthesized in sfx.py; no recordings were used.

## Substitutions for tools that were not here
- **SCION 26, PixiJS archive stage.** Canvas 2D in Chromium (render.mjs). The stage keeps explicit draw order, masks and shadows.
- **SCION 27, Remotion.** `grammar.js` is the declarative layer. A recast or re-voice is a data change in `NODES` or `seg.json`, and render.mjs compiles it.
- **SCION 31, alpha matting.** A luminance and saturation matte, only for the ghost wisps.
- **SCION 29, GrabCut.** Not needed: SAM 2 cuts were clean on magenta.
- **SCION 45, occlusion.** Explicit layer order: discs, machine, strip, row, insets, flights, Muse. Contact shadows come from sprite shadows and the machine's floor ellipse; a swapping token is drawn over its neighbours.
- **SCION 47, visemes.** On "Behold." a single chin-block jaw on page 1 follows `api.env`. There is no mouth on screen in shot B, where she speaks off-picture.
- **SCION 54, provenance.** `NODES.src`, `assets.json`, on-screen page and box captions, holes left in the insets, and the TALE lineage caption.
- **Sound.** No sound library or listening tool was used. Sounds are synthesized from grammar events (events.mjs → sfx.py), and render.mjs was called with `--audio round.wav` (assemble.py prefers round.wav).

## Rejected alternatives (`rejected/`)
- **Whole-body Mechanic puppet over a SAM-inpainted plate** (`mech_body_cut_and_plate.jpg`). Rejected for three reasons: the cut has a rectangular notch where page 1's "THE MECHANIC" caption overlaps her coat, the inpainted plate is a blur, and only the card arm needed to act.
- **First-pass layout** (`first_pass_stills.jpg`). Rejected because the tokens were too small, the insets too small, and the background hall was too legible behind the stage.
- **Single-disc "slot machine" reading at a read head.** Rejected on paper: it cannot show six tokens recombined in view, while the sentence row with typed positions and same-type swaps can.

## Evidence (watched = I looked at frames of the final render)
- **Watched:**
  - `sheet.jpg` (24 frames, final render);
  - dense sheets of the final render over 0 – 2.4 s and 9.6 – 13.6 s (the busiest four seconds: drop, swaps, lock, merge, strip);
  - a dense sheet over 5.6 – 9.6 s, and full-size stills at 1.3, 11.5 and 14.3 s, plus zooms on the arm hole (1.3 s) and jaw (0.9 s).
    These came from renders made during repair. After the 5.6 – 9.6 s sheet and the 14.3 s still, the only changes were to shot A (t < 1.72 s: the arm-hole fill and the jaw). The 11.5 s still predates the HUNT scale change (0.72 → 0.58), which the final 9.6 – 13.6 s sheet shows.
  - Subtitles sit in their band and nothing important is behind them. The row's type labels are at y≈576, above the one-line box; the strip's bottom is at y≈588 on the final frames, after the last subtitle ends at 13.6 s.
- **Measured:**
  - `round.mp4` has 344 video frames (ffprobe count) at 24 fps, 14.333 s, H.264 plus AAC.
  - Audio level: mean −24.5 dB, max −7.5 dB.
  - Frame 41 (1.708 s) is shot A and frame 42 (1.75 s) is shot B, checked by extracting the frames.
- **Structurally verified:** the test.mjs invariants above (59/59).
- **Rendered, not watched:** motion between sampled frames at normal speed. I read sheets and stills; I did not play the video.
- **Not done:**
  - **Listening.** The sound effects are rendered but not heard by anyone. Their level, about 14 dB under the voice RMS, is computed, not judged.
  - **Independent critique.** That comes after this file.
  - The mobile operator page that SCION §8 asks for (out of tonight's scope per Part C).

## Gaps I know about
- In shot A the hole under the lifted card is refilled from the neighbouring rack. A faint seam of the card's outline can be seen on a still.
- The jaw on page 1 is a flat 2 px gap; it does not follow the curved drawn smile.
- 7.3 – 8.6 s is the quietest stretch (about 1.3 s): only the discs turn and page 4's inset arrives.
- The page-8 inset is small (239×170). The tags inside it are recognisable by colour and position, not readable as text, until they lift out.
- HUNT is torn from a strip, not a tag, so it looks different from the five tags. That is deliberate (different source) but uneven.
- `sheet.py` stamps can be about one sheet interval away from the frame shown: the 24-frame sheet labels the first shot-B frame "1.194". The cut is at 1.72 s (frames 41/42 checked directly).
- Word offsets are measured by alignment, not forced alignment from a recognizer; about ±0.1 s.

## Repair (after independent critique)
**What the critic found.** Verdict "repair". Largest gap: from 0.58 s to about 1.42 s the house subtitle box "THE MECHANIC / Behold." sat on the Bard's "Blasphemy!" thought balloon on page 1, so only "...phemy!" could be read. Repair condition: in every frame from 0.50 s to 1.79 s the subtitle box must not overlap the "Blasphemy!" balloon, its tail bubbles, or the "Behold, The Storyteller." balloon, and a frame at 1.0 s must show "Blasphemy!" and the subtitle both complete. Nothing from 1.8 s on was to change.

**Cause.** Not the subtitle, the framing. Shot A drew page 1 full-bleed (zoom 1.0 to 1.07, clamped so the page always covered the frame). Page 1's balloons sit in its bottom tenth (the "Blasphemy!" balloon's tail bubbles reach page-screen y≈697), which is exactly the band the kit reserves for house subtitles (below y≈590; the one-line box spans y≈609 to 689). With a full-bleed page, no zoom or pan can lift that content out of the band, so the collision was built into the camera, and moving only the box would have left the rule broken for the next page drawn the same way.

**What changed (scene.js, `shotA` only).**
- While "Behold." is subtitled, page 1 is framed whole as an object above the band: scale `PAGE_Z` = 0.83 with its top at y = 8, growing slowly to 0.86 about the tail-bubble anchor, so the page's bottom edge stays at y≈606 and the lowest bubble at y≈586. Behind it, the blurred page-1 hall (`assets/hall.jpg`, already in the round) fills the frame, with a drop shadow and a thin paper edge on the page.
- The push into the machine now starts only when the subtitle has gone (`C.beholdEnd`, 1.44 s) instead of 0.1 s before it, and ends on the same framing as before (zoom 1.62 on page point 690,318), so the hard cut at 1.72 s and everything in shot B are unchanged.
- Shot B, grammar.js, test.mjs, the sound and the assets are untouched.

**What I saw afterwards (watched).**
- Full-size stills of the new render at 0.5, 1.0 and 1.4 s, a full-size grid at 0, 0.5, 1.42, 1.5, 1.62 and 1.71 s, and a dense 24-frame sheet over 0 to 2.4 s: the subtitle box sits on the dimmed hall below the page; "Blasphemy!" with its three tail bubbles and "Behold, The Storyteller." are complete and clear of it in every frame where it shows (0.5 to 1.44 s). The card arm still lifts on "Behold." and the push still lands on the cut to the machine.
- The new 24-frame `sheet.jpg`: shot B looks as before (discs, Muse, tokens, row, lock, tale strip, provenance line).
- Measured: `round.mp4` has 344 video frames (ffprobe count), 1280×720, 24 fps, H.264 with AAC (rendered with `--audio round.wav`). `test.mjs`: 59 passed, 0 failed.
- New cost of the repair: for 1.4 s the opening page is shown at 83 to 86 % with the dim hall around it, so the first image is a page on a ground rather than a full-bleed page. It is still a complete first frame for the hard cut from R0.
- The critic's minor notes (MOTHER on the scroll without a logged rule; the end push setting the disc labels against the top edge) were not changed: the critic asked for nothing after 1.8 s to change.

This repair has not been independently re-reviewed.
