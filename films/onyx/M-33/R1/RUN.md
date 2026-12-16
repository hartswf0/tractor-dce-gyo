# M-33 R1 "We are birthing a god" · SCION 89 Wes Anderson / Robert Yeoman — Geometry That Times an Encounter

Treatment: **cut**. 242 frames, 24 fps, 1280×720, voice + newly composed synthetic cues (`round.wav`).
Prompt SHA-1 `1ab4e9cca64cbe9bf8512495716ae513b77a991f`. Run by one agent playing the dramaturg, camera/blocking, prop, and
performance-sound roles one after another. An independent critic reviewed the first render (`CRITIC.md`, `critic.json`,
verdict **repair**); this file now describes the repaired round, and the **Repair** section below says what changed.
**This repair has not been independently re-reviewed.** Acceptance is pending.

## Thesis
The pyramid he announces is built on a dead-centre axis as a schedule: the god is lowered from the flies, then tiers arrive
on alternating rails (left, right, left). The schedule he narrates closes on the word "tool" with HUMANITY (RESOURCE/TOOL)
rolling over him and locking into the base slot. The symmetric frame he stands on turns out to have a slot for him, and it
takes him whole.

What this must avoid (named before building): a centred, pretty pyramid that simply assembles to the voice like a slide
build. The disruption that changes the relation is the last tier passing in front of the speaker. It is the one move that
breaks the established occlusion order (every earlier tier locks behind him).

