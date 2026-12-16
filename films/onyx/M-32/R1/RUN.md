# M-32 R1 "Can machines think?" · SCION 22 Adobe Character Animator — Live Performance Capture

`round.mp4` · 1280×720 · 24 fps · 382 frames · 15.917 s · H.264 + AAC voice (rendered by `tools/onyx/render.mjs`).
Treatment: **cut**. All picture comes from the chapter's own figure pages (page 4, 5, 6); the voice is synthetic (Kokoro-82M).

## Thesis and protected invariants

**Thesis.** The Sceptic is a machine-headed man arguing that machines cannot think: his voice is the capture, and it
drives him, but only through gates and beats. He asks the question, delivers the verdict ("Absurd.") with a recoil he
*holds*, lights his own "immortal soul" in the valves of his head on the word *soul*, and then condemns a silent
teleprinter three times, one rubber stamp per "cannot". The machine never answers; at the end it shows a cursor.
What would make it bland: a head that bobs with loudness the whole way through, stamps that land on random loud
syllables, eyes that drift. That version exists too (`scene_live.js`) and is what the edited take is measured against.

**Protected invariants** (numerical, checked by `node films/onyx/M-32/R1/test_perf.mjs`, all PASS on the final code):
- I1 holds: the mouth is shut on every silent frame (0 of the silent frames open).
- I2 no false triggers: all 7 gestures (3 jabs, 4 stamps) fall inside voiced phrases, and their count equals the beat sheet.
- I3 eyeline: the iris moves at most 0.72 px/frame (deliberate shifts only); the raw live take jitters 2.93 px/frame.
- I4 visemes: no mouth shape lasts a single frame (except M closures).
- I5 retime: stretching the capture ×1.13 (+0.3 s) or ×0.9 (+0.1 s) and recomputing moves every beat with it; worst drift 2.5 frames.

**Artistic achievement judged only by viewing:** whether the question → verdict → contempt change of state reads with the
sound off, and whether each "cannot" lands as a blow. Not mine to judge; left to the independent critic.

## What is on screen, and why

- Left, large: **THE SCEPTIC**, the profile bust cut from page 6 ("THE SCEPTIC (ANALOG INPUT)"), gears and valves in his skull.
- Right: the **teleprinter** from the same page, standing on a desk with a contact shadow: the Child Machine's only body in
  this round. It is silent; it prints what he says and takes his stamps.
- Backdrop: page 6 with the Sceptic painted out (`plate6.jpg`), blurred and darkened, with a faint drafting grid.

Beat by beat (times are resolved from the voice by `perf.js`, not typed):
| t (s) | word | what moves |
|---|---|---|
| 0.50 | "Can" | brows lift, eyes open wide, he leans in; the paper types CAN MACHINES as he says it |
| 1.46 | "think?" | THINK? types; head cocks back with the rising question |
| 2.33 | "Absurd." | head snaps back, brows drop, eyes narrow (held); the red CAPABILITY BOUNDARY REACHED stamp (page 6) slams on the question at 2.41, the machine jolts |
| 3.05 | (pause) | a deliberate blink, verdict pose held |
| 3.21 | "Thinking…" | the gears in his skull spin three times faster while he says the line |
| 5.42 | "soul." | his valves light orange; chin up, lids half down, brows raised: lofty; held through the pause |
| 6.25 / 10.21 / 13.38 | "A machine" | he turns to address the machine (lean in, brows down) |
| 6.83 / 10.79 / 14.00 | "cannot" | a jab: anticipation, thrust toward the machine, damped settle; size set by his loudness at the word |
| 7.42 | "sonnet" | the paper feeds: a blank sheet titled *Sonnet*, its lines empty |
| 9.41 | "felt." | stamp on the sonnet |
| 11.71 | "strawberries" | the strawberry (page 4) pops onto the paper; the cream follows on "and", stamp on "cream" at 12.66 |
| 14.54 | "mistake" | the paper feeds; the 0=1 card (page 5) prints — the mistake he says it cannot make (it will, in R5) |
| 14.96 | "-take." | final stamp, multiplied into the paper so 0=1 still reads under it |
| 15.13–15.92 | (silence) | he holds chin-up, half-lidded; the machine's whole reply: a blinking cursor |

