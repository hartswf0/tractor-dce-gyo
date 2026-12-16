# M-20 R2 "The Valentine's seed": run notes

Lead swarm: SCION 48 State Machines (Characters That Can Refuse). Prompt SHA-1 `9bc335f256ac8777ab1ef2eb1e3674c97ba52f88`.
Support: SCION 96 BLA BLA (Gesture and Response Fable). Treatment: **cut**. Output: `round.mp4`, 1280×720, 24 fps, 1164 frames, 48.50 s, H.264 + AAC.
I played every swarm role in turn in this one run: behaviour dramaturg, state graph builder, clip assembler, interaction engineer and model-based tester. No other agents were started. I did not play the independent critic, and this file gives no verdict.

## Thesis and protected invariants

**Thesis.** One whisper changes what Isabella remembers, not what she is told to do. The viewer should see her *hold* that thought before she acts, and refuse the scripted button that would have made her a puppet.

What would make it bland: a whisper that switches on a "party" animation straight away. Also an Isabella who just obeys every prompt on screen.

Protected invariants. Numerical ones are checked by `test_machine.mjs`:
- Every intended state is reachable and the film run ends in SPEAK. GREET and ROUTINE are never entered. *(tested)*
- Choices depend on declared state. With the seed removed (`noSeed`), the same clock beats lead to ROUTINE and never to PLAN. *(tested)*
- Regression against the obedient default: an `obedient` variant runs `greet()` on the same command, and the film's Isabella refuses it, with a reason. *(tested)*
- The reflection lasts at least as long as its action window: it is held 2.37 s, against a 1.9 s minimum, before PLAN may fire. *(tested)*
- Locomotion is continuous: the largest move in one film frame is 9.25 page px (limit 10). *(tested)*
- Each state begins within 0.45 s of the narration word that names it. *(tested; WALK starts 0.18 s late on purpose, as anticipation)*
- Artistic achievement, judged only by viewing: the pause after "She reflects:" should read as thought and not as a frozen frame, and the greet() refusal should read as her choice and not as a glitch.

## What is on screen and why

1. **0–15.3 s, the street (page 4 plate).** The Simulacrum floats at her page position with her orb. The Simulator (cut from page 1) stands in front of the cafe in his one-state loop: the same hop and the same orange flash on his IF-THEN balloon every 1.000 s, with a tick-clunk on each beat. Tom idles at his door.
   - "THE SIMULACRUM" appears as a label on her name. On "She holds no script" the camera pulls back to the Simulator's script balloon.
   - On "Memory Stream" a swirl of 24 time-stamped Smallville log lines spins out of her orb.
   - On "He is boring" the swirl dims and she shakes her head. On "Watch this" the swirl collapses into the orb, she rises, and a pink flash cuts to the room.
2. **15.3–29.1 s, the room (page 3 plate, night tint).** On "She whispers" the orb balloon leaves her hand and arcs into Isabella's ear. Isabella is asleep (status: SLEEP), so she barely moves. The page's "Valentine Party?" balloon blooms on "Valentine's Day party".
   - On "does not write a script", the Simulator's IF-THEN balloon slides in, is stamped with a red X, and falls. The status line reads "script: no edge from SLEEP — ignored".
   - On "Party Mode", a PARTY MODE switch panel appears, stays OFF, is stamped and falls ("no such state").
   - On "plants the seed in the Memory Stream", Isabella's memory stream opens. The Valentine balloon shrinks to a pink seed, the seed drops into the stream's last slot, and it becomes the entry "Feb 13 23:58 I want to throw a Valentine's Day party" (importance 8).
3. **29.1–48.5 s, the street, morning.** Isabella stands grey and dim at her page position, then wakes: colour, a hop, a "!". Her memory stream unrolls above her ("She checks her memory").
   - **REFLECT, the hold:** the seed entry glows, the other entries dim, she tilts toward the stream and even her breathing stops. The Simulacrum's orb pulses far left. On "I want to throw a party" a thought balloon appears.
   - PLAN: a card with "I need decorations" and "I need guests", each line appearing on its words.
   - WALK: dirt footsteps to the cafe. PERCEIVE: a "!" and a dashed attention line to Tom, and Tom leans toward her (NOTICE). The memory stream dims while her eyes are on him.
   - On "She does not run a 'Greet' subroutine", a `▶ RUN greet()` chip comes down from above on puppet strings tied to her shoulders. On "Greet" the strings tug her toward Tom. She leans back (REFUSE), the strings snap on "subroutine", the chip turns to "REFUSED", cracks and falls away.
   - RETRIEVE: every memory card gets a score bar. The winner, "Tom laughed at my joke", turns orange and flies into her head.
   - COMPOSE: a typing balloon while she takes one earned step closer.
   - SPEAK: the page's own "HEY TOM, ARE YOU FREE ON THE 14TH?" balloon pops on "Hey". Tom goes to LISTEN, then CONSIDER, with a "?", because his answer belongs to R3. The last frame is a complete image.

