# M-39 R1 "The stick" · SCION 8 Ivan Sutherland — Constraint Sketchpad Swarm (support: SCION 33 Contact and Reach)

One run, one sitting. The swarm's roles (constraint formalist, gesture UI engineer, incremental solver engineer, geometric
debugger, direct-manipulation tester) were all played by this one agent, one after another. No other agents were started. The
independent critic's role was not played: a separate critic reviews this file and the film after this run.

## Thesis and protected invariants

**Thesis.** A machine is a relation. The animator never poses the stick or the tortoise. The animator keys only what the
ducks mean to do (their flight intentions) and switches three relations on, two beaks and one bite on a single beam. A
relaxation solver then works out where the stick and the tortoise have to be, and the flight follows from that.
The way this could have turned out bland: three puppets slid upward together as one group, with the stick glued to them.

**Protected invariants (each one tested numerically in `test_solver.mjs` and shown live on screen in the residual panel):**
- held-by A (stick.A to duck_a.beak), B (stick.B to duck_b.beak), M (stick.M to tortoise.jaw): residual < 1.5 px on every frame once the relation is engaged.
- The stick is rigid: | |AB| − 560 | < 0.5 px on every frame.
- The tortoise's body lengths stay rigid within 0.5 px.
- supported-on, with static friction: the back feet do not slide between the bite and lift-off.
- No hidden teleporting: at each relation switch, no point moves further than it does on the frames either side of it (+3 px).

**What only viewing can judge:** whether the rear-up bite and the dangling lift-off read as a tortoise *hanging on by its
mouth*, and whether you can follow the story with the sound off.

## What is on screen, and why

A cut-paper meadow under page 3's own sky. The tortoise (cut from page 3, basket and all) plods right along a pale back road
while it says *"I am tired of the back roads."* On *"I want to see the country"* it rears its nose up toward the sky.
Two mallards cut from the same page stand to the right, facing it. On *"We can help"* one hops and lifts its wings, and its
bill opens with the voice. On *"hold on"* both ducks lean in. A stick lies in the grass in front of the road from the
first frame.

From *"They find a stick"* the Sketchpad layer comes on. A light-pen crosshair traces the stick as a line with three named
points (A, M, B), tagged `L = 560 rigid`, and a residual panel appears top left. The pen taps A, and the far duck flies over
the tortoise, turns in the air (a paper flip) and dives beak-first onto A. The pen taps B and the near duck does the same.
Each tap draws a dashed proposal. When the beak arrives it locks into an orange ring and the dashboard row lights up.
On *"in their beaks"* the ducks rise and the solved stick comes up out of the grass. The pen taps M. On *"The Tortoise"*
the tortoise rears up about its planted back feet (shown by an orange ground marker), opens its jaw, and on *"bites"* the
jaw closes on M (the panel shows RELAXING for 0.08 s, then SOLVED). On *"They lift off"* the ducks climb. The tortoise's
weight makes them dip, the tortoise swings from nose-up to hanging, its back feet leave the ground at 12.63 s
(the panel switches to `airborne`), and the camera tilts up with them. The round ends on a complete image of the trio in the
air, with the tortoise hanging by its mouth from the middle of the stick.

## How each native primitive exists in the code

- **Constraint graph:** `rig()` in `solver.js` returns `relations`, a data list. Each entry is `held-by`, `rigid`,
  `supported-on`, `behind` or `aligned-with`, and gives the two parties and the time it switches on. The scene vocabulary the
  prompt asks for (attached-to/held-by, supported-on, behind, aligned-with) is that list. Hold height is `aligned-with` the
  jaw's reach: `MH` is computed from the tortoise's own geometry.
- **Points and lines:** the particles `A M B` (stick), `TFb TFf TC TJ` (tortoise back feet, front feet, shell, jaw),
  `duck_aP/duck_ab`, `duck_bP/duck_bb` (body and beak) in `simulate()`. Body key points are measured in each cut's own
  pixels (`BODY`).
