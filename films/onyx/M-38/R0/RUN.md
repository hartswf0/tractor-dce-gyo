# M-38 R0 "Bell: the dusty road" · SCION 2 Lotte Reiniger, Articulated Shadow Theater (supporting: SCION 5 Norstein)

One run, one sitting. I played the puppet cutter, hinge engineer, silhouette dramaturg, light compositor, gesture animator and sound
in turn. I did not play the independent critic, and no other agent was started. Nothing here is a critic's verdict.

## Thesis
A huge black shape on all fours and a thin upright one feeling the air: strength that cannot stand, and eyes and a voice that cannot
feed themselves. Each one's lack is shown by a joint that fails or a hand that closes on nothing, and every silhouette reads
with no colour. The defining passage is Tantalus (11.0 to 15.0 s): the giant reaches up, the fruit lifts away on the word "reach",
and his hand closes on air. The same reach comes back at the end, when the Parasite reaches for the banquet on "no food".
The round would be bland if it showed two figures standing still under labels, or if texture had to carry the action.

Protected invariants (numerical, `test_rig.mjs`, PASS on all 644 frames):
1. Limbs do not detach: every piece starts exactly at its parent's pin and keeps its cut length (tolerance 1e-6 px).
2. Point of support: a giant hand bearing weight moves 0.000 px between drawings and meets the road (IK miss 0.000 px). A Parasite foot in stance moves 0.000 px.
3. Joint-angle limits hold: when the solver asks a joint to bend past its limit, the limit wins. Clamps occurred only on the Parasite's elbows and shoulder (18 frames in all, at most 0.16 rad); the giant's joints never clamp.
4. Puppets are exposed on twos: frame 2k+1 shows the same drawing as frame 2k (12 drawings a second). Light, haze and dust move on ones.
5. The two shadow objects never merge: the open gap between them after 15 s is at least 378 px. The sound crescents cross that gap on purpose.

Judged only by viewing: whether the Tantalus reach and the Parasite's empty reach at the end read as hunger, not as a pose.

## What is on screen, and why
- 0.0–3.9 s "On a dusty road, a giant crawls on his hands and knees": the giant is already crawling at frame 0, a lateral-sequence gait with each hand and knee pinned while the body passes over it. Dust rises at each plant. A boulder lies in his path, and the banquet on its rock shelf sits in haze.
- 4.3 s "He is The Producer": he stops, his head lifts, and "THE PRODUCER" appears (amber). 6.1 / 6.55 / 7.15 s: cut-paper emblems on threads drop and swing on the words Matter (a cube with cut edges), Energy (a flame with a cut core) and Infrastructure (an arcade with cut arches). Each has a small label.
- 8.7–9.66 s "immense strength": one hand wraps the boulder (fingers over it, thumb opposed, a cut gap between hand and stone), swings it out and up overhead, and slams it down on "but". The camera shakes and dust bursts.
- 9.7–10.6 s "cannot walk": his hips push up, his feet stay planted and his legs shake, then he drops back onto his knees with a second shock and more dust.
- 11.0 s "He is Tantalus": the haze over the banquet clears and its backlight blooms (roast, goblet, grapes, bread, candles). A fruit vine is lowered from above. 12.2 s "dying of hunger": his body sags and his hinged jaw gasps. 13.1–14.1 s: he reaches up with spread fingers until the arm is fully straight (the IK saturates, which is honest). On "reach" (14.12 s) the vine jerks up out of frame, his hand closes into a fist on air, and his head drops.
- 15.05 s "He sees a figure": his head lifts and turns right. The Parasite comes out of a haze bank (blurred and faint, then sharp), stumbling, with arms out and long hinged fingers groping. His eye is shut, a lashed slit. He trips at 16.8 s and flails, then stops.
- 17.96 s "This is The Parasite": "THE PARASITE" appears (blue). 20.1 / 20.85 / 21.4 s: emblems drop for Information (a scroll with cut lines), Voice (a speaking trumpet) and Superstructure (a domed palace). Each time he reaches blindly up toward the one that has just arrived.
- 23.0 s "He has eyes": the eye opens as a ring cut through the head, with a pupil. 23.5–24.4 s "but no strength": he stoops, grips a small stone with both hands, strains with trembling hands, fails, and his knees buckle onto the road.
- 24.95 s "He has a voice": he cups a hand at his open mouth (the replacement profile with the mouth open). Three black sound crescents arc over the banquet to the giant, whose head lifts and whose jaw opens. 25.65 s "but no food": the Parasite reaches up toward the banquet, which rhymes with the Tantalus reach. His hand closes empty and comes down. Both name cards return for the closing image.
- Last frame (26.83 s): a full tableau of the giant kneeling and watching, the boulder, the lit banquet, and the kneeling Parasite with a closed hand. The first frame is a full image too: the giant mid-stride on the road with the banquet behind.
- House subtitles stay on. Everything that matters stays above y = 573, and the subtitle band sits over the dark road.

