# M-12 · DEC "Decision" · SCION 43 Collage Graph Rewriting (Identity Change Swarm)

Round 6 of 6, 9.000 s, 216 frames at 24 fps, board treatment. Output: `round.mp4` (1280×720, H.264, AAC). The presenter's voice is
synthetic (Kokoro-82M). Every sound effect was synthesized in numpy here. One agent (me) played each swarm role in turn: world-grammar
designer, archive forager, transformation dramaturg, geometry/matte compositor and rule verifier. No other agents were started. The
independent critic has not reviewed this yet, and this file gives no verdict.

## Thesis and protected invariants

**Thesis.** The decision is shown as a cause. The Bishop's FAIL loosens his own label. The Foreman's footstep knocks the plaque
"SLAB: A THING" off its stone. It breaks into its noun ("SLAB:") and its predicate ("A THING"). The predicate crumbles. The noun is
retyped from a name, "SLAB:", into a call, "SLAB!", gets a handle and drops into the Foreman's toolbox as a tool. "Slab" is the same
word from start to finish, and what changes is what it does. This is also the film's lead theorem (SCION 55): a word's senses appear as
the actions it takes part in.

**What would make it bland:** a push-in on the verdict page with the scores read out and nothing changing.

**Protected invariants**
- *Numerical (tested in `check.mjs`):* the token SLAB is carried by some graph node (plaque, then head, then tool) in every one of the
  216 frames. Every rewrite fires only when its precondition holds. Area is conserved at the split: head 63,076 px plus tail
  107,134 px equals the plaque's 170,210 px on page 12, and the seven chunks add up to the tail exactly. A negative control (verdict
  moved after the impact) makes the verifier refuse the exit rule.
- *Judged only by viewing:* whether a viewer, with the sound off, follows one cause-and-effect chain: score lands, plaque loosens,
  footfall, falls, breaks, retyped, handle, toolbox. Whether it reads as one chain rather than a set of effects is for the critic.

## What is on screen, and why

| time | page | what happens | why |
|---|---|---|---|
| 0.00–0.50 | 9 whole | the verdict page, complete, before the voice | a complete first image for the hard cut in |
| 0.50 "Decision." | 9 | slow push in; the hooded judge's data rubric glows | the word belongs to the judge |
| 1.28 "The Foreman" → 2.12 "two" | 9 | pan to the Foreman; FOREMAN: 92 dips slightly on "ninety", then punches out on "two" with a light flare | the number lands on the word |
| 2.50 "The Bishop" → 3.32 "five" | 9 | whip-pan to the Bishop; BISHOP: 35 (FAIL) rises on "thirty" and stamps down on "five" (red stamp ring, shake); his rain gets heavier and colder; caption VERDICT "BISHOP 35 FAIL -> his plaques loosen" | the verdict is the precondition of every later rewrite |
| 3.95 cut | 12 | the fallen Bishop beside his stone "SLAB: A THING"; the plaque has a pulsing red dashed outline (the FAIL colour) | carries the precondition across the cut as a visual anchor |
| 4.25 | 12 | the Foreman's stride lands (the cut-out bobs, camera shake, dust at the boot); a ground wave of dust runs from his boot to the stone | the cause, from the actor who wins |
| 4.63 | 12 | the wave reaches the stone; the plaque shudders and comes off, tipping as it falls (RULE EXIT) | exit rule: loose plaque and struck stone |
| 5.01–5.19 | 12 | it lands face up, cracks along the line between "SLAB:" and "A THING"; the crack flashes (RULE SPLIT) | split rule: noun and predicate |
| 5.2–5.8 | 12 | the "A THING" half breaks into seven chunks that scatter and fade to dust; "SLAB:" tips up onto its edge | the predicate leaves the graph |
| 5.86–6.1 | 12 | chips fly off the colon; "!" is typed in the plaque's own carved serif italic (RULE RETYPE "SLAB: -> SLAB!") | a name becomes a command |
| 6.17–6.47 | 12 | a wooden handle flies in from the Foreman's side and drives into it; the head rides up onto it (RULE MERGE) | a word plus use is a tool |
| 6.59–7.11 | 12 | camera pulls back: the Foreman's own "SLAB [hammer]" balloon lights orange; the new tool flies up past him and out of frame | it answers his call |
| 7.11 cut → 7.53 | 11 | it drops from the top into the toolbox, handle first behind the front plank, next to BRAKE / SWITCH / LEVER; clunk, glow burst, dust (RULE ENTER) | enter rule: the tool joins the user's toolbox |
| 7.53–9.00 | 11 | slow push in on the box with the new tool in it; glow breathes; the tool settles | complete last image for the hard cut out |

