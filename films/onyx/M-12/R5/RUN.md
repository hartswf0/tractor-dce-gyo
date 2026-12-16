# M-12 R5 "Language is this city" · SCION 83 Berlin: Symphony of a Great City — Civic Rhythm with Unequal Pulses

Support: SCION 68 Powers of Ten (one located subject carried across scales). Lead swarm of the film: SCION 55 (one word, "slab", in its uses).
Treatment: forage. Prompt SHA-1 bf03c58f0faf5869bf02cc28a1a9c5d77ff6deaf.
Output: `round.mp4`, 1280×720, 24 fps, 729 frames (30.375 s), H.264 + AAC. Rendered with
`node tools/onyx/render.mjs films/onyx/M-12/R5 --audio round.wav`. Revision: the commit that holds this file.
The voices are synthetic (Kokoro-82M). The score is newly composed in code (`sound.py`). No location audio is used anywhere.
No independent critic has run yet, so acceptance is pending.

## Thesis

When the Foreman says "Language is this city", the frame leaves the drawn building site for a real city: real places, each moving at its own measured tempo, each placed on the drawn map, with one person who waits while everything else moves. Then one shape, the slab, turns up in three shots, and each shot widens to show what the slab is for. Meaning shows up as use, at different tempos. It is not one calculus.

## Protected invariants I named

1. **No false single day.** The footage comes from 8 films made between 1932 and 2007 (two are undated), in several cities. A strip at the top of every archive frame says "A CONSTRUCTED DAY · edited from 8 films, 1932–2007, not one recorded day". The day phases (FLOWS › PAUSE › USE › CLOSING › BEDROCK) are phases the edit assigns. They are not recording times.
2. **One slower activity resists the beat.** In the pause (14.37–17.92 s) a woman stands at a level crossing in Valley Town (1940) at 1× while a freight train and a man go past her. The score stops there. A counter shows how long she has been waiting.
3. **Graphic matches keep their function.** Each slab match (an orange parallelogram over a tight, desaturated crop) opens out within about 0.6 s to the full shot. The label then changes from "SLAB ?" to what that thing is for: "steel laid, to be poured", "paved, to be driven on", "slate, to be written on".
4. **Every foraged shot says what it is.** Each one carries its title, year, MIA id and source timecode, and is marked "1×", "1× looped" or "shown 12×". A label never claims more than the shot shows: the blackboard is "notation, not chemistry", and the crew shot carries "silent: no cry is heard".
5. **Sound honesty.** The archive films are silent here. The score is original and synthesized. The street sound in the pause is a synthetic stand-in, and the frame says so: "sound: score stops; synthetic street stand-in, not location audio". The Berlin reference's soundtrack is not used.
6. **The voice is the clock.** Every passage boundary and word cue comes from `cues.json`, which `cues.py` computes from the voice's own pauses and loudness onsets. `scene.js` and `sound.py` read the same file.

## What is on screen and why (times from cues.json)

- **0–0.95 s, page 1.** The round opens on the slab, cut tight from the film's own first page (CLANG!, RUMBLE!). The camera pulls out to the Bishop and the Foreman on the site. This is "pulling out from one slab".
- **0.95–1.07 s.** A whip to page 7.
- **1.07–4.33 s, page 7, "sweeps his arm".** The Foreman's pointing arm was cut out and split at the sleeve. It starts lowered toward the ground and sweeps up into the page's own pointing pose (1.19–2.05 s), leaving a short orange trail at the fingertip. The camera then follows the arm across the drawn city: old town on the left, new blocks on the right.
- **4.33–7.23 s, "a calculus of logic, Bishop".** A ruled grid of logic symbols covers the map, and every cell pulses on one shared 0.50 s beat ("one beat for every place"). On "Bishop" (6.75 s) the cells fall away in a staggered order and the drawn city shows through.
- **7.23–8.62 s, "It is this city" (Powers of Ten).** The camera dives into the drawn old town (×1 to ×5.2). On "city" (8.14 s) it crossfades into a real city seen from the air: *San Francisco by the Golden Gate* (1932).
- **8.62–14.37 s, "a maze of old streets, new suburbs, chemical notations, and primitive cries".** The symphony board. Each place comes in on its own words and flies out of its locator dot on page 7, the contextual wide shot that stays on the right:
  1. OLD STREETS (Valley Town 1940, an alley).
  2. NEW SUBURBS (According to Plan 1952, a new tract).
  3. NOTATIONS (a 1961 blackboard in use).
  4. CRIES (Golden Gate City, a crew hauling).

  Under the map, pulse lanes show the calculus's fixed 0.5 s tick next to each shot's *measured* motion energy, with that shot's own beats as dots. A panel's border flashes orange on each of its own beats, and an arrow shows its measured flow direction. The beats do not line up.
