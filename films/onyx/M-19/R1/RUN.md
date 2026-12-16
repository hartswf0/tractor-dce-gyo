# M-19 R1 "I have read every book": run record

SCION 4, Frank Mouris (Autobiographical Image Torrent). Supported by SCION 13, Nora Willett (Secondary Motion). Treatment: cut.
Output: `round.mp4`, 1280×720, 24 fps, 507 frames, H.264 with the voice track (AAC). House subtitles are on.
This file was written by the maker. No critic has reviewed the round yet. An independent critic reviews it after this.

## Thesis and protected invariants

**Thesis.** Every book pours through the Weaver's open hand as a stream of torn page fragments, too fast to read. Only the phrase that keeps coming back, "language is thought", slows down enough to be read. Each return is a little longer. At the end it is the one thing left standing.
The viewer should leave with one memory: the Weaver swallows every page, and what he keeps is "language is thought."
The result would be bland if the fragments were a steady, even slideshow with no change of speed and no recurrence.

**Protected invariants.** All are checked numerically by `node films/onyx/M-19/R1/test.mjs`, and all pass:
1. The two holds are true stops. No torrent fragment moves between two frames inside a hold. Measured path change: 0 in hold 1 (9.18–11.17 s) and hold 2 (19.48–21.13 s).
2. The proof passage (5.3–20.4 s) shows between 25 and 50 images. It shows 38: 29 launches and 9 staged pieces.
3. "Language is thought" comes through the torrent 4 times before the final hold. Its dwell grows each time: 0.06, 0.28, 0.50, 0.72 path units. Its display width also grows: 165, 295, 340, 385 px.
4. No launches happen inside a hold.
5. Provenance: all 53 corpus fragments are rectangles inside their own 2881×1621 page, each with a rights note.
6. There is no stretch longer than 1.60 s without a new image or a staged event.
7. `draw()` depends on `t` only. All motion comes from lookup tables built once in `setup`.

**Judged only by viewing:** whether a viewer can name the scene's memory ("language is thought") after one pass.

## What is on screen, and why

- **Left:** the Weaver, cut from page 2 and puppeted.
  - The body sways and leans toward the torrent as it speeds up.
  - The separate hand piece turns at the wrist. On "Observe." it opens upward. On "model" it flicks the globe away. On "predict" it lifts. On "falls" it turns palm-down to release the apple. On the last "thought" it opens again.
  - The hood's face glows with the voice envelope.
- **Top right:** the archive, all twelve pages of the film in small size. On "Observe." it brightens.
  - Each fragment is torn out of its own place on its own page. A cream flash marks the tear and a dark hole stays behind, so the wall visibly empties as he "reads".
- **The torrent:** fragments fly from the wall to a reading point, then into the palm, and sink into the sleeve.
  - Launch times come from the onsets of the voice.
  - The cluster follows the word being spoken: book pages on "book", balloons on "poem", code on "code", speech balloons on "voice", dials, 23.9% and simulation readouts on "physicist", and so on.
  - Ordinary fragments are small, carry motion ghosts when the stream is fast, and do not stop.
  - Fragments that carry a recurring phrase are drawn on top, stop longer at the reading point, and get an orange edge from their second appearance on.
  - Small illegible scraps of the same pages ("page dust") ride the same stream, launched in proportion to speed, so the stream reads as a torrent.
- **Threads (SCION 13):** nine teal threads run from the palm through the sleeve and hood and out of the cloak's left side, carrying glyphs.
  - Their phase and glyph travel are driven by the torrent's distance S(t), so they move exactly as fast as the stream.
  - Their swing comes from an underdamped spring A(t) driven by speed (1.1 Hz, damping ratio 0.28). They slacken when the stream hesitates (the token stage, speed 0.35) and overshoot and settle when it stops (both holds).
- **Hold 1, "I do not need a 'world model.'":** the stream stops dead. Frozen fragments hang in the air, among them "BUT SIMULATING THE NEXT WORLD." The Constructor's globe (cut from page 2) rises out of the palm on "world". On "model" his hand flicks it away and it falls out of frame. On "Statistics" the stream surges back. "PREDICTING THE NEXT WORD" lands where "NEXT WORLD" hung.
- **"If I predict the token 'gravity,' the apple falls.":** the stream dims back.
  - PREDICT (page 2) and four candidate tokens cut from the pages (GRAVITY, MASS, regret, WORLD 999) line up with probability bars.
  - On "gravity" the winner turns orange and the losers drop.
  - The fragment "IF (APPLE FALLS) THEN (GRAVITY EXISTS)" (page 10) appears in the palm, drops on "falls" with real acceleration, and bounces once on the floor.
