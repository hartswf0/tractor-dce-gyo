# M-41 R6 "The silver burns" · SCION 59 Ball — Graphic Constancy Across Sources

Supporting swarm: 1 (Gilliam, cutout metamorphosis). Treatment: make. Prompt SHA-1 `f3d79970b45defdec653afb4bcb8867d03f26e61`.
Output: `round.mp4`, 1280×720, 24 fps, **536 frames**, 22.33 s, H.264 + AAC, 4.9 MB. Control cut: `control.mp4` (same frames, unregistered).
One agent played the maker roles in turn: shape researcher, registration editor, rhythm and sound designer, director.
I did not play the independent critic. An independent critic has since reviewed the round and returned **repair** (CRITIC.md). The repair is described at the end. Acceptance is still **pending**.

## Thesis
One round shape stays at one place on the screen, (640, 290) with a radius of 150 px, while what fills it keeps changing:
a silver shekel, the cistern, the grain sack, the loaf, the money-changer's pan, the crown of thorns, Judas's face, a wax seal,
a bronze mirror, and the shekel again. The form stays the same and the meaning gets less stable each time. That is the film's
substitution, a victim turned into money. In this round the substitution fails. The coin takes the blood, burns the hand,
turns over and shows a skull, then rolls out of the frame across the potter's field. There is no morph: every change is a hard cut
between two registered pictures, or something moving inside one picture.

**Protected invariants**
- Only translation and uniform scaling place a source. `regMatrix()` in `edl.js` is `[k,0,0,k,tx,ty]`. Every zoom is a uniform scale about the anchor. The 3 px shake during the burn is a translation.
- Every source keeps an inspectable original. `assets/sources/Sxx.jpg` is the picture in its default state and `Sxx_mask.png` is its round object. A per-image transform ledger with a source ID on every shot is in `assets/ledger.json`. The scene clips each source to its own rectangle, so a frame never shows anything outside the original. `build_sources.mjs` checks every zoom used (`frame_inside_source`: all true).
- There are contextual releases. The crown's crop opens to show a bowed head in a purple robe, with a soldier's hand pushing the crown down with a reed. The pan shot shows a priest's hand sweeping the price away. The last shot opens onto the whole field of blood.
- One rim is irregular: the crown of thorns. It is registered by its measured centroid and equal-area radius. It is not corrected to a circle.

