# CRITIC · ONYX M-49 "Through the channel" · beat B

Judged blind: I looked only at `out/beat.mp4`. Frames, sheets and measurements are in `critic/`.
The file is 1280x720, 24 fps, 343 frames, so the video lasts 14.29 s. The AAC stereo audio lasts 14.40 s.
**I did not listen to the audio.** Every audio statement below comes from measurement: ebur128, a 50 ms RMS envelope, spectral centroid and flatness, and a click scan.

Shot map, from frame differencing:
- A, 0.00–1.875: Planner close-up, cool grade.
- B, 1.875–5.25: cargo ship 1 entering, with an overlay of channel lines and a red track.
- C, 5.25–6.958: a hand drawing on a map, cool grade.
- D, 6.958–8.417: breaking surf, with red streamlines.
- E, 8.417–10.667: hands on a handwheel, with a red trace.
- F, 10.667–12.583: Planner close-up again.
- G, 12.583–14.29: steamer, with channel lines, a red track and ticks.

## Verdict: **REPAIR** (not a pass)

The edit's structure is sound and the sound is locked to the cuts. But the graphics that carry the Pilot's argument are not measurements, and in places they contradict the footage. Several spoken actions are not visible on screen.

## What works
- **Every phrase is held inside its own shot.** The cuts at 1.875, 5.25, 6.958, 8.417, 10.667 and 12.583 fall on phrase boundaries. Measured speech runs:
  - 0.55–~1.7 on A
  - ~1.9–4.4 on B
  - 5.35–6.5 on C
  - ~7.15–7.9 on D
  - 8.5–10.25 on E
  - 11.05–12.10 on F
  - 12.75–13.7 on G
- **The sound edits are locked to picture.**
  - The ambience bed drops at the cuts: −33 to −45 dB at 5.25–5.30, and −32 to −43 dB at 10.65–10.70.
  - There are two deliberate pre-laps. A broadband surf wash (flatness 0.4–0.5, centroid about 5 kHz) starts at 6.6 s, 0.36 s before the water cut. The ship bed rises at 12.50, two frames before the 12.583 cut.
  - The click scan finds no clicks at any cut.
- **Loudness is sane.** Integrated −18.0 LUFS, true peak −2.7 dBTP, LRA 2.9 LU. Speech sits about 15–30 dB above the bed, and the mix is near-mono (L/R correlation 0.94).
- **The grade makes an argument.** The Planner and the chart are cool blue-grey (A, C, F); the Pilot's world is warm sepia (B, D, E, G). The Planner bookends the beat at A and F.
- **The channel lines in B are close to pinned.** I tracked the breakwater tower from 2.25 to 5.12 s: dx −101 px, dy +5 px. A line fixed to the water would therefore drop about 13 px; the lines dropped 16 px. The residual is about 3 px, which is acceptable.
- **The bow marker in B follows the bow** to within about 10–15 px for the whole shot.
- **The water streamlines in D behave like a measurement.** Block by block, their orientation agrees with the footage's own optical flow, computed with the red inpainted out: median difference 7–17° at 7.33, 7.58, 7.83 and 8.08 s.
- **Subtitles are well timed.** Each one appears at or just before its speech onset and clears before the next cut. The serif type with drop shadow is readable on every background.
- **The first frame stands as an image.** It is a strong portrait, if soft from upscaling.

## The largest gap
**The graphics that claim to record the Pilot's "continual small correction" are invented, so the beat's central claim rests on fake data.**
- **The wheel trace (E) does not follow the wheel.** I measured the wheel's rotation by rotational template matching around the hub, with correlation 0.98–1.00.
  - From 8.71 to 9.38 the wheel is still (0.0 ± 0.25°), yet the trace swings about 47 px (y 540 to 587).
  - From 9.38 to 9.71 the wheel actually turns about 6°, and the trace is nearly flat (y 568–580).
  - The trace also starts with a vertical jump from the baseline at 8.458, out in the black margin (x = 90).
- **The ship track in B re-randomises its wiggle every frame.**
  - Between consecutive frames, no rigid shift fits the track: the mean residual is 1.2–1.9 px, against under 0.4 px for a fixed line. The best-fit shift wanders between −46 and +56 px while the background moves 0 to −4 px.
  - In stabilised crops (`critic/trail_stab.png`) the far end creeps about 20 px against the breakwater between 2.75 and 4.0 s.
  - The "tiny corrections" are drawn as wiggles about ±3 px high, which is the same size as the boil itself, so they carry no information.