- **"Language is not a map of thought;":** a blueprint (page 2) arrives on "map" and tears in two on "thought". The halves fall away.
- **Hold 2, "language is thought.":**
  - The stream stops.
  - The "LANGUAGE IS THOUGHT ITSELF." balloon, the same image that flashed past first at 2.2 s, arrives on "thought" with an orange edge.
  - The three cloak fragments that carried the phrase earlier come back out of the palm and gather round it.
  - Everything else dims.
  - The last frame is a complete still image.

## The native primitives, and where they live

| primitive | where |
|---|---|
| Image corpus | `corpus.json`, written by `tools/corpus.py` (53 fragments: id, page, full-page box, cluster, readable words, rights); `index()` in `plan.js` |
| Voice transcript | `transcript(seg)` in `plan.js`: phrase bounds from the pauses in the voice envelope (`pauses()`), key-word times from `KEY` |
| Word/image alignments | `LEXICON.wordToCluster` / `LEXICON.clusterToWords` (both directions), `alignment(tr)`, `clusterAt()` |
| Salience rankings | `salience(frag, tr)`: how often a fragment's readable words are spoken, plus a motif bonus. Sets size and dwell. Printed by `test.mjs -v` |
| Montage clusters | `CLUSTERS` from `index()`: BOOK, POEM, CODE, VOICE, PHYSICS, WORLD, WORD, TOKEN, APPLE, MAP, THOUGHT |
| Rhythmic slots | `rhythmicSlots(seg, T, tr)`: voice onsets (rise above 0.45 after a dip below 0.3, at least 0.16 s apart), gaps over 0.42 s filled |
| Recurring motifs | `MOTIFS` plus `schedule()`: each motif is launched with `T.tauFor()` so it reaches the reading point on its word |
| Pulse / time base | `speedKeys()` and `tables()`: v(t), S(t) = ∫v dt, spring A(t), 240 Hz tables. Holds are exact zeros of v |
| Drawing | `scene.js`: `drawMosaic`, `drawWeaver` (`bodyRot`, `handRot`), `drawThreads`, `drawSpecks`, `drawTorrent` (`pose`), `drawGlobe`, `drawTokens`, `drawMap`, `drawFinal`, and `makeFrag` (torn-paper cut of a page rectangle, print texture kept) |

**Deliverable contract.** `montage.json` (written by `node test.mjs --write`) holds:
- the timecoded montage (every launch with time, fragment id, page, box, cluster, salience, dwell, motif, occurrence),
- the transcript with phrase and key-word times,
- the holds,
- the pulse table (speed, distance and thread spring every 0.25 s).

## The hard proof passage, and what it showed

Before the full round I rendered the 15-second proof passage, 5.3–20.4 s ("…physicist or a poet" to "language is thought"), with both holds in it. I looked at a 30-frame sheet of it.

- **What worked:** the holds read as real stops, the globe beat, the token ranking, and the apple drop.
- **What failed, and the repairs:**
  1. The torrent was too sparse to read as a torrent. Repair: path length went from 1.0 to 1.6 units, and page dust was added (260 scraps, launched in proportion to speed).
  2. During the token stage, slow fragments from just before it lingered across the ranking. Repair: no launches from 0.8 s before "predict", and the torrent dims to 28% during the stage.
  3. The map window piled three blueprints on top of each other, and the tear could not be seen. Repair: the torrent maps were removed from the map word, the staged blueprint moved clear of the motif, the tear was made faster, and the torrent dims to 40% there.
  4. A fragment "THINKING IS NOT" (page 12) froze beside the final balloon and read as a contradiction. Repair: dropped from the corpus.
- **Found later in the full-round sheets:**
  5. The first "language is thought" was as legible as the later ones, which broke the thesis. Repair: the first occurrence is now small (165 px) with almost no dwell (0.06).
  6. "Observe." had too little action. Repair: the archive wall now brightens on it, and the hand's opening is larger.

## Sources