- **14.37–17.92 s, "To understand it, you must not ask what a word is".** The pause, at 1×. Valley Town appears again ("as in 1: another corner of the town").
- **17.92–20.35 s, "You must ask how it is used".** The pulse comes back through a practical encounter: a boy pulls a cart past doorsteps (A Place to Live, 1948). "how it is used" lands on "used".
- **20.35–25.21 s, "The meaning of a word is its use in the language-game".** The slab relay. On "meaning", "use" and "language-game" a shot opens, tight and grey, under the slab outline: rebar laid for a pour, then a paved tract road, then a blackboard. The outline flies from one shot to the next. Each shot widens to its context and names its use. From "explanations" (23.67 s) the three shots stop one by one and are marked "ENDS". These are the closures.
- **25.21–27.33 s, "come to an end not when we find the 'essence'".** Evening: towers and a crane, with windows lighting up (Another Suburban Sky, 2007, a time-lapse shown 12×). On "essence" a glowing slab outline marked "essence"? appears in the sky, cracks and is gone.
- **27.33–29.17 s, "the bedrock of how we act".** The camera tilts down into page 8, the bedrock of working hands under "EXPLANATIONS STOP HERE." The frame jolts on "bedrock".
- **29.17–30.375 s, the return.** The opening frame again, now in evening light. The slab is chalked with the uses the round showed: poured, driven on, written on, carted. The last frame is a complete image.

## The swarm's native primitives, and where they live

- **Place/time blocks with declared recording dates:** `PLACES` in `scene.js` gives each shot's title, year and what it shows. `srcTag()` prints title, year, MIA id and source timecode on screen. `dayStrip()` is the constructed-day disclosure.
- **Motion direction, cycle and density annotations:** `motion.py` writes `motion.json`, which records per clip and per frame: energy (smoothed so the film-transfer frame-repeat cadence does not make a false 0.33 s beat), Farneback mean flow dx/dy, moving-area density, energy peaks and the median interval between peaks. `lanes()`, `flowArrow()` and `isPeak()` draw them.
- **Opening, shift-change, pause and closure events:** `cues.json` events, built by `cues.py` from the voice: board0, pause0, use0, relay0, shut0, dusk0, bed0, ret0. `draw()` switches passage on them. The ENDS stamps are in `relayShot()`.
- **Graphic correspondences:** `MATCHES` (clip, crop, use) and `slabOutline()` in `relayShot()`/`relay()`. The page-7 locator dots in `board()` tie each drawn district to a real shot.
- **Original rhythmic score and actual location-sound layers:** `sound.py` writes `round.wav` and `sound.json` (cue log, levels). Board notes fall on each shot's measured peaks, and the cart rattle falls on the cart's peaks. There are **no actual location-sound layers**: none is available, and the pause uses a labelled synthetic stand-in.
- **Recurring-site anchors and contextual wide shots:** the page-1 slab opens and closes the round. Page 7 appears as the sweep, the calculus ground and the board's locator map. Valley Town appears as the alley and again as the crossing.
- **SCION 68 (scale):** `dive()` goes drawn page ×1 → ×5.2 → aerial, and the scale is shown on screen.
- **SCION 47 (voice as clock):** `cues.py` and `subs()`. Subtitle cards change on the voice's own pauses.
- **SCION 30/29 (masks, cut-outs):** `cut.py` (SAM 2, predicted IoU 0.897) cut the Foreman from page 7. `build_assets.py` then put back the rolled plan, which SAM had holed, as a 34 px capsule along its axis, filled the interior holes, split the arm at the sleeve, and made `p7_armplate.jpg` with only the arm region painted out (page texture from 125 px below, blended with a TELEA inpaint). All of this is recorded in `assets/assets.json`.
- **SCION 45 (occlusion):** the arm is drawn under the body sprite, so the sleeve covers the joint. The arm has a soft drop shadow.
- **SCION 54 (provenance):** each `assets/x_*/frames.json` keeps the source id, title, year, page, interval, the cut, reported rights and transforms (trim, re-encode).

