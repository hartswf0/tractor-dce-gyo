# M-21 R2 "You are frozen" — SCION 7 Peter Foldès, Drawn Metamorphosis (support: SCION 33 Contact and Reach)

One run, one sitting, one agent playing the swarm's roles in turn: key-image draughtsperson (the cuts and key contours),
correspondence mapper (landmarks and particle assignment), interpolation engineer (morph.js, probe.mjs), metamorphosis
dramaturg (the pacing plan keyed to words), distortion inspector (probe.mjs and the contact sheets), sound editor. The
independent critic role was not played: a critic reviews this round afterwards.

## Thesis and protected invariants

**Thesis.** The Child wins by changing shape and staying itself: on the words "two green cubes and a pyramid" the cloud of
code that is the Child gathers, region by region, into a steeple while its two eyes stay lit and stay put, and then comes back
and holds the toy block out at the Oracle it has just called frozen. What would make it bland: a cross-dissolve from a
picture of a child to a picture of a steeple, or a steeple that simply appears.

**Defining passage.** 17.9–23.0 s ("but you do not know that a 'steeple' is two green cubes and a pyramid. You know logic").

**Protected invariants.**
- Numerical (tested, `probe.mjs`): every in-between contour of Child → steeple → Child (17.74–23.03 s, 129 frames) and of
  ? → butterfly wing (23.42–24.44 s, 26 frames) is a simple polygon (0 self-intersections) with the orientation of its keys
  (0 flips); the contour equals the Child key before the gather and after the return and equals the steeple key once the
  pyramid has landed (max distance 0.000 px). Result in `probe.json`: PASS.
- Key recognitions at planned frames: the eyes are drawn on every frame of the morph and travel only from the Child's eyes
  to the upper cube's face (a few pixels): the "who" never leaves the screen. Crown pixels go to the pyramid, chest to the
  upper cube, the rest to the lower cube (assignment by height rank).
- Artistic achievement judged only by viewing: whether the steeple is felt as the Child, not as a new object.

## What is on screen, and why

| time (s) | words | picture |
|---|---|---|
| 0–2.2 | "The other entity is THE CHILD" | Frame 0 is a complete image: the Oracle (page 1 cut) on the left, a swirling cloud of glyphs with two lit eyes on the right. The cloud gathers into the Child (page 9 cut) by "CHILD"; its outline flashes once as identity locks; bell. |
| 3.2–5.5 | "Adaptive Systems, Level 4 Knowledge" | The page 1 "Adaptive Systems" card (cut) drops in between the two; "LEVEL 4 · KNOWLEDGE" types under it. Camera pushes toward the Child. |
| 6.2–8.6 | "a messy, shifting cloud of code" | The cut Child is sliced into 26 bands that shift (12 per second); glyphs boil off its outline; bit-crushed bursts. |
| 8.6–10.2 | "constantly rewriting itself" | A scan bar runs down the Child; code rows are rewritten over its body as it passes. |
| 11.1–13.5 | "a toy block … a question mark" | Ring and swell on the block (fingers stay in front of it: separate finger piece), tok; ring and hop on the ?. |
| 14.3–16.2 | "You are frozen." | Camera swings to the Oracle. On "frozen" frost sweeps up the Oracle, its hum stops, the code rain on its side of the screen stops falling, one-frame flash, crackle and thud. |
| 16.2–17.6 | "You know the rules of grammar" | Grammar rules type on beside the frozen Oracle in ice colour (S → NP VP …). |
| 17.9–19.9 | "but you do not know that a 'steeple'" | The cut Child becomes its own pixels (2,200 particles sampled from the cut, same colours) inside its drawn outline; the Oracle's panel shows `lookup("steeple") → ∅` in red. |
| 19.7–21.4 | "is two green cubes and a pyramid" | Lower cube forms (lands ~20.3), upper cube (~20.8), pyramid (~21.3), each with a wooden tok; outline in-betweens from Child to steeple; eyes stay on the upper cube. |
| 21.4–22.0 | (pause) | The steeple holds, eyes blink and look at the Oracle. |
| 22.0–23.0 | "You know logic" | The steeple goes back into the Child along the same correspondences; `∀x P(x) → Q(x)` on the Oracle's panel. |
| 22.8–23.5 | | SCION 33 reach: the forearm piece turns and slides out along its own axis toward the Oracle, a band of code bridging the elbow; the block rides the palm and the fingers stay in front of it; the body leans in. The block is held out from here to the end. |
| 22.9–24.0 | | A table is drawn in light in front of the Child (edges trace, legs grow, top fills). |
| 23.6–24.4 | "if I drop" | The ? becomes a butterfly wing through drawn in-between outlines (not a dissolve); `drop(wing, table) → BREAK` appears red on the Oracle side. |
| 24.4–25.7 | "a butterfly wing on a table" | The wing flutters down and lands on the table on "table"; "0.01 g" beside it; contact shadow. |
| 26–28.2 | "the table will not break" | Table barely registers the landing; a check mark is drawn on "will not"; on "break" the frozen Oracle cracks instead. Last frame is a complete image: cracked Oracle, Child holding the block out, wing on the intact table. |

