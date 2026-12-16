# M-36 R3 "Click" — SCION 104 The Whale Hunt, run record

Round 3 of THE HUNTER vs THE FUNCTIONARY. 20.083 s, 482 frames, 1280×720, 24 fps. Lead swarm SCION 104 (prompt SHA-1
087db6b13937d72fb4be47fccd823e2fc1d98422), supporting idea from SCION 57 (Moments), board treatment.
Rendered with `node tools/onyx/render.mjs films/onyx/M-36/R3 --audio round.wav` (the voice plus composed shutter clicks;
see Sound). All roles below were played by one agent in one sitting. No independent critic has reviewed this yet;
acceptance is pending.

## Thesis and protected invariants

Thesis: the Functionary's picture is one frame chosen from a roll whose rhythm, not the deer, is the record; showing the
roll at even spacing and at its source intervals side by side lets a viewer see that the burst of clicks, the choice and
the gaps are three different things.

Protected invariants (from SCION 104, applied to this round):
1. Filtering never changes an event time or the roll. The deer filter only dims frames; times and order stay.
2. There is no capture log. So the graph is labelled SELECTED-SAMPLE DENSITY, and an empty bin or a gap between frames is
   shown as "unknown", never as silence or "no capture".
3. Frames that are on the roll but not chosen (orange ✕) are kept visible and are drawn differently from intervals with no
   known frame (hatched, "?").
4. Event time and playback time are always both on screen, with the rate between them (1×, HOLD, FILTER jumps, 202×
   source intervals, SCAN).
5. The frames are drawings from this film's pages with event times staged by this film. The screen says "staged" next to
   every event clock; nothing claims they are photographs or timestamps.

## What is on screen and why

- 0.00–2.50 "The Functionary snaps a picture." Page 13 whole (the Functionary holding up the print of the running deer,
  the Hunter and the deer behind), held and pushed slowly toward the print. Event clock runs at 1×.
- 2.50 "Click." An iris closes and opens with a flash; the page shrinks into the board window while the view closes onto
  the print, so the print becomes frame #10. The contact strip lays itself down left to right at an even pace.
- 3.33 "You see?" An orange grease-pencil circle is drawn round #10 on the strip. Leader lines run from each frame's even
  position on the strip down to its place on the event-time ruler; most of them crowd into one point at 06:27. The
  density bins appear (1,1,?,1,1,1,?,1,5,1).
