# M-30 R1 "Click" · SCION 1 Terry Gilliam — Comic Cutout Metamorphosis (supported by SCION 57 Moments)

Prompt SHA-1 3f221eb3bb78354c6d49091839168feb1c3b4c42. One sitting, one agent playing archivist, cutout surgeon, comedy
director, mechanics builder and sound editor in turn. No other agents were started. Nobody has acted as independent
critic yet: that review comes after this file.

## Thesis and invariants
**Thesis.** Each click is the same small change: a living cut-out is swapped on the spot for a print of itself (white
border, no shadow, no breath), held for four frames, then thrown onto the wall of prints. The things he flattens get
bigger each time: a family, a fellow tourist walking toward the light, the light itself (the cave mouth), and finally
the photographer, whom the film's own shutter takes on the word "here".
**Defining passage.** The cave mouth becomes a print and leaves a black hole. The cave goes dark because he took "the experience".
**What would make it bland.** Clicks with nothing flattened. Prints that fade in instead of swapping on the frame. A pan across the page.

Protected invariants:
- Numerical: every click and landing falls on a cue taken from the voice (cues.json = script line + offset, measured
  from voice.wav RMS at 20 ms). Click 1 on frame 20 (0.833 s, the "-ck" of "Click."). The family print lands at 1.84 s
  ("have"). Click 2 at 2.917 s ("real"). Click 3 at 3.833 s ("-pro-" of "appropriated"). The light print lands at
  4.54 s ("ex-"). The shutter is shut at 6.458 s ("here"). build/sound.py reads the same file, so sound and picture
  cannot drift apart.
- Numerical: a print is the same canvas from its click to its slot (built once in setup() from the same pose
  functions draw() uses). Nothing in a print is redrawn after its click.
- Artistic, judged only by viewing: the swap reads as a joke and not as a glitch, and the dark after click 3 reads as a consequence.

## What is on screen and why
- **Stage**: page 11 (the cave with the wall of prints round the iris). Its walker is painted out (plate11.jpg). The
  right-hand wall is dimmed with a gradient so the photographer reads in front of it. The page's caption box at the foot
  sinks into a dark floor gradient. Its "THE TOURIST." box is covered with a patch of rock copied from the same page.