- **Joint hierarchy:** the duck is body → beak, a fixed-length bone (orientation is free, with a soft spring toward the
  keyed angle), plus a wing piece hinged at the shoulder (`drawDuck`, `wingAngle`). The tortoise is a rigid body of four
  points anchored at its back feet (`tortoisePose`). Jaws are hinged (`hingeJaw`).
- **Equality and contact constraints:** `dist()` and `pin()` (coincidence with a 0.08 to 0.12 s engagement ramp, so a relation
  closes visibly and never snaps), and `ground()` (supported-on with a static-friction anchor). All are satisfied by
  Sketchpad-style relaxation, `ITER = 40` passes per 240 Hz substep.
- **Interactive manipulation:** there is no live pointer in a rendered film. The manipulation is the scripted light pen
  (`penAt`) that creates each relation on screen, and the solver's `jitter` input, which the tests use as a pointer nudging the
  ducks' targets.
- **Two-bone / reach IK (SCION 33):** `tortoiseReach()` keeps the back feet planted and turns the body to point the jaw at the
  solved M. It allows a bounded shuffle along the ground, and it reports a target as unreachable instead of stretching the body.
- **Typed state, time base, provenance:** canvas pixels at camera 0, y pointing down. The time base is the voice clock (`cues()` builds every cue from
  `seg.lines`; offsets inside the narration were measured on the NARRATOR loudness envelope: "They find a stick" 7.50 to 8.33,
  "The Ducks take the ends in their beaks" 8.62 to 10.38, "The Tortoise bites the middle" 10.75 to 12.08, "They lift off" 12.17 to 12.83).
  `VERSION` marks the solver revision. Provenance of every piece is in `assets/assets.json`.

## Hard proof passage and what it showed

The proof was the three-contact passage, 9.2 to 13.2 s, solved in node before anything was drawn (`tmp/probe.mjs`, since
deleted; it is now `test_solver.mjs`). What it showed, and what was changed because of it:
1. With soft duck heads (K_HEAD 70), the tortoise's weight rotated the ducks' beaks by about 140 px, and M sagged 50 px. The
   heads were stiffened to K_HEAD 1250.
2. Lift-off came at 13.17 s, after the line had ended. The climb keys were reshaped (ease-in to ease-out through a middle key), and lift-off moved to 12.63 s, during "off".
3. The stick-length residual reached 0.56 px at the yank of lift-off (tolerance 0.5). It was fixed by raising relaxation passes from 14 to
   40 (now at most 0.41 px). The tolerance was not loosened.
4. The back feet slid 1.1 px under load. `ground()` was given a static-friction anchor (now 0.000 px).
5. The duck's flip mid-flight moved its beak 161 px in one frame, which failed the teleport test. Flights were re-timed
   evenly by distance on Catmull-Rom paths (worst is now 56 px per frame, during the dive).
Then the full round was rendered, looked at, and repaired: pale cut rims, a stick stub on the tortoise's shell, the
page's wind strokes hanging behind the hills, a visible sky-plate edge, mirrored texture blotches, block jaws that looked like a
bar, a sliver of lower wing thrown by the wing hinge, a gap at the shoulder, and grey fading tags.

## Sources

- Figures: `media/ch39_THE-TORTOISE-vs-THE-DUCK/3.png` (page 3), the project's own page. `tortoise.png` box 1195,655,1750,1010,
  `duck_a.png` box 855,560,1200,840, `duck_b.png` box 1605,370,1970,635, all SAM 2 with negative points on the page's stick
  (`assets/assets.json`), then `fix_cuts.py`.
- Sky: `assets/sky_plate.jpg` is page 3 with the trio, stick, wind strokes and caption painted out (`make_plate.py`).
- Paper grain: a high-passed patch of page 3's own cut-paper cloud. The meadow, hills, road, grass and stick are drawn in code.
- Voice: `voice.wav`, synthetic (Kokoro-82M). Effects: synthesised in `sfx.py` from `events.json`. No recordings.
- No archive clips were used (`forage.py` was not run). Nothing from outside the project.

