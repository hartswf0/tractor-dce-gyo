# M-22 · R2 "The live circuit" · SCION 8 Ivan Sutherland — Constraint Sketchpad Swarm (support: SCION 6 John Whitney)

One run, one sitting, one agent playing the swarm's roles in turn: constraint formalist, gesture UI engineer, incremental solver engineer, geometric debugger and direct-manipulation tester. No other agents were started. The independent critic role was not played here; the critic reviews this round after the save.

## Thesis and protected invariants

**Thesis.** The animator moves one thing and everything that depends on it follows. Her hand goes to a slider, the arm and torso solve themselves around that one goal, and the slider drives a live circuit, so every waveform on the board answers the same drag. The sentence "drag a slider and every waveform answers" is built as a real dependency chain, not as separate animations that happen to line up.

**The defining passage** is 36.9–39.0 s ("You can grab a slider and watch the waveform change"). The hand reaches the knob and holds it, then drags it up. The scopes on V, R and C pack in more cycles, the capacitor's trace shrinks, and the marker slides down the transfer curve, all in the same frames.

**What would make it bland:** a board of looping GIF-like waves that do not respond to anything, or an arm that is simply rotated to touch the knob.

**Protected invariants. Each is tested numerically by `probe.mjs` on every stage-3 frame, and all of them pass:**
- **Bone lengths stay exact.** |shoulder−elbow| = L1 = 217.0 px and |elbow−hand| = L2 = 229.8 px (page px). The measured worst error is 1.4e-13 px; the tolerance is 1e-6.
- **The hips stay pinned.** Residual 0.
- **The hand stays on its goal.** The worst residual is 1.1e-13 px against a 0.5 px tolerance. Every stage-3 frame is solvable: 564 of 564.
- **Held-by.** On every frame where she grips, the hand sits on the knob within 0.5 px (139 frames). **Supported-on:** the knob never leaves its track.
- **No teleporting.** The hand and the elbow move at most 14 px per frame. The measured maximum is 12.4 px.
- **Stable under small pointer changes.** Moving the goal 1 px in any of 8 directions moves the elbow at most 8 px. The measured maximum is 2.6 px.
- **Elbow branch.** The elbow stays on the elbow-down side of the shoulder-to-hand line on every frame.
- **Unsolvable goals are reported.** A goal past full reach returns `solvable=false` with a nonzero residual, and the bones stay exact. This is shown in the on-screen dashboard as SOLVED / UNSOLVABLE. The film never reaches an unsolvable state; only the test does.
- **The drag drives the circuit.** Between "slider" and "change", f rises from 0.39 to 1.95 Hz (display rate) and |H| falls from 0.91 to 0.40. The waveform phase is the integral of f, so it never jumps (at most 0.51 rad per frame).

**Artistic achievement, judged only by viewing:** whether the reach, grip and drag read as one person deliberately working an instrument, and whether the board reads as answering her.

## What is on screen and why

1. **0–12.5 s, page 8, the split between the two fighters.** The camera opens on both of them across the lightning split. On "the other side of the screen … stands the Visualizer" it pans to her, and she settles into place. "Geometric Thinking" and "Interactive Graphics" type themselves onto a live neon panel on her side, each on its word. On "glowing tablet" the tablet's glass glows and the camera pushes in. On "lines and shapes dance" the lines on the tablet start moving, and a harmonic figure rises out of it: 48 dots, where dot k turns at k·ω. This is SCION 6 Whitney's idea, and it forms rosettes and dissolves them. A triangle and a hexagon turn inside it.
2. **12.5–22.3 s, the same page.** A hard reframe to the two-shot lands on "You are blind." The page's own "You are blind!" balloon (cut as its own piece) pops, and the Symbolist flinches. On "symbols like R and C and V", R, C and V are stamped onto his scroll in sepia, each on its word, and they stay perfectly still. On "cannot see the behavior", an empty readout with a flat line and a "?" appears under each one. On "a musician reading sheet music", a stave is written and fills with notes. On "never hearing the song", a struck-out speaker and a dead-flat line appear, and the sound bed drops away.
3. **22.3–45.8 s, page 3, the live board.** A hard cut to her at a board. The board shows the same circuit as static sepia symbols: V, R and C in the Symbolist's ink. On "taps her tablet", rings spread from her thumb and a pulse runs along three fibres to the source. On "comes to life", neon runs round the loop, and charges start sloshing back and forth with the AC current. On "static symbols", the sepia letters turn into neon labels. On "each component displays a live graph", the source, the resistor and the capacitor each grow a scope one after another. Each scope is attached to its component by a leader line and shows v (orange) and i (cyan); on "voltage" and "current" the matching trace flares. On "Look.", the solver dashboard appears and the camera pushes in. On "calculate the transfer function", the formula is written on a paper card and struck out. On "You can see it", it is replaced by the transfer curve and a live marker. On "grab a slider", she reaches over and takes the knob. On "watch the waveform change", she drags, dashed "drives" links light up from the knob to every graph, and every trace changes at once. On "spot the glitch", one red ring follows the newest spike on the capacitor's trace. On "looks wrong", the scope border turns red and is labelled GLITCH. On "This is not just a picture", the glitch is gone and she lets go. The round ends on the whole board running live.

