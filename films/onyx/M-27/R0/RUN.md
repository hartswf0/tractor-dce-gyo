# M-27 · R0 “Bell: the telegraph office” — SCION 17 South Park (Repeatable Graphic Grammar) run

Lead swarm: SCION 17 (prompt SHA-1 80fe59045a). Support used: SCION 6 Whitney (motion as a rhythm with a phase). One sitting, one agent
playing the builder roles in turn (style bible, cutout asset design, dialogue/timing, scene templates). No independent critic has
reviewed this yet. That review comes after this file.

## Thesis and protected invariants
**Thesis.** The telegraph key is the editor. Every cut, and everything that moves, happens on a key-down of a Morse word. The viewer
*sees* the click-clack the narrator talks about, and the Transmitter's world comes across as a machine that turns a man's tap into
marks that travel. If the pages were just pushed in slowly under the narration, the round would be bland.

Protected invariants:
- **Numerical (tested).** Each shot starts exactly on the first key-down of its Morse word (`assets/morse.json`: `shots[k].t0 == keys[first of shot k].t0`),
  2 frames before the phrase it illustrates. The phrases come from the voice envelope: 9 phrases, and `build_assets.py` asserts it.
  The B inserts cut on every dah of “KEY”. No Morse word runs past its shot end (asserted). The clicks in `round.wav` sit on the same key-downs.
- **Numerical.** 540 frames, 1280×720, 24 fps, 22.50 s (ffprobe-measured).
- **Judged only by viewing.** The cutting rhythm should feel like the sound of the key: sharp, uneven, dit/dah. The Transmitter should read as
  someone who controls things by tapping.

## What is on screen, and why (shot = phrase, cut on the key)
| shot | time | line | picture |
|---|---|---|---|
| A | 0.00–2.96 | “In a nineteenth-century telegraph office,” | Page 2 whole (the board), a push of at most 6 %. The Transmitter's forearm cutout presses the key on W-I-R-E, a spark flashes, and each key-down leaves as an orange dot or dash along the page's lightning bolt. |
| B | 2.96–5.83 | “where the air hums with the click-clack of Morse code,” | Five inserts, all on page 2, one cut on every dah of K-E-Y: hand ECU, his face lit by the key's flash, the bolt with marks riding it, the bolt's head under the PORK PRICE WIRE thought, the machine ECU. (Before the repair, inserts 2 and 4 were page 5.) |
| C | 5.83–7.88 | “two figures stand over a machine.” | Page 2 wide. The Transmitter pops on “two” with badge 1 in his colour, the Ritualist on “figures” with badge 2, and focus brackets snap round the machine on “machine”. |
| D | 7.88–9.54 | “One is The Transmitter,” | A single on him (p2). His card “THE TRANSMITTER” slams in on his name, on the side he faces. |
| E | 9.54–12.83 | “representing the Transmission View of Communication.” | Page 8's DATA pipe. The arrow (a cutout) moves through the pipe only while the key is down (D-A-T-A), the sender node flashes with each key-down, and the receiver node rings on arrival. The cards “TRANSMISSION VIEW” and “of communication” land on their words. Page 8's “65/100 empty pipe” verdict figure is papered over because it belongs to the Decision. |
| F | 12.83–14.67 | “He wears a conductor's uniform” | Page 2 (repaired; was page 1). The camera steps down the same Transmitter from cap to tunic, moving only while the key sends S-U-I-T. Brackets mark the tunic on “uniform”. |
| G | 14.67–16.46 | “and holds a stopwatch.” | Page 2 (repaired; was page 1). Close on his hanging hand: the kit's stopwatch hangs from his fingers on a fob, swings a little on each key-down, and its hand jumps on each key-down of T-I-M-E. A ring lands on “stopwatch”. |
| H | 16.46–20.29 | “He sees communication as the movement of messages across space” | Page 2. The camera follows the marks from the key, up the bolt and past the “PORK PRICE WIRE” thought, then pulls wide on “across space”. The stream of M-E-S-S-A-G-E crosses the whole office over the reading Ritualist, who does not look up. |
| I | 20.29–22.50 | “for the purpose of control.” | Page 2, the whole board again (repaired; was page 1). The Ritualist's side darkens on the cut, the key sends R-U-L-E, the stopwatch ticks, and on “control” he pops forward and a “CONTROL” stamp lands on the machine. The last frame is the complete board. |

