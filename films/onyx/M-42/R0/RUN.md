# M-42 R0 "Bell: the grand hall": SCION 86 run

Lead swarm: SCION 86, Songs from the Second Floor: A Tableau That Accumulates Pressure (prompt SHA-1 `60da16d6aeb34a372ed7a7ae3ba4619c6819a509`).
Support: SCION 20, Toon Boom Harmony Production Rig Foundry (rig discipline only). Treatment: board. Output: `round.mp4`, 1280×720, 24 fps, 656 frames, 27.33 s.
I played every role in turn: tableau dramaturg, spatial director, performance/prop coordinator and sound designer. **No independent critic has reviewed this yet.** Acceptance is pending. `CRITIC_BRIEF.md` is for that reviewer.

## Thesis and protected invariants

**Thesis (as applied to this round):** At this dinner the unspoken rule is that the guests keep eating and drinking whatever happens. The Warrior answers every word said about him with force: a set of the shoulders, a grip, a step, two stamps. Each of these jolts the same front table, and that table's wine glass keeps a record of every jolt. The hall goes on obeying its rule while the pressure piles up in one corner. The view stays fixed, and nothing about the camera tells the viewer where to look.

Protected (from the prompt) and how they are held:
- **One continuous view without editorial rescue.** Shot 1 runs from 0 to 20.65 s as one fixed frame: the plate never moves and there is no zoom or cut. The only cut comes "on the line", 3 frames before the Warrior's first word (`cue.cut` = 20.651 s). Shot 2 is the storyboard's own "Shot 2 – close on the Warrior". The board treatment allows a camera move inside a board, and I used one only there.
- **At least two depth planes stay active.** BG: the bow-tie man eats, the woman at the right table drinks, the woman in red eats. MG: the Troublemaker stands and sways, the man at the right table gestures, and the far-right man turns toward the Warrior and then back. FLOOR: the two blocks of divisions. FG: the Warrior and the front-table glass.
- **Every escalating inconvenience comes from the same rule or response.** Each Warrior force event in `score.json` produces a glass jolt 0.04 s later (`score.py`, the `force` loop). Nothing else moves the glass.

## What is on screen and why

- **0–20.65 s, "SHOT 1 — THE GRAND HALL".** The location plate is the hall from page 3. I painted out its speech balloon (that line belongs to R1) by mirroring the hall's near-symmetric back wall. The Warrior is cut from page 6 (bare-headed, in armour, sword in hand) and stands at the left edge of the frame, cropped by the frame and apart from everyone. The Troublemaker (page 3) stands apart in the middle of the room, holding his wine. The pairing "two figures stand apart" is marked with an orange dashed dimension line tagged APART. At "One is The Warrior…" a board tag reads THE WARRIOR / CONFLICT / THESIS vs ANTITHESIS, using the same label language as page 1. On "armor" a glint crosses his pauldron, and on "sword" a glint runs down the blade. On "struggle" he steps toward the hall. On each "force" he stamps. On each "one hundred divisions" a block of 100 small ink rectangles is drawn on the floor, his in his own colour and the opposing block in steel blue. The blocks close in on each side of the Troublemaker, who keeps drinking. By the cut, the glass has crept about 30 px along the table edge and tilts about 15° further than at the start. The opening and closing arrangements differ: the Warrior is about 40 px further in, the glass sits on the brink, and 200 divisions stand on the floor.
- **20.65–27.33 s, "SHOT 2 — CLOSE ON THE WARRIOR".** This is page 2 with its printed balloon words removed. The balloon is lettered word by word with what he actually says, one sentence per voice phrase: "I will conquer this hall." / "I will defeat the host." / "I will impose my order." / "History is written in blood." His jaw moves with the voice envelope. The camera pushes from the whole board to his face, with a sharper push on "impose". From "History…" red rises from the bottom of the board and the word "blood" is set in red. The round ends on that complete image.
- House subtitles are turned off (`subtitles = false`) because the scene shows every spoken word itself. Narration uses the house subtitle style, but the cards are cut on the voice's own phrases (I override `api.chunks` in `setup`). The Warrior's lines are in his balloon.

## How each native primitive exists in `scene.js` / the run

