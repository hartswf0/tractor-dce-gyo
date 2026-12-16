# M-24 R0 “Bell: the temple courtyard” · SCION 76 Sacred — Distributed Witness, Local Ritual Logic

Round 0 of 6 of THE FUNCTIONALIST vs THE SYMBOLIST. Treatment: **board** (pages held whole or moved through, cut on the
narration's phrase breaks). Supporting swarm: SCION 44 Multiplane Parallax, used only where a layer could be lifted cleanly.
Output: `round.mp4`, 1280×720, 24 fps, **508 frames** (21.167 s), H.264 + the voice track, house subtitles on.
Prompt SHA-1 `290a765622924209db8c38eed6f986e5ae7b5a4b` (checked against BRIEF.md).

## Thesis and protected invariants

**Thesis (the theorem, cut down to this round):** a rite with its own local order — courtyard and torches, the bells, the
performance — is shown first as a place, and only then through the two outsiders who watch it from its edges; the round ends
inside one of them, the Functionalist, whose instruments (clipboard, stopwatch, grid) are laid over a crowd that was there first.

Protected conditions, as I applied them here:
1. **Local order of the rite stays intact on screen**: gathering (torches) → call (bells, gamelan) → performance. `RITE` in
   `scene.js` lists the phases with their cue words; `setup()` throws if the cue times ever run out of that order.
2. **Witnesses stay situated, at the edge**: the two observers are only ever shown at the two edges of the page-2 panel with the
   performance between them, and the Functionalist is framed at the left of page 5 with the crowd and his grid filling the centre;
   the Symbolist stays at the right edge, dimmed, because the line is not about him yet.
3. **No substituted explanation**: the round adds no music and no sound of its own (the voice track is the only audio); the bells
   and gamelan are the page's own drawings; the only words added on screen are labels (place, page, observer, the three names the
   narration speaks). The balloons are the page's own and appear on the words that say the same thing.
4. **No synthetic stand-in passed off as record**: everything in frame is the chapter's own drawn pages; the voice is synthetic
   (Kokoro-82M) and is called synthetic here.

The attractive-but-empty result to avoid: a slow push on a pretty page with "spiritual" glow over it. Every light effect is tied
to a word (glare/torches, clang, gamelan, performance, Functionalist, clipboard, stopwatch, sees, mechanism).

## What is on screen and why (times from the render)

| time | page | what moves | on which word |
|---|---|---|---|
| 0.00–4.07 | p.4 whole → push to the gate and torches | five drawn torch flames breathe (noise), then flare; a warm wash flickers on the crowd; `BALI · TEMPLE COURTYARD · NIGHT` | flare on “glare … torches” (≈2.95–3.4 s); label on “Bali” |
| 4.07–8.10 | p.2 bottom panel: bells close, then pull out to the whole panel, letterboxed on near-black | three cut bells swing on their crowns; CLANG! (cut) arrives and punches; the drawn gong and kettle gongs shimmer; camera pulls out; `OBSERVER 1 · left edge`, `OBSERVER 2 · right edge`; the spark at the dancer's kris flares; `THE PERFORMANCE` | swing + CLANG on “clang” (4.45), second strike on “bells” (5.45), shimmer on “gamelan”, tags on “observers”, flare on “performance” (7.3) |
| 8.10–21.17 | p.5: the Functionalist, his side of the court | light runs across his glasses; `OBSERVER 1 · THE FUNCTIONALIST` then *representing* Durkheim / Malinowski / Radcliffe-Brown, each card on its name; camera down to his hands: the clipboard outline lights and a reading line runs down it; the stopwatch's drawn hand is painted over and a hand ticks round 4×/s from then on; camera out to the whole of his side; his drawn grid is lit by a sweep outward; his three balloons, unlit until then, light up | glint on “Functionalist” (8.85), cards on 10.45 / 11.2 / 12.2, clipboard 14.3, stopwatch 15.05, sweep on “sees” (16.3) and “mechanism” (18.6), SOCIAL COHESION on “social glue” (17.35), MAINTAIN ORDER on “maintaining order” (19.4), HIERARCHY REINFORCEMENT in the silence after the line (20.59) |

Begins on page 4 whole (complete image) and ends on page 5 with all three balloons lit (complete image), for hard cuts.

## The swarm's native primitives, and where they are in `scene.js`

- **Contributor-and-location briefs with access limits** → `BRIEFS` (one per page: place, which witness, what part of the page is
  used and what is left as page art). The place label and the page tag on screen (`tag()`, `source()`) come from it.
- **Locally described ritual phases** → `RITE` (gathering / call / performance, each with its cue word) and the order check in `setup()`.
- **Participant terminology and translated speech intervals** → there is no participant speech in this round (narration only, and
  no translation). The terms that are kept are the page's own (“SOCIAL COHESION”, “MAINTAIN ORDER”, “HIERARCHY REINFORCEMENT”),
  shown in the Functionalist's own balloons, on the words that say them. Not otherwise exercised.
