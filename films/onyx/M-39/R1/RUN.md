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
- (Repaired after critique, see Repair below.) While the stick is held, it crossed in front of the near duck's body and over the tortoise's shell.
- The far duck's flight and flip (7.9 to 9.2 s) is fast: up to about 56 px per frame for the beak during the dive.
- After lift-off the tortoise swings forward about 40° and the ducks bob. This is physically consistent, but it may look
  loose to some viewers.
- The fading relation tags show as faint pink text with a faint box for about 0.2 s.
- The basket from page 3 rides on the tortoise's back. The page shows it hanging from the stick; here it is only luggage.

## Repair

**What the critic found.** The largest gap: from about 9.9 s to 12.6 s the right-hand duck (B) faced outward with its beak
on the right end, so the stick was drawn running back through its breast and wing. It looked skewered in the middle of the frame
while the panel said B was held at 0.00 px. A smaller case: at 9.9 to 10.1 s the rising stick was drawn across the tortoise's
legs, basket and shell. The repair condition: from 9.5 s on, the stick never drawn over duck B's body or wing, and at 9.9 to
10.1 s not over the tortoise's legs, basket or shell, with the panel, residuals and timing kept.

**The cause.** Two things in the rig, not in the pixels.
1. Facing. `rig()` in `solver.js` gave duck B the same holding pose as duck A: facing right (`f = +1`), grab and hold angles
   `+grabTh`/`+holdTh`, so its body was placed by `bodyFrom()` to the LEFT of its beak, which is along the beam. Duck A holds
   the left end, so facing right puts its body outboard; duck B holds the right end, so the same pose puts its body inboard, on
   the beam. The point contact was met; the body it hangs from was on the wrong side. The solver also hard-coded facing +1 in
   the head spring (`beakFrom(..., kk.th, 1)`), and `scene.js` read the solved bone back assuming facing +1, so a left-facing
   holder could not have worked even if keyed.
2. Depth. The stick had one fixed depth: `draw()` always painted it last, in front of everything, while the relation list
   said the opposite (`Tb: tortoise behind stick`). Nothing in the graph described the depth the beam actually has once the
   ducks lift it into their lanes.

**What changed.**
- `solver.js` `rig()`: duck B holds with facing `-1` from the hop onward and with duck A's angles negated
  (`bodyFrom('duck_b', B0, -grabTh, -1)`, `bodyFrom('duck_b', BH, -holdTh, -1)`, climb `-climbTh`), so its beak points back along
  the beam and its body sits outboard of B. It no longer flips in the air (it already faced left standing); its hop key is
  now `[flyB + .25, [918, 452, -30 deg]]`, which keeps the dive smooth (worst beak speed at a relation switch 24.9 px against
  43.2 px with the first try of this repair; the teleport test failed at ratio 1.00 on that try and passes at 0.87 now).
- `solver.js` `simulate()`: the head spring uses the keyed facing (`beakFrom(..., kk.th, kk.f < 0 ? -1 : 1)`).
- `scene.js` `duck()` and `feetYOf()`: the solved body-to-beak bone is read back in the duck's own facing.
- The depth relation is now data: `{ id: 'Sb', rel: 'behind', a: 'stick', b: ['duck_a', 'tortoise', 'duck_b'] }` replaces
  `Tb`. `draw()` reads it and paints the stick before the three bodies, so only the beaks and the jaw close over it. At rest
  the stick lies in the grass below the tortoise's feet, so the order does not show until it rises.
- Uncovered by the repair, fixed in the same pass: with the stick no longer covering duck B, its wing hinge showed a flat brown
  "back" shape running past the paper's edge and a thin pale sliver of neck edge carried by the wing. The back fill is now
  pre-cut in `setup()` (`backCut`: the wing polygon ∩ the back ellipses, keeping the cut's own alpha), duck B's back ellipse is
  tilted along its wing root (`BODY.duck_b.back`, a 5th value is the tilt), and its wing polygon's neck side was moved 7 to 18
  px off the neck.
- `VERSION` is `r1-solver-4`. `test_solver.mjs` re-run: all 18 PASS (`tests.txt`); `events.json`, `solver_trace.json` and
  `round.wav` (`sfx.py`) re-made from it; `round.mp4` re-rendered with `--audio round.wav`. The cue times are unchanged
  (grabs 9.24 and 9.36 s, bite 11.36 s, lift-off 12.63 s; stick-up 9.69 s instead of 9.70 s).

**What I saw afterwards** (watched: stills at 0, 7.5, 9.25, 9.5, 9.92, 10.0, 10.08, 11.0, 12.6, 13.0 s from the renderer;
frames 9.96, 10.04 and 11.33 s pulled from the new `round.mp4`; a crop grid of duck B at 5.3, 9.6, 10.5, 11.0, 12.0, 12.6,
13.0 and 13.4 s; the new 24-frame `sheet.jpg`; a dense 24-frame sheet over 9.4 to 13.54 s):
- From 9.5 s to the end duck B faces left, toward the beam; the stick leaves its beak to the left, away from its body, and is
  painted behind it. Nothing of the stick lies over duck B's body or wing in any of those frames.
- At 9.92 to 10.08 s the wooden stick passes behind the tortoise: it is hidden behind the legs, basket and shell and shows on
  either side. From the bite on it passes behind the head and comes out of the front of the jaw, which reads as held in the
  mouth; after lift-off the tortoise hangs below it as before.
- The panel, residuals (A, B, M 0.00 px once held; |AB| at most 0.43 px), the timing and the ending are unchanged to the eye.
- Still there: the orange Sketchpad trace of the line A–M–B is a diagram layer and is still drawn on top of everything, so at
  9.9 to 10.3 s a thin orange line (not the stick) crosses the tortoise's shell and head; it fades to 45 % at 10.35 s.
  Duck B's lowered wing still shows a few sharp cut corners at its lower edge on downstrokes.
- `round.mp4`: 1280×720, 24 fps, 325 frames (counted with ffprobe), H.264 + AAC.
- Not done: watching at normal speed, listening to the new mix.

This repair has not been independently re-reviewed.