## Substitutions for tools that were not here

- Remotion (SCION 27) → `tools/onyx/render.mjs` plus this scene module. Casting and timing live in data (`rig()`, `cues()`).
- An interactive constraint editor → the relation list in `rig()` is the editable graph. A live drag UI was not built.
- An IK/physics package → a hand-written position-based relaxation solver (`simulate`) and two-point reach IK.
- Alpha matting (SCION 31) → not needed (no hair, smoke or glow). The SAM edges were eroded and colour-decontaminated instead.
- A mobile operator page, a separate residual-dashboard app, and a 10-second proof film as its own file → not made (Part C scope:
  one round). The residual dashboard is in the frame, the proof is the 9.2 to 13.2 s passage of `round.mp4`, and the solver trace is
  `solver_trace.json`.

## Evidence

- **watched**: the 24-frame `sheet.jpg` and a dense 24-frame sheet over 9.2 to 13.2 s of the final render; full-resolution frames
  0, 20, 125, 152, 200, 232, 274, 300 and 324 of the final `round.mp4`.
- **watched**: subtitles readable on every sheet frame. Feet, beaks, stick and jaw stay above y ≈ 590. The stick at rest is centred at y 582
  with its lower edge near 588, just above the band and well above the subtitle box (box top about 609).
- **watched**: every script line appears as a subtitle (5 of 5). The first and last frames are complete images.
- **watched**: the actions land on their words. The trace is on "find a stick", the grabs land between "ends" and "beaks", the stick rises on
  "beaks", the bite is on "bites", the feet leave on "off". This was checked against `events.json` times and the frames above.
- **measured** (`tests.txt`, all 18 PASS): contact residuals ≤ 0.02 px; |AB| error ≤ 0.41 px; tortoise rigid ≤ 0.014 px;
  0 unsolved frames; no switch jump; 2 px pointer nudges move the stick and tortoise by at most 6.0 px; the unreachable bite is
  reported; pulling the ducks apart is flagged UNSOLVABLE; feet slide 0.000 px; reach elevation 36 to 38°; lift-off at 12.63 s.
- **measured**: `round.mp4` is 1280×720, 24 fps, 325 frames, H.264 with AAC. `assets/` is 604 KB.
- **rendered, not watched**: playback at normal speed (I looked at frames, not the moving film). The rhythm of 0 to 4.5 s
  (only the tortoise walks; the ducks idle) has not been judged in motion.
- **rendered, not listened**: the sound mix. Its timing comes from the cue sheet, but I have not heard it. In `sfx.py`
  the whole mix (voice included) is scaled by 0.968 to avoid clipping; the voice is not otherwise altered.
- **not done**: an independent critique (it comes after this run), any test of a live drag, the operator page.

## Gaps I know about

- The opening 4.5 s is quiet in motion: the tortoise's slow walk, its jaw, and the ducks' idle breathing. It may read as a
  hold. No stretch has nothing moving, but the movement is small.
- The ducks are rigid cut-outs with a hinged wing. They grab the stick by diving almost vertically, because a duck cut-out
  has no neck to bend. This reads as a swoop, not as a duck picking something up.
- While the stick is held, it crosses in front of the near duck's body and over the tortoise's shell (one 2D depth for the stick).
- The far duck's flight and flip (7.9 to 9.2 s) is fast: up to about 56 px per frame for the beak during the dive.
- After lift-off the tortoise swings forward about 40° and the ducks bob. This is physically consistent, but it may look
  loose to some viewers.
- The fading relation tags show as faint pink text with a faint box for about 0.2 s.
- The basket from page 3 rides on the tortoise's back. The page shows it hanging from the stick; here it is only luggage.
