# M-27 · R1 “The speed of a horse” — SCION 79 run (The Qatsi Trilogy: Three Regimes of Technological Time)

Lead swarm: SCION 79 (prompt SHA-1 99d5602366474fcadc007ec9136f7b3fbd168532). Support: SCION 91 (momentum across an honest discontinuity).
This was one sitting by one agent, who played the builder roles in turn: systems researcher, temporal editor, image-transform artist and composer.
No independent critic has seen this yet. The critic's review comes after this file. Nothing here is a verdict.

## Thesis and protected invariants
**Thesis.** One message (“PORK PRICE · CHICAGO → N.Y.”, the Transmitter's own thought on page 2) is carried at three speeds, and each speed has its own kind of time:
- a rider, in **embodied** time: archive footage at 1:1, never put on a beat grid;
- a wire, in **infrastructure** time: archive footage compressed 2:1, with the message turning to light;
- a train, as **mediated** images: one archive shot cropped, mirrored, duplicated three times and re-timed, each copy labelled.

The message always travels left to right. Where it is slow, it keeps its place on screen across the cut. A route strip (CHICAGO → NEW YORK) restores the context at every leap.
The round ends on the riders again, unaltered: the message leaves them at the speed of light on “without the body”, and the bodies ride on.
The empty result I set out to avoid was three increasingly futuristic illustrations of “faster is better”. The return to the riders is there to stop the round from ranking them.

Protected invariants (from the prompt, kept in `assets/timeline.json`):
- **The three modes are explicit.** Every shot unit carries `mode` = speaker | embodied | infrastructure | mediated (`units`).
- **No place equals backwardness.** No region is named for the horse. The rider footage is labelled on screen as a 1992 staged reenactment, and it ends the round as the plain view, not as “the past”. The train derivatives are labelled “not a record of any named city”.
- **Digital alteration stays traceable.** Each derivative shows its id and its operations on its own frame (`D1 · crop · mirror · +0.00 s ×1`). Its full lineage is in `timeline.json` → `derivs`. Every archive shot shows a status tag: title, year, clip id, interval and time ratio.
- **Numerical (checked in build.py, asserted).** Output duration × ratio = source duration for every clip unit, and the source interval lies inside the fetched frames:
  S2 4.291 s × 1 = 4.291 s (rider clip 14.0–18.291 s) · S3 2.542 s × 2 = 5.084 s (wire clip 26.05–31.134 s) · S6 3.584 s × 1 = 3.584 s (rider clip 17.6–21.184 s).
  The units tile 0–20.417 s with no gap. The video is 490 frames at 24 fps, 1280×720, h264 + aac, 20.417 s (ffprobe).

## What is on screen, and why (cut on the word; times are cues from the voice envelope)
| unit | time | mode | words | picture |
|---|---|---|---|---|
| S1 | 0.00–2.04 | speaker | “Speed is everything.” | Page 2: the Transmitter at his key. His jaw moves with the voice. He presses the key on “Speed” and on “everything”, with a spark at the key. On “everything” the message slip leaves the key and climbs the page's bolt. |
| S2 | 2.04–6.33 | embodied | “Before the telegraph … the speed of a horse.” | Cut on “Before”: riders at a gallop, 1:1. The slip rides the lead rider's back, bobbing with the stride. The route strip's marker crawls (HORSE RELAY · about 4 days, est.) and brightens on “horse”. |
| S3 | 6.33–8.88 | infrastructure | “Now, it moves at the speed of light.” | Cut on “Now”: wires and poles seen from a moving vehicle, compressed 2:1. The slip enters where the rider left it, then accelerates along the wires with a streak. On “light” the frame flashes and the message is pulses of light crossing the frame in a sixth of a second. The route marker jumps to NEW YORK (TELEGRAPH · seconds). |
| S4 | 8.88–12.75 | mediated (the page) | “We can send the price of pork from Chicago to New York in seconds.” | Page 2 again. The key on “send” emits the slip. The PORK PRICE WIRE thought pulses on “pork”. CHICAGO is tagged at the bolt's tail on “Chicago”, and the camera follows the slip along the page's own bolt. NEW YORK lands on “New York”, and the slip arrives with a flash on “seconds”. |
| S5 | 12.75–16.83 | mediated (derivatives) | “We can control markets. We can unite the nation.” | Three labelled copies of one train shot, staggered, each on its own clock (+0.00 s ×1, +1.25 s ×1.5, +2.50 s ×0.7), each with its own copy of the slip at its own phase. On “markets” the copies flash and line up at the same place at the same moment. On “unite” the three panels lock into one band on one clock, the copies merge into one slip, and “ONE CLOCK” appears. The route marker is at EXPRESS TRAIN · about 20 h (1902 schedule). |
| S6 | 16.83–20.42 | embodied | “Communication is transportation without the body.” | Cut on “Communication”: the riders again, unaltered except for the crop to frame, 1:1. The slip rides, then leaves on “without”, streaking off right as light. The route strip goes on “body”, the status tag goes after the line, and the last 0.7 s is the riders alone. That frame is the last image. |

House subtitles are on, and every spoken word appears in them.

## How each native primitive exists
- **Mode-tagged shot units.** `build.py` → `units` in `assets/timeline.json`. In `scene.js`: `UNITS`, `unitAt()`, and `SHOTS` (one function per unit, `S1`…`S6`).
- **Capture/output time ratios.** `units[].ratio`, `src_t0`, `src_t1`, and the `check` string. In `scene.js`: `clipTime()` and `frameOf()` (1:1 rider, 2:1 wire).
- **Measured action cycles and pause intervals.** `STRIDE` and `gallop()` in `scene.js`: the rider's stride period (0.43 s, read off the frames; an estimate, not tracked) drives the slip's bob. In `build.py` the S2 score is played by a seeded, wandering stride, never quantised. The pause intervals are the voice's own phrase gaps (`phrases()` → `cues`). The cuts sit on them.
- **Transformation lineage for altered images.** `derivs` in `timeline.json`: parent clip, parent interval, ops list, offset, rate and crop. In `scene.js`: `derivTime()`, plus the label drawn on each derivative in `S5`, and `lineage()`, which tags the status of every shot.
- **Original score: pulse, phrase, counter-rhythm.** `build.py` writes `score_events` into `timeline.json` and mixes `round.wav`. The phrase (D F A G) is newly composed for this round and does not imitate Glass. Its relation to the action changes by unit:
  - S1: key clicks over a drone that is entering.
  - S2: the phrase played by the gallop (thumps in a three-beat stride, unquantised).
  - S3: the same phrase compressed onto a regular 12-notes-per-second grid, rising, then one held high tone on “light”.
  - S4: a telegraph click train while the slip runs the bolt, and a ping on arrival.
  - S5: three voices of the phrase, each on its derivative's clock and out of phase, snapping to a unison chord on “unite”.
  - S6: the gallop returns and thins, a light tone leaves on “without”, then nothing but the voice.
- **Context and analogy markers for cross-site transitions (SCION 91).** `route()`: the CHICAGO → NEW YORK strip, showing which carrier has the message and how long that carrier takes. The time estimates are flagged “est.” or carry their source. `slip()` + `riderPoint()` keep the message continuous in position and direction across the rider→wire cut, and continuous in direction across every other cut.
- **Page 2 as a stage.** `pageCam()`, `pageDraw()`, `press()` (forearm rotated about the shoulder seam) and `jawOpen()` (a chin polygon cut from the page itself drops with the voice, SCION 47), plus `boltAt()` (a path along the page's own bolt).

## Hard proof passage
I rendered the proof passage first: 4.5–9.5 s, rider → wire → page, the three regimes back to back. I read it as a 24-frame sheet before the full round. It showed three things:
- The slip held its screen position across the rider→wire cut, so the leap reads as the same message.
- The first 0.1 s of the wire shot was a dark leader, so S3's source start was moved from 25.9 s to 26.05 s.
- The “light” moment reads as orange pulses on the wires plus a flash. The pulses follow a drawn line, not a tracked wire.

Fixes from looking at stills and the full render:
- **S5 layout.** The first S5 was three full-width strips (8:1 crops), and in it the train could not be recognised. It became three staggered 3:2 copies that lock into one band on “unite”. The parent interval was widened to 0–4.5 s so that the locomotive head-on comes round in the loops.
- **Framing.** The page framing was lowered so that the top line of the speech bubble is not cut off.
- **CHICAGO tag.** It was moved above the waiting slip, and it now fades once the slip leaves, because during the pan it slid behind the subtitles.
- **Jaw.** The first jaw was a rectangle and showed a hard block edge on the collar. It became a chin polygon.
- **Plate.** The plate patch under the forearm smeared the shoulder seam, so it is now drawn only beyond the body's edge.

## Sound
`round.wav` = `voice.wav` (synthetic voice, Kokoro-82M, untouched) + the newly composed score from `build.py`, mono 24 kHz. I rendered with `--audio round.wav`, which is the one deviation from the plain render command.
Measured: the score RMS is 17.9 dB under the voice. In the final file the mean is −25.4 dB and the max −4.1 dB.
The archive clips came as frames only, so the round has **no site sound**. The ending is the voice, then silence, not the riders' own sound.
**No one has listened to the mix.** Whether the S3 pulse or the S5 phasing crowds the words is unknown.

## Sources
- Figure page (this project's own): `media/ch27_THE-TRANSMITTER-vs-THE-RITUALIST/2.png`. It supplies the whole page as the S1/S4 stage, the forearm cut `assets/tx_arm.png` (SAM 2 via cut.py: box, prompts and IoU 0.863 are in `assets/assets.json`), and the plate `assets/p2_plate.jpg` (cut.py `--plate`). The jaw and the thought-bubble pulse are drawn from the page image itself at run time.
- Archive clips (Moving Image Archive records, reported public-domain collection footage; reported, not checked). Each was fetched with forage.py and has `frames.json` in its folder. Times are clip-relative. The clip's place in the film is its interval start plus the clip time, assuming the archive file is the clip, whose length matches the interval.
  - `e38dc586-7cdd-5ad6-815b-95c244583b8b` — “Spanish Empire in the New World” (1992), a staged educational reenactment.
    - Clip interval in the film: 198.897–258.897 s. Fetched 13.9–21.2 s; used 14.0–18.291 s (S2) and 17.6–21.184 s (S6).
    - Page: https://www.movingimagearchive.com/sources/spanish-empire-in-the-new-world-3a0274ef?clip=e38dc586-7cdd-5ad6-815b-95c244583b8b
    - The doodle index files this clip under “dragon”, which is a model's misreading.
    - It stands in for “a mounted courier”: these are lancers on a beach, not mail riders. The on-screen tag says it is a staged reenactment.
  - `04e7ce53-e0fa-5ab6-8a4a-23227e67099e` — “Singing Wires” (1951).
    - Clip interval in the film: 1280.41–1325.13 s. Fetched 25.9–31.6 s; used 26.05–31.134 s at 2:1 (S3).
    - Page: https://www.movingimagearchive.com/sources/singing-wires-d80fe718?clip=04e7ce53-e0fa-5ab6-8a4a-23227e67099e
    - These are telephone/power lines in 1951, standing in for telegraph wire.
  - `a7c94f0b-4305-5bb6-b2c4-250871352913` — “This Nation's Power” (1940).
    - Clip interval in the film: 206.899–227.961 s. Fetched 0–5.9 s; used 0–4.5 s as the parent of D1–D3, cropped, mirrored and re-timed (S5).
    - Page: https://www.movingimagearchive.com/sources/this-nations-power-3a1f9b16?clip=a7c94f0b-4305-5bb6-b2c4-250871352913
- Looked at and not used: Western Cattle Sequence (1936), Out West (1918, slapstick on a freight train), Telephone and Telegraph (1946, relay racks), Broadway Limited (1941, tracks), Singing Wires `3c53a1ff…`, A Continent Is Bridged (1940), White Ammunition (1942), Boulder Dam, Triple Goodness. No feature-film (WarGames) material was used.
- Facts on screen:
  - “about 4 days” for a horse relay from Chicago to New York is my estimate (about 790 miles at a Pony-Express-like relay pace) and is marked est. on screen.
  - “about 20 h” is the 1902 Twentieth Century Limited schedule, given from general knowledge and not checked against a source tonight.
  - “seconds” is the speaker's claim.

## Substitutions for tools that were not here
- **Remotion (SCION 27)** → `scene.js` on the house `render.mjs` (Chromium + ffmpeg). The data lives in `assets/timeline.json` and is written by `build.py`, so a re-voice or a recast is a rebuild, not a rewrite.
  - Caveat: `build.py` asserts 22 voice phrases. A re-voice with a different phrasing will stop the build and ask for the cue map to be redone, rather than silently mis-cueing.
- **A tracker** → the slip's place on the lead rider is hand keyframes (`RIDER_AT`) plus a gallop bob, and the light follows a drawn line, not a tracked wire.
- **Alpha matting (SCION 31)**: not needed. There is no hair, smoke or glow edge on a moving cut.
- **Occlusion (SCION 45)**: the layer order is fixed: page < plate patch < forearm < jaw < spark < slip < route strip/tags < subtitles. The arm's contact with the key is its own drawn contact. The teal sliver of key under the fingers came along with the SAM 2 cut, so it moves down with the hand, as the key lever would.
- **Viseme rig (SCION 47)**: open/closed jaw driven by the voice envelope `api.env`. There are no phoneme shapes.

## Evidence
- **Watched** (frames of the final render, read as sheets, with exact frames pulled by number to check the cuts):
  - frame count 490; cuts at frames 49, 152, 213, 306 and 404;
  - the first frame is the complete page;
  - the last frame (489) is the riders, unaltered, with nothing overlaid;
  - the subtitles are readable in every sheet frame and every spoken word is in them;
  - the slip keeps its position across the rider→wire cut;
  - the key press and spark fall on “everything”, and the slip leaves the key there;
  - the CHICAGO and NEW YORK tags land in the right places;
  - the derivative labels are readable at full size;
  - the copies flash and align on “markets” and lock into one band on “unite”;
  - the slip leaves the riders on “without”;
  - there is no stretch of more than about 4 s without meaningful motion (the longest unit, S2, is 4.3 s of continuous gallop);
  - after the fixes, the forearm cut shows no halo at full resolution, and the plate smear at the shoulder is gone.
- **Rendered, not watched at normal speed**: I have not played the round in real time. Rhythm and how the momentum feels across the cuts are judged from frames only.
- **Measured**: the time-ratio checks above; the stream facts (h264 1280×720 24 fps, 490 frames, aac, 20.417 s); the levels (mean −25.4 dB, max −4.1 dB; score 17.9 dB under the voice).
- **Not done**:
  - listening to the mix;
  - an independent critique;
  - checking the archive rights records or the 1902 schedule figure.

## Gaps I know about
- **Estimated cues.** Seven word cues are syllable-share estimates inside a voiced phrase (`cues_estimated_within_phrase`: send, chicago, newyork, markets, unite, without, body). They could be a few frames off the word.
- **Subtitle chunks.** The house subtitle chunks run ahead of the voice in S3–S5. For example, “We can send the price of pork…” is on screen during “Now, it moves…”, and the S5 card shows “New York in seconds” while the line is already on markets.
- **S3.** The wire footage is a dim grey sky for its first second. The light pulses follow a drawn line that only roughly matches the real wires.
- **S5.** The derivatives are small and dark. The train reads mainly when the locomotive comes round in the loop.
- **The rider stand-in.** It is a 1992 reenactment of lancers, not a courier. It is labelled, but a viewer may read conquest into it.
- **Jaw and arm.** When the jaw opens, its left outline shows a small step. A trace of the plate's inpaint can show above the fingers on a press.
- **No site sound.** The ending's “ordinary view” is silent apart from the voice.
- **The Ritualist does not appear in this round.** Whether the argument stays “not a ladder of progress” rests on the return to the riders. Only a viewer can say whether it does.

## Repair (after independent critique)
The sections above describe the round as first made. Where they describe S4, S5, the page framing or the "This Nation's Power" clip, this section supersedes them.

**What the critic found.** Verdict: repair (`CRITIC.md`, `critic.json`). The largest gap was the train, the third of the three speeds. From 12.65 to 16.7 s it did not read as a train or as a speed. The screen showed three small, dark, nearly identical crops of a carriage side on a black field, and the locomotive was visible for only a few frames. Just before it, the still page came back from 8.83 to 12.5 s, and for about 1.7 s only the slip moved by a few pixels. The first frame had a cut-off "THE TRANSMITTER" caption at the top and a "YOU A / OBSESS" balloon fragment at the bottom right.

**The cause.** I reproduced the defect by laying out all 71 frames of the old parent clip (`a7c94f0b…`, "This Nation's Power", 0–5.9 s). Only frames 0–4 (0.4 s) show the locomotive. The other 66 frames are one low-angle view of a dark carriage side whose only motion is in a surface with no texture. So the derivatives were cut from a source in which the train barely travels. Looping its first 4.5 s just showed the same static grey side three times. Making the copies smaller and staggered was a layout answer to a source problem. In S4, the cause was in the data: the key was pressed once (on "send"), and the slip waited at the bolt's tail until "Chicago", so nothing was scheduled to move between 9.8 and 10.8 s. The first-frame defect came from a framing (`F1`) chosen to keep the speech balloon whole. At 16:9 it could not hold both the caption at the top and the key without catching the Ritualist's balloon at the bottom right.

**What changed.**
- **S5, the train: new parent shot.** I foraged again on "express train" and looked at six candidate clips as 1 fps sheets. I chose `55a22f8d-57c9-586e-8b19-af4ca25ff40c`, "The Big Train (Part II)" (1950), Moving Image Archive, clip interval in the film 162.663–213.18 s. Page: https://www.movingimagearchive.com/sources/big-train-the-part-ii-b8c82d6e?clip=55a22f8d-57c9-586e-8b19-af4ca25ff40c. The shot is a streamliner that comes towards the camera under telegraph poles and passes it. It was fetched at 13.0–23.9 s, 12 fps, into `assets/bigtrain/`, and clip time 13.4–21.566 s is used. Its records report public-domain collection footage; that is reported, not checked. The old `assets/train/` is removed, and it stays in git history.
- **S5, the derivatives (`build.py` → `derivs`; `scene.js` → `derivTime()`, `trainView()`, `ANCHOR`/`anchorAt()`, `S5`).** The derivatives no longer loop. Each one runs forward on its own clock (`t_at`, `src_at`, `rate`), and each is mirrored so the train travels left to right, as the message does.
  - 12.75–14.13 s ("We can control"): **D1** fills the frame, re-timed at 2:1, with the slip riding the locomotive's nose. The nose position comes from hand keyframes read off the frames; there is no tracker here.
  - On "markets": D1 splits into three full-height panels, D3 (×1.5, behind), D1 (×2) and D2 (×2.5, ahead). They show the same train at three moments, and each moves and carries its own slip.
  - On "unite": all three take D1's clock and merge back into one full frame as the train passes the camera. "ONE CLOCK" appears, and one slip rides the passing side to where the riders pick it up at the next cut.
  - The lineage line now reads: `DERIVATIVES of "The Big Train (Part II)" (1950) · 55a22f8d · 13.4–21.6 s · cropped, mirrored, duplicated, re-timed · not a record of the Chicago–New York run`. Each panel carries its id, operations, rate and current source time. Asserted check in `build.py`: S5 output 4.083 s × 2 = source 8.166 s (13.4–21.566 s), inside the fetched cut, and every derivative's parent interval lies inside the fetched cut.
  - The locomotive carries "New York Central" lettering. The slip covers the name plate, and the lineage line says the footage is not a record of this route.
- **S4, the page (`build.py` → `keying`; `scene.js` → `presses()`, `press()`, `S4`).**
  - The Transmitter now keys the message: 10 presses, short and long, from "We can send" to "seconds", never more than 0.5 s apart (asserted). This is not claimed to be real Morse.
  - Each press sparks at the key and sends a pulse of light up the page's own bolt.
  - The slip leaves the key on "send", creeps up the bolt while the key works, then runs from CHICAGO to NEW YORK and arrives on "seconds".
  - The slow push-in that cropped the balloon text is gone: the page camera holds still in S4. The score's S4 clicks now sit on the same presses (a down click and a softer up click), so sound and picture share one list.
- **Page framing (`F1`, `F1_END`, `PAGE_FLOOR`).** The page is now framed from its top edge, so the whole "THE TRANSMITTER" caption shows. An ink band closes the image below page y = 938, where the subtitles sit, so no part of the Ritualist's balloon shows. S1 keeps a 1% push that crops nothing. In S4 the route strip starts right of the page's caption, and the lineage tag sits at the lower left.
- **Strengths kept.** These are unchanged: the one slip carried across every cut, the riders arriving on "Before" at 1:1, the wire passage at 2:1 with the light, the on-screen lineage and status tags, the subtitles, and the ending on the unaltered riders.

**What I saw afterwards** (watched: frames of the new render).
- `round.mp4` is 490 frames, 1280×720, 24 fps, H.264 + AAC, 20.417 s. It was rendered with `--audio round.wav`, rebuilt by `build.py`; the score is 17.9 dB under the voice.
- Dense sheet, 12.7–16.7 s, 24 frames: every frame shows the train across the full frame width. The slip's position and the train's size or position change from frame to frame. From "markets" to "unite", three panels each show their own moving train and their own slip. After "unite" the train passes in one frame under "ONE CLOCK".
- Dense sheet, 8.8–12.7 s: every frame has a moving pulse on the bolt, a key spark or a slip move. CHICAGO lands at the bolt's tail and NEW YORK at its head. The slip no longer runs off the right edge at arrival; I fixed that after the first stills.
- Frame 0, full size: the whole "THE TRANSMITTER" caption, the whole speech balloon and the whole thought bubble, with an ink band at the bottom. There is no "YOU A / OBSESS" fragment.
- 24-frame sheet of the whole round (`sheet.jpg`): S1–S6 are in order, and the subtitles are readable.

**Remaining limitations.**
- The S4 page still shows its own balloon, with the round's last line ("Communication is transportation WITHOUT THE BODY"), from frame 0. That is the page as drawn.
- The approach in the first second of D1 is slow even at 2:1. Its motion is mostly the slip, the growing locomotive and the poles.
- The 1902 schedule figure sits over 1950 footage, and it is still not checked.
- The merge on "unite" briefly shows panel edges, for about 0.3 s.
- No one has listened to the mix.
- The archive rights records of the new clip are reported, not checked.

This repair has not been independently re-reviewed.