The **tape** runs across the top of every shot. A paper strip prints every key-down as it happens and decodes each letter under its marks.
The current word is orange. It is the round's one constant graphic device, and with the sound off it shows the rhythm and the words.
House subtitles are on.

## How each native primitive exists in `scene.js`
- **Cutout shape kit.** `KIT` (pieces with page box, pivot and focus) and `piece()`, which draws a piece where it sits on its page with an
  optional pop/rotate. The pieces are the Transmitter body and forearm, the Ritualist, her speech bubble (`bub2`), and the DATA arrow, built by
  `build_assets.py`; the stopwatch is a drawn kit prop (`fob()`, `stopwatch()`, `swing()`). `CAST` and `SHOT_PAGE` (added in the repair) say which
  pieces play each character and which page each shot stands on.
  The stage works in page coordinates through `view()`, `clampCam()` and `toScreen()`.
- **Face direction states.** `FACE` (tx2 +1, rt2 −1) and `facing()`. Facing decides which side of a figure its name card lands on (shot D).
  No figure turns in this round.
- **Mouth shapes / phoneme chart.** `MOUTH`, `PHONEME` (voice level → closed/mid/open) and `mouthFor()`. This round has only the narrator,
  so every on-screen mouth stays `closed` by rule. The primitive is defined and called each frame, but no viewer can see it working here: **not exercised visibly**.
- **Expression atlas.** `EXPR`: after the repair the Transmitter has one face, stern (page 2), in every shot; the Ritualist reads, eyes down.
- **Reusable stage/blocking templates.** `TEMPLATES.wide2`, `.board` (added in the repair), `.single`, `.insert` and `.track`, which return a camera in page coordinates. Plus the recurring
  grammar: `office()` (the page 2 rig: plate, figures, tapping forearm, spark, wire traffic), `messages()`, `brackets()`, `badge()`, `card()`, `tape()`, `stopwatch()`.
- **Timing / the Morse clock.** `assets/morse.json`, with `keyDown()`, `press()`, `accum()` and `started()`. `SHOTS` maps shot letter → function, so a
  re-voiced line or a new Morse word is a data change: rerun `build_assets.py` and every cut and motion moves with it.
- **SCION 6 (Whitney).** Motion is quantised by one clock. The stream in `messages()` is a phase train: each mark's position is `v·(t − t_on)` along one path, so dit/dah lengths and gaps show up in space.

## Hard proof passage
The proof was the 2.9–7.9 s passage (the B inserts into C), rendered alone (`--from 2.9 --to 7.9`) with the sounder track and read as a 24-frame
dense sheet before the full round was built. It showed that the inserts really cut on the dahs (2.96, 3.38, 4.08, 4.50, 4.78 s) and that the
tapping forearm reads at ECU. The bolt-glow I first tried in the third insert was a white smear that did not follow the bolt, so it was
replaced by the marks riding the wire. That made the marks a world rule for every page 2 shot.
After the full render, fixes from looking: the message path was rerouted above the Ritualist's head (it ran across her face), the tape type was
enlarged and letters centred under their marks, the horse stays at home and bounds in place (moving it off its spot showed the inpaint and
covered “CONTROL MARKETS”), the badge and brackets were dropped from shot D (they were cut by the frame edge), and shot I was reframed so the horse is whole.

## Sound
`round.wav` = `voice.wav` (synthetic voice, Kokoro-82M) + a synthetic telegraph sounder made in `build_assets.py`: a short bright click on
each key-down and a lower clack on each key-up, at the same key-downs as the picture. Mono 24 kHz, the format `assemble.py` takes as `round.wav`.
The render used `--audio round.wav` (the one deviation from the plain render command). Measured: mean −24.5 dB, max −4.3 dB, sounder RMS
about 20 dB under the voice. **No one has listened to it.** Whether the clicks crowd the narration is unknown.

## Sources
- Figure pages (this project's own): `media/ch27_THE-TRANSMITTER-vs-THE-RITUALIST/` 2.png (office plate, Transmitter, forearm, Ritualist,
  her bubble, bolt) and 8.png (DATA pipe, arrow). Pages 1 and 5 were used before the repair and are not used now. The stopwatch is drawn in code. Every cut and its prompts,
  page box and derivation are in `assets/assets.json`.
- Voice: `voice.wav` (synthetic, Kokoro-82M). Sounder: synthesised in code.
- No archive clips were used, and no feature-film material.