- 4.46–6.25 "I did not capture the deer." Filter "deer": the other nine frames dim, the board follows the deer through
  the three frames it is in: it stands (#07), it runs (#10, the picture), it is gone, only RUSTLE left (#11). The filter
  is then cleared and the whole roll comes back.
- 6.25–9.46 "I realized a possibility within the camera's program." The board shrinks; dashed empty cells with camera
  settings (f/2 · 1/60 …) appear beside it, the settings ticking: possibilities the program allows, never taken.
  Label: REALIZED · one possibility of the program.
- 9.46–13.50 "The camera has millions of potential images stored inside it." The dashed cells multiply and shrink into a
  field of thousands; a counter climbs to 1,000,000+ "possible", beside "12 frames supplied".
- 10.29–16.24 replay at SOURCE INTERVALS: the event clock runs 06:10 → 06:30 at 202×, a playhead crosses the ruler, the
  board cuts to each frame when its staged time comes, the strip frame flashes, the live bin turns orange, and a composed
  shutter click sounds. Long quiet stretches (≈0.5–1 s between frames), then five frames in about a quarter of a second
  around 06:27 during "My job is to exhaust the program", then the last frame (#12, the Hunter watching, empty-handed).
- 16.54–17.38 "My job is to find" The circle leaves #10 and slides back along the strip at even steps; the board scans
  back with it (#09 … #06).
- 17.38 "the improbable image." It lands on #05, the spearhead reflecting the Hunter's face and a lens, from the quiet
  interval at 06:21 — far from the burst. CHOSEN · the improbable image. The other eleven frames, #10 included, are
  crossed one by one, outward from #05: the ones it was not. Hold to the end on that complete page.

## The swarm's native primitives in scene.js

- Time-stamped stills of a bounded event: `assets/roll.json` `supplied[]` (id, staged event time, page, crop, tags),
  built by `build_assets.py`; loaded in `setup`.
- Capture manifest with completeness status and basis: `roll.capture_log` {complete:false, basis}; `densityLabel(r)`
  derives the graph's title and the meaning of an empty bin from it; `gaps(r)` marks every interval "unknown".
- Selected vs omitted vs unknown: `roll.selection` (F10 at the click, F05 at the end); `circlePos(t)`, `grease()` for
  the chosen frame; `cross()` for on-roll-not-chosen; `hatch()` + "?" for intervals with no known frame.
- Participant, place and motif annotations: `tags` per frame, drawn as H (Hunter, his colour), D (deer), S (spear),
  C (camera) under each strip frame in `drawStrip`.
- Frequency bins labelled by basis: `densityBins(r, sec)` (2-min bins over the window), drawn by `drawRuler`.
- Filtered paths and playback policies retaining source timestamps: `roll.filters.deer` and `frameAlpha(t, c)` (filter
  only dims); `evenX(i)` (EVEN policy, the strip), `rulerX(te)`, `sourcePlay(te)` / `sourceEvent(t)` (SOURCE INTERVALS
  policy, the replay); `boardState(t)` returns the frame, event clock and rate label for any t.
- Cue times: `onsets()` reads speech onsets from the voice envelope in seg.json, so "Click.", each sentence of the long
  line and the replay window are taken from the voice, not typed.
- `potential()` draws the program's possible images as dashed empty cells; they are never counted as captures.

## Hard proof passage

Before the full round I rendered 9.3–17.8 s (`--from 9.3 --to 17.8`, with round.wav) and read a 24-frame sheet of it.
It showed: the replay flips the board at uneven, source-interval rhythm (frames at 10.39, 11.21, 12.28, 12.82, 13.64,
14.71 s, then five between 15.25 and 15.52 s, then 16.14 s); the playhead and live bin follow; the scan back from #10
to #05 went in uneven bunches because I had eased it, which contradicted its "even steps" label, so I made the scan
linear (now 16.62, 16.78, 16.94, 17.09, 17.25 s) and regenerated the clicks to match. The full round was rendered after
that.

## Sound

`round.wav` (mono, 24 kHz, made by `sound.py`) = the voice unchanged + composed clicks: one shutter (two filtered-noise
transients with a 130 Hz thump, peak 0.34) at 2.50 s on "Click."; twelve quieter shutters (peak 0.17) at the replay
times above, one per frame on the roll; five faint ticks (0.07) during the scan. They are composed, not recorded, and
they are not the synchronous sound of any event. The voices are synthetic (Kokoro-82M). Measured on round.mp4:
mean −24.7 dB, max −5.5 dB (ffmpeg volumedetect). I did not listen to it; nothing here says how it sounds.
`tools/onyx/assemble.py` uses round.wav for this segment when the segment is marked made by a swarm.

## Sources

- Figure pages of this film, `media/ch36_THE-HUNTER-vs-THE-FUNCTIONARY/`: p.2 (#08, #09), p.3 (#06), p.4 (#02),
  p.5 (#01, #04, #11), p.6 (#05), p.11 (#03), p.13 (#07, #10, #12, and the opening board page). Crops and boxes are in
  `assets/roll.json`; p13.jpg has its bottom rows darkened so the page's caption box does not sit under the subtitles.
- Script lines 7, 8, 9 and the voice track from seg.json / voice.wav (synthetic voices).
- No archive clips were fetched; nothing from outside the project is in the frame.
- Lineage of the method: SCION 104 is based on descriptions of The Whale Hunt (Jonathan Harris, 2007, with Andrew Moore
  and the Patkotak family). I did not view that work; this round interprets the prompt's description only.

## Substitutions

- Remotion (SCION 27): not installed; the scene is compiled by `tools/onyx/render.mjs` from scene.js + seg.json + roll.json.
- SAM 2 / GrabCut / alpha matting / occlusion (SCION 30, 29, 31, 45): not used. The round treats the pages as
  photographs on a contact strip, so frames are rectangular crops, not cut-out figures; no puppet moves.
- SCION 47 (sound-to-action): no mouths animate; the voice envelope is used for cue onsets only.
- A capture log: none exists, by design of the material; the round labels this instead of supplying one.
- Interaction (SCION 104 is an interactive documentary): delivered as a linear round; the "filter", "clear the filter",
  "even vs source playback" and "return to an overlooked interval" operations are performed on screen, not by a viewer.
- Independent critic: not played; CRITIC_BRIEF.md is for a separate reviewer.

## Structural checks (`check.py` → `check.json`, all pass)

Timestamps parse and are in order; every frame inside the 06:10–06:30 window and its file exists; the deer filter is a
subset of the roll; selection ids are on the roll; bins recomputed from roll.json (1,1,0,1,1,1,0,1,5,1) equal the counts
read off the final frame (zeros shown as "?"); the completeness flag is false and the scene's label is derived from it;
scene.js has no hard-coded frame times; replay clicks are linear in event time; round.mp4 has 482 frames. These check
consistency only, not that the staged times mean anything.

## Evidence

- round.mp4 has 482 frames, H.264 1280×720 24 fps + AAC 20.08 s — **watched** (ffprobe count)
- First frame is page 13 whole with the clock; last frame is the finished contact sheet with #05 chosen — **watched**
  (frames 0 and 481 of the final render extracted and viewed)
- Iris and flash land on "Click." at 2.50 s — **watched** (dense sheet 2.2–6.2 s, read one render before the final one;
  the final render changed only the flash's extent and the opening gradient, checked on stills at 2.71 s)
- Circle drawn on "You see?" at 3.33 s; deer filter #07 → #10 → #11 across 4.6–6.25 s — **watched** (same sheet, and the
  final 24-frame sheet at 3.35, 4.18, 5.02 s)
- Possibility cells with ticking settings 7.2–9.4 s — **watched** (dense sheet 6.0–10.0 s)
- Replay at source intervals with playhead, flashes and live bin; burst during "exhaust the program" — **watched**
  (final 24-frame sheet and dense sheet 14.4–18.4 s of the final render)
- Scan back and choice of #05 on "improbable" at 17.38 s, crosses on the others — **watched** (dense sheet 14.4–18.4 s
  of the final render)
- Subtitles readable, nothing of the record under them (all record graphics end at y≈562) — **watched** (stills 4.0,
  8.4, 11.5 s at full size)
- Page 13's own caption box hidden under the subtitles in the opening and the transition — **watched** at 0.0 and 2.71 s stills
- Composed clicks present in the mix at the listed times — **rendered, not watched** (numbers from sound.json; not listened to)
- Independent criticism — **not done**

## Gaps I know about

- The roll is staged: drawn pages, event times assigned by this film. The theorem is shown on a fictional record, not
  proved on a documented one; the "documented final state" is only the last staged frame (#12).
- The burst at source intervals lasts about a quarter of a second, so frames #07–#10 each hold for about one video frame
  in the replay; a viewer sees a flurry, not each frame. This is what source intervals do at 202×, but it may read as a glitch.
- The screen carries a lot of small mono text (11–13 px). With sound off the clocks, CHOSEN tags and crosses carry the
  argument; the density caption and legend may be too small to read in one pass.
- The flash at 2.6–2.8 s lights the whole iris area including empty background around the shrinking page, which can look
  like a grey hexagon for two or three frames.
- The board's crop of the print (#10) keeps a sliver of the print's cyan glow at its right edge.
- No interaction: SCION 104 asks for an operable timeline; this is a linear round.
- I did not listen to the mix.

## Repair

**What the critic found** (CRITIC.md / critic.json, verdict "repair"): two lines of the right-hand readout ran off the
right edge of the frame and were cut. "FILTER deer · 3 of 12 · times ke[pt]" showed from about 4.5 to 6.3 s, and
"POLICY replay at source interva[l]" from about 10.3 to 16.4 s. That is about eight seconds of truncated text in the
evidence panel. A minor flaw too: at about 2.79 s, a half-cut line of page lettering showed under the shrinking page.
Repair condition: at 5.0 s and 12.6 s the full text ends at least 24 px inside the right edge, and no readout or label
touches the frame edge anywhere in the round.

**Cause.** `drawRecord` placed the panel at a fixed x = 980, with the values at a fixed +104 px and a fixed 302 px box.
None of those numbers came from the strings the panel shows. At 13 px JetBrains Mono, "deer · 3 of 12 · times kept" and
"replay at source intervals" are about 205–211 px wide, and only 196 px were left before the edge. The legend's
"unknown" also ended about 22 px from the edge. The stray lettering had a separate cause. Page 13's caption box was
hidden by a gradient fixed in screen space (y 500–584), plus a darkening ramp in p13.jpg that only reaches full strength
below the caption's first line. Once the page began to shrink toward the board, that line left the screen-space
gradient and showed.

**What changed (scene.js only; assets, timing, sound and every other state unchanged).**
- `recordLayout(ctx, W)` measures every string the record panel can ever show, in every state (`recordValues()`: all
  filter, policy and chosen values, the counter "1,000,000+ possible", the "dashed = …" note and the legend). It sizes
  the key column from the widest key and right-anchors the panel, so no text ends closer than `SAFE` = 26 px to the
  right edge. The box sits 14 px from the edge, which mirrors the clocks panel on the left. Because the layout uses
  all states, the panel does not shift when its values change. The legend items are laid out by measured width too.
  The panel now starts about 24 px further left (box at x ≈ 943) and still clears the board and its CHOSEN label.
- The caption mask now lives in page coordinates. After the page is drawn in the click transition, a gradient from page
  y 846 to 874 (of 1080) is mapped through the same source-to-destination transform and filled solid below that, clipped
  to the page's rectangle. It moves with the page. It is off at asm = 0, so the opening frame is unchanged.
- `edge_check.py` (new) is a measured version of the repair condition. For every frame after 3.3 s, it counts bright
  pixels (any channel > 170) in the 24 px margins at the left and right edges above the subtitle band.

**What I saw afterwards.**
- Re-rendered with `node tools/onyx/render.mjs films/onyx/M-36/R3 --audio round.wav` (same audio as before): 482 frames,
  1280×720, 24 fps (ffprobe count). `check.py` still passes all checks.
- `edge_check.py`: old render (from git) has 366 frames with bright pixels in the edge margins, from 3.33 s to the end.
  The new render has 0. — **watched** (measured)
- Frames at 5.0 s and 12.6 s, extracted from the new round.mp4: "deer · 3 of 12 · times kept" and "replay at source
  intervals" are shown in full and end about 26 px inside the right edge. The last frame shows "#05  (11 marked not)" and
  the legend in full. — **watched**
- Frames at 2.71, 2.75, 2.79 and 2.83 s: the page shrinks into the board with no caption lettering under it. — **watched**
- A new 24-frame sheet of the whole round (sheet.jpg): same sequence, timing and layout as before, with the panel moved
  slightly left. The strengths the critic listed still show: the two clocks, the honest density label, the deer filter,
  the X marks on the ones not chosen, the cues and the subtitle band. — **watched**

This repair has not been independently re-reviewed.
