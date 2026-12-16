# M-13 R2 "Clear the green cube" — run record

Lead swarm: SCION 33 Inverse Kinematics — Contact and Reach (prompt SHA-1 a13bb3488f0955c242a2de10a2a69fa946d30bdf).
Supporting ideas used: SCION 48 (state machines: the Golem holds goals as states) and SCION 45 (occlusion: who is in front).
Treatment: cut. Output: `round.mp4`, 1280×720, 24 fps, 935 frames, 38.96 s, H.264 + AAC.
I played every swarm role myself in this one run: contact dramaturg, IK solver builder, support/counterbalance animator,
prop interaction engineer and stability tester. I did not start any other agents. No independent critic has reviewed this
yet; that review comes after this file.

## Thesis and protected invariants

**Thesis.** The Golem's claim that "meaning is a procedure" has to be shown, not stated. The viewer watches one arm try to
reach the red block and get physically refused by the green cube. The arm then turns that refusal into a sub-goal, clears
the cube, and grasps the red block. Every step is a visible contact that changes the next pose. The film would be bland
if the arm floated to keyframed spots and the labels did the arguing.

**Defining passage.** 14.1–20.3 s: the planned path is drawn and the claw comes down on it. The claw hits the green cube
twice (16.01 s and 16.99 s). The cube rocks, the camera jolts and the eye flashes. A red bracket shows the 194 px the arm
could not cover. Then "Problem." The goal card turns BLOCKED.

**Protected invariants.** test_rig.mjs checks all of these numerically on all 935 frames:
1. Bone lengths never drift: |S−E| = 420, |E−H| = 370 page px, tolerance 1e-6.
2. The elbow is always on the pole-vector side, and it never flips during the round.
3. Elbow interior angle stays within [28°, 176°], and torso lean stays within [−13°, +4°].
4. The claw never passes through the green cube while the cube sits on the red block.
5. Reach residual is under 2 px at every grasp and at the set-down. It is above 100 px while the arm is blocked (measured: 194 px).
6. A held block's grip point coincides with the claw's grip point on every frame it is held.
7. Stacking order: grip green < green set on the table < release < grip red < lift red.
8. The analytic two-bone solution agrees with a numerical FABRIK solve on reachable frames (worst difference 0.000 px).

**Artistic achievement judged only by viewing.** Does the strike read as a refusal? Does the clearing read as
the Golem's own idea, before the narrator names it? I cannot judge this myself; it is the critic's call.

## What is on screen and why

Page 3 of the chapter is the whole set: the Scribe holding his torn tree, the floating table, the green cube on the red
block, the pyramid, and the Golem. I painted the arm, torso, blocks, domino plan and caption box out of that page, then
rebuilt the Golem as a puppet on top of it:
- **0–2.4 s.** The Golem is dormant: eye dark, torso slumped back. On "whirs to life" the eye lights, the torso straightens
  and the arm lifts to a ready pose.
- **2.4–9.3 s** (the insult). The arm points at the paper-man, lifts at "tree" and hovers over the untouched stack at
  "moved nothing". The eye's brightness follows the Golem's voice envelope. Paper scraps keep falling from the Scribe's
  torn tree.
- **9.8–18.8 s** (narration). A scan cone sweeps the table. The red block gets a TARGET bracket and the GOAL card appears.
  A path is drawn from the claw down to the red block's grip point. The arm follows the path, strikes the green cube,
  bounces off and strikes again. The path turns red below the contact. The green cube gets an OBSTACLE bracket and an
  obstacle card. The reach residual is shown.
- **19.3–25.2 s.** "Problem." The eye flashes red and the arm withdraws. On "Goal…Obstacle…Sub-goal" the cards answer in
  order. The claw points at the green cube on "Obstacle". A SUB-GOAL card, clear-top(RED BLOCK), is pushed on top of the
  goal card. The goal card goes to WAITING.
- **25.7–33.7 s.**
  - The claw comes down on the green cube and grips it (26.96 s, before the word "grasps").
  - It lifts the cube and carries it in front of the pyramid.
  - It sets the cube on the table (29.22 s): there is a thud, dust and a camera nudge.
  - It releases (29.44 s). The sub-goal turns DONE and is popped.
  - It returns to the red block and grips it (30.81 s). To reach it, the torso leans forward 11.9°.
  - It lifts the red block (31.09 s) and leans back as a counterweight. GOAL turns DONE ✓.
  - On "rest" the eye dims and the arm settles.
- **34.2–38.96 s.** The Golem presents the red block toward the Scribe. A before/after state line appears:
  on(GREEN, RED) → on(GREEN, TABLE) · holding(RED). The last frame is a complete image: both figures, the cube on the
  table, the red block in the claw.

House subtitles are on (scene.js does not set the words).

## The native primitives in the code

