# M-12 R0 “Bell: the site at the edge of the city” — SCION 44 Multiplane Parallax (supporting: SCION 39)

`round.mp4`: 908 frames, 24 fps, 1280×720, H.264 + AAC, 37.833 s. Rendered with
`node tools/onyx/render.mjs films/onyx/M-12/R0 --audio round.wav` (the voice plus a few synthesized sounds; see Sound).
The voice is synthetic (Kokoro-82M). The house subtitles are on.

## Thesis and protected invariants

**Thesis.** Page 1 of the chapter is the scene itself, not a picture of it. Every piece on the page gets its own plane, at the depth
where the page shows it touching the ground. When the camera moves through the page, things near the camera slide more than
things far away, feet stay planted, and what stands in front stays in front. The round sets each fighter twice: from the front
(page 1) as the narrator names him, and in profile (page 6) as the narrator describes what he does. It ends with both profiles
facing each other across the slab: the Bishop points and names, the Foreman swings at the stone.

**What would make it bland:** a slow push on a flat page; layers that slide past each other at random speeds; a figure whose feet
skate over the ground.

**Protected invariants** (tested numerically over all 908 frames by `check.mjs`, results in `check.json`):
1. Parallax ratio falls strictly with depth: card 2.08 > profile Bishop 1.82 > column 1.04 > Foreman 1.03 > stairs 0.99 > Bishop 0.99 > stub column 0.71 > ground at row 1300 0.64 > ground at row 1100 0.32 > I-beam 0.22 > far plane 0.20. **PASS**
2. In the proof glide (16.98–18.10 s), measured screen speeds follow depth order: card 25.6 px/frame, column 10.4, Bishop 9.0, stub column 6.3, I-beam 1.5, far plane 1.5. **PASS**
3. The rest view reproduces the page: every page-1 layer lands on its page box, error 0 px. **PASS**
4. Feet stay planted: each fighter's contact point and the ground strip under it project to the same screen point in every frame (0 px slip). **PASS**
5. The far plane and ground cover the whole frame in every frame after the held page (no gap past the page). **PASS** (it failed at first in 160 frames; fixed by reflected plate margins and two camera keys)
6. The page-6 Bishop is cut off at the thigh by his own panel. That cut edge is never on screen. **PASS**
7. In-focus cut-outs are never shown larger than 1.8 screen pixels per source pixel (largest: Foreman front, 1.45×, at 35.6 s). **PASS**.
   An out-of-focus cut-out is enlarged more. Before the repair, the column reached 3.57× at 3.75 s, blurred by 7 px. Since the repair, the push passes through the fighters' plane, and the check's loose box test reports the Foreman front at 10.48× at 2.21 s, blurred by 7 px. By his exact box he is already out of frame then (he leaves on the right by about 2.2 s). That is reported here, not hidden.
8. (Added in the repair.) The city passage, from the push's arrival (3.08 s) to the last city key (6.96 s), shows no standing cut-out: no fighter, column, stairs or slab row projects into the frame. **PASS** (0 frames). On the pre-repair camera path, the same test fails in 17 frames, from 3.17 s (the Bishop).

**Artistic achievement, judged only by viewing:** whether pushing through the page and gliding past the name card read as moving
through a real place, and whether the final face-off reads as reference against use. That is the critic's call, not mine.

## What is on screen, and why