House subtitles are on (the scene sets only the typed paper text, not every word).

## The native primitives, and where they live in the code

- **Webcam landmarks** — no webcam and no actor exist here. The capture is the voice envelope from `seg.json`, and the
  "landmarks" are the typed per-frame channels a capture would produce: `lean` (px), `pitch` (rad), `lid` (0..1), `gy`
  (iris px), `brow` (px), `jaw` (0..1), `gear`, `glow`. `liveTake(seg).state(t)` in `perf.js` is the raw capture
  (continuous response plus simulated sensor jitter via `noise`); `editedTake(seg).state(t)` is the corrected take.
- **Phoneme/viseme triggers** — `visemes(seg, ps)` in `perf.js`: gated mouth classes rest / M / E / O / A from the envelope,
  M closures at word-boundary dips, a 2-frame minimum hold and a flicker clean-up pass; `VISEME_OPEN` maps class → jaw.
- **Puppet layer naming** — `RIG` in `puppet.js`: `+Head`, `+Body` (independent layers with a neck pivot), `Jaw`, `Mouth`,
  `Right Eye`, `Brow`, `Gears`, `Tubes`, each with its polygon / pivot in the PNG's own pixels. `buildHead(S)` rebuilds the
  head layer every frame from those named parts; `drawSceptic(ctx, S)` composites head and collar.
- **Gesture controls** — `BEATS` in `perf.js` is the editable beat sheet (beat id, phrase, anchor word, action);
  `resolveBeats()` turns it into times; `impulse()` is the gesture curve (anticipation, hit, damped settle); `POSES` are
  the held expressions (`ask`, `verdict`, `lofty`, `address`, `final`) scheduled inside `editedTake()`.
- **Performance recording** — `phrases(seg)` gates the recorded take into 7 phrases and finds word boundaries (prominent
  dips); each word's onset is estimated from its syllable share (`PHRASES`) and snapped to the nearest dip. The edited
  take is a pure function of the recording plus the beat sheet, so re-recording or retiming re-derives every beat (I5).
- Time base: seconds, sampled at 24 fps; every draw is a pure function of `t`. Coordinates: puppet and teleprinter in
  their PNG pixels, placed by `SC` and `TP`; the paper's print area in teleprinter pixels (`PAPER`).

## Hard proof passage and what it showed

Same argument, 0–6.5 s ("Can machines think? Absurd. Thinking is a function of man's immortal soul."), rendered twice:
`proof/live_0-6.5.mp4` (`scene_live.js`, raw capture) and `proof/edited_0-6.5.mp4` (`scene.js`). Watched as contact sheets
and as six matched stills each:
- Live: the loudness trigger fires a stamp at 0.54 s on "Can", onto a blank sheet before the question exists; more
  stamps follow on loud syllables (3.21, 5.50); the valves flicker on every syllable, so the "soul" has no moment; the
  head pose barely differs between the question and the verdict. Of its 14 triggers over the round, 10 are more than
  3 frames from any intended beat (measured by the test).
- Edited: the question is typed, then the single stamp lands on "Absurd."; the head goes back and the eyes narrow and
  stay narrowed through the pause; the valves stay dark until "soul" and then stay lit. The change from asking to
  having decided is carried by the held pose, not by the bobbing.
The proof did not test a change of mind in the sense of the swarm's example (the Sceptic does not change his mind in
this round); it tested a change of state, question → verdict.

Fixes made after looking: the mouth first opened as a straight dark bar (jaw pivot too far back) → corner pinned so it
opens as a wedge; a light seam under the chin → jaw polygon follows the chin line; no brow → `Brow` layer added
(raise for the question, drop for the verdict); props sat at the top edge and stamps hid them → bigger machine, stamps
offset and multiplied; a scrolled-away stamp showed as a red sliver at the top of the paper in the last frame → stamps
fade as they ride up; retime test failed (shallow dips vanished when stretched) → word anchors by syllable estimate
snapped to prominent dips.

