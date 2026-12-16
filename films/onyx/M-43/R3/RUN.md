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