## Protected invariants (as named and kept)
- He stands on the axis for the whole round, and the pyramid is centred on that same axis (every tier's own centre column is put on x=640, and its drawn tilt is levelled).
- Every camera move reveals or removes a relation (checked, see below). There are no decorative moves.
- Tiers lock in slot order, each on its own phrase, inside the spoken line. Rails never overlap.
- Props and colour carry action: the empty slots show the schedule before it is kept, the orange axis and pan-stop ticks show where the camera will stop, and the orange box marks the word that lands on him. The page's own red/black is not graded.
- Original staging. Nothing reproduces an Anderson/Yeoman scene. The figures and type are this film's page 4.
- The voice is the clock and is not altered. The subtitle shows every spoken word.

## What is on screen and why (times from `animatic.json`)
| t (s) | picture | line |
|---|---|---|
| 0.00–1.42 | frontal medium: him (head and chest above the apron) on the orange axis, in the empty base slot; his arm rises from half-lowered to presenting on "Behold." | Behold. |
| 1.42–2.38 | the camera tilts up the axis while the apex and its title placard are lowered on two cables (winch). Lock + glow on "god" (f57). | We are birthing a god. |
| 2.67–3.54 | pull back: god at the top, him tiny at the bottom, three empty slots between ("than us"). His arm points up at it. The brain glows again on "smarter". | It will be smarter than us. |
| 3.80–5.20 | circuit traces shoot out of the apex symmetrically in a quarter second on "faster", then fade | It will be faster than us. |
| 4.96–6.31 | push in to slot 1, with him still in view at the base, above the subtitle panel. HUMAN VALUES ALIGNMENT rolls in from the left and locks on "Values" (f152). | We must align it with "Human Values." |
| 6.84–8.08 | tilt down to slot 2 and the base, his head entering below CONTROL. CONTROL MECHANISMS rolls in from the right and locks on "serves us" (f194). | We must make sure it serves us. |
| 8.36–9.08 | HUMANITY (RESOURCE/TOOL) rolls in from the left again and passes **over him**: from f214 (8.92 s) no part of him is left. "tool" is spoken from behind it. It locks on "tool" (f218) and an orange box closes round "(RESOURCE/TOOL)", where he stood. | It is the ultimate tool. |
| 9.20–9.65 | offscreen: two knocks on metal (9.20 and 9.38 s; R2 opens on a stone set on a server rack), and a disc in #ffb347 (the Kin Maker's colour in R2–R6) pushes in from the left. This breaks the symmetry. | (end of "tool") |
| 9.20–10.08 | pull back to the frontal wide: the completed pyramid with him inside its base, and her disc at the left. The last frame is a complete image. | — |

## How each native primitive exists in code
- **Camera axis, rail, pan-stop, aspect states**: `CAMERA` in `plan.js` (cue-relative pan-stops `[cx, cy, z]`), evaluated by `camera()` in `stage.js`. The axis is `AXIS` and is drawn with pan-stop ticks in `draw()`. Aspect ratio stays 16:9 throughout: no story layer here justified a change (§7 of the prompt).
- **Character routes and timed crossing points**: `TIERS` (rail side, start, `lockAt` cue, travel) and `tierState()` (smoothstep rail, 3 px recoil on the stop). The crossing point is HUMANITY passing the axis in front of `puppet()`.
- **Prop anchor grid with functional colour**: each tier's locked anchor is `T.x, T.y` from page-4 pixels via `K`, `TOP`, `cx`, `level`. The slots are built in `setup()` (silhouettes, plain triangle for the apex). `LABELS` holds the boxes that must stay readable, and `LABELS.tool` is the orange mark.
- **Foreground/background arrival schedule**: draw order in `draw()`: wall → slots → axis → apex+placard (flies) → VALUES, CONTROL → him → HUMANITY (over him) → apron/ceiling → the arriving disc → subtitle.
- **Eyeline and handoff coordinates**: `MAN.anchor/headTop` (head on the axis at y=421, clear of CONTROL's lettering at 416.7). `MAN.arm` keys the arm to cues (`armAngle()`). The cut-out cannot turn its eyes; the arm carries the address (see gaps).
- **Sound cues attached to offscreen entrances and mechanical actions**: `SOUND` in `plan.js` → `sound.py` (winch, rail, lock, knock) → `round.wav`, placed by the same cue times as the picture (`sound.json`).
- Mouth: `puppet()` drops a chin block by `6·env` px on his own voice envelope (`api.env`).

## Hard proof passage
(This passage describes the first version. The repair changed the encounter; see Repair.) First rendered alone: `proof/proof_tool.mp4` (7.9–10.08 s, with `round.wav`). It is the decisive encounter: HUMANITY's rail
passing in front of him, the lock and box on "tool", the pull back and the offscreen arrival. On its contact sheet the
tier crossed in front of him, locked, and the camera ended on the full pyramid with the rim entering. It also showed two
defects that I then repaired. (1) His legs showed under HUMANITY. The floor was 30 px below the tier, so I moved `FLOOR`
to the tier's bottom (518) and levelled the tier by -0.06 rad; checked by "HUMANITY stands on the floor line". (2) The
orange box cut into the word HUMANITY because the page's lettering slopes. The box is now tilted 0.045 rad with the
lettering. Earlier passes repaired: slots drawn solid black (a silhouette tint bug); rails arriving early and creeping
(quartic ease swapped for a smoothstep, so the stop is the lock); the placard's cream rectangle showing as a band (alpha
rebuilt to keep only neutral-dark letters and their white outline); the apex slot carrying the jagged clipped title
letters (now a plain triangle); a camera move that revealed nothing (two stops merged into one held stop).

## Measured checks (`node check.mjs`, 20/20 pass, written to `animatic.json`)
(After the repair: 24/24. The new and changed checks are listed under Repair.) Tiers lock in slot order, inside the line, with alternating rails that never overlap. Camera keys are in order and never
see past the wall. Every camera move changes what is in view above the subtitle band
(after the repair: `1.42→2.38 +apex −man; 2.67→3.54 +man; 4.96→6.06 +values; 6.84→7.44 −apex; 9.20→9.70 +apex −man`). Each tier's label
is on screen and above y=590 at its lock. (RESOURCE/TOOL) is on screen at the lock, 0.3 s later and on the last frame. His
head does not cover the CONTROL lettering. The arriving disc stays off the pyramid. These
checks cover geometry and timing only, not whether it plays.

## Sources
- `media/ch33_THE-SINGULARITARIAN-vs-THE-KIN-MAKER/4.png` (this project's page): `man.png`, `t0_apex.png`, `t1_values.png`,
  `t2_control.png`, `t3_humanity.png` (SAM 2 cuts, boxes and IoU in `assets/assets.json`), `placard.png` (rectangular
  crop with a computed alpha, also recorded there). Every cut keeps page number and figure box.
- Voice: `voice.wav`, **synthetic** (Kokoro-82M), untouched.
- Cues in `round.wav`: **newly composed, synthetic** (seeded numpy noise and resonators in `sound.py`, no samples).
- No archive clips were used (forage.py not run). No feature-film material. Nothing else from outside.
- Word times: no aligner was available. Cue fractions were read from the voice's 10 ms loudness profile (gaps at 2.48,
  3.55, 4.73, 6.46, 8.16 s, dip before "tool" at 9.0 s) and are stored as fractions of line 3, so a re-voice moves them.

## Substitutions
- Remotion (SCION 27) → the kit's `render.mjs` plus `plan.js` as the declarative data. A restaging is a data change in `plan.js`.
- The animatic with inspectable coordinates → `plan.js` + `check.mjs` + `animatic.json`, plus the reduced-decoration
  diagnostic cut `diag.mp4` (`scene_diag.js`: no texture, glow, shadow or cables, with the time, frame, camera state and cue
  names burned in). I used it to verify the four locks on their exact frames.
- Occlusion compositing (SCION 45) → explicit draw order, plus drop shadows on the tiers. No tier touches him, so no contact shadow was needed.
- Sound: earshot is not installed here and was not installed tonight, so **nobody has listened to the cues**. The only
  evidence is measured: voice -21.2 LUFS integrated / -5.9 dBFS peak; round.wav -21.1 LUFS / -5.5 dBFS; cue peak 0.357
  against voice peak 0.507; cue RMS about 10 dB under the voice where present (`sound.json`).
- House subtitles: replaced by a line-for-line copy of `lib.js`'s subtitle (`subtitles = false`). The only change is that
  his tag is #6fc3ff, his colour in R3 and R5. In this solo round `api.colour` would give him #ffb347, which is the Kin Maker's colour elsewhere in the film.
- The `render.mjs` call adds `--audio round.wav`, so the cues are in the MP4. `assemble.py` picks up `round.wav` for the film.

## Evidence
- **watched**: the 24-frame sheet of the final render (`sheet.jpg`). A dense 24-frame sheet over 6–10 s. The first and last frames
  (complete images: him on the axis with empty slots, and the full pyramid with the rim). Frame-exact lock frames
  f55/57, f149/152, f191/194, f215/218 from `diag.mp4` with the burned-in HUD. A full-resolution crop of the last frame (box,
  head and hand above HUMANITY). Subtitles readable in all sampled frames, with every chunk of both lines appearing. Nothing
  that matters sits below y≈590 while a subtitle is up.
- **watched** (note on tooling): `sheet.py` labels each tile up to one sampling step earlier than the frame it shows. I confirmed
  this against the HUD in `diag.mp4` (frame 40 reads t=1.67 s), so sheet labels were not used for sync judgements.
- **rendered, not watched**: normal-speed playback with sound. I cannot view video at speed or hear audio.
- The evidence above was gathered on the first render. For the repaired render, see **Repair · What I saw afterwards**.
- **not done**: independent critique. A listening check of the cues (earshot absent). Any comparison with an inspected
  Anderson/Yeoman reference (the research record is text-only, and no film was viewed). An "accepted checkpoint" (there is
  no acceptance yet).

## Gaps I know about
- This repair has not been independently re-reviewed. Acceptance is pending.
- His fate on the last frame is an absence: the boxed "(RESOURCE/TOOL)" sits where he stood. A viewer who missed 8.8–8.9 s
  sees a finished pyramid and no man.
- The swallow is fast (the rail is near its top speed as it crosses him). In one frame, f213 (8.875 s), the leading edge is
  part-way across him and only his forearm and hand show to its right, beside the edge, not above it.
- He is smaller in the frame than before: head and chest above the apron (58 world px), so that the base tier can cover all
  of him.
- During the tilt up (≈1.6–2.2 s) he is out of frame (the god is the subject).
- 4.2–5.0 s is a held wide where only the fading traces, his jaw and a slight sway move (about 1 s).
- The arm is a rigid cut rotated about the shoulder. At the raised poses its seam is hidden by the body, but the rigid
  hand is visible. There is no eyeline change.
- The placard keeps the page's slight perspective slant and a few white outline specks from the page.
- Cue loudness and character are measured, not heard. The knocks are meant to read as hard objects on metal, but that is
  untested.
- Word timing is estimated from loudness, not aligned. A cue could be off by up to ~0.1 s against the actual word.

## Repair
**What the critic found** (`CRITIC.md`, verdict repair). The largest gap: when HUMANITY slid into the base (8.9 s) it was drawn
over him, leaving only the top of his head and his raised hand floating above the slab edge, and the round ended on that
image (9.2 s, 10.04 s). It read as a compositing bug, not a staged encounter. The offscreen arrival (an orange arc at 9.8 s)
came with 0.3 s left and no distinct sound. Smaller: a stray forearm fragment behind his shoulder at 0.0–0.4 s; the subtitle
panel over his torso at 5.9–7.0 s; the side bars appearing and disappearing (pillarbox in the wides, none in the mediums).
Repair condition: from 8.9 s to the last frame he is either fully visible or wholly swallowed, with no isolated head or hand
above the slab edge. The arrival enters by about 9.3 s with an audible sound cue. The subtitle panel stays off him at
5.9–7.0 s.

**The cause.** The partial occlusion was designed in. `plan.js` sized and placed him (`MAN.scale` 0.26, `headTop` 421) "so
that ... only his head and raised hand stay above HUMANITY", and gave him a raised hand on "tool" (`MAN.arm` key `-0.78`).
`check.mjs` enforced it ("his head stays above HUMANITY once it has passed in front of him"). The figure was taller than the
slab that was meant to take him, so the take could only ever leave pieces. The arrival was keyed to the *end of the round*
(`ARRIVAL.at: 'end'`, `dt -0.42`, knocks at `end -0.40/-0.26`), not to the encounter it answers, so it fell after the action
and into the tail, at a cue level of 0.16. The other defects had causes of their own: the opening arm pose (0.95 rad) was a pose the rigid
cut cannot make, because its shoulder overlap swings out. Pan-stop 1 (`[640, 318, 1.8]`) put him below y 590. The dark pilasters
showed only in the wides.

**What changed** (the smallest state that removes each cause; the routes, lock cues, rail sides, apex drop and pull-back
are unchanged):
- `plan.js` `MAN`: scale 0.26 → 0.21, `headTop` 421 → 455. All of him that shows above the apron now lies inside HUMANITY's
  outline. `HUMANITY_TOP` and `HUMANITY_BOTTOM` hold the tier's opaque top and bottom edges over his width, measured from
  the alpha of `t3_humanity.png` (alpha ≥ 250). The top edge is ≤ 450.9 and the bottom ≥ 514.2. `FLOOR` 518 → 513, so the apron starts above
  HUMANITY's lowest opaque row (at 518 a 1–3 px sliver of his suit showed under the tier: found by the pixel test below).
- `MAN.arm`: the raised hand on "tool" is gone. After "ultimate" the hand stays low (0.12 rad), presenting the tier that
  is arriving. The start pose is 0.3 rad, not 0.95.
- `CAMERA`: the opening medium is `[640, 462, 2.9]` (he is smaller now). Pan-stop 1 is `[640, 372, 1.6]`, so he stays above the
  subtitle panel while HUMAN VALUES arrives. Pan-stop 2 is `[640, 440, 2.0]`. The "than us" wide is cy 306.
- `ARRIVAL` and `SOUND`: keyed to the lock on "tool". The disc enters at 9.20 s and settles by 9.65 s. The knocks are at 9.20 and
  9.38 s, and their level is 0.16 → 0.24 (`sound.py`). The arrival is a tinted disc with a rim, stopping 88 px clear of the
  pyramid.
- `stage.js`: the side pilasters are removed. The frame is always the wall over the apron, so there are no bars that come and go.
  A `noman` mode (the same scene without him) exists only for the pixel test.
- `check.mjs` (24/24 pass). Replaced "head stays above HUMANITY" with "HUMANITY has rolled over all of him by 8.95 s"
  (covered from 8.917 s, f214) and "no part of him rises above HUMANITY's opaque top edge from then to the last frame"
  (worst margin 2.7 px below it, sway included). Added "his cut-off legs stay behind the apron", "HUMANITY's opaque bottom
  reaches below the apron edge", "5.9–7.0 s: he is above the subtitle panel" (apron edge ≤ 594 px against the panel top at
  609), "the arrival enters by 9.3 s, after HUMANITY has locked" and "a knock sounds inside the arrival window by 9.3 s".
  Removed "the offscreen arrival comes after the last word".