The house subtitles stay on. Nothing important was placed below y≈590 on purpose. The tablet hand on stage 3 sits around y 450–580.

## How the swarm's native primitives exist in the code

All of the rig is in `rig.js`, which uses no DOM. `scene.js` draws it, and `probe.mjs` runs the same code headless.
- **Points and lines:** `RIG` (the shoulder, elbow, grip and hip measured on page 3; mouth; tablet-tap point), `TRACK`, `CIRCUIT.nodes/parts/wires`. In `scene.js`, `partPts()`, `loopPath()` and `polyAt()` build the wire geometry from them.
- **Joint hierarchy:** hip (pinned) → torso (lean θ) → shoulder → elbow → hand, in `solvePose()`. In `scene.js`, `puppet()` draws the three sprites `viz3_body / viz3_upper / viz3_fore`. Each is placed with its joint on the solved joint and turned by the solved bone angle minus its drawn angle (`REST`).
- **Equality and contact constraints:** the bone lengths, the hip pin, held-by and supported-on are checked by `residuals()` against the declared `TOL`. `handGoal()` switches the hand's goal to the knob while `grip()` is 1.
- **The constraint graph:** `GRAPH`, a typed relation list (`attached-to`, `held-by`, `supported-on`, `aligned-with`, `drives`). This is the scene-relation vocabulary of §7. The `drives` edges are drawn on screen by `links()`, and the `attached-to` edges are drawn as leaders by `scope()`.
- **Interactive manipulation:** the only hand-written motion is the hand's free goal, `freeGoal()`, and the slider value, `sliderU()`. Everything else is derived from those two: torso lean, elbow, arm sprites, knob position, frequency (`ratioOf()`), phase (`phaseAt()`), every waveform and the transfer marker (`circuitAt()`).
- **The solver:** hierarchical. First a weighted 1-D search for the torso lean (golden section, 40 iterations; it weighs lean cost against a preferred reach), then an analytic two-bone IK on the believable elbow branch. The weighted least-squares alternative from §6 is the lean term. A user-steered alternative was not built.
- **Typed time base:** all cue times come from `wordT()`, which spreads a line's characters over its voiced frames only (voice envelope > 0.06), so pauses are honoured. `plan()` builds every cue from `seg.json`, and no times are typed in by hand. The estimate is good to about ±0.15 s, judged by comparing it with the pauses in the envelope.
- **Residual dashboard:** `hud()` draws the solver's own numbers on every frame: SOLVED/UNSOLVABLE, hand-to-knob distance, both bone lengths, hips, lean and reach.
- **Solver trace and unit tests:** `probe.mjs` writes `trace.json` (one entry per stage-3 frame: goal, S, E, H, θ, reach, solvable flag, residuals) and runs the 12 tests listed above. It exits with code 1 if any test fails.

## The hard proof passage and what it showed

The proof passage was rendered first, before the full round: 36.2–41.8 s, as a separate MP4 that I looked at as a 24-frame sheet. It showed:
- **The reach, grip and drag read correctly.** The hand meets the knob between 37.17 and 37.33 s, and the traces compress from 37.5 to 38.7 s.
- **The arm holds together.** The elbow bends below the shoulder-to-hand line. The shoulder cap and the rolled sleeve hide the joints in every frame I looked at.
- **Three faults:**
  - The glitch spike was too thin to see. It is now wider and taller, and one red ring follows the newest spike.
  - The hand sat right next to the knob before the grab, so the grab was not an event. Its resting place is now at the board's edge, about 120 px away.
  - Before the shoulder cap was added, the cut body kept a sleeve stub. The upper arm now carries a round cap about the shoulder joint, and the body is cut close to the joint.

The tests then caught a real defect: on release, the hand jumped up to **17.4 px per frame** at 43.38 s. That breaks the no-teleport invariant. The return is now slower (1.1 s instead of 0.6 s), and the test passes at 12.4 px per frame.

## Sources (rights state)