- **The track in G re-draws every second frame** (residual alternates 0.3–0.8 px and 1.7–2.1 px).
- **In G the overlay contradicts the footage.**
  - The steamer's real wake is visible at y ≈ 455–475 for x = 950–1230 at 12.7 s. The drawn channel's upper edge at those x positions is y = 512–534. The ship's actual course therefore runs 50–60 px outside the channel it is supposed to be threading.
  - The 16 "correction" ticks are revealed as a right-to-left sweep from 13.04 to 13.83 at about 800 px/s. They land on a stretch of track that the bow, which is out of frame to the left, passed earlier, so they are not tied to any event in the footage.
  - The channel graphic sits in almost the same screen position in B and G (the top line at x = 300 reads y = 452 at the end of B and 457 at the start of G), although these are different ships at different headings. It is a template, not a survey of either shot.

## Repair conditions (all checkable)
1. **Wheel trace (8.42–10.67).** Drive the trace from the measured wheel angle.
   - Pass if the per-frame trace value correlates with the measured spoke angle at r ≥ 0.9.
   - The trace stays flat within ±1 px wherever the rotation is under 0.5° per frame.
   - There is no jump from the baseline at the start.
   - The trace begins inside the picture area (x ≥ the image's left edge, about 110–160).
   - If the footage holds no small corrections, the trace must show none. In that case find other footage; no honest overlay can add them.
2. **Ship tracks (B 1.875–5.25, G 12.58–14.29).** Once a point of the track is drawn, it must never change.
   - Frame-to-frame residual after compensating for the background is ≤ 0.5 px. It is 1.2–2.1 px now.
   - The track's tail stays pinned to the stabilised breakwater within ±3 px across each shot. It drifts about 20 px in B now.
   - Any lateral wiggle must come from the tracked bow position. If that is below the noise floor, draw a straight line.
3. **G must agree with its own footage.** Redraw the channel and track onto the ship's visible course: the wake at y ≈ 455–475 for x ≥ 950 at 12.7 s, followed through the shot. Otherwise drop the overlay from G.
   - Each tick must correspond to a measured event, or be removed.
   - The G channel lines must hold within ±3 px of the breakwater-derived motion. From 12.71 to 13.96 they drift about 6 px (16 px observed against about 10 px expected).
4. **Overlays stay inside the picture.** There must be zero overlay pixels in the 24 px side bars. Now there are 198–402 per frame in B and G, and 1,374 at 7.5 s in D.
5. **Actions visible while they are said.**
   - **"watches nervously" (0.5–1.875).** The Planner's eyes are lowered or closed and he is calm. Use a take where he visibly looks off-frame with some agitation, timed to the words.
   - **"She does not look at the chart" (5.33–6.88).** The shot shows a hand actively drawing on a land-survey plat with section numbers, which is not a nautical chart. It reads as someone *using* a chart. Show a nautical chart lying untouched while attention is elsewhere, or the pilot's head turned away from it.
   - **"She looks at the water" (7.0–8.33).** The shot is open-sea breaking surf, which does not match the calm harbour water of B and G, and nobody is looking. Pass if the water matches the channel, ideally as a POV over the bow, and a look is established by an eyeline or POV structure.
   - **"tiny adjustments to the wheel" (8.46–10.58).** From 8.42 to 8.70 the footage shows a big hand-over-hand crank of what looks like a valve handwheel. Pass if every frame under this line shows small helm movements only.
6. **"You are improvising" (11.05–12.10).** The Planner's lips stay closed for the whole line (`critic/mouth.png`). Pass if mouth openings land within ±2 frames of the speech onsets (about 11.05, 11.45 and 11.65 s), or if the line is clearly staged off-screen.
7. **Ends.**
   - Video and audio must be the same length. Video is 14.29 s, audio is 14.40 s, so audio overhangs by 0.11 s.
   - The last frame should be a composed image. At 14.29 it is a ship whose bow is cut off, under a cluttered graphic that runs into the side bars, and the audio is cut off at −32 dB RMS.

**Possibly impossible with honest archival footage:** a shot that is identifiably "her", a woman pilot looking at the water rather than the chart. Nothing in this beat identifies the hands or the pilot as hers, and such footage may not exist. The honest workaround is POV and attention shots: over the bow onto the channel, and an untouched chart. Equally, if no archival helm shot contains genuinely small, continuous corrections, no overlay can honestly supply them (conditions 1 and 5).

## Secondary issues
- **Shot E breaks the frame format.** Its picture is narrower (about x 110–1000) than every other shot (x 24–1256), and its framing drifts: the left edge moves from 160 to 110 over the shot.
- **The subtitle in E runs across the lower hand gripping the rim** (8.46–10.58), so it is not clear of the action.
- **Shot A has cadence judder.** Every 4th frame is a near-duplicate (frame diff ≈ 2.1, grain level, at frames 2, 6, 10, …), which means an 18 fps source in a 24 fps output. The G track updates at 12 fps.
- **The D streamlines mostly record camera drift.** The flow is nearly uniform up-left (about −140°) across both foam and water. They are also very dense (about 42,000 red px at 7.33) and hide the water the line asks us to look at.
- **The audio starts with a fade from −65 dB over 0–0.5 s and ends without a tail.** That is acceptable only if the beat butts into the next one.