- Re-rendered: `round.wav` (`sound.py`), `round.mp4` (242 frames, 10.083 s, 1280×720, 24 fps, with `--audio round.wav`), `diag.mp4`,
  `sheet.jpg`, `animatic.json`, `sound.json`. `proof/proof_tool.mp4` is left as it was: the proof passage of the first version.

**What I saw afterwards** (all **watched** on the repaired render unless marked):
- Pixel test, **measured**: frames 214–241 (8.917–10.04 s) rendered with and without him are identical (max difference 0 on
  every frame). From 8.92 s to the end, no pixel of him is on screen. At f212 he is whole. At f213 the slab's leading edge is
  mid-way across him and his forearm and hand show to its right. That is the one partial frame.
- Dense sheet 8.0–10.08 s: he stands whole in the base slot with CONTROL above him. The dark slab comes in from the left and
  covers him. "(RESOURCE/TOOL)" is boxed where he stood. The camera pulls back to the full pyramid while her disc pushes in from the
  left. Last frame (f241, full size): the complete four-tier pyramid, no figure fragments, and the disc's rim at the left edge clear of
  the pyramid.
- Dense sheet 5.8–7.1 s: he is visible at the base, above the subtitle panel, on every tile while HUMAN VALUES arrives.
- Dense sheet 0–0.6 s and a full-size crop of f0: no stray forearm fragment. His arm lies low and rises on "Behold."
- 24-frame sheet (`sheet.jpg`): no side bars come and go. The bottom apron band is present throughout.
- Audio, **measured** (not heard; earshot is still not installed): in round.mp4 the knock at 9.20 s is the loudest peak of the
  file (0.373, mono downmix). The level is -22.8 dB RMS over 9.19–9.30 s, against -28.9 dB once "tool" has ended. The voice is unaltered.

This repair has not been independently re-reviewed.