## Hard proof passage and what it showed

Before the full render I rendered 29 single stills across the whole round and looked at them as two sheets. That was the proof pass for the theorem's core: the board's unequal pulses, the pause, and the relay from match to context. It showed eight problems, all fixed before the full render:

- The opening and closing framings put page 1's own caption ("A TIM INGOLD NARRATIVE") under the subtitle box. I reframed (zoom 3.6, centre y 1215).
- The calculus grid was too faint to read. I made the lines and symbols stronger.
- The aerial was blown up to 1.9× and was mush. It now plays at 1.04–1.35×.
- The bottom board panels and their source tags sat behind the two-line subtitle box. Panels are now 336×252 and end at y 560.
- The pause's "she waits" bracket was beside her, not on her. I re-read her position (x .76–.87) off the stills.
- The right-hand notes ran off the frame. They now fit within 34 characters.
- The relay began with 0.25 s of empty black. Its start was moved to "meaning" − 0.12 s.
- The return's chalk was too faint, and the evening light did not register. The grade and the chalk are now stronger.

## Looking at the final render

- `sheet.jpg` (24 frames).
- Dense 24-frame sheets of 0–4.4 s (opening and sweep), 9.4–13.4 s (the board, the busiest four seconds), 20.2–24.2 s (relay) and 25–29 s (dusk and bedrock).
- Full-size stills at 9.9, 15.6, 20.3 and 30.37 s.
- Exact-time frames at 0, 0.5, 1.3 and 2.4 s, extracted with ffmpeg.

Note: `sheet.py`'s time stamps read about one sampling step earlier than the frame shown. I used the ffmpeg frames to confirm the opening (0 s is the slab).

## Sources

Moving Image Archive, fetched with `tools/onyx/forage.py`. Its records report public-domain collection footage; that is reported, not checked. Archive sound is not used. Source seconds are the film's own timecode.

| on screen | MIA clip id | title | year | source interval (s) | page |
|---|---|---|---|---|---|
| aerial (8.1–14.4 s, dimmed behind the board) | 80666015-48b0-5921-a853-fb25b9a9b3ae | San Francisco by the Golden Gate | 1932 | 138.17–141.67 | movingimagearchive.com/sources/san-francisco-by-the-golden-gate-ecb135ee |
| 1 old streets | d558d30e-25d3-5597-b720-05d089217984 | Valley Town | 1940 | 158.29–160.19 (looped, marked) | movingimagearchive.com/sources/valley-town-9978c98d |
| 2 new suburbs, relay 2 | b28831bb-b0f0-5bf2-b688-9536822ae66c | According to Plan: The Story of Modern Sidewalls for the Homes of America | 1952 | 440.61–444.61 | …/according-to-plan-…-f9aa01e9 |
| 3 notations, relay 3 | c631d1a6-494f-5144-b54e-8abf995b819d | Junior High Schools in New York City | 1961 | 654.89–658.89 | …/junior-high-schools-in-new-york-city-0b467f9b |
| 4 cries | 24ada3da-bb7c-54ce-ba29-3fcf4d33eb9d | Golden Gate City | n.d. | 387.49–390.90 | …/golden-gate-city-f9fc6af6 |
| pause | d558d30e-25d3-5597-b720-05d089217984 | Valley Town | 1940 | 163.50–170.09 | …/valley-town-9978c98d |
| use (cart) | 41b2d863-bd5d-5b5e-87f4-4f01476b0dc9 | A Place to Live | 1948 | 482.18–491.18 | …/place-to-live-a-7f791137 |
| relay 1 (rebar) | eb9bd367-84b4-5128-a1c4-8a5def6237d4 | Builders of the Broad Highway 2 | n.d. | 360.09–364.49 | …/builders-of-the-broad-highway-2-1fe8a902 |
| dusk | 4807ee84-b7dc-5c82-8f5b-605f3397dcf1 | Another Suburban Sky – May 2007 | 2007 | 15.0–42.0 (2 fps, shown 12×) | …/another-suburban-sky-may-2007-…-12b074e1 |