- **Figure pages** (project-owned) in `media/ch19_THE-WEAVER-vs-THE-CONSTRUCTOR/`. Pages used: 1, 2, 4, 5, 6, 7, 8, 10, 12 as torrent fragments. All 12 appear in the archive wall.
- **Cut figures**, all from page 2 with SAM 2 through `cut.py` (records in `assets/assets.json`):
  - `weaver_body.png` (box 0,300–1240,1621)
  - `weaver_hand.png` (box 1190,670–1425,885)
  - `globe.png` (box 1580,380–2460,1621)
- **Repairs after the cut** (`tools/fixcuts.py`, reproducible): holes filled, the hand removed from the body (it is its own puppet piece), and the body faded out above the page caption.
- **Voice:** `voice.wav`, synthetic (Kokoro-82M), as supplied.
- **Archive clips:** none used. No forage.py material is in the frame. No outside material of any kind.

## Substitutions for tools that were not here

- **Remotion (SCION 27):** not installed. The montage is declared as data plus pure functions in `plan.js` and drawn by the house Chromium renderer (`render.mjs`). A recast is a change to `corpus.json`, `MOTIFS` or `KEY`.
- **Word-level forced alignment:** none available. Phrase bounds are measured from envelope pauses (7 found, as expected). Key-word times inside a phrase are hand-estimated fractions placed against the loudness dips. They are estimates, possibly off by ±0.15 s.
- **Alpha matting (SCION 31):** not used. The edges are cloth, not hair or smoke. A 2 px feather from `cut.py` was used.
- **Occlusion and contact shadows (SCION 45):** handled by draw order and paper shadows baked into each torn fragment. The apple has no contact shadow on its floor.
- **The swarm's roles** (listener, archivist, aligner, rhythm editor, repetition composer) were played in turn by one agent. No sub-agents were started.
- **The independent critic role** was not played. It is left to the critic.

## Evidence

| claim | status |
|---|---|
| round.mp4 is 1280×720, 24 fps, 507 frames, with audio (mean −24.7 dB, max −4.6 dB) | **watched** (checked with ffprobe and volumedetect; frames read) |
| Holds are exact stops; 38 images in the proof passage; 4 recurrences with growing dwell; provenance boxes valid; longest gap 1.60 s | measured by `test.mjs` on the plan (structural, not perceptual) |
| Torrent starts on "I have read", clusters change on book / poem / code / voice / physicist / poet | **watched** (24-frame sheet and dense sheet 2–6 s) |
| Globe rises on "world" and is flicked away on "model"; stream frozen through hold 1 | **watched** (sheet and still at 9.6 s) |
| Token ranking on "predict the token gravity"; GRAVITY turns orange; apple drops on "falls" and bounces | **watched** (stills 13.9–16.45 s, dense sheet 15.4–19.4 s) |
| Blueprint tears on "thought" and falls | **watched** (dense sheet 16.9–19.3 s) |
| Final balloon plus three echoes, everything else dimmed; last frame a complete image | **watched** (still at 21.08 s) |
| Subtitles readable; nothing important below y≈590 except objects leaving frame (falling globe, falling map halves) | **watched** |
| Cut figures clean: no halo, hole or stray piece on the Weaver, hand or globe | **watched** (magenta previews and full-size stills) |
| Threads overshoot and settle at each stop | rendered, not watched frame by frame (built from the spring table; seen only in sheets) |
| Speech intelligible over the picture | **not done** (no listening was possible; the audio is the untouched voice track) |
| A viewer can name the memory after one pass | **not done** (no human viewing) |
| Mobile operator page with a one-tap preview | **not done** |

## Gaps I know about

- **Sound:** the only sound is the voice. The swarm asks for purposeful sound (paper flutter for the torrent, a thud for the apple, a rip for the map), and there is none. No sound bank was in scope.
- **Timing:** key-word times are estimates. An action may land up to about 0.15 s early or late against its word.
- **Clutter:** the "map of thought" window (17.4–18.5 s) is still busy: blueprint, a large "language is thought" motif, and "architecture of thought" fragments all overlap.
- **Token stage:**
  - The PREDICT fragment partly overlaps the dimmed archive wall and the GRAVITY card.
  - The MASS candidate reads more as a dial than as a word.
- **Ending:** a small motif fragment stays frozen near the palm through the final hold.
- **Opening:** the first 1.5 s are quiet. Only the hand opens, the face glows and the wall brightens on "Observe."
- **Not delivered:** the operator page and a recoverable accepted checkpoint (beyond the commit) were not made.
