# M-12 R2 "Slab!" · SCION 33 Inverse Kinematics — Contact and Reach Swarm

Supporting swarm: 84 (Pickpocket: object transfer). Treatment: cut. Prompt SHA-1 `a13bb3488f0955c242a2de10a2a69fa946d30bdf`.
Output: `round.mp4`, 1280×720, 24 fps, 1255 frames, H.264 + AAC, 52.29 s, 10.0 MB. One agent played the maker roles in turn
(archivist, cutout surgeon, rig/solver builder, director, sound editor). No critic role was played here: an independent critic reviews afterwards.

## Thesis
The Foreman's argument is that "Slab!" is a lever, not a label. So the word has to *move a body*. Builder B, cut from page 5,
is a paper puppet with a real two-bone IK rig: on "Slab!" his feet step, his knees bend, his hands go to world-space grip points on a real stone,
the stone resists, then he heaves it overhead and marches it to the wall, and it lands on the wall's top course on "Now." The Bishop's world
(a glass museum case, brass plaques reading SLAB, BUILDER B, WALL, FOREMAN) is set up in the first sentence and is broken by the shout:
the case shatters, the labels drop off, and the SLAB plaque slides off the stone the moment it is lifted. Work makes the labels fall off.

**Protected invariants**
- The figures are the page's figures. Builder B is the page-5 builder cut into five cards (torso with upper arm, forearm, thigh, shin, foot); the Foreman is the page-5 Foreman with only his mouth and fist arm moving. Nothing is redrawn.
- Numerical invariants (tested every frame by `probe.mjs`, all PASS on the final rig): planted feet slide 0 px and sink 0 px; knees bend forward only (min lead 19.6 px); leg residual 0 px; hand-on-stone residual 0 px whenever the stone is in contact; analytic and CCD two-bone answers agree within 0.173 px; torso lean stays in [-20.7°, 50.9°] inside the limit [-25°, 100°]; no torso pop above 10°/frame outside paper turns (max 9.98°); carried weight stays over the feet (min COM margin 15.1 px); the stone does not move before the hands reach it nor while it "resists" (0 px).
- Timing invariant: every contact is a cue in `rig.js` (`C`), set from the voice envelope: bend on "bends down" (24.0), grip 24.8, lift on "heaves" (25.2), onto the shoulder 26.6, march on "marches" (27.2), stone lands on the wall 28.93, just before "Now." (28.99).
- Judged only by viewing: whether the lift reads as *weight* (the resist hold, the lowered pelvis, the counter-lean) rather than as a sticker sliding up the screen.

## What is on screen and why
| t (s) | words | what happens |
|---|---|---|
| 0–0.5 | — | complete image: the page-5 yard, the Foreman left, Builder B at rest, the stone stack and the low wall |
| 0.5–7.7 | "My dear Bishop… frozen in glass" | Foreman talks (mouth patch keyed to voice envelope), slow push in |
| 7.75 | "glass" | a glass museum case drops over the stone stack |
| 10.7–12.1 | "museum… little plaque" | brass plaques slam on: SLAB (on the stone), WALL, FOREMAN |
| 14.2 | "over there" | camera pushes to Builder B; the Foreman's fist points |
| 15.6 | "gestures… Builder B" | Foreman gestures; BUILDER B plaque appears on the builder |
| 18.7 | "sharp syllable" | Foreman inhales (lean back) |
| 21.54 | "Slab!" | the page's shout balloon and speed streak fire from his mouth; 21.78 the case shatters, BUILDER B plaque knocked off, shards fall |
| 22.8–24.8 | "Immediately… bends down" | two steps to the stack, crouch, hands reach the stone's grip point |
| 24.8–25.2 | — | the stone resists: hands on, nothing moves, strain |
| 25.2–26.6 | "heaves… onto his shoulder" | lift along a path ground → heave (arms straight) → overhead; SLAB plaque slides off and falls onto the next stone |
| 26.7–28.9 | "marches it to the wall" | paper turn (x-scale through zero), march with planted foot locks, stone overhead |
| 28.93 | (just before "Now.") | stone set on the wall's top course: thud, dust, camera shake |
| 29.3–30.2 | "Now." | hands release, he turns back |
| 30.2–34 | "Where… naming? …definition" | he walks back; the camera holds on him and the plaques lying in the dirt |
| 34.6–36 | "paint a mental image" | a thought cloud (from page 6) rises over him and bursts |
| 36.45 | "threw a lever" | inset (page-5 lever panel) top right, CLANK |
| 39.25 | "label stuck to the rock" | close on the fallen SLAB plaque, an orange ring around it |
| 41–42.5 | "just like this mallet" | the Foreman raises a page-6 mallet and strikes: CLANK |
| 44.0 | "When I shout Slab!" | shout balloon again; Builder B bends to the second stone at once |
| 44.7–47.6 | "…modifying it" | second grip, lift (the SLAB plaque that had fallen onto this stone drops to dust), turn, march, second stone lands on the wall |
| 48.5–52.29 | "mechanism… job to do" | he steps back and faces the Foreman; the wall is one course higher; wide complete image to end |