| time (s) | words | picture |
|---|---|---|
| 0–1.3 | (bell) “On the outskirts…” | Page 1 held whole, cream border and title included. That is the first complete image. A bell strike with one soft flash. Then the camera moves into the panel and the lettering (title, balloons, SFX, captions) fades out, leaving the scene. |
| 1.3–3.1 | “…of an ancient city” | Push through the page's planes: the two men and the slab grow, lose focus and pass out of the frame's sides. Focus moves to the city. |
| 3.1–7.6 | “labyrinth of twisting alleyways, modern boulevards, and haphazard extensions” | Deep in the far plane: old town on the left, then the towers, then scaffolds and steel on the right. The steel I-beam (its own plane) slides across the far city. |
| 8.0–11.0 | “two figures stand amidst a dusty construction site” | Pull back out through the planes. The Foreman enters by 8.6 s, both men by 9.2 s, then a wide shot of the site. |
| 11.7–16.6 | “The ground is littered… blocks, pillars, slabs, and beams.” | Down to ground level, then a low glide from left to right past the column, stub column, Bishop, slab, Foreman and stairs. The ground is a tilted plane, so near ground slides faster than far ground. |
| 16.93 cut | “One figure is THE BISHOP” | Board cut on the line. The page's own caption box “THE BISHOP”, on a plane near the lens, hides his head. The camera glides right, the card slides off about three times faster than he does, and he is uncovered on his name (about 17.6–17.9 s). |
| 18.6–23.0 | “a man of solemn demeanor, robed in the heavy velvet…” | In on his face, then down his robe to the hem. He breathes slightly. |
| 23.62 cut | “He gestures with a pointed finger” | Turn by substitution (SCION 39): a cut to his page-6 profile, nearer the camera, pointing. A short push lands with the finger. |
| 25.6–27.7 | “as if baptizing the world with nouns” | A gold thread runs from his fingertip and leaves a plaque (as in page 3's museum) on each thing he names: SLAB (25.96), BEAM (26.58), CITY (27.19). Each plaque sits at its object's depth, so the plaques move apart as the camera pans. Focus moves away from him. |
| 28.26 cut | “The other is THE FOREMAN” | Same setup for the Foreman: his own caption box hides him, the glide uncovers him on his name. |
| 29.7–32.2 | “a restless pragmatic figure in work boots” | He never stands still (weight shifts). Down to the boots. |
| 32.5–35.9 | “pockets bristling with slide rules, glue pots, and crumpled diagrams” | Close tour of the pockets: slide rule, the tool pouch (no glue pot is drawn on any page), the crumpled papers. A small jolt on each item. |
| 36.02 cut → end | “…crumpled diagrams.” (bell) | Face-off: Bishop in profile, foreground left, pointing at the plaques. Foreman in profile at the slab, swinging. Focus moves from the pointing man to the working one. He winds up and the hammer lands at 37.18, just after the last word: dust, a shake, and the SLAB plaque knocked off. Held to 37.83 on a complete image. |

## Native primitives, where they live

- **Plane depths:** `graph.js` `LAYERS`, with depth taken from the page by one ground-plane model `zg(contactY)` (horizon row 905, the fighters' ground row 1520). Each layer records its contact row and a reason. `fn` gives each plane's dramatic job (shield, reveal, lure, confine, distant witness).
- **Parallax ratios:** `graph.js` `parallax(z)`, `proj()`, `unproj()`, `lookAt()`. Each layer is sized so the rest camera reproduces the page.
- **Focus curves:** `graph.js` `coc(z, cam, zF)`, with the focus depth `zF` keyed on the camera path (`camera()` interpolates focus in inverse depth). `scene.js` applies it per sprite and per background group.
- **Occlusion edges:** paint order by depth in `scene.js` `draw()`, plus `contactShadow()` where feet meet the ground (SCION 45). The matte edges come from `build_assets.py` (SAM 2 masks, feather 1.6 px, enclosed holes filled).
- **Per-plane projection:** `scene.js` `groundStrips()` (the plate below row 1028, cut into strips each at `zg(row)`, with finer strips near the camera) and `slabStrips()` (the slab's rows each at the depth of the ground under them). `farPlane()` is the backdrop.
- **Fog and depth audio:** `hazeBand()` (a dust band at depth 2600), `motes()` (dust at many depths), `dustBurst()` (the strike). `sound.py` reads `camera.json`, written per frame by `check.mjs`, and mixes a muffled city rumble where focus is far with a brighter site wind where the camera is close to the ground line.
- **Camera path:** `graph.js` `CUES` and `cameraKeys()`. Every key is a cue on the voice (line index + fraction of that line), never a typed second. `cut: true` marks the board cuts.
- **Render passes:** far plane → ground (each with its own focus) → haze → far motes → standing planes far to near → plaques/threads → near motes → name cards → held page → vignette.
- **Foreground repair masks:** `build_assets.py` `repair_bishop_notch()` (the cape block hidden by the caption box), `extend_down()` (the stub column's hidden lower drums), and the plate paint-out with `assets/plate_invented_mask.png` (white = invented). All are flagged as inventions in `assets/assets.json`.

## Hard proof passage and what it showed

Proof passage: 16.5–19.5 s, the “THE BISHOP” glide. It was rendered alone first (`--from 16.5 --to 19.5`) and looked at frame by frame on a 24-frame sheet.
It showed the card leaving faster than the Bishop, the column moving with him (same ground row), the stub column moving slower behind him, and the far city nearly still.
Invariant 2 measures exactly this passage. What the proof taught the rest of the round:
- The far-plane blur had been set from a mid depth, which smeared the city shots, so the far plane and the ground now each get their own focus.
- The plate's edges showed during glides, so the plate now has reflected margins and the coverage invariant.
- Ground strips showed as stair-steps when close to the camera, so strip size now adapts to screen size.
- The profile Bishop was first set small at the stage depth, which showed his panel cut, so he was moved 450 in front of the ground line, where his page-6 drawing at g = 1.0 matches his page-1 size within about 10%.

## Method library (this round)

| technique | conditions | proof clip | failures seen | repair | rejected |
|---|---|---|---|---|---|
| depth from contact row through one ground plane | figures, props and structures whose feet or base the page shows | 16.5–19.5 | the page's own near objects (column, stairs) turned out to sit at the fighters' depth, so the page has no strong foreground | a near typographic plane (the caption boxes as signs) gives the reveal | inventing a nearer depth for the column (contradicts its plinth row) |
| tilted ground as strips | any camera move that is not a pure zoom | 13.5–16.6 | stair-steps near the lens | adaptive sub-strips | one flat ground billboard (feet skate) |
| page-6 profile substitution on a cut | a turn the pages draw but cannot animate | 23.62, 36.02 | panel cut visible at stage depth | nearer depth + invariant 6 | squash-turn between front and profile (would suggest a 3D body the drawings do not have) |
| plate paint-out | holes opened by parallax | 1.5–3, 13.8–15 | Telea blobs; mirrored fills put upside-down towers in the sky | smooth fill + mirrored edge bands + vertical steel continued + balloon rows bridged | full mirror fill, shifted-copy fill (ghosting) |

## Sources

- `media/ch12_THE-BISHOP-vs-THE-FOREMAN/1.png` (project-owned): plate, Bishop front, Foreman front, slab, column, stub column, I-beam, stairs, the two caption boxes. The whole page is also held at the start.
- `media/ch12_THE-BISHOP-vs-THE-FOREMAN/6.png` (project-owned): Bishop profile (left panel), Foreman profile with hammer (right panel).
- Page 3 was looked at for the plaque style only. Nothing from it is in the frame.
- No archive clips were fetched or used (forage.py not run). Nothing from outside the project is in picture or sound.
- Voice: `voice.wav`, synthetic (Kokoro-82M). Fonts: the kit's Merriweather and the house subtitle fonts.
- Every cut's page, prompts, box, predicted IoU and repair is recorded in `assets/assets.json`.

## Substitutions for tools that were not here

- **Remotion** (SCION 27) → the kit's `render.mjs` (Playwright + canvas), with the film's state kept as data in `graph.js` (scene graph, cues, camera keys). A recast or re-voice is a data change.
- **Depth reconstruction / Blender multiplane** → a hand-set ground-plane model (`zg`) read from contact rows on the page, plus canvas billboards and strip projection.
- **SAM 2** (SCION 30) → the kit's SAM 2 hiera-small ONNX through `cut.sam2`, with several prompt runs unioned where one run dropped a part. **GrabCut** (SCION 29) was not needed. **Alpha matting** (SCION 31) was not used: no hair, smoke or glow edges were cut.
- **Content-aware fill** → numpy/OpenCV paint-out in `build_assets.py`, flagged as invention.
- **Sound recordings / a mixer** → numpy synthesis in `sound.py` (bell partials, filtered noise, sine thuds). Nothing was fetched.
- **The independent critic** → not played by this run (see CRITIC_BRIEF.md).

## Sound

`round.wav` (mono, 24 kHz, 37.833 s) contains: the voice unchanged; two bell strikes at 0.02 and 0.27 s; the depth bed (measured −43.0 dB RMS against the voice's −21.8 dB RMS); a soft air swell as each name card passes (16.98, 28.31 s); a wooden tock as each plaque lands (25.96, 26.58, 27.19 s, plus 0.05 s); and the hammer on stone at 37.18 s. The mix peaks at 0.924. The file's AAC track measures mean −24.2 dB and max −3.4 dB (ffmpeg volumedetect). `tools/onyx/assemble.py` uses `round.wav` for this segment when the segment is marked made by a swarm.

## Evidence

- **watched:** 24-frame sheet of the final render (`sheet.jpg`). Dense 24-frame sheets of the final render over 0–2 s, 25.5–29.5 s (the busiest four seconds: plaques, threads, cut, card glide) and 34.5–37.83 s (pockets, face-off, strike). The first and last frames. Earlier dense sheets of the proof passage and of 23.4–29.4 s, from the previous render.
- **watched:** subtitles readable on every sheet frame. Faces, the finger, the plaques and the hammer stay above the subtitle band except where the band is empty (the strike lands after the last word). The SLAB plaque is partly behind the subtitle box at 31.5–35 s, while the camera is on the Foreman's boots and pockets.
- **watched:** the action lands on its words in the sheets: “THE BISHOP”/“THE FOREMAN” uncovered on the name, the plaques on “baptizing… world… nouns”, the profile cut on “He gestures”, the boots and pockets on their words. Word times are estimated from pauses in the loudness envelope (see gaps).
- **watched:** no stretch longer than about 4 s without movement on the sheets. The camera moves throughout. The slowest stretch is 23.6–25.9 s (the profile, a short push and the finger thrust).
- **watched:** no halo, stray fragment or hole visible in any cut figure at sheet scale. Cuts were also checked one by one on magenta before use. Repairs made: the Bishop's cape notch, the Foreman's slide rule and hammer handle, the stub column's hidden base.
- **watched:** both lines of the script are on screen in full, in the house subtitles.
- **measured:** all seven invariants in `check.json`; frame count 908, 1280×720, 24/1, h264 + aac, 37.833 s (ffprobe); audio levels above.
- **structurally verified:** cue times come from `seg.json` lines, not typed seconds. The proof glide's speed order (invariant 2).
- **rendered, not watched:** frame-by-frame playback at normal speed with sound. I looked at sheets and stills, never a real-time viewing.
- **not done:** listening to the audio (no listening pass. Only levels were measured). Independent criticism (left to the critic). Forked hypotheses (none were needed: each fix resolved its failure on the first or second try).

## Gaps I know about

1. The plate behind the cut-outs is painted in. The paint-out mask covers 64% of the panel by the build's own count, counting the title band and every cut-out dilated. Where parallax uncovers it, it reads as soft dust haze, not drawing: during the push-in (about 1.5–3 s) and left of the column in the ground glide (about 13.8–15 s).
2. The name cards are the page's caption boxes moved onto a plane in front of the world, a stylistic exception the page does not show. They are upscaled about 2× from the page and look slightly soft.
3. The page-6 Bishop is placed 450 nearer the camera than his page-1 self. His contact with the ground is never shown, so the depth is a staging choice, not read from the page.
4. Word cue times are estimated from envelope pauses and the position of words inside each phrase, not forced-aligned. They are probably within ±0.3 s.
5. “glue pots” are not drawn on any page. The camera lands on the tool pouch.
6. “blocks” gets no object of its own in the ground glide. The glide starts on the column and brick rubble at the left.
7. The hammer swing rotates the whole page-6 Foreman drawing about his back foot. The arm is not articulated.
8. During the push, cut-outs are enlarged a great deal while out of focus as they pass the lens (invariant 7 covers in-focus layers only). The Foreman reaches 10.5× by the check's loose box test at 2.21 s, as he leaves the frame.
9. The kit's `api.colour()` gives both fighters the same colour in this segment, because neither speaks here. No speaker colour is used on screen in R0.
10. Audio was measured, not listened to.
11. `operator.html` is minimal: player, links, the next failure as I see it. It has no critic verdict yet.

## Repair (after independent critique)

**What the critic found.** The verdict was *repair*. The largest gap: at about 3.33–3.6 s, roughly seven frames, a huge blurred Bishop mitre (a head fragment with no body) crossed the far city skyline from the left to the centre and left at the bottom left. A dark blob followed it out at about 3.6 s. The camera seemed to have pushed past both men already, so the fragment had no place in the space. The repair condition: in 3.25–3.70 s, no part of either figure's cut-out appears anywhere in frame, and the rest of the push stays as it is. A minor point, not acted on here: the subtitle covers the page's own "A TIM INGOLD NARRATIVE" caption at 0.5–1.1 s.

**Reproduced.** In the old render's dense sheet of 3.0–4.0 s, the mitre is in frame at 3.33–3.46 s. A trace of every layer's screen box along the old camera path (`camera()` per frame, the same projection as `scene.js`) placed the Bishop front in frame at 3.17–3.54 s, the stub column at 3.46–3.62 s and the column at 3.54–3.62 s. The column and the stub column are the dark blob.

**Cause.** The push did not pass the fighters. The page's lettering dissolved, then the city keys (`city_old`, `alleys`, `boulevards`, `extensions` in `graph.js` `cameraKeys()`) left the camera at D 220–240. That is still about 240 units in front of the Bishop (z 12), and in front of the stub column (z 414) by more. The men had only left the frame sideways at high magnification. Re-framing the far plane (z 4000, parallax 0.2) from the city centre to the old town needs a lateral camera move of about 3,400 ground-line units (px 1560 to −1862, py 760 to −532 between 3.1 and 4.4 s). At that distance it swept the near planes back across the lens at several thousand screen pixels a second. The geometry was consistent, but it contradicted what the shot says: we are past the men and in the city. Hiding the Bishop sprite for those frames would have removed the symptom and left the same trap for any other lateral move at that depth.

**What changed.**
- `graph.js`: a helper, `past(look, D, fz)`, with the constant `THROUGH = 650`. The four city keys now sit 650 units further in (D about −420). That puts the camera beyond every standing plane, up to and including the stub column. Their `fz` is rescaled by (D − 650 + 4000)/(D + 4000), so the far plane is framed exactly as before. Behind the lens, the near planes are culled by depth (`proj().d < 30`, which already existed in `sprite()`, `slabStrips()`, `groundStrips()` and the motes). No lateral move can bring them back.
- `graph.js` `camera()`: a move whose keys straddle the ground line (one key at D ≤ 0) can't move in 1/D, which would cross infinity. Such a move now moves in inverse distance to the far plane, 1/(D + 4000). Only two moves are affected: the push in (`hold_end` → `city_old`) and the pull back (`extensions` → `figures`). Every other move uses exactly the old arithmetic.
- `check.mjs`: invariant 8, the critic's repair condition widened to the whole city passage (3.08–6.96 s). No standing cut-out (fighters, columns, stairs, every slab row) may project into the frame. It **passes** on the new path with 0 frames and **fails** on the old path in 17 frames, from 3.17 s, so it discriminates. All other invariants still pass. `camera.json` and `round.wav` were regenerated (`check.mjs`, then `sound.py`). The sound bed's numbers are unchanged: peak 0.924, bed −43.0 dB RMS.
- Not changed: `scene.js`, the assets, every key outside the city passage, the sound design.

**What I saw afterwards** (watched: frames of the repaired render).
- Dense sheet of 3.0–4.0 s: the old town, the towers, the steel column and the dust. No mitre, head, robe or dark blob in any frame.
- Sheet of 1.0–9.5 s: the push still holds the page, then the men grow, blur and leave at the frame's sides. In the new path they are gone by about 2.2 s, a little earlier than before. The city passage is the same: the mean absolute pixel difference from the old render, above the subtitle band, is 1.6–3.7 grey levels at 3.0, 4.4, 5.5 and 6.5 s. On the pull back, the Foreman re-enters from the left edge, blurred, at about 8.1 s. He is sharp by about 8.4 s, and the Bishop's finger comes in from the left at about 8.3 s, as before. At 8.6 s and 9.2 s the frames match the old render (difference 1.4–1.8).
- Full render: 908 frames, checked with ffprobe. The new 24-frame `sheet.jpg` of the whole round shows the same shots as before outside 2–8 s.

**Not done.** No real-time viewing with sound. The subtitle over the page's own caption at 0.5–1.1 s is left as it is.

This repair has not been independently re-reviewed.