## How each native primitive exists in the code
- **Backlit character shapes**: `drawGiant()` and `drawParasite()` in scene.js draw black cut-paper pieces (`TORSO`, `GHEAD`, `GJAW`, `PTORSO`, `PHEAD_C`/`PHEAD_O`, `limb()`) onto their own glass (an offscreen layer). Holes are cut with `destination-out` so the backlight shows through: the giant's eye, the Parasite's ring eye, and the emblem cut-outs. Far limbs are a dark brown (`FAR_INK`) so near and far pieces do not merge.
- **Pinned joints**: in rig.js, `giantPose()` and `paraPose()` give every piece a pin at its parent's end (`fk()`). The jaw has its own pin, the Parasite's fingers and thumb are two pinned segments each, and the fruit vine is a pinned, hoisted prop (`vinePose()`).
- **Joint-angle limits**: `LIMITS` plus `link()` in rig.js. Each relative angle is clamped and every clamp is logged; `test_rig.mjs` counts the clamps.
- **Foreground/midground shadows**: stacked glass planes in `draw()`: sky (`buildSky()`), far hills and palace (`buildFar()`, parallax 0.35), middle hills and dead trees (`buildMid()`, 0.6), banquet shelf (`banquet()`, 0.85), road and puppets (1.0), and foreground tufts and stone (`foreground()`). Norstein's planes: `haze()` banks hide the banquet until "Tantalus" and the Parasite until "sees", and the Parasite's glass is blurred and faint until he comes out.
- **Replacement profiles**: `GHAND` (flat, open, reach, claw, fist, grip) swapped by the `nearShape` track. The Parasite's head is swapped between `PHEAD_C` and `PHEAD_O` (mouth), and his eye between the shut slit and the open ring.
- **Contact planes**: `ground(x)` in rig.js is the road. `gait()` pins stance hands, knees and feet to it, and `contactEvents()` turns each new contact into dust and a sound cue.
- **Exposure sheets**: `xsheet(lines)` in rig.js holds every keyed track (body, rise, head, jaw, hand targets, hand shapes, eye, mouth, kneel, grip…). Cue times are measured on this voicing and re-mapped through the line times in seg.json (`T()`), so a re-voiced line moves the action with it. `onTwos()` exposes the puppets on twos. The solved sheet is written to `xsheet.csv` (one row per drawing, 322 rows), and its sound column to `cues.json` (`cues.mjs`).

