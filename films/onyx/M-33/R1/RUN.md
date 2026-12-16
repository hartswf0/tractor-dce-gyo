# M-33 R1 "We are birthing a god" · SCION 89 Wes Anderson / Robert Yeoman — Geometry That Times an Encounter

Treatment: **cut**. 242 frames, 24 fps, 1280×720, voice + newly composed synthetic cues (`round.wav`).
Prompt SHA-1 `1ab4e9cca64cbe9bf8512495716ae513b77a991f`. Run by one agent playing the dramaturg, camera/blocking, prop, and
performance-sound roles one after another. **No independent critic has seen this yet.** Acceptance is pending.

## Thesis
The pyramid he announces is built on a dead-centre axis as a schedule: the god is lowered from the flies, then tiers arrive
on alternating rails (left, right, left). The schedule he narrates closes on the word "tool" with HUMANITY (RESOURCE/TOOL)
locking into the base slot *in front of him*. The symmetric frame he stands on turns out to have a slot for him.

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
| 0.00–1.42 | frontal medium: him on the orange axis, the empty base and CONTROL slots behind; his arm rises from lowered to presenting on "Behold." | Behold. |
| 1.42–2.38 | the camera tilts up the axis while the apex and its title placard are lowered on two cables (winch). Lock + glow on "god" (f57). | We are birthing a god. |
| 2.67–3.54 | pull back: god at the top, him tiny at the bottom, three empty slots between ("than us"). His arm points up at it. The brain glows again on "smarter". | It will be smarter than us. |
| 3.80–5.20 | circuit traces shoot out of the apex symmetrically in a quarter second on "faster", then fade | It will be faster than us. |
| 4.96–6.31 | push in to slot 1. HUMAN VALUES ALIGNMENT rolls in from the left and locks on "Values" (f152). | We must align it with "Human Values." |
| 6.84–8.08 | tilt down to slot 2 and the base, his head entering below CONTROL. CONTROL MECHANISMS rolls in from the right and locks on "serves us" (f194). | We must make sure it serves us. |
| 8.36–9.08 | HUMANITY (RESOURCE/TOOL) rolls in from the left again, passes **in front of him**, and locks on "tool" (f218). His hand goes up. An orange box closes round "(RESOURCE/TOOL)". | It is the ultimate tool. |
| 9.20–9.70 | pull back to the frontal wide: the completed pyramid, his head and raised hand above its base tier | — |
| 9.66–10.08 | offscreen: two knocks on metal (R2 opens on a stone set on a server rack), and the rim of a circle (#ffb347, the Kin Maker's colour in R2–R6) slides in from the left. This breaks the symmetry. Last frame is a complete image. | — |

## How each native primitive exists in code
- **Camera axis, rail, pan-stop, aspect states**: `CAMERA` in `plan.js` (cue-relative pan-stops `[cx, cy, z]`), evaluated by `camera()` in `stage.js`. The axis is `AXIS` and is drawn with pan-stop ticks in `draw()`. Aspect ratio stays 16:9 throughout: no story layer here justified a change (§7 of the prompt).
- **Character routes and timed crossing points**: `TIERS` (rail side, start, `lockAt` cue, travel) and `tierState()` (smoothstep rail, 3 px recoil on the stop). The crossing point is HUMANITY passing the axis in front of `puppet()`.
- **Prop anchor grid with functional colour**: each tier's locked anchor is `T.x, T.y` from page-4 pixels via `K`, `TOP`, `cx`, `level`. The slots are built in `setup()` (silhouettes, plain triangle for the apex). `LABELS` holds the boxes that must stay readable, and `LABELS.tool` is the orange mark.
- **Foreground/background arrival schedule**: draw order in `draw()`: wall → slots → axis → apex+placard (flies) → VALUES, CONTROL → him → HUMANITY → apron/ceiling/pilasters → the arriving rim → subtitle.
- **Eyeline and handoff coordinates**: `MAN.anchor/headTop` (head on the axis at y=421, clear of CONTROL's lettering at 416.7). `MAN.arm` keys the arm to cues (`armAngle()`). The cut-out cannot turn its eyes; the arm carries the address (see gaps).
- **Sound cues attached to offscreen entrances and mechanical actions**: `SOUND` in `plan.js` → `sound.py` (winch, rail, lock, knock) → `round.wav`, placed by the same cue times as the picture (`sound.json`).
- Mouth: `puppet()` drops a chin block by `6·env` px on his own voice envelope (`api.env`).

## Hard proof passage
First rendered alone: `proof/proof_tool.mp4` (7.9–10.08 s, with `round.wav`). It is the decisive encounter: HUMANITY's rail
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
Tiers lock in slot order, inside the line, with alternating rails that never overlap. Camera keys are in order and never
see past the wall. Every camera move changes what is in view above the subtitle band
(`1.42→2.38 +apex −man; 2.67→3.54 +man; 4.96→6.06 +values −man; 6.84→7.44 +man −apex; 9.20→9.70 +apex`). Each tier's label
is on screen and above y=590 at its lock. (RESOURCE/TOOL) is on screen at the lock, 0.3 s later and on the last frame. His
head does not cover the CONTROL lettering. HUMANITY stands on the floor. The arriving rim stays off the pyramid. These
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
- **not done**: independent critique. A listening check of the cues (earshot absent). Any comparison with an inspected
  Anderson/Yeoman reference (the research record is text-only, and no film was viewed). An "accepted checkpoint" (there is
  no acceptance yet).

## Gaps I know about
- During the tilt up (≈1.6–2.2 s) and at the HUMAN VALUES stop his body is behind the subtitle box. This is intended (the god is the
  subject), but he leaves the readable frame for about 2.5 s in total.
- In the final wide his head above HUMANITY is small (≈25 px tall). The meaning depends on the medium shot at 9.08 s, where he
  is ≈45 px with his raised hand.
- 4.2–5.0 s is a held wide where only the fading traces, his jaw and a slight sway move (about 1 s).
- The arm is a rigid cut rotated about the shoulder. At the raised poses its seam is hidden by the body, but the rigid
  hand is visible. There is no eyeline change.
- The placard keeps the page's slight perspective slant and a few white outline specks from the page.
- Cue loudness and character are measured, not heard. The knocks are meant to read as hard objects on metal, but that is
  untested.
- Word timing is estimated from loudness, not aligned. A cue could be off by up to ~0.1 s against the actual word.