## Substitutions for tools that were not here
- Remotion → `scene.js` on the house `render.mjs` (Playwright/Chromium + ffmpeg). The shot list and Morse clock are data (`morse.json`, `SHOTS`).
- Alpha matting (SCION 31) was not needed: there is no hair, smoke or glow edge on a moving cut. The Ritualist's hair is cut by SAM 2 and never moves.
- Occlusion (SCION 45): layer order is fixed in `office()` (plate < Ritualist < Transmitter < forearm < spark < marks). There are no contact shadows, because nothing that moves touches the ground.
- Viseme rig (SCION 47): there is no on-screen speaker in this round, so mouths are held closed by rule. The voice envelope drives the phrase cuts instead.
- The forearm split, hole filling and plates are my own code (`build_assets.py`: polygon ∩ SAM mask, cv2 TELEA inpaint at full page resolution).
- Word times inside phrases (`WORD` in `setup`) are read off the loudness envelope, not forced-aligned.

## Evidence (R0 as first made; the repair's own evidence is in the Repair section)
- **watched**: 24-frame sheet of the final render (`sheet.jpg`); dense sheets 2.9–6.9 s and 18.4–22.5 s; full-size frames at 3.1, 6.5, 19.7 and 22.45 s
  (an earlier build, same shots). Subtitles are readable everywhere. The faces, the key hand, the cards and the marks are above the subtitle band,
  except the page 1 stopwatch in shot I, which is behind the subtitle until 21.76 s. Both spoken lines are on screen throughout.
  No stretch longer than about 1.3 s goes without a key-driven change.
  First frame (page 2 whole) and last frame (Transmitter + CONTROL) are complete images.
- **watched**: the cuts land on the key: B's inserts change on the dahs, C's badges arrive on “two” and “figures”, D's card on “Transmitter”, E's label on “Transmission”, I's stamp on “control”.
- **measured**: 540 frames, 1280×720, 24/1, h264 + aac, 22.500 s; audio mean −24.5 dB.
- **structurally verified**: 9 phrases from the envelope; every Morse word fits its shot; assets/ 6.2 MB.
- **rendered, not watched**: frames between the sheet samples at normal speed, i.e. the motion as continuous playback.
- **not done**: listening to the mix; an independent critic's viewing; a human viewing.

## Known gaps
- At ECU (B insert 1, 2.96–3.38 s) the forearm cutout carries a small dark smudge and a fleck of the machine's cyan between thumb and fingers, and the inpainted plate shows faintly under the hand while it is pressed.
- The house subtitle chunker splits “click-clack of / Morse code” across two cards, and the long final sentence stays on one card from 16.5 s to 21.8 s.
- (Fixed by the repair: shot I no longer uses the page 1 stopwatch.)
- Mouth/phoneme primitives exist but are not visibly exercised: no on-screen character speaks.
- Word cue times are estimated from the envelope (± about 0.1 s).
- The sounder mix is measured, not listened to.
- The Ritualist does nothing but get counted. That is deliberate for a bell round about the Transmitter, but she is static for 22 s.

## Repair

**What the critic found.** Verdict *repair*. Largest gap: the recurring assets were not consistent. The Transmitter was four different men:
the page 2 figure on the board, a bare-headed man in a blue suit (3.4–4.1 s, page 5), a blue-suited man with another cap (4.5–4.8 s, page 5),
and a square-jawed conductor with the stopwatch (12.8 s to the end, page 1). The stopwatch the narration names was only on that substitute.
Second defect: on every full-board frame (0.5–2.9, 5.9–7.9, 19.1–20.3 s) the subtitle box hid the last lines of the Ritualist's bubble.
Repair condition: at 3.6, 4.6, 13.0, 15.0, 21.2 and 22.45 s the Transmitter is the figure of 0.0 s, holding the stopwatch if he needs one;
at 1.2, 6.5 and 19.5 s no part of the bubble text is behind the subtitle box.

**The cause.** The shot list picked its pictures *by page*: when a line needed a prop or a pose that page 2 does not draw (a stopwatch, a
pointing arm, a close view of a key), the scene cut to whichever page drew it. Pages 1 and 5 each draw their own Transmitter, so every such
cut swapped the man. Nothing in the kit tied a character to one puppet, so the swaps went through unnoticed. The subtitle defect had its own cause:
page 2 puts the Ritualist's last two lines at page y ≈ 1300–1435, which is inside the subtitle band whenever the page is shown whole,
and the board shots also pushed in toward the bottom.