## Hard proof passage and what it showed
The proof passage was 8.3–15.3 s (boulder, failed stand, Tantalus), rendered on its own before the round (`tmp/proof.mp4`, deleted) and read as a 24-frame sheet. It showed three faults, which I fixed:
(1) The boulder passed through the giant's face on the way up and merged into one blob, so I added an outward key and it now swings out in front of him first.
(2) The "held" flag was interpolated, so the rock lay on the ground while his hand rose, and it also showed under the road at 6.6 s. It is now an explicit time range.
(3) The invariant test failed with 55 violations: planted hands slid up to 3.8 px and missed the road by up to 16 px, because the shoulder's extension limit (2.45 rad) was tighter than the crawl needs. I widened it to 2.95 rad, which is still within a plausible range for a shoulder held back, and the test now passes with 0.000 px slide.
Later looks led to more changes: the Parasite moved 42 px right so he no longer stands in front of the brown rock shelf, and the dead tree and palace that cluttered his hands were moved out from behind him. The sound crescents were raised so they pass over the banquet, not through it, and made larger. The ending was restaged as a reach for the banquet.
The SCION prompt's own proof scene (a small figure climbs a gate, offers a hand and chooses whether to let go) was **not done**. Part C limits this run to the round, so the round's own reach and grasp passage stood in for it.

## Sound
`sfx.py` mixes the synthetic narration (voice.wav, Kokoro-82M; synthetic) with foley synthesized in numpy from `cues.json`: a boxing bell at the first frame (the round is "Bell"), a thud for every hand and knee plant, a slam and a collapse, a stone grind, a vine rustle and a swish on "reach", soft footstep scuffs, a trip, wooden clacks as each emblem lands, a strained scrape at the stone, a knee drop, breaths for the three sound crescents, and a low dust wind. The foley is ducked under the voice. The result is `round.wav` (24 kHz mono, the format assemble.py looks for), and round.mp4 was rendered with `--audio round.wav`. Measured: mean -24.4 dB and max -4.3 dB over the whole mix. Foley sits about 14–20 dB under the voice, except at the slam (about 1.5 dB under the voice RMS, mostly below 60 Hz).

## Sources
No outside material. There are no figure pages for this film, so every figure, prop and backdrop is drawn in code from the script, and `assets/` is empty and absent: the scene loads no files. The narration is synthetic (Kokoro-82M). The foley is synthesized by sfx.py. No archive clips were used, so forage.py was not run, and no WarGames reference appears. The BFI starting point named in the prompt was not inspected (no network research tonight). Reiniger's and Norstein's films are not available to me, so the comparison bar comes from memory of the general idiom and is **uninspected**.

## Substitutions
- Remotion → `tools/onyx/render.mjs` (Canvas 2D in Chromium, frame by frame).
- A glass multiplane table and its camera → layered offscreen canvases with parallax factors, `haze()` gradients and a canvas blur filter.
- Physical pinned cut-outs → `fk()` with clamped relative angles (rig.js). The joint seams are hidden by round limb ends, as with overlapping card.
- An animation solver / IK tool → a hand-written two-bone `ik()` with a fixed elbow and knee bend direction.
- SAM 2, GrabCut and alpha matting → not used: there are no pages to cut from.
- Exposure-sheet paper → the `xsheet()` tracks and the solved `xsheet.csv`.
- Recorded foley → numpy synthesis (`sfx.py`).
- Operator page with a playable preview → not made (Part C asks for none). The independent critique log is left to the critic.

## Evidence
- Rig invariants (limbs attached, supports pinned, limits held, on twos, no merging) → **measured** (`node test_rig.mjs`: PASS, 644 frames).
- round.mp4 is 644 frames at 1280×720, 24 fps, H.264 and AAC, 26.833 s → **measured** (ffprobe count of decoded frames).
- The 24-frame sheet of the final render (`sheet.jpg`), plus dense sheets over 15.0–19.0 s, 22.8/23.0–26.83 s and 0–2.5 s → **watched**. A note on `sheet.jpg`: its timestamps run about 1 s ahead of the content shown; the dense sheets agree with the cue times.
- Full-resolution crops of the final render: the boulder grip at 9.42 s (fingers, opposed thumb and a cut gap all distinct) and the open ring eye at 23.25 s → **watched**.
- Action lands on its word: crawl, "Producer" card, three emblem landings, slam on "but", failed stand on "cannot walk", banquet reveal on "Tantalus", fruit away on "reach", Parasite out of the haze on "sees", trip, card on "Parasite", three emblem landings, eye on "eyes", stone and buckle on "no strength", hand at mouth and crescents on "voice", empty reach on "no food" → **watched** in the sheets, with times taken from envelope pauses (seg.json). No word-level alignment was run.
- Every subtitle readable, nothing important under y ≈ 573, no spoken line skipped → **watched** (house subtitles).
- No stretch longer than about 4 s without meaningful motion → **watched**. The quietest stretch is 17.3–19.9 s, where the Parasite stands with only his head and arms moving and the name card arrives, about 2.6 s.
- No halo, stray fragment or hole in a cut figure → **watched**. There are no page cut-outs; all holes in the figures are intended (the eyes).
- Sound sync and mix → **rendered, not watched**: I measured the levels but did not listen.
- The giant's sag and gasp at 12.2–12.9 s and the head lift as the crescents arrive → **rendered, not watched** frame by frame at full resolution (seen only in the thumbnails).