## Sources

- `media/ch32_THE-SCEPTIC-vs-THE-CHILD-MACHINE/6.png` → `sceptic.png` (SAM 2, box 60,460,700,1330), `teleprinter.png`
  (box 860,270,1510,1200), `stamp.png` (box 1490,45,1870,285), `plate6.jpg` (Sceptic painted out).
- `…/4.png` → `strawberry.png`, `cream.png`. `…/5.png` → `zero_one.png`. Full records in `assets/assets.json`.
- Voice: `voice.wav`, synthetic (Kokoro-82M). Script lines from `seg.json`.
- No archive clips; nothing from outside the project.

## Substitutions (tools the swarm names that are not here)

- Adobe Character Animator → a Canvas 2D puppet in `puppet.js` (named layers, pivots, clipped sub-layers) and a
  performance layer in `perf.js` (gates, visemes, beats, poses, impulses).
- Webcam face tracking → none possible; the voice envelope is the only real capture, and sensor noise in the live take is
  simulated with `noise()`. No actual camera or human performance was recorded.
- Lip sync from phonemes → loudness-based viseme classes; there is no phoneme recogniser here.
- Remotion → `tools/onyx/render.mjs` (Playwright + ffmpeg).
- Operator page → `index.html` in this folder (video, revision, links); the critic verdict is not on it yet.

## Evidence

- round.mp4 has 382 frames, 1280×720, 24 fps, 15.917 s, voice mean −24.6 dB / max −7.3 dB — **measured** (ffprobe, volumedetect).
- I1–I5 pass — **measured** (`test_perf.mjs` on the final code).
- Question typed on "Can … think?", stamp on "Absurd." (2.41), stamps on "felt." (9.41), "cream." (12.66), "-take." (14.96) — **watched** (24-frame sheet, dense sheet 11.9–15.9 s, final render).
- Gears turn during "Thinking is a function…" — **watched** (head crops at 3.3–5.6 s, earlier render with the same gear code).
- Valves light on "soul" and stay lit — **watched** (sheet).
- Brow, lid and jaw changes — **watched** in close crops (brow/lid on stills; jaw opening as a wedge with no hole or seam on six crops of the final render).
- First frame and last frame complete; no stray fragment at the end — **watched** (frames 0 and 381).
- Subtitles readable, nothing important below y≈590 (only the Sceptic's collar and the machine's bottom keyboard row are near the band) — **watched**.
- No stretch over 4 s without meaningful motion — **watched** on the sheet (longest: 13.0–14.3 s, carried by the address pose and the jab at 14.0).
- Proof passage live vs edited — **watched** (contact sheets and stills of the final proof renders).
- Lip sync intelligibility at normal speed with sound — **not done** (I cannot listen; judged only from frames against the envelope).
- Independent critique — **not done** by me (the critic reviews after).

## Gaps I know about

- The mouth is a loudness-driven wedge, not phonemes: it opens and shuts on time but does not shape words.
- The Sceptic is a bust in profile: no hands, so "gesture" is head, brow, lid and lean, plus the stamp as his extended blow.
- Eyeline is profile-only (iris up/down inside a redrawn eye); the redrawn eye is cleaner than the page's ink.
- The teleprinter keeps a faint light outline from the page art around its notch.
- The backdrop is a blurred page and reads as murky dark-green blocks.
- The paper's print area is small; the typed question and the *Sonnet* title are small type on screen.
- Beat anchoring relies on the syllable table in `perf.js`; a re-voiced line with different words needs that table edited.

## Repair

**What the critic found** (`CRITIC.md`, `critic.json`, verdict *repair*). Largest gap: the cut figure broke at the neck.
From about 2.3 s to the end of the line a rectangular seam showed below the ear (screen x 80–240, y 450–490), with the
spine column and the wiring offset sideways across it; at 0.0 s the join was clean. Second gap: the mouth only went
between a closed line and a thin slit, with no jaw opening, so the loud Sceptic hardly read as speaking. Repair
condition: a continuous spine and wiring with no rectangular edge and no sideways offset at 2.45, 5.0, 8.0 and 12.9 s;
a clearly open jaw on "Absurd" (~2.4 s), "strawberries" (~11.6 s) and "mistake" (~14.6 s).

