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
| A | 0.00–2.96 | “In a nineteenth-century telegraph office,” | Page 2 whole, slow push. The Transmitter's forearm cutout presses the key on W-I-R-E, a spark flashes, and each key-down leaves as an orange dot or dash along the page's lightning bolt. |
| B | 2.96–5.83 | “where the air hums with the click-clack of Morse code,” | Five inserts, one cut on every dah of K-E-Y: hand ECU (p2), the key and bolts on page 5 glowing on each key-down, the bolt with marks riding it (p2), the Transmitter at the key (p5), the machine ECU (p2). |
| C | 5.83–7.88 | “two figures stand over a machine.” | Page 2 wide. The Transmitter pops on “two” with badge 1 in his colour, the Ritualist on “figures” with badge 2, and focus brackets snap round the machine on “machine”. |
| D | 7.88–9.54 | “One is The Transmitter,” | A single on him (p2). His card “THE TRANSMITTER” slams in on his name, on the side he faces. |
| E | 9.54–12.83 | “representing the Transmission View of Communication.” | Page 8's DATA pipe. The arrow (a cutout) moves through the pipe only while the key is down (D-A-T-A), the sender node flashes with each key-down, and the receiver node rings on arrival. The cards “TRANSMISSION VIEW” and “of communication” land on their words. Page 8's “65/100 empty pipe” verdict figure is papered over because it belongs to the Decision. |
| F | 12.83–14.67 | “He wears a conductor's uniform” | Page 1. The camera steps down from cap to uniform, moving only while the key sends S-U-I-T. Brackets mark the uniform on “uniform”. |
| G | 14.67–16.46 | “and holds a stopwatch.” | Page 1 stopwatch close-up. A vector second hand, drawn over the page's own, jumps on each key-down of T-I-M-E. A ring lands on “stopwatch”. |
| H | 16.46–20.29 | “He sees communication as the movement of messages across space” | Page 2. The camera follows the marks from the key, up the bolt and past the “PORK PRICE WIRE” thought, then pulls wide on “across space”. The stream of M-E-S-S-A-G-E crosses the whole office over the reading Ritualist, who does not look up. |
| I | 20.29–22.50 | “for the purpose of control.” | Page 1. He points, the horse on his “SPEED IS EVERYTHING” arrow bounds once per key-down of R-U-L-E, and a “CONTROL” stamp lands on “control”. The last frame is a complete image. |

The **tape** runs across the top of every shot. A paper strip prints every key-down as it happens and decodes each letter under its marks.
The current word is orange. It is the round's one constant graphic device, and with the sound off it shows the rhythm and the words.
House subtitles are on.

## How each native primitive exists in `scene.js`
- **Cutout shape kit.** `KIT` (pieces with page box, pivot and focus) and `piece()`, which draws a piece where it sits on its page with an
  optional pop/rotate. The pieces are the Transmitter body and forearm, the Ritualist, the horse and the DATA arrow, built by `build_assets.py`.
  The stage works in page coordinates through `view()`, `clampCam()` and `toScreen()`.
- **Face direction states.** `FACE` (tx2 +1, rt2 −1, tx1 +1, tx5 +1) and `facing()`. Facing decides which side of a figure its name card lands on (shot D).
  No figure turns in this round.
- **Mouth shapes / phoneme chart.** `MOUTH`, `PHONEME` (voice level → closed/mid/open) and `mouthFor()`. This round has only the narrator,
  so every on-screen mouth stays `closed` by rule. The primitive is defined and called each frame, but no viewer can see it working here: **not exercised visibly**.
- **Expression atlas.** `EXPR`, which records which drawn face each beat uses: stern on p2 (A–D, H), scowling and pointing on p1 (F, G, I), eyes shut at the key on p5 (B).
- **Reusable stage/blocking templates.** `TEMPLATES.wide2`, `.single`, `.insert` and `.track`, which return a camera in page coordinates. Plus the recurring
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
- Figure pages (this project's own): `media/ch27_THE-TRANSMITTER-vs-THE-RITUALIST/` 2.png (office plate, Transmitter, forearm, Ritualist, bolt),
  5.png (B inserts, shown whole), 1.png (uniform, stopwatch, horse, “CONTROL MARKETS”), 8.png (DATA pipe, arrow). Every cut and its prompts,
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

## Evidence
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
- In shot I the stopwatch (still ticking on R-U-L-E) is behind the subtitle box until 21.76 s.
- Mouth/phoneme primitives exist but are not visibly exercised: no on-screen character speaks.
- Word cue times are estimated from the envelope (± about 0.1 s).
- The sounder mix is measured, not listened to.
- The Ritualist does nothing but get counted. That is deliberate for a bell round about the Transmitter, but she is static for 22 s.