- **World-space targets.** `targets(c)` and `targetAt(T, t)` in `rig.js` give the claw grip point in page-3 pixels. Every
  time comes from `cues(seg)`, which reads the line times in seg.json (sentence fractions measured from the voice
  envelope's pauses).
- **Joint-angle limits.** `LIMITS` and `REACH_MAX` in `rig.js`. `ik2()` clamps reach to the elbow limits. `makeRig` clamps
  the lean (`leanFor`).
- **Pole vectors.** `poleFor(S, lean)` puts the pole above and slightly forward of the shoulder, and it turns with the
  torso. `ik2()` puts the elbow on the pole's side. `fabrik()` is the numerical solver that the test compares against.
- **Contact states.** `contactsAt(t)` returns, per frame: claw–green touch (blocked), grip, grip + bear, release;
  claw–red grip, grip + bear; green–red bear; green–table bear; red–table bear / lifted; feet–table planted. The
  transitions are written to `contacts.json`.
- **Planted-foot locks.** `FEET` in `rig.js`. The legs and feet stay in the plate and are never transformed. Only the torso
  rotates, about `PIVOT` (the right end of the waist ring).
- **Residual metrics.** `pose(t).residual` is |asked target − actual claw grip point|. `pose(t).blockedBy` names the
  obstacle. `curves.csv` stores residual, reach, lean, elbow angle, hand position and target for every frame.
- **Counterbalance.** `leanFor()` leans forward only as far as the reach needs (a bisection on lean). `loadAt()` leans back
  while bearing a block, most for the red one. `smoothLean()` lags the lean by 0.25 s so the body has mass.
- **Obstacle constraint.** `constrain()` stops the claw at the green cube's top while the cube is on the red block.
  `strikes` holds the moments of contact, found by sampling the target path.
- **SCION 48 goal stack.** `goalsAt(t)` returns goal, obstacle and sub-goal with their states (planned, active, blocked,
  waiting, done / pushed, active, done / present, cleared). `drawGoals()` in `scene.js` draws them. When the sub-goal is
  pushed, the goal card is pushed down; when the sub-goal is popped, it slides back up.
- **SCION 45 occlusion.** Blocks resting on the table are drawn in base-line order: green on red while stacked, then
  nearest last. The upper arm goes behind the torso. A held block goes between the torso and the claw fingers. Each block
  has a contact shadow that fades as it is lifted.
- **Drawing.** `scene.js`: `camera()`, `block()`, `shadow()`, `outline()`, `label()`, `drawGoals()`. The upper arm is drawn
  from the shoulder to the elbow; the forearm sprite is rotated so its elbow → grip axis matches the IK bone.

## The hard proof passage and what it showed

I built the proof passage first: 14–21 s, rendered alone as `--from 14 --to 21`, with stills at 0.2, 3.3, 12.8, 16.4, 22.5,
27.5, 31.6 and 38.9 s. It showed these problems, which I then fixed:
- At 0.2 s, before the fix, the elbow flipped sides as the arm rose from rest to ready. The first pole pointed up and
  back, so it became collinear with the reach at some point. I moved it up and forward, outside the whole range of reach
  directions in this round. The test now checks that the elbow never flips.
- The residual label read "0 px" during the recoil, because the asked target was then above the cube. It now shows the
  blocked residual from the pressing frame.
- Labels and the TARGET tag sat inside the subtitle band, and the camera put the block bases under a two-line subtitle.
  I moved the labels above the table line and raised the camera's centre.
- In the first strike the claw just sat on the cube and looked like a grasp. I added a bounce and a second strike
  (16.01 s and 16.99 s) and doubled the cube's rocking.
- The upper-arm tube stuck out past the elbow ring. I shortened it at the elbow end.
- Painted plate: there were domino glow ghosts, a yellow smear where the caption box had been, and a dark seam column at
  x = 1240. Fixes:
  - The dark ground is now filled only from dark pixels.
  - The caption area is filled with a mirror of the table's right end, feathered in.
  - The seam column is bridged.

## Sound

`sfx.py` writes `round.wav`: the synthetic voice track plus effects made in code from the rig's own data:
- a servo whine and grind whose loudness and pitch follow the claw's measured speed in `curves.csv`, under strain while
  it bears the red block;
- one strike sound (knock + metal partials + click) for each entry in `contacts.json` → `strikes`;
- latch clicks and a squeal at each grip;
- a wooden thud at the set-down;
- a release click;
- a creak at the red lift;
- a power-up whine and relay click when the Golem wakes;
- a faint sweep during the scan;
- a falling whine at "rest".

Effects are ducked under the voice using seg.json's envelope. I rendered with `--audio round.wav`, so the MP4 carries this
mix. assemble.py also prefers `round.wav` over `voice.wav`. Measured levels in round.mp4: mean −24.8 dB, max −4.0 dB. Effect
peaks are 0.51 at the strike and 0.57 at the thud, against a voice peak of 0.88. **I did not listen to it**: I have no
perceptual judgement of how it sounds.

## Sources

- `media/ch13_THE-SCRIBE-vs-THE-GOLEM/3.png` is the only image source: plate, Golem, arm, both blocks. It is the project's
  own page. The cut records are in `assets/assets.json`, all SAM 2 with their prompts:
  - green.png: box 1305,765,1605,1012
  - red.png: box 1250,955,1655,1292
  - _held.png: box 1600,620,1875,850 (the cube in the claw, used only to remove it from the claw)
  - _arm.png: box 1570,330,2095,710 plus points
  - _golem.png: box 1975,170,2725,1275 plus points
- `assets/parts.json` gives the origin, pivot and grip point of every part in page pixels. `make_assets.py` derives from
  the cuts: torso.png, forearm.png, upperarm.png, red_top.png (the red block's hidden top face, painted in) and plate.jpg.
- Voice: `voice.wav`. It is synthetic speech (Kokoro-82M), not recorded actors.
- I used no archive clips (forage.py was not used) and nothing else from outside. The effects are synthesized.

## Substitutions for tools that were not here

- **Interactive constraint scene / operator page.** Not built. The constraint scene exists as code (`rig.js`), as its
  per-frame test (`test_rig.mjs`), as `contacts.json` (the contact timeline) and as `curves.csv` (error curves). There is
  no mobile operator page and no interactive playback beyond `tools/onyx/stage.html?play=1`.
- **IK solver.** There is no rig package or Blender. I wrote an analytic two-bone solver with a pole vector and limits
  (`ik2`) and cross-checked it against FABRIK (`fabrik`).
- **Physics.** There is no physics engine. Contacts are explicit constraints and scheduled state changes: an obstacle
  clamp, rigid attachment while held, a decaying rock after a strike, a settle after set-down. They are not simulated
  dynamics.
- **Remotion.** Not available. The scene is compiled declaratively from seg.json cues by the house renderer.
- **Sound library.** Not used. Effects are synthesized in numpy (`sfx.py`), because the rights scope forbids outside
  material.

## Evidence

- **watched:**
  - the 24-frame sheet of the final render (`sheet.jpg`);
  - a dense 24-frame sheet over the busiest four seconds, 26.5–30.5 s (grip, carry, set-down, release, return);
  - a dense sheet over 15.5–19.5 s (strikes and "Problem.");
  - a dense sheet over 0–2.4 s (wake);
  - full-size frames at 0.0, 16.05, 16.85, 27.6, 31.2, 33.0 and the last frame.

  What I saw in them:
  - Subtitles are readable, and table and blocks stay above them. A two-line subtitle box comes within a few pixels of
    the red block's base.
  - Every spoken line is on screen.
  - The grip on green comes before "grasps".
  - The set-down lands on "table".
  - Nothing important is behind a subtitle.
  - The first and last frames are complete images.
- **measured:**
  - test_rig.mjs passes on all 935 frames (invariants 1–8 above).
  - Strikes at 16.01 and 16.99 s, blocked residual 194 px.
  - Residual 0.00 px at the green grip, set-down and red grip.
  - Reach at the red grip is 95.6% of the arm length, with the torso leaning 11.9°.
  - Frame count 935, 1280×720, 24 fps, duration 38.958 s, h264 + aac.
  - Audio: mean −24.8 dB, max −4.0 dB.
- **rendered, not watched:** I did not watch the MP4 at normal speed with sound in a player. I judged motion from sheets
  and frames only.
- **not done:**
  - I did not listen to the audio.
  - There is no independent critique yet.
  - There is no mobile operator page.
  - I did not compare against an inspected reference clip.

## Known gaps

- The knees never bend. The feet are planted because the legs are part of the plate, and counterbalance comes from torso
  lean alone. The bar's "knees bend in intended direction" is therefore not shown.
- The claw is one rigid cut: its fingers cannot open or close. A grip reads through contact, the zero-residual label,
  the latch click and the block following the claw.
- The first strike puts the claw's palm on the cube top with its fingers on either side. At a glance this can look like
  a grasp. The refusal relies on the bounce, the second strike, the rocking cube, the red bracket and the sound.
- The upper arm is a stretched section of the forearm tube, so the arm is longer than the page draws it (790 px from
  shoulder to grip). Where the tube meets the elbow ring there is a visible cut-out seam.
- When the torso leans, its waist seam over the pelvis is a rigid overlap, not a bend.
- Painted plate: the table where the blocks stood is a row-wise fill and slightly smoother than the drawn wood. The
  caption-box area is a mirrored copy of the table's right end, with a soft band where it meets the table top.
- Contacts are scheduled, not simulated. The rocking after a strike and the settle after the set-down are designed
  curves.
- The held green cube passes in front of the pyramid while it is carried. That is consistent with its depth, but the
  frame is busy for about 0.5 s.
- 17.0–19.3 s: after the second strike the claw holds above the cube for about 2 s. The labels pulse, but the figure is
  mostly still.
