# M-43 R3 "Jupiter as Amphitryon" — run notes (SCION 16 JibJab, supports 46 and 7)

The round is `round.mp4`: 1280×720, 24 fps, 602 frames (25.083 s), H.264 with the voice track (AAC). The voices are synthetic (Kokoro-82M).
House subtitles are on.

## Thesis and protected invariants

**Thesis.** A husband's performance is recorded once and replayed. Jupiter does not act the husband: he is fitted into the husband's take.
The same take then carries the Parasite and the White Domino. After that the outline it leaves runs through the god's forms (bull, swan, gold).
Recasting is how the story is told, not an overlay on it. The round would be bland if the heads were swapped on a still body, or if every
replay were re-animated to suit its new face.

**The defining passage** is 7.9–11.5 s, "Jupiter descends from the sky. He takes the form of Amphitryon." The husband's take replays.
A bolt from Jupiter's finger hits his raised sword. He throws his forearm and sword across his face. Behind the blade his face becomes
Jupiter's, and he lowers the arm and bows as the god.

**Protected invariants**
1. *The acting is the same in every casting (by construction, checked structurally).* There is one take (`TAKE` / `perf()`). Each casting
   calls `perf(tau)` with the same take time, so hand path, lean, nod and recoil are the same numbers whoever's head is on the body.
2. *No floating face (checked numerically).* Each head is fitted from three landmarks (crown, eye, chin) by a least-squares similarity,
   then a per-cast view fix. `tools/rig.py` measures the landmark error and how much of each head's cut neck edge is hidden behind the torso
   layer. Measured: amph 0.0 px / 90.4 %, jup 13.8 px / 92.5 %, tart 11.2 px / 58.4 %, dom 12.7 px / 49.2 %. The part of the Parasite's and the
   Domino's seam that is not covered is their own collar or gorget, which shows beside the strap. In the frames I watched it reads as a
   collar, not as a gap, but the number says those two attachments are weaker than Jupiter's.
3. *The occluder crosses the face on the right frames (checked structurally and watched).* The swap happens at take time 2.05 s. That is inside
   the guard window (1.62–2.55 s), where the forearm and blade sit in front of the face: draw order head < upper arm < torso < forearm.
4. *Artistic achievement, judged only by viewing:* when the arm comes down at about 10.5–11.4 s, the god should read as the same man,
   bowing the same bow.

## What is on screen, and why (times in seconds)

- **0–2.35 · "Suddenly, the scene shifts."** Page 1, the supper, pushes in. On "shifts" it slides away left like a stage flat, which reveals the
  court: the mud and the warriors of page 7's lower panel, with Amphitryon (cut from page 7) already standing in it.
- **2.35–6.35 · Take 1, the husband (tag `● TAKE 1`).** Attention (he looks up), intention (he lifts the sword at the sky), surprise (lightning
  from an empty sky at 3.85 s), resistance (forearm across the face, trembling), changed state (he lowers the arm, bows, stands).
- **6.35–7.9 · Rewind (tag `◀◀ REWIND · NO RESHOOT`).** The take runs backwards, greyed, with echoes. An orange dashed tracking curve shows the
  sword tip's recorded path. Jupiter descends from the sky on a cloud on "Jupiter descends" (6.79 s), and the cloud hides where the page cut
  him at the waist.
- **7.9–11.5 · Replay (tag `▶ REPLAY · SAME TAKE · CAST: …`).** The same take plays again. The strike now comes from Jupiter's finger (9.4 s),
  and Jupiter's body fades out. Behind the guard the head becomes Jupiter's (9.95 s), and the bow is the god's bow.
- **11.5–12.6 · "He sleeps with Alcmene."** Page 9, the bedchamber. Two identical blurred men are tagged `AMPHITRYON?` and `JUPITER?`, and the
  tags swap sides. Alcmene is tagged. The room darkens.
- **12.6–14.0 · "This is the limit."** The Parasite (page 2, spoon in mouth) slides in over his own blurred page. An orange frame snaps in round
  him on "limit".
- **14.0–15.65 · "The parasite has become God."** The same take, entered at the guard pose. The arm comes down on the Parasite's face, and a
  halo flares behind his head on "God".