## What is on screen and why (cue times come from seg.json line starts, in `edl.js`)
| t (s) | words | anchor holds | what moves |
|---|---|---|---|
| 0–2.92 | "He takes the thirty pieces of silver." | S01 a shekel with a laurelled head in an open palm (the sleeve is the Money-Changer's colour) | 26 more coins fall into the palm on "thirty pieces"; slow push in |
| 2.92 / 3.40 / 3.88 | "But this time, the substitution" | S02 the cistern from above (R0, the coat of many colours far below) · S03 a sack mouth with a coin in the grain (R4) · S04 the loaf being broken (R5) | quick recap of the earlier substitutions, 0.48 s each, one tap each |
| 4.36–5.72 | "fails." | S01 the shekel again | on "fails" a blood stain spreads across the coin |
| 5.72–7.22 | "The exchange does not stop" | S05 a money-changer's brass pan heaped with coins | a priest's hand sweeps the thirty coins off to the right |
| 7.22–9.49 | "the sacrifice; it enables it." | S06 the crown of thorns, close: the irregular rim | 8.17–9.0 the **contextual release**: the crop opens (zoom 1.03 → 0.48) on the head, the robe, the reed and the hand; blood runs. The expected tap is left out here |
| 9.49–10.88 | "I am innocent!" | S07 Judas's round face, hands raised palm-out | mouth follows the Money-Changer's voice envelope; coins fall from his hands |
| 10.88–12.02 | "I followed the rule!" | S08 a red wax seal on a deed of sale | the signet hand lifts away and shows the stamp, a balance |
| 12.02–13.95 | "I tried to be a wise man!" | S09 a bronze hand-mirror with his face in it | the reflected mouth speaks and the lamp flickers; the reflection darkens |
| 13.95–18.25 | "But the silver burns his hand. The Joker has turned up a skull." | S01 the shekel again, held longer | on "burns" the coin goes red-hot, smoke rises, the palm reddens, the hand flinches; on "Joker" the coin lifts and turns over 1.5 times and lands skull-up near "skull" (~17.0) |
| 18.25–22.33 | "The cycle of exchange has collapsed back into the cycle of blood." | S10 the potter's field (Akeldama) at dusk: the skull-coin standing on its edge | it lands and wobbles, then on "collapsed" it rolls right like a wheel and **leaves the frame** (~20.6) while the view widens (z 1 → 0.55); on "blood" its track and the furrows fill red. The last frame is the empty red field with three crosses on the far hill |

House subtitles are on. The band below y≈590 holds only the bottom of the palm or sleeve, the robe, and a potsherd.
(Before the repair, a small mono line at the top left named the source in the anchor, its category and its purpose. It is now drawn
only on the control cut; see Repair.)

## The SCION's native primitives in code
- **object mask and measured centre**: `draw(ctx, p, true)` on every entry of `SOURCES` (sources.js) paints only the round object. `measure()` in `build_sources.mjs` computes the centroid, a Kasa circle fit on the edge, the bbox and the rim RMS, and stores them in `assets/ledger.json` → `sources.Sxx.cx, cy, circle_fit, centre_disagreement_px`.
- **equal-area scale**: `r_eq = sqrt(area/π)` (`measure()`). `regMatrix(L, z)` in edl.js uses `k = 150 / r_eq · z`.
- **source crop and transform matrix**: `regMatrix()` (registered) and `fitMatrix()` (control). The ledger stores `matrix_at_z1` and `zoom_keys` for every shot, and the scene clips to the source rect in `drawWith()`.
- **object category and context tags**: `category`, `purpose`, `tags` and `round` on each source (sources.js). They are copied into the ledger. Since the repair, `tag()` in scene.js shows them only on the control cut.
- **shot duration and registration confidence**: `shots()` in edl.js (t0/t1 from the line starts). `registration_confidence = 1 − (fit-vs-centroid + rim rms)/r_eq` is in the ledger (and, since the repair, on screen only in the control cut).
- **pulse events**: `build_sound.py` puts one tap per cut, with the timbre set by the shot's `pulse` material, and leaves out the beat at `omit` (8.17 s). The event list is in `assets/score.json`.
- Gilliam (swarm 1): the smallest fragment moves inside a still picture, such as one stain, one flipped face of a coin, or one hand lifting off a seal. Everything else holds.

## Hard proof passage and what it showed
I rendered 17 stills (0.3–22.2 s) before the full round, with `--stills`. They showed that the first six transitions
(S01→S02→S03→S04→S01→S05→S06) hold the circle in one place, that the materials stay distinct (metal, stone, burlap, crust,
brass, thorn), and that the crown release reads as a head. I then rendered the full round and looked at a 24-frame sheet and two
dense sheets (15.8–19.8 s and 7.0–11.0 s). One repair came from that look. The coin had already shown the skull by 16.0 s, before
the word "skull", because the turn was eased out. I changed it to an in-out turn from 16.04 to 17.09, so the face settles skull-up
at about 16.8–17.0. In the field shot the coin had gone pale, which broke the burn. I raised the heat to 0.9 at the cut, and it
cools to 0.3.

**Measured (ledger, by build_sources.mjs)**: the on-screen centroid error against the anchor is 0.0 px for every shot at every zoom
used, and the scale error is at most 0.1 %. This holds by construction, because the measurement goes through the scene's own matrix.
The real deviation is how ambiguous "the centre" is. For the 9 regular sources the circle fit, the bbox and the centroid agree
within 0.5 px. For the crown (S06) the bbox centre sits **14.5 source px (≈11.8 screen px) from the centroid**, the circle fit sits
1.5 px off, and the rim deviates from a circle by 14.3 px RMS (34.4 px at most), giving a confidence of 0.914. I kept that approximation
on purpose. The coin is also allowed to leave the anchor on purpose: during the turn it lifts to 1.25× toward the camera, and in the
last shot it rolls out.

**Control**: `control.mp4` uses the same sources, order, states, timing and sound, but each picture is fitted whole into the frame.
In it the circle jumps in size and position at every cut (sheet watched at 12 frames). It is there so the contribution of the
registration can be judged by comparison.

## Sources and rights
- All pictures were drawn in code for this round (`sources.js`). There are no figure pages for M-41, nothing was foraged, no archive clip was used, and nothing came from outside. S01 is after the Tyrian shekel type and is not a copy of a photographed coin.
- The voices are synthetic (Kokoro-82M), from the project's script.
- The pulse score and foley were **synthesised in numpy** (`build_sound.py`). They are not recordings. The score is mixed about 12 dB under the voice: voice RMS −21.7 dB, score RMS −33.8 dB.

## Substitutions for tools that were not here
- I had no licensed or newly recorded taps, so the taps are synthesised: sine partials, filtered noise and pitched thuds per material.
- I had no image search or authorised photo set. "Found" images are replaced by ten drawn sources, each with its own size, composition and scale (from 1200×720 to 3400×1960, object radius 118–260 px), so the registration does real work.
- Remotion is replaced by the kit's render.mjs. `edl.js` is the declarative cut list, and it is compiled from seg.json times.
- SAM 2 / GrabCut were not needed. Masks come straight from the drawing code (`draw(…, mask=true)`), which is exact for a drawn source.
- The round has 10 sources over 22.3 s, not 12 images over 35–45 s as the SCION's proof asks. The brief's scope is one round of 22.33 s.
- I rendered with `--audio round.wav` (voice plus score) and not the default voice.wav, so that the pulse is in the deliverable.

## Evidence
- 536 frames, 1280×720, 24 fps, 22.33 s; audio max −5.4 dB, mean −24.5 dB (ffprobe / volumedetect) — **watched** (measured on the final file)
- Anchor held across the first six transitions; material differences readable — **watched** (24-frame sheet of the final render)
- Crown release at 8.17–9.0 reveals head, robe, reed, hand — **watched** (dense sheet 7.0–11.0)
- Mouth opens with "I am innocent!" from 9.5 s — **watched** (dense sheet)
- Burn at "burns", the turn lands skull-up around "skull", coin in the field, roll out of frame, red furrows on "blood", final complete image — **watched** (sheet + dense sheet 15.8–19.8)
- Every line has its subtitle, readable, and nothing important sits behind it — **watched** (sheets)
- First frame is a complete image (coin in palm); last frame is the complete empty field — **watched**
- Registration numbers and frame-inside-source checks — **measured** by build_sources.mjs (assets/ledger.json)
- Control cut — **rendered and watched** (12-frame sheet), not compared frame by frame
- Omitted beat at 8.17, tap timbres, sizzle, roll — **rendered, not listened to**. Only the levels were measured. I did not audit the score by ear.
- Independent critic — **done** by a separate reviewer: verdict repair (CRITIC.md). The repair is not yet re-reviewed

## Known gaps
- The SCION's proof length is 35–45 s with 12 images. This round is 22.3 s with 10 sources, so the recap shots last 0.48 s each, at the short edge of "conservative".
- The coin finishes turning at about 16.8–17.0 s, slightly before the word "skull" (about 17.1–17.6).
- The skull-coin holds in the palm for about 1.2 s (17.0–18.25). Only the smoke and glow move.
- The hands are simple paper shapes. The soldier's hand in S06 and the signet hand in S08 are generic and read as hands rather than as particular people.
- The Money-Changer is drawn as Judas, with the film's Money-Changer colour on his robe. The coin in his palm also stands for Joseph's silver, and that double reading is left to the narration.
- I have not listened to the sound score. It is synthetic, not recorded, so its timbres may sound thin.

## Repair
**What the critic found.** The independent critic gave the verdict **repair** (CRITIC.md, critic.json). The largest gap was a debug HUD
burned into the top-left corner of round.mp4 from about 0.25 s to the last frame. It showed the shot code and gloss ("S01 coin · payment",
"S06 crown · the sacrifice", "S10 wheel · Akeldama…") over the line "anchor 640,290 r150 · registration confidence 1.00". It named each
image's meaning before the viewer could feel it, which works against the theorem's increasing instability of meaning, and it spoiled
the final frame. Repair condition: at 0.5, 3.0, 7.5, 12.0, 16.9, 19.0 and 22.29 s the region x 15–615, y 15–75 shows only scene art.

**Cause.** The cause was not a stray layer. It was a decision I made: I treated the swarm's database side (category, purpose, registration
confidence) as part of the picture. `drawWith()` in scene.js called `tag()` on every frame of both cuts, so inspection data that
belongs in the ledger was rendered into the film as if it were content.