Drawn material: film pages 1, 7 and 8 (`media/ch12_THE-BISHOP-vs-THE-FOREMAN/`), the project's own.

**Lineage inspection.** I looked at 3-frames-a-second samples of about 12 shot intervals of *Berlin: Symphony of a Great City* in the Moving Image Archive copy: the station arrival, crowds on platforms and stairs, the café terrace, traffic police and a bell, a man on a bench, the canal bridge. These were picture samples only. I did not watch the whole film and heard no sound. I used them as reference only: no Berlin frame is in the round. The round's form is an interpretation of the documented description plus those samples. It does not claim close formal fidelity.

## Substitutions for tools that were not here

- Remotion → the house `scene.js`/`render.mjs` compiler, with every timing taken from `cues.json`.
- A tracker or optical-flow annotation tool → `motion.py` (OpenCV Farneback and frame differencing on the fetched frames).
- Location sound and a composer → `sound.py`, synthesized in numpy and labelled as such. There is no location audio at all.
- A listening tool (earshot is not installed here) → levels were measured only.
- Matting (SCION 31) → not needed; there is no hair or smoke edge in the cut.

## Evidence

- **watched** (frames of the final render): the round opens on the slab at 0 s and ends on the evening slab with its four chalked uses. The arm sweeps on "sweeps" (1.19–2.05 s). The calculus grid pulses and falls on "Bishop". The dive crossfades to the aerial on "city". The four board panels enter on "maze", "new suburbs", "chemical", "primitive", each from its page-7 dot. The pause has the counter and the bracket on the woman. The cart is on screen for "how it is used". The three relay matches open on "meaning", "use" and "language-game" and widen to their uses, then stop and are marked ENDS from 23.67 s. Dusk with the "essence" outline is at 26.4–27.2 s, and page 8 with the jolt at 28.6 s. Every subtitle card is readable, and nothing that matters sits below y≈560 while a subtitle shows. All 9 spoken pieces appear as subtitle cards.
- **measured:** 729 frames, 1280×720, 24/1, h264 + aac, 30.375 s (ffprobe). Volume: mean −24.5 dB, max −4.0 dB (ffmpeg volumedetect). Mix RMS: voice −22.1 dB, score −30.7 dB, street stand-in −39.7 dB over the whole file; peak 0.891 (`sound.json`). `assets/` is 11.50 MB.
- **rendered, not watched:** frame-to-frame smoothness of the board's flying panels between the sampled frames; the exact frame on which each orange beat flash lands.
- **not done:** listening to the mix (no listening tool; levels only); independent critique (left to the critic); forked hypotheses (no repair failed twice).

## Gaps I know about

- The "constructed day" is thin. Only the dusk shot is visibly a time of day. The morning, flows and use phases are assigned by the edit, not shown by light. The day strip says so, but the viewer has to read it.
- The board panels are small (336×252), so their unequal tempos are easier to read in the lanes than in the pictures.
- The arm's painted-out patch on page 7 is soft. It is visible for about 0.6 s while the arm is low (1.1–1.7 s).
- Golden Gate City and Builders of the Broad Highway have no year in their records ("n.d."). Cities are not given for every shot.
- The dusk clip runs out about 0.2 s before the tilt to page 8 finishes and holds its last frame there. That hold is not marked.
- The sound mix has not been heard by any listener, human or tool.