| SCION 86 primitive | Where |
|---|---|
| Fixed camera and depth-plane geometry | `PX, PY, PW, K`, `S(px,py)` (page-3 px to screen, constant for the whole of shot 1). `shot1()` draws plate, then BG, MG, FLOOR, MG figure, FG, in that order. |
| Actor routes and task dependencies | `warriorState()`: his route only ever advances toward the hall (`accrue` of each event's `advance`). The task dependency "warrior force → glass jolt" is built in `score.py`. |
| Foreground/midground/background event schedule | `score.py` writes `score.json` (48 events, each with a `plane`). `ev(who, what)` reads it. The same file drives `sound.py`. |
| Institutional rule stated through action | The BG eating and drinking clocks in `score.py` (bites every 2.4 s and 3.1 s, sips every 4.4 s) never change, whatever the Warrior does. The far-right man turns (`rightman turn`) and turns back to his plate (`back`). |
| Attention-release intervals and competing sound sources | `act()` envelopes with holds and release; `lightDip()` (the lights dip with each jolt). In `sound.py`, far sources are quiet, low-passed and smeared, and near sources are drier and louder. |
| Persistent prop states across the take | `propState()` (the glass position and tilt are the sum of every jolt so far and never go back) and `accrue()`. |

SCION 20 (rig discipline): each puppet is one SAM 2 cut with a pivot given in page pixels (`put()`), and each cut is recorded in `assets/assets.json`. Plates and everything painted out of them are recorded in `assets/plates.json` by `build_assets.py`. No drawing substitutions were used.
Base crew: SCION 47, the shot-2 jaw driven by `api.env('THE WARRIOR', t)`, with the balloon words timed to the voice phrases. SCION 30/29, the SAM 2 box and point cuts (`cut.py`). SCION 31, alpha matting: not used, because no cut has a hair, smoke or glow edge that needed it. SCION 45: draw order puts the Warrior in front of the table and the Troublemaker in front of the divisions. The Warrior has a drop shadow; no figure shows its feet, so no contact shadows. SCION 27: the scene is compiled from `score.json` and `seg.json`. SCION 54: `assets.json` and `plates.json` give page numbers and crops.

## Hard proof passage

Before rendering the round, I rendered 13–21 s on its own (struggle, both stamps, both blocks, the cut) with sound, and looked at a 24-frame sheet plus full-size stills. What it showed, and what I changed:
- The divisions' labels were hidden behind the Troublemaker. I now draw the labels in a second pass above him.
- The left block sat on the tablecloth. I moved it 22 px right and narrowed it.
- From 6 to 11 s little moved. I added a Warrior "set" on "Conflict" (with a small glass tick), two more animated guests (the woman in red eats, the right-table man gestures), and phrase-cut subtitle cards.
- The glass had crept down off the tabletop onto the drape. I cut its vertical creep from 13 px to 3 px, so it now creeps along the edge.
- The balloon lettering was small. I raised it from 40 to 50 px (plate px).

## Sources

- Figure pages (this project's own): `media/ch42_THE-WARRIOR-vs-THE-TROUBLEMAKER/` page 3 (hall plate; Troublemaker, glass, bow-tie man, drinker, woman in red, right-table man, far-right man), page 6 (Warrior), page 2 (Shot 2 board). Crops and boxes are in `assets/assets.json` and `assets/plates.json`.
- Voice: `voice.wav`, synthetic (Kokoro-82M).
- Composed sound, newly made by `sound.py` with numpy synthesis (no recordings): hall murmur bed, far cutlery clinks, far glass tinks, near armour clanks, near glass rattles. Mixed into `round.wav`, which `assemble.py` uses for this round. Every placement is listed in `round_sound.json`.
- No archive clips. Nothing from outside the project.

## Substitutions for tools that were not here

- Remotion: the kit's `scene.js` + `render.mjs` compile the round from `score.json` and `seg.json`, which is the same data-driven idea.
- Toon Boom Harmony rigs: rigid cut-out sprites with page-pixel pivots and per-event envelopes. There are no deformers or drawing substitutions, so the Troublemaker's "sip" is a body lean, not a raised arm.
- A DAW or real sound library: numpy synthesis and placement in `sound.py`.
- Forced word alignment: word cues are fractions of envelope-detected phrases (`score.py` lists the fractions). Phrase and line starts are measured from the envelope.

## Alternate event schedule

`score_alt.json` (`python3 score.py --alt`) is the controlled comparison. It keeps only the three big force beats (step and two stamps), slows the BG eating clocks, and leaves the foreground unchanged otherwise. Its sound was mixed once to check that it runs. Its picture was **not rendered**: the scene reads `score.json` only.

## Evidence

- **watched**: `round.mp4` is 1280×720, 24/1 fps, 656 frames by `ffprobe -count_frames`, with an AAC track from `round.wav`.
- **watched**: `sheet.jpg` (24 frames over the round); a dense sheet over 15.5–19.5 s; exact frames 494, 497, 526, 535, 566, 603, 640, 655. These confirm the cut falls between 20.583 and 20.708 s, that the balloon's first word appears on each phrase start (20.79, 22.25, 23.58, 25.13 s), and that the last frame is a complete image ("History is written in blood.", red rising).
- **watched**: frame 0 is a complete image (hall, both figures, no subtitle yet).
- **watched**: mouth crops at frames 505/507/509 show the jaw dropping on loud voice frames.
- **watched**: the subtitle cards sit in the band below the shot-1 panel (panel bottom y = 593). The front rows of the divisions are at y ≤ 560, above the card.
- **watched**: cut edges at full size in frame 456 (Troublemaker, glass, guests, Warrior). I saw no magenta, halo or hole, and the glass-bowl hole in the Troublemaker cut was filled in `build_assets.py`.
- **rendered, not watched frame by frame**: I checked the motion between sampled frames only on sheets, not by playback.
- **measured, not listened**: round.wav mean −21.4 dB and peak −2.3 dB. The composed bed in pauses is about −40 dB mean. The 15.9–16.2 s window (voice, first stamp and glass rattle together) measures −17.2 dB mean. Nobody has listened to the mix.
- **not done**: independent critic; a render of the alternate schedule; listening to the sound.

## Gaps I know about

- Shot order: the round runs a composed hall tableau (page-3 hall plus page-6 Warrior), then Shot 2. Page 1 (the Shot-1 title board) is not used. Page 3's hall will probably appear again in R1, where its line belongs.
- The Warrior is drawn bare-headed in shot 1 (page 6) and helmeted in shot 2 (page 2). That comes from the boards, but a viewer may notice.
- The rule (the dinner goes on) is shown only as unbroken routine and one guest who turns back. There is no single polite correction like the one in the prompt's waiting-room proof, so a viewer may not read it as a rule.
- The BG motions are small (the figures are 50–110 px tall on screen). The divisions labels are 12 px.
- The inpainted patch behind the Troublemaker is a smear that his small sway never uncovers. The mirrored back wall where the R1 balloon was is a reconstruction.
- Shot 2 leaves the band below the panel empty, because the words are in the balloon.
- The sound is synthetic and has not been heard; its realism is unknown.
