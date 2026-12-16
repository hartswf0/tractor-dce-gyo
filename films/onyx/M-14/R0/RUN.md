# M-14 R0 "Bell: the edge of the forest": SCION 73 A Walk Through H (Narrated Passage Between Maps), with SCION 5

`round.mp4`: 1280×720, 24 fps, 681 frames (28.375 s), H.264 + AAC. Rendered with
`node tools/onyx/render.mjs films/onyx/M-14/R0 --audio round.wav`. The only change from the brief's command is `--audio round.wav`
instead of the default voice.wav, so the synthesized route cues are in the file. `assemble.py` already uses `round.wav` for swarm rounds.
Revision: the commit that saves this folder. Acceptance is **pending**: no independent critic has reviewed this round yet.

## Thesis and protected invariants
**Thesis (what the viewer should experience):** The round travels through four of the Cartographer's maps, which differ in scale,
purpose and reliability. His overlays are always sharp. The forest they chart is always half hidden behind fog, so the charts look
clearer than the thing they describe, as the casting note asks. The passage ends on his belief, that there is a perfect grid under an
illusory forest, and that belief is marked as reported, not surveyed.

The empty result to avoid: an arbitrary pan across attractive pages (SCION 73 §6).

Protected conditions, and how each is kept:
1. *Every transition has a stated relation between the departing and arriving maps.* Each cut is an `EDGES` entry with a `relation`.
   That relation is printed in italics on the map card for about 3.4 s after the cut.
2. *Fictional map provenance stays distinct from actual source provenance.* Every map card says "invented map" and names its real
   source page (p.1, p.7, p.2, p.3). `SOURCE_STATUS` and `assets/sources.json` say the pages are this project's own drawings, not
   surveys of a real place.
3. *A declared route constraint affects the next camera movement.* `CONSTRAINTS` C1: once the compass card settles on DEEP STRUCTURE
   (21.55 s), the next camera move must follow that bearing. `check_route.mjs` measures it: cos 0.997 between the camera's travel and
   the compass→box bearing.