House subtitles are on.

## How the native primitives exist in code

All Foldès primitives are plain functions in `morph.js` (no browser), used by `scene.js` and tested by `probe.mjs`.
- **Key contour drawings**: `assets/contours.json` (Child silhouette from the page 9 cut, ? and butterfly from their cuts,
  made by `build_assets.py` `outline()`); the steeple key is drawn in code by `steepleKey()` (faces + outline + landmarks).
- **Point correspondences**: `correspond(A, B, la, lb, n)` resamples the arcs between matched landmarks
  (bottom-left, bottom-right, right hand ↔ right edge, crown top ↔ apex, left hand ↔ left edge; for ? → wing: top, right,
  bottom, left), after `orient()` puts both keys in the same cyclic order. Particles: the assignment loop in `setup()` of
  `scene.js` (height-rank regions, banded x/y sort on both sides).
- **In-between fields**: `inbetween(C, uOf, swirl)` gives every point its own u plus a bounded sideways field; the particle
  field is `particleU()` in `scene.js`; the field's smoothing along the line is `FIELD` / `contourAt()`.
- **Transformation pacing**: `PLAN` in `scene.js`, every entry keyed to a word time from `makeW()` / `wordTimes()` (characters
  of the line spread over the frames where that speaker's envelope is voiced); `paceRegion()`.
- **Discontinuity markers**: `DISCONTINUITIES` in `scene.js` (the freeze flash, the three moments a drawn face replaces the
  particles of a region, the moment the cut Child replaces the particles again).
- **Intervention frames**: `intervene(P, frame, list)`, `INTERVENTIONS` (Child contour) and `Q_INTERVENTIONS` (? → wing,
  filled in `setup()` for any frame whose raw in-between crosses itself, replaced by the mean of its neighbours). It fired
  on frame 576 while the wing key was drawn at 0.3 scale; after the wing was enlarged (0.4), the probe finds no crossing,
  so **no frame of the final render is overridden** (probe.json says "none").
- Reach (SCION 33): `armMatrix()` in `scene.js`; contact: the block is drawn in the forearm's frame and the finger piece
  is drawn over it.

## Hard proof passage

17.5–23.5 s rendered first, with picture and the voice (`tmp/proof.mp4`, 144 frames, since removed) and read as a 24-frame
sheet. It showed: the cut Child turning granular without a jump, the three regions forming on their words, the eyes holding,
the return. It also showed the problems fixed afterwards: the background page (plate 9 with the Child painted out) carried
a balloon, a warning sign, a caption and a red smear of the inpainted crown → replaced by a dark stage with only the page's
server racks at the edges; the steeple read as one tall box → wider key, ink line under every neon edge; the "Adaptive
Systems" card sat behind the crown and its fade time was taken from the wrong "other" → moved and re-timed; the block was
still painted on the body when the forearm reached → removed from the body; the Oracle's final crack was too thin and ran
outside it → clipped to its silhouette.

## Method library (accepted evidence)

| technique | conditions | proof clip | observed failures | repair | rejected alternatives |
|---|---|---|---|---|---|
| contour in-between with landmark arcs, per-region pacing | Child silhouette → steeple | 17.7–23.0 | probe: up to 6 self-intersections at 20.0–20.8 s (regions moving at different times fold the line) | smoothing the pacing field along the line (±60 of 260 points) → 0 | swirl 0 (still 6); smoothing ±20/±40 with the detailed key (1–2 left); a blobby key (close 91), which passed at ±40 but no longer looked like the Child |
| particles from the cut's own pixels, region by height rank | cloud gathering | same | none seen in sheets | — | cross-dissolve of two pictures (the bland version) |
| ? → wing contour morph with filled in-betweens | two cut shapes | 23.4–24.4 | 1 crossing at frame 576 | intervention frame (mean of neighbours); gone after the wing key was enlarged | — |
| forearm as a separate cut piece sliding along its axis | reach toward the Oracle | 22.8–23.5 | a stretch of the piece would distort the hand | rigid turn + slide, code band bridges the elbow | scaling the piece |

## Sources

- `media/ch21_THE-ORACLE-vs-THE-CHILD/9.png` → `assets/child.png` (SAM 2, box 761,370,2161,1523; pos/neg points in
  `assets/assets.json`) → `body.png`, `arm.png`, `fingers.png`, `block.png`, `qmark.png`, particles and the Child key contour
  (`build_assets.py`). Plate `assets/plate9.jpg` (cut.py `--plate`); only its outer 230 px strips are used.
- `media/ch21_THE-ORACLE-vs-THE-CHILD/1.png` → `assets/oracle.png` (SAM 2); `assets/label.png` ("Adaptive Systems" card,
  rectangle 2596–2796 × 930–1056 px, `build_assets.py`).
- `media/ch21_THE-ORACLE-vs-THE-CHILD/3.png` → `assets/butterfly.png` (SAM 2); `assets/leg.png` (one table leg, rectangle
  1578–1658 × 1000–1316 px, glow matte, `build_assets.py`).
- Rights: figure pages and script are this project's own. Voice: synthetic (Kokoro-82M). No archive clips, no outside
  material. Sound effects are synthesized in `build_sound.py` (numpy), no recordings.

## Substitutions for tools that were not here

- Remotion → `tools/onyx/render.mjs` driving `scene.js`; rendered with `--audio round.wav` (voice + effects mix).
- A morphing/inbetweening package → `morph.js` (resampling, landmark correspondence, in-between field, self-intersection test).
- A rig/IK solver → `armMatrix()` (one rigid forearm piece, turn + slide), body lean; `api.ik` not needed for one bone.
- Alpha matting for glow (SCION 31) → a luminance matte for the table leg (`build_assets.py`).
- Inpainting for hidden parts → OpenCV Telea inside `build_assets.py` (the block corner behind the fingers, the ? taken out
  of the cloud).
- The page's table top is covered by a book, check marks and a balloon, so **the table top is drawn as vector lines and
  fills in the page's colours; only the leg is cut** (reused four times).
- The page 9 chest caption "META-COGNITION" was covered with the Child's own code rows copied from below it.

## Evidence

- round.mp4 exists, 1280×720, 24 fps, **677 frames**, 28.208 s, H.264 + AAC — **measured** (ffprobe count).
- Contour invariants (no self-intersection, no orientation flip, keys reached) — **measured** (`probe.mjs`, PASS).
- Opening gather, label, glitch, rewrite scan, block/? highlights, freeze, grammar panel, steeple formation on its words,
  return, reach, table, ? → wing, fall and landing, check, crack — **watched** (24-frame sheet `sheet.jpg`; dense sheets
  0–2.6, 10.6–14.2, 14.2–17.4, 19.5–23.5, 23.3–27.5 s; full-size frames at 24.2 and 28.15 s of the final render).
- Subtitles readable, nothing important below y≈590 (table legs end at 587) — **watched**.
- First and last frames complete images — **watched** (0.0 and 28.15 s).
- No stretch over ~4 s without meaningful motion — **watched** in the sheets (the longest near-still is ~1.5 s, 13.5–14.3 s).
- Every spoken line on screen as house subtitle — **watched**.
- Cut figures without halo, stray fragment or hole — **watched** at sheet and full-frame size; see gaps.
- Sound: levels **measured** (mix mean −24.4 dB, max −6.0 dB; voice RMS −21.7 dB, effects RMS −29.9 dB). Listening —
  **not done**.
- Independent critique — **not done** (by design: it comes after this file).

## Gaps I know about

- The sound was never heard, only measured; the effects are synthesized and may sound synthetic.
- Word times are estimated from the voice envelope (no aligner): cube landings are within ~0.3 s of their words, not exact.
- The contour's pacing field is smoothed so the outline changes almost as a whole; the region-by-region story is carried by
  the particles and the solid faces, not by the line.
- The block's hidden corner is inpainted: if the block left the palm, two finger-shaped bumps would show; the block never
  leaves the palm, so they stay hidden behind the finger piece.
- A faint ghost of the ? remains in the cloud after it becomes the wing (15 % alpha) — visible only at full size.
- The chest patch repeats a band of code rows; at full size the repetition can be seen.
- The butterfly is small at 1280×720 (about 87 px wide); its fall is readable but not large.
- The table top is drawn, not cut (see substitutions).
- The house subtitle cards are timed by length, so "cubes and a pyramid" is on screen a little before it is said.