**What changed.** One line in `drawWith()`: `tag()` now runs only when `registered` is false, which means only on the unregistered
control cut. That cut is a lab comparison, so the label helps an inspector there. The ledger data itself has not changed and still lives in
`assets/ledger.json`. Nothing else was touched: sources, cut list, timing, zooms, states, subtitles and round.wav (voice and score)
are the same. I re-rendered round.mp4 with `node tools/onyx/render.mjs films/onyx/M-41/R6 --audio round.wav`. control.mp4 was not
re-rendered, because its output does not change (it already drew the label).

**What I saw afterwards.**
- round.mp4: 536 frames, 1280×720, 24/1 fps, 22.333 s, H.264 + AAC — **measured** (ffprobe -count_frames).
- I cropped the region x 0–640, y 0–90 at 0.5, 3.0, 7.5, 12.0, 16.9, 19.0 and 22.29 s. Every crop showed only scene art: the hand and floor, sack
  and burlap, the paving stones of the crown shot, the parchment, the glowing palm, the field and the red dusk sky. No "S0x" or "S10" label
  and no anchor line — **watched**.
- I scanned all 536 frames for the tag's orange (#ff6b35) in x 15–615, y 15–75 and found it in 0 frames — **measured**.
- I looked at full frames at 0.5, 7.5, 16.9 and 22.29 s and at a new 24-frame sheet (sheet.jpg) of the whole round. Anchor, materials, coin drop,
  stain, crown release, face, seal, mirror, burn, skull turn, roll-out and red field all look as before. The last frame is a
  complete image with nothing in the corner — **watched**.
- I did not change the horizontal red bar along the roll path in the closing field. The critic called it acceptable and kept it outside the
  repair condition.

This repair has not been independently re-reviewed.