## Gaps I know about
- The SCION prompt's gate-climb proof scene was not made. The round's own reach was the proof.
- I did not listen to the soundtrack. Its levels are measured, not judged. The slam may sit too heavy under "but cannot walk".
- The far limbs (`FAR_INK`) are only slightly lighter than the near ones, so at thumbnail size the giant's far arm and leg nearly merge with his body.
- The failed stand is short (about 0.8 s up and down), so it may read as a shrug rather than a failure to walk.
- The emblem labels (17 px mono) are small on a phone.
- The Parasite stands with little motion for about 2.6 s (17.3–19.9 s).
- Colours: the kit's `api.colour()` gives these speakers different colours in different rounds (in R2 and R3 the Parasite gets amber). I used amber (#ffb347) for The Producer and blue (#6fc3ff) for The Parasite, which matches R1's assignment for the Producer. The film needs one fixed map.
- The script calls the Parasite "stumbling blindly" and then says "he has eyes". I staged this as eyes shut while stumbling and opening on "eyes". That is an interpretation.
- No operator page. The comparison bar (Reiniger, Norstein, BFI) was not inspected.

## Repair
This is the one repair pass after the independent critique (CRITIC.md, critic.json, verdict "repair"). The critic's files are unchanged.

**What the critic found.** The largest gap: when the grapes are snatched away (about 14.42–14.66 s), the giant's recoiling arm merges with his dropping head. For about six frames it reads as a horn or club growing out of his crown, ending in a thumbless mitten with a light ring, and at about 14.67 s it seems to come out of his chin. A second, smaller gap: from 4.3 to 8.3 s he holds one pose and only breathes while three emblems drop. The repair condition: from 14.3 to 14.9 s a strip of background separates the arm from the head; the arm joins the body at the shoulder, behind or below the head; the hand keeps a separate thumb or fingers until it lands. Also, between 4.3 and 8.3 s he makes at least one readable articulated action, so that no stretch longer than about 2.5 s has him only breathing.

**The cause.** First I reproduced it: stills at 14.25–14.92 s from the unrepaired scene showed the horn and the chin arm. Then I measured it. A new function, `armHeadGap()` in `shapes.js`, takes the outline of the arm outside the torso and measures its distance to the head and jaw outlines. On the old rig the gap was negative (overlap) in every lifted frame from 13.17 s to 14.75 s, and as low as -41 px at 14.67 s. The shoulder pin was also under the head from 14.58 s on. So the fault was not only the recoil. It came from hinge geometry: the neck pin was 22 px ahead of the shoulder pin, on the same line. Any raised arm crossed the jaw, and any dropped head buried the arm's root. The exposure sheet made it worse at the worst moment: the head dropped (14.3→14.7 s) while the arm was still up (it stayed fully keyed until 14.6 s). The fist profile tucked the thumb inside the palm, which gave the mitten. The 4.3–8.3 s hold had a plain cause too: the sheet had no arm or body keys between the stop (3.9 s) and the boulder grip (8.42 s), only head keys.