**What changed.**
- `scene.js`: a cast rule. `CAST` names the pieces that play each character (the Transmitter is only `tx2` + `arm2` + the stopwatch), `SHOT_PAGE`
  names each shot's page, and `setup()` throws if a shot stands on any page but 2 (figures) or 8 (the diagram, no figure). Pages 1 and 5 are gone.
- The stopwatch became a kit prop of the page 2 figure: `fob()`, `stopwatch()`, `swing()`, `watchCentre()`. It hangs from his own hanging hand on a fob
  that runs up behind his fingers, in every page 2 shot including the first frame, swings a little on each key-down (one damped swing per key,
  summed), and its hand jumps on the key-downs of T-I-M-E and R-U-L-E.
- Shots re-staged on page 2 with the same puppet: B inserts 2 and 4 (his face lit by the key flash; the bolt's head under the thought cloud),
  F (tilt down the same man, brackets on the tunic), G (close on his hand and the stopwatch), I (back to the whole board; her side darkens on the cut;
  CONTROL lands on the machine on “control”; he pops forward).
- `build_assets.py`: the Ritualist's bubble is lifted out of page 2 as its own piece (`assets/bub2.png`, flood fill of its white inside, holes filled, grown
  15 px over its outline), drawn 210 page px higher, and its old place is painted out of the plate. The script asserts the lifted text ends above y 1240.
  `morse.json` and `round.wav` came out byte-identical to the first build (md5 checked), so all cut times and clicks are unchanged.
- `TEMPLATES.board(z, cx)`: the board framing works out the camera height that keeps the Transmitter's top line under the tape (screen y ≥ 64) and the
  Ritualist's last line above the subtitle box (screen y ≤ 565), and throws if a push cannot do both. That allows at most ~6 % push, so shot A's push was cut
  from 16 % to 6 %, shot C uses it, H's pull-wide lands on it, and I holds it. In H the camera now waits high over the bubble and pulls wide fast on “across”.
- Removed `assets/horse1.png` and `assets/p1_plate.jpg` (no longer used); assets/ is 5.9 MB.

**What I saw afterwards** (all **watched**, in the final `round.mp4`): full-size frames at 0, 1.2, 3.6, 4.6, 6.5, 13.0, 15.0, 19.5, 21.2 and 22.45 s,
the 24-frame `sheet.jpg`, and dense 24-frame sheets over 2.9–5.9 s (B), 12.8–16.5 s (F, G), 16.4–20.4 s (H) and 18.5–22.5 s (H into I).
- Every frame with the Transmitter in it shows the page 2 man: grey tunic, peaked cap, same face. 3.6 s is his face ECU, 13.0 s his cap and face,
  15.0 s his hand with the stopwatch, 21.2 and 22.45 s the board with him at the key and the stopwatch in his hand. 4.6 s is the bolt insert and has no figure in it.
- At 1.2, 6.5 and 19.5 s the Ritualist’s bubble ends with “at all.” clear above the subtitle box (by eye, about 35 px at 1.2 s with the two-line card, more with one line); at 0.0 s and on the last frame (no subtitle) both bubbles are whole.
- The last frame (22.45 s) is the complete board with CONTROL on the machine; the top bubble is clear of the tape.
- Kept: the board opening and return, the dashes riding the bolt from the sparking key, the tape, the cuts on the same key-downs (morse.json unchanged),
  the word-timed tags and the DATA pipe (shots D and E untouched).
- **measured**: 540 frames, 1280×720, 24 fps, 22.500 s, h264 + aac (ffprobe).
- Still visible, not fixed: in shot H (17.0–18.4 s) the camera follows the marks up the bolt and the Ritualist's bubble sits cut at the frame's right edge,
  partly in the subtitle band, as in the first version; during the fast pull-wide at ~19.2 s its last lines pass behind the box for a frame or two. In shot D
  her bubble is cut by the right edge. The page 2 plate shows a faintly smoother patch where the bubble used to be (below it, 1350–1550 page px).
  The stopwatch is drawn in code, not cut from a page; it is flat and inked like the page but crisper than the upscaled page art in shot G.
- **not done**: listening to the mix; an independent re-review.

This repair has not been independently re-reviewed.