- **15.65–17.2 · "the General Equivalent."** Without any cover, the heads trade places on the one body, faster and faster (Jupiter, Domino,
  Amphitryon, Parasite…). The tag reads `AMPHITRYON = JUPITER = PARASITE = DOMINO = …`.
- **17.2–20.1 · "a bull, a swan, a shower of gold."** The figure fades into its own gold outline (the body plate's alpha contour). That one
  line becomes a bull on "bull", which lowers its head, then a swan on "swan", which beats its wing. Then the outline lets go point by point
  and falls as spinning gold coins on "shower of gold". Two fading afterimages of the line keep the in-betweens visible.
- **20.45–23.3 · "He occupies all positions. He is the White Domino."** Four copies of the body plate pop in, one per beat, each playing the
  take out of phase: HUSBAND, GOD, PARASITE, MASK. On "White Domino" every head turns into the mask, left to right, and every tag reads
  `WHITE DOMINO`. This shot doubles as the round's comparison view: four castings of one take, side by side.
- **23.3–25.08 · "He is Power itself."** Page 6, the gold corridor. The Domino (cut from the page and laid over himself) walks toward us. His
  halo flares on "Power" (23.55 s). The last frame is a complete image.

The whole round gets one grade: a vignette and a moving grain tile. Heads from other pages are colour-graded toward page 7's cold light
(`grade` in `cast.json`).

## The swarm's native primitives, in `scene.js`

- **Body plate:** `bodyGeom()` and the layers `body_torso.png`, `body_upper.png`, `body_fore.png`, split from one page-7 cut by
  `tools/rig.py`. Joints are given in body-plate pixels: shoulder, elbow, hand, neck, hip. The arm is a two-bone limb (`api.ik`).
- **Face slots:** `HEADS` / `assets/head_<cast>.png`, each with its neck stub. The host head has no neck in the page, so `rig.py` paints a
  stub below the seam in the beard's median tone. That way a nod never opens a gap.
- **Landmark alignment:** `similarity()` (least-squares 2D similarity) and `headMatrix()` (similarity plus the per-cast view fix: rotation,
  offset, scale and horizontal squeeze for frontal faces). The landmarks are in `cast.json`.
- **Cast manifest:** `assets/cast.json`. It holds the casts, their landmarks, view state, grade, crop, source page, figure box, rights and
  consent notes, and the fit numbers. `castAt(t)` switches the cast by time.
- **Hair/neck matte:** feathered polygon mattes in `rig.py`, and `neckShadow()`, a soft contact shadow under the jaw of every donor head.
- **Tracking curves:** `trackCurve()` draws the sword tip's path through the take. The take itself (`TAKE`) is a set of keyframed curves
  with a common time base.
- **Timecoded occlusion and contact:** `drawFigure()` fixes the layer order. `TAKE.guard` and `TAKE.swap` are the timecodes of the occlusion
  window and the swap inside it. The strike (`TAKE.strike`) is the contact event: a bolt to the sword tip, computed from the forearm
  transform.
- **Metamorphosis (SCION 7):** `morph()`, `resample()`, `align()` and `fitBox()`. The three outlines have equal point counts, matched by
  least squares, with afterimages.
- **Cues:** `cues()` reads the line times from `seg.json`. The sentence starts inside the long lines were measured from pauses in the voice
  envelope. They are typed numbers, so a re-voiced script would need them measured again.

## The hard proof passage

Before the full round I rendered 6.3–11.3 s on its own (`--from 6.3 --to 11.3`, a 120-frame MP4 in `tmp/`, since deleted) and looked at a
24-frame sheet of it. It showed four things:
- the replay follows the recorded curve;
- the bolt meets the raised sword tip;
- Jupiter's face appears under the blade during the guard;
- the bow reveals a bearded, long-haired god on the husband's armour, with the neck hidden by the pauldron.

It also showed that the reveal was too short before the cut, so I moved the bedroom cut from 11.25 s to 11.5 s.

Earlier still frames caught three faults, all fixed before the proof render:
- a stray sliver of the sword's guard left in the torso layer (`FORE_POLY` widened; a component count now gives one piece per layer);
- the Parasite's and the Domino's heads tilted the wrong way (I had the sign of the view fix wrong; I checked it in `fit_test.js`, a test
  scene that draws all four castings side by side at rest, in the bow and in the raise);
- the halo drawn in front of the faces (moved behind them).

## Sources

- Figure pages (this project's own): `media/ch43_THE-SPECTATOR-vs-THE-PARASITE/`
  - page 1: the supper, opening plate;
  - page 2: the Parasite, cut `tart.png` and head;
  - page 6: corridor plate and the Domino, cut `domino.png` and head;
  - page 7: the court plate (lower panel), Amphitryon (`amph.png`, the body plate and head) and Jupiter (`jup.png`, full figure and head);
  - page 9: the bedchamber plate.
- Each cut's box, prompts, predicted IoU and figure box are in `assets/assets.json`.
- No archive clips were used, so `forage.py` was not run, and nothing came from outside the project.
- Bull and swan outlines: drawn by hand as point lists in `scene.js`.

## Substitutions for tools that were not here

- Face tracking and landmark detection: three hand-placed landmarks per head, plus a least-squares similarity, plus a numeric seam test.
- Remotion: the kit's `render.mjs` and a declarative `TAKE` and cast table, so a recast is a data change in `castAt()` / `cast.json`.
- A tracker: none needed, because the plate is a cut-out puppet whose "tracking" is its own keyframes.
- Sound editing: the voice track only. No effects were added, because there is nothing here to make real recordings from, and the kit renders
  the voice track as given.
- An operator page and a separate comparison viewer: not made (see gaps). The four-up shot at 20.45–23.3 s is the comparison view inside
  the film.

## Evidence

- **watched** (24-frame sheet of the final render, plus dense sheets 8.6–12.6, 15.4–19.4 and 21.0–25.08, plus full-size stills at 11.2,
  11.6, 12.5 and 24.9):
  - every spoken line is subtitled and readable;
  - faces and the action stay above the subtitle band, except the cut waists of the body plates (and in the four-up shot their torsos),
    which go under it;
  - the slide on "shifts", the descent on "Jupiter descends", the strike and swap during "takes the form", the halo on "God", the bull,
    swan and gold on their words, the pop-ins on "all positions", the mask flip on "White Domino" and the flare on "Power" all land on
    their words;
  - no stretch over about 1.6 s without meaningful motion;
  - the first frame (page 1) and the last frame (corridor and Domino) are complete images;
  - no stray fragment remains in the body-plate layers.
- **measured:** 602 video frames (ffprobe count), 25.083 s, audio stream present, mean −25.2 dB / max −4.0 dB; the landmark residual and
  seam coverage numbers above; `assets/` is 5.2 MB.
- **rendered, not watched at normal speed:** I have not seen the film play in real time with sound. My judgement of rhythm comes from the
  sheets and the timing table.
- **not done:** an independent critic's review (it comes after this file); any human viewing.

## Gaps I know about

- The Parasite and Domino heads are frontal faces on a three-quarter-rear body, so the neck/head relation at profile is approximated by a
  squeeze and a tilt. Only Jupiter's head (three-quarter, same page and light) truly matches. The seam coverage for those two is 58 % and
  49 %.
- During the guard the blade covers the eyes but not the whole face, so a careful viewer can see the head change under it. The swap frame
  is also marked by a small warm flash.
- The cut waists of the body plates rely on the bottom edge and the subtitle box. Jupiter's waist is hidden by a cloud, which is a
  stylisation.
- The bedroom shot is short (1.1 s), and its two blurred men are part of the page plate, not puppets.
- There are no sound effects. The bolt, the coins and the rewind are silent apart from the voice.
- The SCION deliverable contract's operator page, separate comparison viewer and multiple export formats were not made: this run's scope
  is one round.
- The cue times inside long lines are measured from the envelope and typed, not read from word timings.

## Repair (after the independent critique)

**What the critic found.** Verdict: repair. The largest gap was the recast at the centre of the round. From 15.3 to 17.2 s, and again
in the 21–23 s lineup, the Parasite and Mask heads were frontal, camera-facing cut-outs on a body in three-quarter profile, with no
neck, sitting straight on the pauldron. The god's own face showed for only about 0.2 s at a time. The faces swapped over a frozen pose,
because the sword angle did not change from 15.35 to 17.2 s. Lesser problems: the white blurred ellipse under Jupiter read as a
placeholder, not a cloud, and the arm cut-out had a light fringe. The repair condition: in 15.3–17.2 s and 21.0–23.0 s every recast
head is turned to Amphitryon's head angle and joins a visible neck above the pauldron; Jupiter's face holds on the husband's body for at
least 1.5 s while the sword and arm keep moving; the ellipse is replaced by something that reads as cloud or sky.

**Causes (not symptoms).**
1. *Wrong donor view.* The face slots for the Parasite (page 2) and the Domino (page 6) were frontal heads. A 2D similarity plus a
   horizontal squeeze cannot turn a face, so they could never meet a three-quarter body. The fix had to be in the casting, not in
   the fit numbers.
2. *No neck in the slot.* The host's neck is hidden by his pauldron, so the face slot ended at the jaw. Any donor head therefore sat
   directly on the armour.
3. *The take was clamped.* In the third replay, take time started at the guard and was clamped at the end of the take
   (`Math.min(TAKE.dur, …)`). It reached the end at 16.37 s and then froze, and `castAt()` ran a timed carousel of heads over that
   frozen pose. The carousel was there to show "the General Equivalent", but it destroyed the theorem (one performance, many casts).
4. *The cloud* was nine white radial gradients, with no billows, no light direction and no base.

**What changed.**
- *Casting (`tools/rig.py`, `assets/cast.json` v2).* THE PARASITE is now the hooded figure from page 4's right panel. The script calls
  him that: "another figure watches from the shadows. He is THE PARASITE". His head is three-quarter and already faces right. It is cut
  by a hand polygon matte (smoothed by `chaikin()`) straight from the page and stored at 0.3 scale (`head_hood.png`), with a cool rim
  on the cowl so it separates from a dark sky. The frontal heads `head_tart.png` and `head_dom.png` are gone. `tart.png` and
  `domino.png` stay for the "limit" close-up and the corridor shot, where they are full figures on their own pages.
- *The White Domino is a mask, not a head.* `dominoMask()` draws a white half-mask once, in host-landmark space (body plate pixels
  around the host eye). Every cast is landmark-aligned to the host, so the same shape lands on any cast's eyes at the husband's head
  angle. MASK in the lineup is the husband wearing it. On "White Domino" it lands on all four heads in turn, so a recast really is a
  data change.
- *Neck (`neckColumn()`, `fixMatrix()`).* Every recast head is lifted by its view fix (`fix.dy` −12 or −16 plate px). A throat in the
  donor's own tone joins it to the collar. Its top follows the lifted head and its foot stays on the collar, and it is drawn behind the
  head and behind the pauldron (draw order: neck < head < mask < upper arm < torso < forearm). The old `neckShadow()` was removed,
  because it darkened the sky beside the jaw. The host's painted neck stub was pulled left of the torso's cut at x 432, where it
  peeked out under the beard.
- *The take (`take3Start()`, `take3Tau()`, `castAt()`).* The third replay is placed so that it ends at rest on "anything" (17.2 s),
  where the gold outline (which is the rest pose) takes over. It plays at its recorded speed from take time 0.79 s. That puts its own
  strike at 14.70 s (a bolt from the sky now hits the Parasite's sword) and its own swap, behind the guard, at 15.25 s, on the word
  "God". The god's face then holds to the end of the take. The carousel is gone. "The General Equivalent" is carried by the tag
  `AMPHITRYON = JUPITER = PARASITE = DOMINO = …` while the one face holds. One hand key (3.55 s) was removed so the recovery from the
  bow is one movement, not a stop halfway. This change is the same in all three takes.
- *Cloud (`tools/cloud.py`, `stormCloud()`).* Two cumulus layers, `assets/cloud_back.png` and `assets/cloud_front.png`, are built as a
  z-buffered cluster of lit billows (light from the upper left, hollows in shade) with a flat base that dissolves into haze. The back
  layer is behind the god and the front layer hides his cut waist. There is a faint flicker of lightning inside. The shaft of light he
  comes down in is now soft-edged; before, it was a hard rectangle.
- *Fringe.* The body layers are cut from a copy of the page-7 cut whose outer silhouette is eroded by 2 px. The rim colour is
  replaced by the nearby interior colour. The internal cuts between layers are not touched, so the joints stay closed.
- `fit_test.js` now draws the husband, the god, the Parasite and the masked husband side by side, at rest, in the bow and in the raise.

**What I saw afterwards (watched: final render).** I read a 24-frame sheet of the whole round (`sheet.jpg`) and dense 24-frame sheets of
14.0–17.7 s, 20.4–23.4 s and 6.3–10.3 s. I also looked at full-size frames and 2× head crops at 14.3, 15.0, 16.0, 16.7, 17.1, 21.5,
22.0 and 22.9 s, and at cloud frames at 7.3, 7.6, 8.8 and 9.5 s.
- 14.0–15.25 s: the hooded Parasite's head is three-quarter and faces right like the husband's. His cowl falls behind the pauldron, and
  he lifts the sword. The bolt hits at 14.65–14.8 s, and the blade comes across his face.
- 15.25 s: behind the blade, the head is Jupiter's, and the halo flares on "God". From 15.75 to 17.2 s the arm comes down, the god
  bows, and the arm comes back up to rest. Every sheet frame shows a different sword angle. Then the figure fades into the gold outline
  in the same pose, and the bull, swan and gold run on as before.
- 21–23 s: HUSBAND, GOD (Jupiter, three-quarter), PARASITE (hooded, three-quarter) and MASK (the husband in the half-mask) all keep the
  husband's head angle. On "White Domino" the mask lands on each head, left to right, and the tags flip.
- 7–9.5 s: the god comes down in a grey billowed cloud with a darker base. His waist is inside it.
- Strengths kept, all seen again in the same frames: the recast labels (TAKE 1 → REWIND · NO RESHOOT → REPLAY · SAME TAKE → the
  equation), the sword in front of the face during the guard, the bull/swan/gold morph on its words, the four-up lineup flipping to
  WHITE DOMINO, the voice-led cuts, and complete first and last frames. The subtitles are unchanged.

**Measured.**
- round.mp4: 602 frames (ffprobe count), 1280×720, 24 fps, H.264 with AAC audio, mean −25.2 dB / max −4.0 dB.
- assets/: 5.3 MB.
- The god's hold in the third replay, from `perf()`, frame by frame: Jupiter's face is on the body from 15.25 s to the end of the fade
  (17.65 s). The take moves from 15.25 to 17.2 s, which is 1.95 s or 47 frames. The sword angle changes by a median of 1.23° per frame.
  Three frames change by less than 0.05°: two in the guard's tremble (15.50 and 15.71 s), and one at the bottom of the bow, where the
  arm reverses (16.46 s).
- Seam test (`tools/rig.py`; rewritten so that the "bottom" is taken after the fit, which is correct for a rolled head, and so that
  the neck column counts as backing):

  | cast | head edge backed by torso, upper arm or neck column |
  |---|---|
  | amph | 89.9 % |
  | jup | 100 % |
  | hood | 51.3 % |

  The part of the hood's edge that is not backed is the front fold of the cowl, which hangs beside the strap. In the frames I watched
  it reads as cloth falling to the shoulder, not as a gap. That is perceptual, not measured. The hood's landmark residual is
  24.4 px, because its crown is a guess under the hood; the view fix places it.

**Known limits after the repair.**
- The bearded god's throat is mostly beard, so his "visible neck" is a short dark band above the pauldron.
- The hood's rim light reads a little like an ink line.
- The clouds are cleaner than the photographic page.
- The half-mask is small at the lineup's scale.
- The god still shows for 0.2–0.5 s at a time in the second replay (9.95–11.5 s), as before. His long hold is in the third replay.

This repair has not been independently re-reviewed.