**What changed.**
- New hinge sites (rig.js `G_PIN`, `onTorso()`). The neck is now pinned at the top of the chest, 18 px forward and 20 px up from the torso's front end. The shoulders are at the bottom of the chest: near shoulder 24 px back and 30 px down, far shoulder 36 back and 20 down. The arm now hangs from the chest below the head, as on a crawling body.
- Restaged recoil in `xsheet()`. On "reach" the head follows the fruit up (rel. -0.8 → -0.98). The hand closes claw → fist while still high. Then the empty fist is pulled down in front of the chest and lands on its own plant at (488, 541) by 14.82 s. Only after that (14.6 → 14.95 s) does the head drop, and it lifts again on "sees" as before.
- A new fist profile in `GHAND.fist` (shapes.js). The thumb lies forward over the curled fingers as its own ridge, with its tip past the knuckles. A cut slit runs along its underside (`cut`, drawn with destination-out in `giantHand()`), and the knuckles are notched. I tried a raised thumb spur first and rejected it, because in the render it read as "thumbs up".
- Same cause in the boulder lift (9.1–9.6 s, -43 px on the old rig). The head now looks up at the stone (rel. -1.1/-1.2). The stone is lifted further forward (target 646, 214), and the head's nod comes with the slam instead of before it.
- 4.3–8.3 s. On "He is The Producer" the near fist heaves up in front of the chest and pounds the dust (lands at 5.42 s). The shoulders lift and drop, the jaw grunts, the head lifts and nods, and there is a small camera shock, dust and a new `pound` thud in sfx.py. The head then looks up as each emblem drops (6.1–7.15 s). After "Infrastructure" a second pound lands at 7.8 s. Both land on the hand's own plant (500, 541), so the planted-hand test still holds. The longest stretch with only breathing is now about 1.8 s (5.5–7.3 s), and the head moves through it.
- Shape data (hands, torso, head, jaw, limb radii) moved from scene.js into `shapes.js`, so the test measures the outlines the scene draws.
- New invariant 6 in `test_rig.mjs`, measured on every drawing. (a) While the near arm is lifted, the forearm and hand stay at least 6 px from the head and jaw. (b) From 14.3 to 14.9 s (re-mapped by `T()`), the whole arm outside the torso stays at least 6 px from them. (c) The shoulder pin is never under the head. Result: PASS. Forearm/hand gap ≥ 9.0 px, whole-arm gap in the recoil ≥ 8.7 px, shoulder pin ≥ 32.5 px clear. Invariants 1–5 still pass: 0.000 px slide and miss, and the giant's joints never clamp.
- cues.json, round.wav, xsheet.csv, round.mp4 and sheet.jpg are regenerated.

**What I saw afterwards.**
- **Watched:** a dense sheet of the new round.mp4 over 14.0–15.0 s (24 frames), and full-size stills at 14.25–14.92 s. In every frame there is a strip of backlight between the arm and the jaw. The arm leaves the body at the lower chest. The hand is a reach hand, then a claw, then a fist with a visible thumb until it lands at about 14.79 s. The head drops only after that. There is no horn and no chin arm.
- **Watched:** a dense sheet over 4.3–8.3 s. The fist rises and pounds at about 5.4 s and 7.8 s, with dust, and the head follows the emblems in between.
- **Watched:** the 24-frame sheet.jpg of the whole round. The protected strengths are still there: the two-silhouette contrast, the boulder lift and failed stand, the grapes lowered and snatched, the Parasite's entrance, failed stone lift and sound marks, the banquet emblem, and the complete first and last images. I also watched close crops of the boulder lift at 9.25 and 9.5 s: the arm is clear of the raised head and the grip reads.
- **Measured:** round.mp4 has 644 decoded frames, 1280×720, 24 fps, H.264 with AAC, 26.833 s.
- **Rendered, not watched:** the new pound sound. I did not listen to it. The levels were re-measured: peak 0.852.
- **Not done:** the head's new hinge changes his carriage in every shot. I looked at it only in the sheets, not frame by frame through the crawl.

This repair has not been independently re-reviewed.