House subtitles are on. The fallen plaques and glass shards lie in the lower band during the middle of the round; they are decoration, not information.

## How the swarm's native primitives exist in the scene
All solver code is in `rig.js`; `scene.js` only draws `rig.pose(t)`.
- **World-space targets.** Everything is in page-5 pixel space (time base: seconds at 24 fps). Grip targets come from `gripOnCourse(cx, n)` and the stack/wall positions (`STACK_X`, `WALL_X`, `wallTop`); the carried stone's path is `slabs(t, pose)` with `via()` (ground → heave → overhead) and `carryAt(pelvis)`. Camera is separate (`camera()` in `scene.js`).
- **Joint-angle limits.** `LIM` in `makeRig` (lean −25°..100°, elbow, knee); `solveBody()` clamps the lean, lowers the pelvis when a target is out of reach (`reach()`), and the probe asserts the range.
- **Pole vectors.** `poleSide()` picks the elbow/knee branch against a world pole point (pelvis + (f·600, −350) for the arm, hip + (f·400, 150) for knees); `poleRef` in `slabs()` schedules which leg of the lift path sets the branch so the elbow never flips mid-lift. `LEG_POLE`/`ARM_POLE` are read from the drawn page pose.
- **Two-bone IK + residuals.** `ik2()` (analytic, law of cosines) is the solver used; `ccd2()` (numerical CCD, 400 iterations, with branch mirror) is run beside it by `probe.mjs` as a cross-check.
- **Contact states.** Each stone has `state` ∈ rest / resist / bear / carry / place / set / placed and `bound` (in `slabs()`); while bound and not resting, the stone is drawn at the solved hand (`slabsOut` in `pose()`), so it can only move where the hand is. This is the object-transfer (swarm 84) part: stack → hands → wall, with plaque hand-offs (`labelOn`/`fall()` in `scene.js`).
- **Planted-foot locks.** `steps` (per-foot schedule) and `foot(name, t)` return ankle x, lift, pitch and `planted`; planted ankles are fixed targets for the leg IK; the probe measures drift and sink.
- **Counterbalance.** in `pose()`: centre of mass of torso, legs and stone (weighted by `cbW`, how much he bears the stone) is pulled over the midpoint of the feet, with a smooth handover after placement.
- **Residual metrics.** `probe.mjs` runs the rig for all 1255 frames and writes `contacts.json` (65 contact events: plant/lift per foot, grip, lift, place, release), `errors.json` (per-frame residuals) and `errors.svg` (error curves). It exits non-zero on any failure.
- **Paper turns.** `facing(t)` returns facing and a draw scale `fd` that passes through zero (a card being flipped).

## Hard proof passage
21.0–30.5 s ("Slab!" through "Now."), rendered with sound to a scratch file (228 frames) before the round. Sheets at the whole passage, the lift (24.6–26.9) and the placement (28.0–29.8) showed: the shout letters reach the builder; bend, grip, heave and overhead carry read in order; the paper turn reads as a turn; the stone lands on the wall at 28.93 with "Now." right after.
It also showed faults, repaired before the round: the elbow flipped branch halfway up the lift (fixed with the path-leg pole schedule); the torso jumped 94° in one frame at the grip (fixed by moving his footing, lowering the pelvis and limiting lean; now 9.98°); the pelvis jumped at placement when the counterweight dropped out (smooth `cbW` handover); the heave extension constant was wrong (0.965 → 0.999); dust puffs read as flat blobs (now soft radial puffs); the CCD check disagreed by 269 px (rewritten; 0.173 px).