- **The photographer**: the trench-coat tourist from page 10 (the page that already shows this round's lines), flipped
  to face left at the cave mouth. He leans in, kicks back on each click, hops on "I have proven" and leans back, chest
  out, on "proven".
- **The family**: the advert family from page 5 ("capture every moment"), posing and bobbing in the light. They are click 1.
- **The walker**: page 11's own back-view tourist. He walks from his place on the page toward the light, and his
  shadow stays where he stood. His thought balloon ("At last, reality! Beyond the shadows!") is left whole on the
  plate, so it now points at his shadow. He is click 2, on "real".
- **The light**: the cave mouth rectangle becomes print 3, with the part of his shadow inside it. A black paper hole is
  left behind and the cave darkens.
- **The end**: on "I was here" a seven-blade iris (the film's camera) closes over everything. Page 10's CLICK
  lettering slams in the black. When the iris opens, the photographer is a print hanging on a red pin where he stood,
  swinging to rest. The last 16 frames hold that image: wall of prints, black hole, shadow, his print.

## Native primitives in scene.js
- Engraved figures / source crops: the cut-outs in `assets/` (SAM 2 via cut.py, alpha repaired by `build/fixcut.py`).
  `rim()` gives each one a thin off-white scissor edge, so the paper boundary looks cut on purpose.
- Pivot / card joints: `poseShooter`, `poseFamily` and `poseWalker` return {x, y, rot, sc} about a foot pivot. The last
  print hangs from its pin and swings (`draw`, the `shut` branch). The iris blades are hinged planes round one centre (`iris`).
- Matte layers: the draw order in `draw()` is plate → `drawShadow` → `hole` → wall prints → `dark` → figures → flying
  prints → `flash` → `clickWord` → `iris` → vignette. Prints already on the wall sit under the dark. The photographer
  dims with it (`drawShooter` brightness filter).
- Substitution objects: `makePrint()` builds each print in `setup()` from the same pose functions at the click time
  (`PRINTS.family/walker/light/self`). `printState()` moves it along its arc from hold to flight to slap.
- Semantic transformation graph: `GRAPH` lists subject → [click cue] → print → [land cue] → wall slot, plus light → hole
  and walker → the shadow left behind (`silhouette()`).
- Held frames and impact sound: `HOLD` = 4 frames after each click. `build/sound.py` puts a shutter, flight swish, paper
  slap, tear, iris ratchet and clunk on the same cues and writes round.wav (voice + effects), which render.mjs encodes.

## Hard proof passage and what it showed
I rendered stills first (0–7.4 s, 12 frames), then the whole round, then looked. The first stills showed every cut-out
at full size, because I had passed `sc` where api.sprite reads `scale`. The iris left the screen open on its shut
frames (aperture 0 drew nothing) and started inside the frame (radius too small for the corners). Both were fixed.
The first plate used Telea inpainting for the thought balloon and the caption box. On the plate it showed as a pale
smear, and the walker's spot showed a ghost. I fixed this as follows:
- the walker's spot is now covered by the shadow he leaves behind (a gag, and it hides the inpainting);
- the balloon stays on the plate, whole (the kit rule: whole or not at all);
- the caption box is a tone-matched rock patch.
On the first full render the photographer melted into the grey iris behind him. I added the paper rim and the
right-wall dimming. I also made the hop and the lean in 4.6–6.2 s bigger, because that stretch held too still.

## Sources (all this project's own pages)
| asset | page | box (page px) | method |
|---|---|---|---|
| tourist.png (photographer) | media/ch30_…/10.png | 157,591–892,1554 | SAM 2 (IoU 0.85), holes filled (fixcut close 9) |
| click.png (CLICK lettering) | 10.png | 910,207–1603,683 | SAM 2 (0.86), two shard fragments excluded |
| family.png | 5.png | 65,270–626,868 | SAM 2 (0.66) + fixcut: holes filled, poster background erased, straight paper edge at row 452 |
| walker.png | 11.png | 422,677–899,1465 | SAM 2 (0.885), holes filled |
| plate11.jpg | 11.png | whole page at 1600 px | build/make_plate.py: walker inpainted (Telea), caption box covered with rock from 400 px right |
All records are in assets/assets.json. No archive clips were used, so forage.py was not run. The voice is synthetic
(Kokoro-82M). All sound effects are synthesized in build/sound.py from noise and sine waves. No outside audio or images were used.

## Substitutions for tools that were not here
- Remotion: the scene is a declarative cue sheet (cues.json + GRAPH) compiled by the kit's render.mjs.
- An animation rig or tracker: pivots, poses and the pin swing are hand-written functions of t.
- Alpha matting: not needed (no hair, smoke or glow edges in these cuts).
- A sound library / DAW: build/sound.py synthesizes and mixes.
- earshot (the listening tool) is not installed here, and I did not install it. The mix was checked by measurement
  only: RMS of effects vs voice in a 120 ms window at each cue, and loudness of the final file.

## Evidence
- **watched** (frames of the final render, 24-frame sheet.jpg plus dense sheets over 0.5–4.5 s, 2.6–6.6 s and 4.4–7.46 s, plus exact frames 16/19/20/21):
  - The first frame is a complete image: family, walker, photographer, cave.
  - The flash and swap happen on frame 20.
  - The family print lands on the wall by 1.84 s.
  - The walker leaves his shadow and is swapped on "real".
  - The light print leaves a black hole, flies to the left wall, and the cave darkens.
  - The hop is at 5.4–5.7 s.
  - The iris is shut at 6.46–6.55 s, and the photographer's print swings on its pin.
  - The last frame is a complete image.
  - Subtitles sit on dark floor with nothing important behind them.
  - Every spoken line appears in the house subtitles.
  - No stretch over about 1.7 s without a meaningful change.
- **measured**:
  - round.mp4 is 179 frames, 7.458 s, with an AAC audio stream.
  - Mean level is -24.6 dB, max -7.6 dB, integrated about -21 LUFS.
  - Effects vs voice at the cues: the effects sit 4–14 dB under the voice at clicks during words. The final clunk was
    lowered from 10 dB over the voice to -24.2 dBFS against the voice's -27.0 in that window.
  - assets/ is 4.1 MB.
- **rendered, not watched at normal speed**: the motion between sampled frames (the flight arcs and the swing were seen only as stills).
- **not done**:
  - nobody has listened to the sound, me included;
  - no independent critic yet;
  - no human viewing;
  - no alternate final beats (the swarm's contract asks for 3);
  - no mobile operator page.

## Gaps I know about
- The family cut has a straight bottom edge and a ragged right shoulder where the red "APPROPRIATION" stamp was erased.
  It reads as a cardboard bust, which may or may not look intentional.
- A faint pale ring of the original walker's light halo may show at the edge of the shadow silhouette.
- The walker's print slot (top centre) and the wall prints dim with the cave after click 3, so the top-centre print is hard to read at phone size.
- At phone size the photographer's print inside its frame may read as "the same man behind glass" more than "he became a print".
- The sound has not been heard. Effect levels were set by measurement only.
- The swarm contract's 3 alternate final beats, the operator page and the method library were not made tonight (Part C
  limits this run to one round). Ideas left unbuilt:
  - the abandoned shadow slips out through the hole;
  - the photographer turns the camera on himself;
  - the print of him lands face-down, white back up.

## Repair (after independent critique)
**What the critic found.** Verdict: repair. The largest gap: from 4.33 s to the last frame, a flat pure-black rectangle
(about x 285-548, y 128-567, luma 1-4) sat where the cave light had been clicked away. It had hard machine edges and no
paper edge or backing, so it read as a render hole and not as a cut page. It was the biggest shape in the final image.
Repair condition: in every frame from 4.33 s to 7.46 s that region must no longer be flat black. Its mean luma should be
clearly above 3, or it should show a deliberate cut-paper treatment. The last frame must read as a complete collage.

**Cause.** I reproduced it in the committed render: the region's mean luma was 3.3 on 64 of the 75 frames after 4.33 s.
The cause was in `hole()`, not in the dark. It modelled the light that was taken as an absence: a fill of `#060607` with
nothing behind the page. The paper edge was a 0.35-alpha stroke drawn before `dark()`, so the 58 % dark overlay
multiplied it down to almost nothing. The matte stack had no layer for what lies behind a cut page. "Clean black"
was the intent, but at that luma it reads as missing pixels, not as scissors.

**What changed (scene.js only; no assets, cues or sound changed).**
- `makeCut()` (built in `setup()`) gives the hole a scissor path. The runs are straight with a deterministic wobble
  (`api.rand(30)`), and the top-right corner is nicked.
- `makeBoard()` (built in `setup()`) makes the card the page is mounted on. It is grey-brown with fibre grain, faint
  ribs, loose fibres and two pencil crop marks.
- `hole()` now shows that card through the cut, with the page's shadow cast along the top and left of the cut and a
  falloff from the room. It still sits under `dark()`, so it darkens with the cave.
- A new `holeEdge()` is drawn after `dark()`. It strokes the cut with the same off-white paper edge the cut-out figures
  carry (`rim()`), so the boundary stays visible in the dark.
- The draw order is now: plate → `drawShadow` → `hole` → wall prints → `dark` → `holeEdge` → figures → fliers → `flash`
  → `clickWord` → `iris` → vignette.
- The photographer's own print (`PRINTS.self`) paints `holeEdge` too, so the print matches the world. Its box does not
  overlap the hole.
- The joke is the same: he took the light, and behind the picture there is only cardboard. Nothing else in the round
  moved. The click cues, prints, shadows, the black CLICK beat at 6.41 s, the red-pinned print and the subtitles are untouched.

**What I saw afterwards.**
- **watched**: stills at 3.90/3.95/4.60/7.44 s; the 24-frame sheet.jpg; a dense sheet from 3.6 to 7.46 s; a crop of
  the hole in the last frame.
  - From the frame after click 3, the cave mouth is a cut-out window onto dark textured card, with a white uneven
    scissor edge. It darkens with the cave, and the last frame reads as a pasted-up collage, not an empty slab.
  - Click 3 still reads: the light print holds over the cut for 4 frames, then flies off left and uncovers the card.
- **measured** (region x 285-548, y 128-567, frames 104-178 of the new round.mp4):
  - mean luma: minimum 19.6, median 35.4, maximum 52.8, against 3.3 before;
  - standard deviation: median 12.0, against 2.9 before;
  - the lowest values are the shutter-black frames at 6.42-6.54 s, which the critic asked to keep;
  - round.mp4 is 179 frames, 7.458 s, 1280×720, H.264 + AAC.
- **sound**: the round is encoded with `--audio round.wav` (voice + effects) as before; mean -24.6 dB, max -7.6 dB,
  same as the reviewed file. My first re-render used the default voice.wav and dropped the effects. I caught that by
  comparing the tracks: correlation with round.wav was 0.975 instead of 0.999. I re-rendered with the effects.
- **not done**:
  - The critic's secondary note is not addressed. The first flash lands at 0.833 s on the "-ck" of "Click.", near the end of the word.
  - Nobody has listened to the sound.

This repair has not been independently re-reviewed.