- **Figure pages**, this project's own: `media/ch22_THE-SYMBOLIST-vs-THE-VISUALIZER/3.png` gives the Visualizer at the board (cut `viz3.png` plus tablet `tab3.png`, split into `viz3_body/upper/fore.png`) and the plate `plate3.jpg`, with the figure and the bottom balloon painted out. `8.png` gives the Visualizer (`viz8.png`), the Symbolist (`sym8.png`), the "You are blind!" balloon (`blind8.png`, found by flood-fill) and the plate `plate8.jpg`, with the two figures and the balloon painted out. Every cut's page, prompts, box and method are recorded in `assets/assets.json`; the derived parts are built by `build_assets.py`.
- **Script and voices:** this project's script. The voices are **synthetic** (Kokoro-82M).
- **Sound effects:** synthesized by `build_sound.py` with numpy, with no recordings. The circuit's tone is driven by the same per-frame data as the picture (`probe.json`).
- **Archive clips:** none. `forage.py` was not used.
- **Fonts:** Inter, Merriweather and JetBrains Mono, from the kit.
- **Research starting point** (Computer History Museum page on Sketchpad): **not inspected**; there was no web access this run.

## Substitutions for tools that were not here

- Sketchpad's constraint editor and a real solver library were replaced by a small hierarchical solver in `rig.js` (golden-section lean plus analytic two-bone IK). There is no interactive editor UI: the "user" is the authored goal path.
- Remotion was replaced by the kit's `render.mjs`, which uses Chromium canvas and ffmpeg.
- A pointer device or user-steered testing was replaced by the perturbation test in `probe.mjs`: 1 px in 8 directions, on every frame.
- A mobile operator page, a separate 10-second proof film and an accepted checkpoint branch were **not made**. Part C limits this run to one round. The 5.6 s proof render was scratch and was deleted with `tmp/`.

## Evidence

- **watched:** final render, 24-frame sheet (`sheet.jpg`). The board moves in every frame I looked at after 24.8 s, and the page-8 camera and puppets move through the first 22 s.
- **watched:** final render, dense sheet over 36.8–40.8 s. The reach lands at about 37.2 s ("slider" ≈ 37.29). The drag runs from 37.4 to 38.7 s ("watch … change" ≈ 37.75–38.63). The glitch ring appears at about 40.0 s ("glitch" ≈ 40.00).
- **watched:** single frames of an earlier full render at 0, 12.6, 22.4, 32.6, 43.5 and 45.75 s. The first and last frames are complete images. The balloon is up on "You are blind." The static circuit shows at the cut. "Look." gets the dashboard. After that render I changed only the stage-8 live panel, the tag positions and the glitch ending. I checked those changes as still frames at 0.5, 5.5 and 12.9 s rendered from the final `scene.js`, and in the final sheet.
- **watched:** arm close-ups at 22.5, 29.0, 36.9, 37.3, 39.3 and 44.6 s, before the final tweaks to the resting goal. The arm joints held together; there was no gap at the elbow and no stub at the shoulder. Those tweaks were made after these close-ups; in the final dense sheet the arm still looks whole at sheet size.
- **measured:** 1099 frames, 1280×720, 24 fps, 45.79 s (ffprobe). Audio mean −24.3 dB and max −3.8 dB (volumedetect). Voice RMS −21.5 dB against effects RMS −32.0 dB, and the effects are ducked under the voice.
- **measured:** all 12 `probe.mjs` tests pass (numbers above).
- **rendered, not watched:** frames between the sheet samples outside 36.8–40.8 s, at full resolution.
- **not done:** listening to the mix. Only levels were measured, so nothing here says how it sounds. Also not done: viewing at normal speed in a player, any human viewing, and an independent critique (that comes next, by another agent).
- **Subtitles:** checked in the sheets. They are readable on the dark band, and nothing that matters sits under them. On stage 8 a dark gradient hides the page's bottom balloon, which still shows faintly below the subtitle box in pauses.
- **No line was skipped:** lines 4, 5, 6, 7, 8 and 10 all appear as subtitles and each has picture tied to it. Line 9 is not part of this segment.

## Gaps I know about

- **Word cues are estimates.** They are spread over voiced frames to about ±0.15 s. The single letters R, C and V are the least certain.
- **Stage 8 is a cut-out puppet with limited motion.** The fighters sway, breathe, flinch and her jaw moves; there are no limb rigs on page 8. "You are blind." is said with her finger pointing up, not at him.
- **The jaw blocks are approximate.** On the page-3 figure the mouth opening is a few pixels and reads only in close-ups.
- **The inpainted plates are rough.** The smears are covered by the puppets, the board or the live panel. When a puppet leans, a small edge of smear could show at the silhouette; I saw none in the sheets.
- **The current dots move very little.** They slosh by a small amount and can read as static beads.
- **Some board text is small** at 1280×720: the scope titles, the transfer-plot readout and the dashboard rows.
- **The arm's motion range is modest** (the upper arm turns about 7–53° from its drawn angle). The cut arm was drawn almost fully extended, so its reachable poses are close to that.
- **No user-steered solver variant was built,** and there is no live editor. The "interactive manipulation" is authored, not performed live.
- **The SCION operator page, the 10-second proof film and the checkpoint branch were not made** (Part C scope).