## Sources
- `media/ch12_THE-BISHOP-vs-THE-FOREMAN/5.png`: plate, Builder B (5 cards), stone, Foreman body/mouth/arm, shout balloon, speed streak, SLAB FX, CLANK, lever inset. Cuts with `tools/onyx/cut.py` (SAM 2), provenance and prompts in `assets/assets.json`; `build_assets.py` makes them all.
- `media/ch12_THE-BISHOP-vs-THE-FOREMAN/6.png`: thought cloud, mallet.
- `voice.wav`: synthetic voices (Kokoro-82M), as supplied.
- Sound effects: synthesized in `build_sound.py` from `contacts.json` (steps, thuds, scrape, strain, glass, shatter, whoosh, clank, pop, paper, low air bed), mixed with the voice into `round.wav`. No recordings.
- No archive clips were used; nothing else from outside.

## Substitutions (tools not here)
- Remotion → `tools/onyx/render.mjs` driving `scene.js`; rendered with `--audio round.wav` so the effects mix is muxed (the default is the bare voice).
- Blender / an IK rig → `rig.js` (analytic two-bone IK, CCD check, pole vectors, foot locks, limits) and canvas card transforms (`bone()` in `scene.js`).
- Physics / tracker → closed-form ballistic falls with bounce (`fall()`) for plaques and shards; contact timing from the rig's own schedule.
- Forced alignment → word cues read off the voice envelope's phrase edges and estimated within phrases.
- Sound library → numpy synthesis in `build_sound.py`.
- Interactive constraint scene → not built; the probe's per-frame residuals and `errors.svg` stand in for it.

## Evidence
- 1255 frames, H.264 video + AAC audio, 52.29 s — measured (ffprobe -count_frames on the final file).
- Probe invariants listed above all PASS on the final rig — measured by `probe.mjs` (not a viewing).
- Full-round 24-frame `sheet.jpg` of the final render: every beat in the table present in order, subtitles readable, opening and end are complete images — **watched**.
- Dense sheet 24–28 s (the busiest four seconds: bend, grip, resist, heave, overhead, turn, march) on the final render — **watched**: reads in order, no stray piece; at 26.67 the builder is a thin sliver mid paper-turn (intended).
- Stills of the case drop, plaques, shout, cloud, lever inset, label ring, mallet, second delivery, last frame — **watched** (stills from the scene before the final render; the final render was then checked by sheet).
- Proof passage 21–30.5 s with sound — **watched** as frames, not played.
- Second delivery 44–47.6 frame by frame — **rendered, not watched** beyond the 24-frame sheet.
- Sound: levels measured (voice RMS −21.7 dB, effects −33.9 dB, peaks 0.89 / 0.42) — **not done** as listening.
- Independent critic review — **not done** (reserved for the critic after this file).
- Interactive constraint scene, operator page — **not done**.

## Known gaps
- The plate behind moved figures is filled with tiled shifted copies of the page: visible repeated building patches and tile seams at the top and right of the yard.
- Builder B's idle forearm (when not holding a stone) hangs at an odd angle; the upper arm is part of the torso card, so the shoulder cannot move.
- The stacked stones show a darkened, hand-repaired underside.
- Fallen plaques and glass shards sit in the subtitle band for much of the round (non-essential, but busy).
- The wall is near the right frame edge in the wider shots; the second bend puts his head low and partly behind the stone.
- The lever inset is small at 1280×720.
- The Foreman is one card (no head turn); only mouth and fist arm move.
- Word cues are estimated from the voice envelope; landings may be a few frames off their words.
- Sound was measured, never heard.
- "Onto his shoulder" is played as an overhead carry with the stone on hands and shoulder line, not resting on one shoulder.
- No independent critic has seen it yet; no interactive constraint scene.