**Cause.** I reproduced the seam with stills of the old code at those four times. The puppet was two rigid cut-outs
(`+Head` drawn from the rebuilt head canvas, `+Body` drawn over it from the original PNG) meeting on a polygon edge at
PNG y≈545–600, which runs straight through the drawn spine and wires above the collar. `+Head` moved with the full lean
and pitch, `+Body` with a third of the lean and no pitch, so every pose other than neutral slid the two halves past
each other along that edge: the seam was the boundary of the layer split, not a defect in the cut-out. The slit mouth
had the same kind of cause in a smaller place: the jaw rotated about the ear by at most 0.046 rad (about 8 screen px
at the lip even on the loudest class), and the jaw polygon's lower edge cut the chin's own outline, so opening it
further would have shown a flat cut chin and a step in the jaw line at the block's back edge.

**What changed** (all in `puppet.js`; `perf.js`, the beat sheet, the takes and `test_perf.mjs` are untouched):
- `RIG.Neck` is a new stretch region (Character Animator's neck "dangle/stretch", built here): two parallel lines of
  slope 0.42, one under the skull and jaw, one along the collar's top edge. `drawSceptic()` now draws the whole figure
  from one picture through three zones: `+Head` (rigid, full lean and pitch) above the first line, `+Body` (rigid,
  a third of the lean) below the second, and between them 3-px strips whose translation and rotation blend the two by
  a smoothstep. The spine and wires bend across the band instead of breaking. The figure is composed into an
  off-screen canvas and given its drop shadow once. `+Head`/`+Body` keep their names and pivot; their polygons are gone.
- `RIG.Jaw`: `maxRot` 0.046 → 0.11 rad; the polygon now reaches below the chin's outline (to PNG y≈634), so the chin
  keeps its ink when it drops; the rotation is blended across the cheek (`blend: [380, 490]`, none at the back, full
  from the mouth corner forward), drawn in 3-px vertical strips, so the jaw line and the cheek folds bend rather than
  step. The mouth corner stays pinned, so the opening is a dark wedge; `RIG.Mouth.teeth` adds a thin line of upper
  teeth along its front so it reads as a mouth and not a bar.
- The proof pair (`proof/edited_0-6.5.mp4`, `proof/live_0-6.5.mp4`) was re-rendered with the repaired puppet, so
  the live/processed comparison uses the same rig. `index.html` now shows the critic's verdict.

**What I saw afterwards** (watched: frames of the new `round.mp4` and stills from the same code):
- Neck crops at 0.0, 2.46, 5.0, 8.0 and 12.92 s, and at the three jab peaks (6.92, 10.92, 14.08 s): the spine column
  and the wires run continuously from skull to collar; under a lean they slant and bend; no rectangular edge, no
  sideways step. At 0.0 s the join looks as before.
- Mouth crops at 2.42, 2.63, 11.79, 14.38 and 14.63 s, next to the old render at 2.63, 11.79 and 14.38: the jaw is
  visibly open (a dark wedge about two to three times the old slit, with the chin lower), the chin keeps its outline,
  and the jaw line has no step. The wedge's front end is squared off at the profile, and the shape is still one
  loudness-driven wedge, not phoneme shapes.
- A 24-frame sheet of the whole round (`sheet.jpg`) and frames 0, 338 and 381: the typing, the stamps, the Sonnet sheet,
  the strawberry and cream, 0=1, the tube glow, the eyeline and the subtitles are as before; first and last frames are
  complete images. The open mouth is visible at sheet size.
- Measured: `round.mp4` 382 frames, 1280×720, 24 fps (ffprobe count); `test_perf.mjs` I1–I5 still pass.
- Not done: listening to the lip sync; a fresh independent critic.

This repair has not been independently re-reviewed.