4. Added for this round: the narrator's last claim is a belief he reports, not an observation. `CLAIMS` marks it `belief /
   unverified`, and from 25.3 s the card reads "BELIEF, reported · no map here surveys it".

## What is on screen, and why
| time | map | what moves | words it lands on |
|---|---|---|---|
| 0–2.42 | **01 Cartographer's chart** (p.1) | Opens on the whole chart, sharp, over a blurred forest seen through it. The forest darkens and thickens behind the chart; the camera pushes toward DEEP STRUCTURE. | "forest", "dense" (1.9 s) |
| 2.42 | cut E1 | The DEEP STRUCTURE box becomes the root box of p.7's tree of rules, at the same screen point, scale ×0.5 | pause after "dense." |
| 2.42–4.68 | **02 Thicket of words** (p.7) | The camera rises into a fogged vine whose coils are words ("could have been going to be fixed"). The fog clears around the centre of attention as the words pass. | "tangled thicket of words" |
| 4.68 | cut E2 | A vine coil on p.7 becomes a vine coil on p.2's ground, same point, same size | pause after "words," |
| 4.68–11.45 | **03 Edge of the thicket** (p.2) | The camera moves along the vines to the glowing tree, and a light runs down the trunk into the roots. It pulls back to both explorers at the edge. A dashed path is charted on the overlay across the vines, ends at the Navigator's glass wall, and a "?" marks the unresolved link U1. The camera then pushes in on the Cartographer. | "recursive vines", "deep roots" (6.0), "Two explorers" (7.8), "chart a path through" (10.2–10.95) |
| 11.45 | cut E3 | The young Cartographer's face (p.2) becomes the older Cartographer's face (p.3), same point, ×1.15. The card says "the same man, drawn by another hand: older, surer". | pause before "One is The Cartographer" |
| 11.45–20.42 | **04 Rule windows** (p.3) | The camera settles on him, then the rule windows light in turn: S→NP VP on "Transformational Grammar", then NP→Det N and VP→V NP on "Context-Free" / "Rules", with an orange spark carried along the arrows. It whips down to the stack of overlays, and three transparent sheets lift off it carrying maps 01, 02 and 03. The sheets slide away and the camera pushes in on the compass on top of the stack. | "Transformational" (14.0), "Context-Free" (15.9), "Rules" (16.6), "stack" (18.3), "transparent overlays" (18.85) |
| 20.42 | cut E4 | The compass on the stack becomes the compass on the chart, same point, ×1.3 | "compass" |
| 20.42–22.75 | **01** again | The compass card swings and settles with N pointing at DEEP STRUCTURE. An orange bearing line runs to the box, and the camera follows the bearing (constraint C1). | "fixed on Deep Structure" (20.9–22.2) |
| 22.75 | cut E5 | The DEEP STRUCTURE box becomes the trunk of p.2's crystal tree, same point, ×1.9: "where the bearing points" | pause |
| 22.75–28.375 | **03** again | The camera pulls back to the whole board. The vines turn to a pale haze on "illusion". A perspective floor grid draws itself under them on "a perfect, logical grid below". The grid stops at the Navigator's wall, where an orange "?" stays. The shot holds on a complete image to the end. | "forest is an illusion" (25.2–26.0), "perfect, logical grid below" (26.3–27.45) |

The board treatment is kept throughout: whole pages, held and moved through, with hard cuts on pauses in the line. A small route strip
(top right) lights each edge as it is crossed. House subtitles stay on.

## The swarm's native primitives in `scene.js`
- **Map IDs and fictional or documentary status:** `MAPS` (n, page, title, purpose, reliability, bounds, anchors, forest polygons),
  `SOURCE_STATUS`, drawn by `card()`.
- **Entry and exit anchors:** `MAPS[*].anchors`. `entryCam(edge, camA)` computes the arriving camera so the anchor keeps its screen
  point, changing scale only by the edge's declared `zoom`.
- **Route graph with costs and unresolved links:** `EDGES` (relation, anchor pair, cost, zoom), `UNRESOLVED` (U1), drawn by
  `routeStrip()`. `drawPath()` draws the charted path and its "?".
- **Camera path in map coordinates:** `SHOTS` (keys as [cx, cy, width] in page pixels), `buildRoute()`, `camAt(t)`, `toScreen()`,
  `pageXf()`.
- **Narrator claims and confidence changes:** `CLAIMS`, shown in `card()` as the BELIEF tag.
- **Local sound cues tied to route events:** `EVENTS` is exported to `route.json`. `sound.py` turns each event into a synthesized cue:
  an acetate slide per cut, a rustle swell on "dense", a low swell on the roots, pen dashes while the path is charted, a glass tink per
  rule window, three sheet-lifts, compass ticks that slow down and stop on the fix, ruling scratches for the grid, and a leaf bed that
  thins to nothing on "illusion". `cues.json` lists every cue placed.
- **Route constraint:** `CONSTRAINTS` C1, `roseAngle()` / `drawRose()` (the printed rose cut as a disc and turned, as a real compass
  card turns), and the bearing line drawn in `draw()`.
- **SCION 5 (multiplane obscurity):** `veil()` precomputes a fogged, feathered copy of each map's forest. `drawVeil()` adds drifting
  wisps, clears fog where attention is, and cross-fades to a pale "ghost" for the illusion. `chartOverForest()` puts two parallax
  forest planes under the chart. `drawSheets()` lifts transparent sheets off the stack.

## Hard proof passage, and what it showed
Proof: 0–7.8 s (`tmp/proof.mp4`, now deleted), rendered and looked at as a 24-frame sheet before the full round. It showed:
- The chart-over-forest look works: chart lines stay sharp and the forest reads as soft and dark behind them.
- The anchor cuts read as continuous attention.
- The words in the vine can be read through the fog.

It also exposed problems that were then fixed:
- the root glow was blown out to white;
- the multiplied backdrop carried p.2's printed labels;
- a 10 px un-multiplied strip showed at the left edge;
- three camera keys left their page bounds (caught by `check_route.mjs`).

A later look at the cut frames found the p.2 and p.3 head anchors placed about 40 px off the faces. They were re-measured on gridded
crops. The first paint-out of p.2's caption duplicated "THE NAVIGATOR" label and was re-sourced.

## Measured and structural checks (`node films/onyx/M-14/R0/check_route.mjs`: all pass)
- The shots cover 0–28.375 s with no gaps.
- Every edge joins its two shots at its time, from a declared anchor to a declared anchor.
- At all 5 cuts the anchor lands on the same screen point (Δ 0.00 px), with size ratio equal to the declared zoom.
- All 5 anchors sit above the subtitle band.
- The camera window stays inside its map's bounds at all 681 frames.
- C1: the camera's travel after the fix follows the bearing (cos 0.997).
- `verify_cuts.py` marks the computed anchor point on the frame before and the frame after each cut from round.mp4. I looked at the
  result: the mark sits on the same feature both sides (box→box, coil→coil, face→face, compass→compass, box→trunk).
- Audio, measured only (`sound.py`): voice peak -2.9 dBFS, RMS -21.5 dB. Cues peak -19 dBFS, RMS -43.8 dB. Each cue measured
  separately sits about 9–20 dB under the voice around it. The cues were first placed 6 dB lower (15–26 dB under) and raised.

## Sources
- Figure pages 1, 2, 3 and 7 of `media/ch14_THE-NAVIGATOR-vs-THE-CARTOGRAPHER/` (this project's own), loaded directly. Regions and
  transformations are in `assets/sources.json`.
- Voice: `voice.wav`, synthetic (Kokoro-82M), unchanged.
- Cues: all newly synthesized in `sound.py` from seeded noise and sine partials. No recordings, no music.
- No archive clips were used (`forage.py` not used). Nothing else came from outside the repository.
- Lineage: A Walk Through H (Greenaway, 1978) is known here only from the BFI text description in the prompt's research record. No
  film was watched, and nothing here claims formal fidelity to it.

## Substitutions
- **SCION 27 (Remotion):** the kit's canvas renderer stands in. The declarative part is `SHOTS`/`EDGES`/`EVENTS` data in scene.js,
  so a re-time is a data change.
- **SCION 30/29/31 (SAM 2, GrabCut, alpha matting):** not used. As the film's casting notes say, the figures are small, so the pages
  are used whole as boards. The only "cut" is a circular code clip of the compass rose. The only paint-out is a rough copy-over of
  one caption box, hidden under fog.
- **SCION 45 (occlusion compositing):** layer order is fixed in `draw()`: page → fog → glows → overlays → apparatus. There are no
  contact shadows because nothing is cut out.
- **No tracker:** the camera path is hand-keyed in page pixels and checked numerically.
- **earshot (listening) is not installed and was not installed tonight.** The audio has been measured but not listened to by any tool
  or person.

## Evidence
- **watched**:
  - 24-frame sheet of the final render (`sheet.jpg`);
  - dense sheets over 19.8–23.8 s and 15.5–19.5 s (the busiest stretches: rule sparks, whip, sheets, compass, bearing, two cuts);
  - before/after frames of all 5 cuts with anchor marks;
  - the full-resolution last frame and frame 255.
  - Subtitles are readable on their dark box in every sampled frame.
  - No figure that matters sits under the band except the stack at 12–13 s, before it is the subject; at 17.6 s it is framed above
    the band.
  - The longest sampled stretch without a new event is about 1.5 s (wide hold 8.75–10.2 s, with fog drifting).
  - Both script lines are present in the subtitles.
  - There are no cut-out figures, so no halos or holes to check.
- **rendered, not watched**: the frames between sampled ones. I did not play the film at normal speed with sound.
- **measured, not listened**: cue timing (taken from the same `EVENTS` the picture uses) and cue levels.
- **not done**: independent critic review; any listening check; word-level alignment. Word times are estimated by spreading
  characters across phrases found from pauses in the voice envelope, and are accurate to about ±0.2 s.

## Known gaps
- The Cartographer is drawn by different hands on p.2 and p.3 (young in a robe, old with a beard). The round states this as an edge
  relation rather than hiding it. A critic may still find it confusing.
- Word times are estimated from pauses, not aligned. The rule-window glows and the "dense" thickening could land up to about 0.2 s
  off their words.
- The sound cues have never been heard. They are quiet by design, but nobody has checked whether they read, or whether the slides and
  ticks sound cheap.
- The map card's third line (the edge relation) is 14 px italic and on screen for about 3 s. It is a lot of text to read with the sound
  off while subtitles are also showing.
- The ink-splat "collapsing rules" on p.7 and the Navigator's shattering vines on p.2 are visible. They hint at the film's later
  rounds.
- The house subtitle chunking sometimes shows the next phrase about 0.2 s before it is spoken (for example at the E5 cut). This comes
  from the house subtitle code and was left as is.