A small status line, top right, gives the machine's state, its reason and Tom's state. I kept it because the narration itself names these states. Its job is to explain the refusals ("no edge from SLEEP", "greet() refused: no memory of Tom retrieved yet"), not to drive the story.

## The native primitives, where they live

- **States**: `STATES` in `machine.js`. There are 13: SLEEP, WAKE, CHECK, REFLECT, PLAN, WALK, PERCEIVE, REFUSE, RETRIEVE, COMPOSE, SPEAK, plus ROUTINE and GREET, which only the tests reach. Each has `minDwell`.
- **Guards**: the `guard(world, ev)` of each entry in `TRANSITIONS`. Examples: REFLECT needs an unreflected memory with importance ≥ 7; SPEAK needs a retrieved memory and a plan that still needs guests.
- **Transitions and priorities**: `TRANSITIONS` (`from`, `on`, `to`, `priority`). For example, `cmd:greet` in PERCEIVE goes to GREET at priority 3 only if `obedient`, otherwise to REFUSE at priority 2. A `cmd:*` with no edge is logged as ignored, which is how the script and PARTY MODE commands bounce off a sleeping agent.
- **Action windows**: `STATES[*].minDwell`. In `simulate()`, an event that arrives inside the window stays pending until the window opens. This is what holds the reflection.
- **Character intentions**: `world.intention` ("throw a party", or "open the cafe" without the seed), set by transition effects and shown in the status line.
- **Persistent world data**: `memoryAtStart()` plus the `mem:insert` event, and `score()` (recency, importance and relevance, each 0..1). The scene draws the stream from `SIM.memory`.
- **Event-based composition**: `eventsFrom(C)` places the world's events on the voice clock from `cues.json` (line index plus offset, read off the voice envelope). `simulate()` replays them at 1/240 s once in `setup()`. `draw()` only looks up `SIM.at(t)`, so the scene stays pure in t.
- **Tom**: `tomState()` cycles IDLE → NOTICE → LISTEN → CONSIDER.
- **Staging in `scene.js`**: `shot1()`, `swirlCards()`, `shotRoom()`, `shotStreet()`, and `status()` for the state line.

## Hard proof passage and what it showed

I built and tested the proof passage first: the street, 29.1–48.5 s. It is the SCION 48 dog test translated: an invitation, a character who can watch, approach or refuse, and a change of circumstances, the retrieved memory, that earns the approach. I built the machine and its tests before any picture (`node test_machine.mjs`, all pass). Then I rendered stills across the passage.

What the stills showed, and what I fixed:
- The plan card sat under the status panel. Moved.
- The memory stream fought the greet() chip for attention. The stream now dims while she is attending to Tom (`attend`).
- The chip at first fell through her face. It now falls away to the left.
- The final balloon ran under the status panel. The end camera and the balloon anchor were moved.
- The status note flashed when REFUSE returned to PERCEIVE. Dimming is now timed from the trace, not from `since`.

After that I built the whole round. Fixes from looking at the whole round:
- The Smallville swirl was tiny and off-screen left. I moved its centre and kept the camera at z 1.1.
- The Valentine balloon was cut by the frame edge.
- The "ISABELLA" label sat in the subtitle band.
- A stray bright row in the room plate.

## Cut-outs, plates, sources

All picture is from the film's own pages, `media/ch20_THE-SIMULATOR-vs-THE-SIMULACRUM/` (this project's own; listed in `assets/assets.json` with prompts, predicted IoU and boxes):
- page 4: `simulacrum.png`, `isabella.png`, `tom.png`, `balloon_heytom.png`; `mask_*.png` are SAM masks used only to paint balloons out of the plate.
- page 1: `simulator.png`, `balloon_ifthen.png`.
- page 3: `w_simulacrum.png`, `w_orb.png`, `w_isabella.png`, `w_valentine.png`.
- `fix_cuts.py`: one hand repair. It cleared the strip of street SAM had kept between Tom's legs.
- `plates.py`: `street.jpg` (page 4, crop x 154..1924, y 268..1264) and `room.jpg` (page 3 panel). Figures, balloons, arrows and name labels are painted out region by region:
  - row bridging, with split columns so the cafe wall edge stays straight;
  - column bridging for arrows lying across posts;
  - TELEA only under Tom, who never leaves his spot;
  - the "LL" of SMALLVILLE, hidden by a balloon tail, re-set glyph by glyph from "SMALL".