The rule captions sit top right while the subtitle is up and bottom right after the line ends. They are the graph trace shown in the
film's mono type, so the rewrite can be followed with the sound off. House subtitles stay on. There is one line, and it is shown whole
from 0.50 to 3.80 s.

## Native primitives, and where they live

- **Typed entity graph:** `ENTITIES()` in `graph.js`. It has typed nodes (Actor, Verdict, Stone, Plaque, Handle, Toolbox, and later
  Fragment, Rubble, Command, Tool), each with a page, an anchor or box in page pixels, a source file, motif tags and a rights note.
- **Rewrite rules** (replace, merge, split, enter, exit): `RULES` in `graph.js`. These are `verdict` (replace), `exit`, `split`,
  `rubble` (exit), `retype` (replace), `merge` and `enter`. Each rule has `pre(g)` and `apply(g)`.
- **Semantic motif tags:** the `tags` on each entity (`slab`, `label`, `reference`, `use`, `tool`, `verdict`), plus
  `slabCarrier(g)`, which the invariant test uses.
- **Visual anchors:** the page-pixel coordinates in `assets/assets.json`, `PB` and `QUAD` in `graph.js`, and `JOINT` and `HC` in
  `scene.js`. `camera()` maps page pixels to the screen through one transform (cover scale × zoom), so sprites sit exactly where the
  page drew them.
- **Scene-event contracts:** `events(c)` in `graph.js` gives a time, a visible cause and the rule each event fires. `cues(line)` derives
  every time from the presenter line's own t0/t1 (word onsets are stored as fractions of the line). `graphAt(t, c)` replays the
  contracts and records any precondition violations.
- **Time base and pose/view state:** seconds from the start of the segment at 24 fps. The camera per shot is a centre plus zoom in page
  pixels, set by keyframes (`shot9`, `shot12`, `shot11`). Piece pose is the pivot, rotation and x/y scale (`piece()`, `tool()`).
- **Graph traces:** `trace.json`, written by `check.mjs`, holds the graph after every contract.
- **Rule verifier:** `check.mjs`. Its output is `check.json` (11 tests, all passing).
- **Sound on the contracts:** `sound.py` reads `cues.json`, which `check.mjs` writes from the same `cues()`. The cue log and levels go
  to `sound.json`.

## Hard proof passage, and what it showed

I built the page-12 rewrite (3.95–7.1 s) first and looked at 16 stills of it before building the rest. What it showed, and what I changed:

- The plaque landed at the bottom edge of the frame, half off screen. I shortened the fall and let it drift left.
- The new tool was too small in the toolbox (scale 0.65 of page-12 pixels). I raised it to 0.85.
- The rule captions sat over the Foreman's "SLAB" balloon, which is the very anchor of the call. I moved them to the right, and to the
  bottom once the subtitle has gone.
- The footfall was only a camera shake, and a static Foreman did not read as a step. I cut him out with SAM 2, painted him out of the
  plate and gave him a stride bob that lands on the cause.
- The "call" balloon was out of frame. I reframed the pull-back so the balloon is visible.
- The `→` glyph in the captions renders as JetBrains Mono's arrow ligature. That was kept.

**Rejected alternatives.** These were tried or drafted and not kept:

- The whole plaque turned 90° as a mallet head. The text would have read sideways.
- The red FAILURE tags on page 9 falling off. They are verdict marks, not the Bishop's labels, and would have muddled the cause.
- A "SLAB!" speech-balloon pop in the toolbox. It collided with the page's own BUILD and ACTION balloons.
- A long ease-out stamp from scale 1.35. It cropped "BISHOP" at the top of frame, so the lift was cut to 1.18.