- **Permitted camera positions and restricted intervals** → `cam()` (a 16:9 window on a page, clamped to the page or clipped to a
  panel with `drawPage(…, clip)`); the windows used are the keyframe lists in `court()`, `bellsShot()`, `functionalist()`. Page 2 is
  only ever shown inside its bottom panel (`PANEL2`); the top panels of page 2 (later rounds' close-ups) are never shown.
- **Continuous action-and-sound units** → `CUE_FRAC` → `C` (each cue word as a fraction of its spoken line, measured on the
  NARRATOR loudness envelope in seg.json, recomputed from `api.seg.lines` in `setup()`); the shot cuts `C.cut1`, `C.cut2` sit in
  the voice's own pauses (after “torches”, between the two lines).
- **Editorial bridges marked as comparison rather than causation** → the two cuts are between pages and each new page carries
  its page tag (`source()`: “M-24 · page 4 / page 2, bottom panel / page 5”); the chain OBSERVER 1 (p.2 panel) → OBSERVER 1 · THE
  FUNCTIONALIST (p.5) says it is the same witness, not that one page causes the other. This is thin; see gaps.
- **SCION 44 multiplane** → `cutAt()` places a cut-out back at its own page coordinates and turns/scales it about a page-pixel
  pivot over a painted-out plate (`patchAt()`): the bells (`bells[]`, pivots on their crowns) and CLANG! over `plate2_bells.jpg`;
  the balloons over themselves. The grid is a light layer (`grid5.png` + the offscreen `gridCan`), lighting only strokes already drawn.
- Base crew: SAM 2 cuts (`tools/onyx/cut.py`, every record in `assets/assets.json`); voice as clock (`C`); provenance (page tags,
  `assets/derived.json`).

## Hard proof passage, and what it showed

Proof first, as stills: 18 stills across the round (0–21.1 s) before the full render. What it showed, and what changed:
- The push on page 4 went to the masks and lost the torches; retargeted to the gate (window centre 1000,470, width 1900) and the
  torch glow was made about twice as strong, so the flare reads on “glare of torches”.
- The bells close-up first showed a slice of the Symbolist's balloon at the left edge; the window was narrowed to x 2000–2820.
- The clipboard outline was off its corners; re-measured on a gridded crop (627,897 / 916,918 / 776,1298 / 506,1300).
- The page-5 page caption collided with my observer tag in the wide shot; the tag now sits under the page's own caption.
- **Rejected**: painting the three balloons out of page 5 (`cv2.inpaint`) so they could appear from nothing. In the frame the hole
  read as a grey smear over the sky for eight seconds. Replaced by laying each balloon's own cut over itself at 22 % brightness
  until its word.
- **Rejected**: a multiplane layer of the crowd panels on page 4. SAM 2 (box 0,560,1080,1621 + four points) returned a fragmentary
  mask, predicted IoU 0.57, faces without bodies; a sliding crowd layer would have shown holes. Page 4 stays one plane, lit.

## Sources

- Figure pages (this project's own): `media/ch24_THE-FUNCTIONALIST-vs-THE-SYMBOLIST/4.png` (whole), `2.png` (bottom panel only,
  x 58–2824, y 868–1576), `5.png` (left two-thirds and the edge of the right panel). Read from the repository, not copied.
- Cuts (SAM 2 hiera-small, ONNX, CPU), all from page 2 or page 5, records in `assets/assets.json`: `bell1/2/3.png`, `clang.png`
  (p.2), `bal_cohesion/order/hierarchy.png` (p.5).
- Derived (`build_assets.py`, records in `assets/derived.json`): `plate2_bells.jpg` (p.2 x 2380–2800, y 850–1240, bells and CLANG!
  painted out, Telea inpaint), `grid5.png` (p.5 x 700–1860, y 40–1520, threshold mask of the drawn grid strokes).
- Voice: `voice.wav`, synthetic (Kokoro-82M), unchanged. No archive clips (forage.py not used), no music, no sound effects.

## Substitutions for tools that were not here

- **Remotion (SCION 27)** → `scene.js` on the kit's canvas renderer (`render.mjs`); cues are data (`CUE_FRAC`) so a re-voice moves them.
- **Multiplane camera (SCION 44)** → `cam()` + `cutAt()` + `patchAt()` in canvas 2D; depth only where a clean cut existed.
- **Word-level alignment** → none available; word times were read off the per-frame loudness envelope in seg.json by eye
  (pauses at 2.30, 3.97, 5.75, 9.60, 13.08, 15.75, 18.25 s) and stored as fractions of each line.
- **Alpha matting (SCION 31)** → not needed: no hair, smoke or glow edges were cut.
- Film-wide speaker colours: the kit's `api.colour()` numbers speakers per segment, so in this narrator-only round it would give both
  thinkers the same colour. `FILM_COL` hard-codes what R4/R5 get (Functionalist #ffb347, Symbolist #6fc3ff).

## Evidence

- Frame count 508, 1280×720, 24 fps — **watched** (ffprobe counted 508 decoded frames).
- 24-frame sheet `sheet.jpg` and dense sheet `sheet_dense.jpg` (4.0–8.0 s, the bells/pull-out stretch) of the final render — **watched**.
- Full-size stills of the final scene at 8.95, 17.5, 19.6, 21.16 s — **watched** (balloons unlit then lit; final frame complete).
- Subtitles readable, nothing important behind the band below y≈590 — **watched** on the sheets: the lower crowd on p.4 and the
  bottom of the clipboard on p.5 sit behind it; faces, bells, kris, stopwatch, balloons and tags are above it.
- Action on its word — **watched** on the sheets for CLANG (absent at 4.17, in at 4.33 on the sheet's clock), observer tags (6.67), THE PERFORMANCE
  (7.17), the names (one per sheet frame 10.6 / 11.5 / 12.3), balloons (17.6, 20.3). The word times themselves are estimates
  from the envelope — **not checked by ear** (no listening was done in this run).
- No stretch over about four seconds without meaningful movement — **watched** on the sheet (longest: 8.1–13.4 on p.5, where a
  glint and four cards arrive one after another).
- No halo, stray fragment or hole in a cut — **watched** at sheet scale and in the 4.0–8.0 dense sheet; the bell swing shows a little
  painted plate behind each bell, which reads as the purple ground. Not inspected frame by frame at full size.
- Every line of the script present — **watched** (both lines appear in the house subtitles across the sheet).
- Rite-order invariant — **rendered, not watched** as a check (it is a `throw` in `setup()`; the render succeeded, so it held).
- Independent context critique — **not done** (the critic reviews this file after me; acceptance pending).

## Gaps I know about

- The bells: the narration says *gamelan bells*; the page draws three western-style hanging bells above a gong and kettle gongs.
  I used the page's drawing and lit the kettle gongs on “gamelan”, but a Balinese context reader may fairly say the hanging bells
  are not gamelan instruments. No local liaison or participant-reviewed brief exists for this rite; the pages are the only source.
- 4.08–≈4.4 s: before CLANG! arrives, the painted-out patch where it was shows as an orange smear for about 8 frames.
- The page-4 captions (“Ritual makes the mood seem uniquely realistic”, “Model of reality: the text”) and the page-2 dialogue
  balloons belong to later arguments; they are left as page art and are readable here before their rounds.
- The unlit balloons on page 5 are still legible at 22 % brightness, so a sound-off viewer can read them before the narration says them.
- Editorial bridges as comparison are marked only by page tags and the observer label; there is no explicit on-screen comparison mark.
- Word-level timing is by envelope reading, not alignment; any cue could be a few frames off its word.
- No sound design: the voice is the only audio, by choice (no borrowed sacred music); the clang is seen, not heard.

## Repair

**What the critic found** (CRITIC.md, critic.json; verdict *repair*). The opening, the bell cut on “clang”, the 6.6–8.2 s wide
panel and the names/clipboard timing worked. The largest gap: from 8.25 s to the end, 13 of 21 seconds, the round left the
courtyard staging. The Functionalist filled the centre-left of the frame, the crowd and performance shrank to a strip behind a
light grid, the ritual side that came back at 16.3 s was a European pointed-hat witch, the Symbolist's balloons were split by a
crack and read as garbled text (“SYMBOLT.”, “TOUG?: WITCH ENERGY.”), two balloons were cut off by the frame edge, and the last
4.2 s were nearly still. Repair condition: at 9, 12, 15, 18 and 21 s the Balinese performance is in the central third, the
Functionalist is against the left edge without crossing the centre line, no witch anywhere, every balloon whole and correctly
spelled and none clipped, and something meaningful moves at least every 3 s between 16.5 s and the end.

**The cause.** Not the camera moves on page 5 but the choice of page 5 itself as the picture for line 2. That page's own
composition is exactly what the critic described: the Functionalist drawn large at centre-left, the crowd behind a grid, a
crack, a witch panel and a cracked pair of balloons on the right. No window on that page can satisfy the staging rule, and the
camera I had (`functionalist()`, keyframes pushing into his face and hands) only made it larger. The one place in the chapter
that stages the round as the brief asks (observer, performance, observer) is the page-2 bottom panel, and the first cut used it
for 1.7 s as an insert.

**What changed** (`scene.js`, `build_assets.py`, `assets/`):
- `functionalist()` on page 5 is gone. Line 2 is now `spine()`, the page-2 bottom panel held from the pull-out to the last
  frame. There is no cut at the line change any more: on “One is…” the camera pushes in from the whole panel to the spine framing.
- `spineWin(w)` keeps the panel's left edge on the frame's left edge and its bottom at y 578, above the subtitle band. The width
  never goes below `SPINE_MIN` = 2240 page px. Measured on the page, that keeps his outstretched clipboard (right corner x 1153)
  left of the centre line and the dancer (x 1210–1500, kris spark 1462) inside the central third. The width also stays under
  2442, so CLANG! is never cut by the right edge. The camera pushes in slightly on “clipboard” and travels out from “sees” to
  past “order” (2240 → 2420 → 2440), which brings the Symbolist in at the right edge.
- The shot-2 pull-out now ends on the same framing (`whole = spineWin(2766)`), so the wide panel and line 2 are one continuous
  shot. Its witness row (OBSERVER 1 · left edge / THE PERFORMANCE / OBSERVER 2 · right edge) stays on above the panel. On
  “Functionalist” the left tag becomes OBSERVER 1 · THE FUNCTIONALIST.
- What moved over to the panel: the glint on his glasses (now on the page-2 lenses); the clipboard outline and reading line (new
  corners `CLIP2`, measured on a 3× gridded crop); the stopwatch, now a round detail from the panel above his (`WATCH2`, page 2
  top-left, labelled “detail · page 2, top panel”) whose drawn hand is painted over and ticks 4×/s from “stopwatch”; the
  three names as cards in the band above the panel.
- New, tied to words: on “sees” and on “mechanism” a cold band of light crosses from his side over the dancer (`band()`). On
  “mechanism” the page's own two SOCIAL MECHANISM labels light (`MECH`). The drawn fire around the dancer breathes and the kris
  spark pulses for the whole hold (`FLAMES`), so the performance is never a still.
- His three words stay page 5's own balloons (SOCIAL COHESION / MAINTAIN ORDER / HIERARCHY REINFORCEMENT), cut, now placed in the
  band above him and arriving from nothing on their words. There is no unlit copy beforehand, which also closes the old gap
  “unlit balloons legible before their words”. On the page each balloon's lower rim was hidden under the next, so the cuts had
  ragged edges. `close_balloon()` in `build_assets.py` closes them as `balc_*.png`: convex hull of the solid body, the balloon's
  own paper colour, a 4 px outline in the page's ink, lettering untouched; records are in `assets/derived.json`. Nothing else of
  page 5 is shown. `grid5.png` and the grid light layer were removed.

**What I saw afterwards** (watched: the new 508-frame render, `sheet.jpg` (24 frames), a 24-frame dense sheet over 16.5–21.17 s,
`sheet_dense.jpg` over 6.0–10.0 s, and full-size frames at 9, 12, 15, 18, 21 s with the centre line and thirds drawn on):
- At all five sample times the kris dancer and his spark are inside the central third. The Functionalist's body and clipboard
  are left of the centre line; at 15 s, the tightest framing, the clipboard's right corner is about 14 px short of it.
- No witch and no page-5 picture anywhere. Every balloon in those frames is whole and correctly spelled (BUT SURELY THE
  PURPOSE IS SOCIAL COHESION?, THE PURPOSE IS TO SURVIVE THE CHAOS. IT'S HOW WE BEAR THE UNBEARABLE., SOCIAL COHESION.,
  MAINTAIN ORDER., HIERARCHY REINFORCEMENT.) and none touches the frame edge.
- 16.5–21.17 s: the camera travels through 16.2–19.9 s, the light band crosses at 16.3 and 18.6, the MECHANISM labels light
  at 18.6, and the balloons arrive at 17.35, 19.4 and 20.6. Measured: the largest frame difference in each one-second window
  from 16.5 s on is 2.7–8.6 (mean absolute, 320×180). The last frame is a complete image: panel, three tags, three balloons.
- Frame count 508 (ffprobe decoded frames), 1280×720, 24 fps.
- Still true and not repaired: the panel is held at 51–55 % of the frame height, with a near-black band above it that carries
  the ledger. The panel's 3.9:1 shape cannot fill a 16:9 frame without breaking the centre-line or central-third condition. I
  chose to keep the condition and fill the band with the witness ledger, not with more page. During the 6.0–6.5 s pull-out the
  Symbolist's balloon is still cut by the left edge for a few frames, and the soundtrack is still voice only (the critic's
  smaller point; no sound was added).
- The table in “What is on screen and why” and the p.5 lines under “Sources” above describe the first cut. For 8.10–21.17 s,
  this section replaces them.

This repair has not been independently re-reviewed.