- Voices: synthetic (Kokoro-82M), untouched.
- Sound: `sfx.py` synthesizes every effect in numpy, nothing recorded or downloaded, and lists all 106 placements in `sfx_events.json`. `round.wav` is voice plus effects, and the render used `--audio round.wav`.
- No archive clips: forage.py was not used. No WarGames or other film material is in the frame.
- The memory-stream entries name Smallville residents (John and Mei and Eddy Lin, Klaus, Maria, Sam, Carmen, Ayesha, Tom). These names are written for this film after the Generative Agents town, and the log lines are invented.

## Substitutions for tools that were not here

- **No state-chart or behaviour-tree runtime and no game engine.** `machine.js` is a hand-written guarded finite-state machine with priorities and action windows, replayed deterministically.
- **No Remotion.** `scene.js` on the kit's canvas renderer is the declarative compile: cue table → machine → staging.
- **No "interactive runtime" or mobile playtest.** The deliverable is a linear film. "Player" circumstances are the world's events. The counterfactual and obedient runs in `test_machine.mjs` stand in for playtests of different player strategies. `trace.json` holds the decision traces of all three runs.
- **No operator page** was published. The SCION 48 deliverable contract asks for one; this run's brief asks only for files on disk.
- No inpainting model: the plates are rule-based fills (`plates.py`).

## Evidence

Each claim is marked watched, rendered but not watched, measured, or not done.

- round.mp4 has 1164 frames at 1280×720 and 24 fps, with an AAC track of 48.50 s. **Measured** (ffprobe, frames counted).
- The model-based tests pass (20 of 20). **Measured** (`node test_machine.mjs`).
- I looked at the 24-frame `sheet.jpg` of the final render, the dense sheet 39.6–43.6 s of the final render, and a full-size still at 47.5 s of the final render. **Watched**.
- Subtitles are readable, and no face, balloon or memory card sits in the band below y≈590. Only feet and the lower legs are under the subtitle box. **Watched.**
- Actions land on their words. In the dense sheet, the chip comes down during "does not run", the snap and REFUSED arrive on "subroutine", and the score bars arrive on "retrieves". The final balloon is on "Hey" (45.74 s against 45.79 s). **Watched**, plus measured state times.
- No stretch longer than about four seconds without meaningful motion. **Watched** on the 2-second sheet. The quietest stretch is in the room, 18–21 s: Isabella asleep, the name label, slight breathing, then the Valentine balloon.
- No line of the script is skipped: house subtitles carry all six lines. **Watched** on the sheet.
- Cut figures have no halo or holes at screen size. **Watched**, with one exception: the gap between Tom's legs is a hard-edged transparent rectangle. It is under the subtitle box most of the time.
- I listened to round.wav only through its event list. I did not run any listening tool. **Rendered, not watched (not heard).** Event placement is measured, but loudness balance, timbre and how the sound reads were not judged by ear.
- The playback at normal speed was **not done** by me as a viewer. I judged it from contact sheets and stills only.

## Known gaps

- **Plate patches.** Once Isabella walks away (after 37.4 s), her painted-out patch shows as smoothed desert with a straight vertical edge where the cafe wall was mirrored. The open street left of the cafe is visibly smeared at full size. Room-plate smears are mostly under the two women, plus a short streak on the counter.
- **Shot 1 swirl.** It is busy: individual log lines are only partly legible, and lines overlap one another and the Simulator.
- **The Simulacrum on the street is a single rigid cut-out.** She acts with bob, a head-shake rotation and the orb, not with limbs. Isabella's walk is a sprite hop, not a leg cycle.
- **The status line is a diagnostic UI.** SCION 48 warns against that. It stays small and top right, but a critic may judge it as story told by readout.
- **Tom never refuses in this round.** He only notices, listens and considers. The refusal in R2 is Isabella's.
- The falling REFUSED chip passes over Isabella's left shoulder and hair for about 0.3 s.
- The final balloon nearly touches the status panel. The plan card stays faintly visible behind the status line after PLAN.
- The sound has not been heard by anyone.