## Sources (source ledger: `assets/assets.json`)

- Page 9 (`media/ch12_THE-BISHOP-vs-THE-FOREMAN/9.png`): `score35.png` and `score92.png` were matted by ink colour (fill grown into
  the black outline). The plate has both scores inpainted, and the sprites cover that patch.
- Page 12: `foreman12.png` comes from SAM 2 hiera-small (a body run plus a hip-rule run, unioned). The plate has him inpainted. The
  plaque pieces (`head.png`, `head_x.png` with the colon chiselled out, `chunk0..6.png`) come from a hand-placed quad split on a
  seeded jagged line. The **recess behind the plaque is invented**: the stone's median colour with mottling and a rim shadow.
- Page 11: the plate as drawn, plus `front11.png`, a hand-placed polygon on the box front used only as the occluder.
- The handle, dust, glows, rain, stamp ring, crack light and captions are drawn in code.
- Voice: Kokoro-82M, synthetic. Effects: numpy synthesis in `sound.py` (sine partials and filtered noise). No recorded or fetched sound.
- No archive clips were used (forage.py was not run), and nothing came from outside the project. All the pages are the project's own.

## Substitutions for tools that were not here

- Remotion → `scene.js` + `render.mjs`, driven by `cues()` from the voice line.
- A graph-rewriting engine → `graph.js` (a plain-JS typed graph, rules with preconditions, event replay).
- A tracker or rig → none was needed. Pieces are placed by page-pixel anchors, and the Foreman's step is a whole-figure bob.
- A compositor or matte tool → OpenCV (colour mattes, Telea inpainting, polygon cuts) and the kit's SAM 2.
- A sound designer or library → `sound.py` synthesis.
- A listening tool → none. Levels were measured only.

## Evidence

- **watched:** `sheet.jpg` (24 frames) of the final render, a dense sheet over 4.0–8.0 s (24 frames) and full-size stills at 6.85 and
  8.99 s of the final scene state. In those I checked these things:
  - The first and last frames are complete images.
  - The subtitle card is readable, and only the page's own "TIME TO REVEAL…" balloon sits behind it.
  - 92 punches on "two" and 35 stamps on "five".
  - No stretch longer than about 1.5 s goes without meaningful motion.
  - The Foreman cut shows no halo, stray piece or hole at full size.
  - The one spoken line is shown whole.
- **watched (earlier render, same page-9 code):** dense sheets 2.0–2.5 s and 3.15–3.65 s around the two numbers. The page-9 code did
  not change after these, but they came from the render before last.
- **measured:** 216 frames, 9.000 s, 1280×720, 24 fps (ffprobe). Mean −23.7 dB and max −5.3 dB (volumedetect). Over the spoken line
  the voice is −20.7 dB RMS and the effects −25.5 dB RMS (`sound.json` and a measurement from an earlier mix pass).
- **structurally verified:** the `check.mjs` tests all pass (preconditions, the SLAB token in all frames, final toolbox contents, rule
  kinds, event order, cause order, area conservation, provenance fields, the negative control, number cues inside the line).
- **rendered, not watched:** the motion between sampled frames at normal speed. I did not view a playback in real time.
- **not done:** listening to the mix. No independent critique yet. No forage (none was needed).

## Gaps I know about

- The mix has not been listened to, only measured. The effects are synthetic and may sound thin or toy-like.
- The new tool is a carved plaque on a handle. Without the rule captions it might read as a sign rather than a tool.
- The Bishop does not react on page 12 (he is part of the plate).
- The Foreman's step is a bob of the whole cut-out, not a leg motion.
- The recess left on the stone is an invented flat panel. It is plausible but plainer than the drawn page.
- During the page-9 pans (about 1.1–1.5 s) the frame top cuts through the page title's letters.
- The 92 punch (+32% scale) and the 35 stamp are modest. On a phone screen they may be lost under the camera move.
- The inpainted plate behind the Foreman is soft. His 30 px walk exposes a thin strip of it at his trailing edge.
