# Critic report: ONYX M-49, beat B "Through the channel", round 4

File judged: `out/beat.mp4`. It is 1280x720, 24 fps, 346 frames, 14.417 s, H.264. The audio is AAC stereo 48 kHz, 14.416 s long.
Method: I read every frame (full-size PNGs and 6 fps contact sheets) and measured with numpy and opencv: frame diffs, template and ECC tracking, and colour masks for the overlays.
**I did not listen to the audio. I cannot hear.** Every audio statement below comes from measurement: ebur128, astats, and 10, 20 and 50 ms RMS envelopes.

Shots (cuts measured from frame diffs): face 0–1.875 | ship and breakwater 1.875–5.25 | chart close-up 5.25–6.958 | deck view of the water 6.958–8.417 | wheel and hands 8.417–12.583 | wide chart with the tracks 12.583–14.417.

## Verdict: REPAIR (close)

The water line is gone, and so are its registration problems. The cutting, the sound edits and the colour scheme are all good. One false claim remains, and it is the kind this brief exists to catch. The final chart label says **"bow measured"**. The footage cannot measure the bow's position across the channel, and the shape of the red track instead follows the bow's along-track wobble. That label is also unreadable in the 0.67 s it is on screen. Two smaller items from the last round are still open.

## What works
- **First frame (0.000).** A cold, blue-grey, low-key face with no subtitle. It stands as an image. The eyes move at 1.1–1.7 s, so "watches" is visibly happening.
- **Last frame (14.375).** The chart shows the blue plan line and the red track, both complete, with no subtitle. It is composed. The only problem is the label (see below).
- **The water overlay is gone.** In the ship shot the only coloured pixels are the bow ring (about 135 ring pixels and about 190 pixels with chroma above 40 per frame). Nothing sits on the water, so nothing can slide on it.
- **The cuts land on the words.** Each cut comes 60–195 ms before its line's speech onset: 5.250 → 5.40, 6.958 → 7.08, 8.417 → 8.51 and 12.583 → 12.78. The 8.28 early start from the last round is fixed: "She makes…" now starts 90 ms after the cut. Each subtitle comes up 0–90 ms ahead of its speech: 0.50/0.55, 5.33/5.40, 7.00/7.08, 8.42/8.51, ~11.04/11.09 and 12.75/12.78.
- **The sound is edited to the picture (measured).** The ambience bed changes at the cuts within 20–40 ms. At 5.25 it drops from −30 to −45 dB within 40 ms. At 6.958 it rises from −44 to −31 dB. At 12.583 it drops from −35 to −46 dB. The bed under the wheel shot is 82–92 % energy below 200 Hz, which is consistent with an engine-room rumble under the hands.
- **The chart overlays are locked to the chart.** In the final shot the camera pushes in 2.0 %. The blue line stays registered to the chart within 0.66 px (ECC affine tracking, every 3rd frame, 306–345). The chart close-up (5.25–6.96) now pushes in 3.7 % with a (4, −8) px drift, so it no longer reads as a still.
- **The colour logic carries the debate.** The Planner's face and the charts are cool blue-grey; the Pilot's world (sea, deck, hands) is warm sepia. The lattice beacon symbols on the chart (Bn. Fl., Bn. Oc.) match the two lattice towers on the breakwater in the footage (2–5 s and 7–8.4 s). The deck view at 6.96 shows the same breakwater, so the geography holds across the cuts.
- **Technical checks pass.**
  - Nothing is static for more than 2 s: the lowest 2 s mean frame diff is 3.04, at 5.25 during the push.
  - The one-frame scratch at 11.50 is gone: no full-width row anomaly above 4 levels in any frame.
  - The side bars contain zero overlay pixels (red, blue or white) in all 346 frames.
  - Audio and video lengths match within 1 ms.
  - The sound fades to −62 dB in the last 50 ms and is not cut off: speech ends at 13.72.
  - Loudness: −18.0 LUFS integrated, −2.2 dBTP true peak, LRA 2.2 LU.

## The largest gap
**The final chart label claims a measurement that the footage cannot supply, and the label cannot be read (12.583–14.417).**
- **The claim.** The red label reads "her track · bow measured, width schematic". The bow ring is the same red, which makes the red track read as a measured trace of that bow. The ship shot is a broadside view with no channel edges and no lateral reference. The bow's position across the channel cannot be measured from it; the round-3 feasibility note says so too.
- **What the red track follows.** I extracted the red track's offset from the blue line. It is ±4.2 px, about ±1.5 % of the ~267 px channel between the jetties. I tested it against every bow signal I could measure in the ship shot:
  - The best match is the bow's **horizontal screen position**, detrended and smoothed, with r = 0.73–0.74. In a side-on shot that is motion **along** the track (speed and pan wobble), not across it.
  - The bow's height against the breakwater gives r = 0.28.
  So "measured" either refers to nothing, or plots along-track wobble as cross-track deviation. Either way it breaks the brief's rule that an overlay claiming to show something measured must behave like a measurement.
- **Legibility.** The label appears at 13.75 and is held 0.67 s to the end: 40 characters, about 60 characters per second. Until 14.0 it shares the screen with the subtitle "accuses The Planner.". It also prints over chart soundings: an "8" sits between "track" and "bow", and a "9" lands inside "schematic", which reads as "sche9matic".

## Status of the round-3 repair conditions
1. **Water overlay (1.875–5.25): MET, by removal.** There is no line on the water, so the jump, residual and drift tests do not apply.
2. **Occlusion: MET, by removal.** There is no line, so there are no gaps.
3. **Bow marker: NOT MET as written** ("every frame"), though close.
   - Horizontally, the ring centre is within 5 px of the stem's dark edge in 77 of 81 frames (range −7.0 to +8.8 px).
   - Vertically, against the hull edge (the first row below the hull where luminance stays above 25, measured 10–20 px aft of the ring), the median offset is +0.8 px. It is within 5 px in **56 of 81** frames.
   - Frames 45–50 (1.875–2.08, the first 6 frames of the shot) put the ring 8–16 px below the hull edge, on the water.
   - Scattered frames are 7–17 px off: frames 60 (+17), 67–68 (+10, +9) and 104–112 (−10 to +9).
   - The ring also rises about 9 px relative to the tracked hull over frames 48–56, then settles.
   - The hull bottom is a soft 10–15 px gradient, so a 30-luminance threshold gives a worse score (28 of 81). By eye at normal speed the ring reads as "at the stem"; at full size it visibly floats in the first quarter-second.
4. **Footage overlay vs chart track: MET only by its fallback, then undercut.**
   - The water overlay was dropped and "width schematic" was added, which is the honest option the feasibility note offered.
   - But "bow measured" brings back a measurement claim, which fails the test: the best correlation with any bow signal is 0.74, and that signal is along-track, not lateral.
   - Amplitude: ±4.2 px on a ~267 px channel (±1.5 %). There is no lateral quantity in the footage to compare it with.

## Repair conditions
1. **Final chart label (12.583–14.417).**
   - (a) Remove "measured" or any wording that implies the red track's lateral offsets were measured from the footage. "her track (schematic)" is enough. No honest edit of this archival footage can make the measured version true, because the shot has no lateral reference. *Pass:* the label makes no claim of measurement.
   - (b) Make the label readable. *Pass:* it is fully on screen for at least 1.2 s at no more than 17 characters per second, which means it must appear by about 13.2. No label glyph comes within 3 px of a chart glyph (soundings, contour dots, the "Leading line 115°" text). It either does not share the screen with a subtitle, or sits at least 150 px from it.
2. **Bow ring (1.875–5.25): put it on the stem's waterline or soften its claim.** *Pass:* in at least 95 % of frames 45–125, the ring centre is within 5 px (horizontally and vertically) of the stem's lower corner, defined as the first row below the hull where luminance stays above 25. No frame is off by more than 8 px. Frames 45–50 in particular must not sit on open water. The alternative is to fade the ring in after the first 6 frames, once it can be placed correctly. Either fix is achievable by honest tracking.
3. **Wheel subtitle (8.42–10.58), carried over from round 3 and still not fixed.** "She makes tiny adjustments to the wheel." still sits at y ≈ 645–680, x 360–920. "the wheel." lands on the rim and spoke in every frame from 8.42 to 10.58, and on the right hand in some (for example frames 209–214). *Pass:* the subtitle's bounding box overlaps neither the rim nor the hands in frames sampled every 0.25 s across 8.42–10.58. Move it, shorten it, or split it.

## Secondary issues
- **The wheel shot is the weakest image in the film.**
  - 19.2 % of its pixels are clipped at 245 or above; every other shot has 0 %. The white sky is flat, with no grain.
  - The edges of the sleeve and arm show posterised, stair-stepped contours (frames 209–214, 230).
  - Its mean frame diff is 12.8 with an SD of 6.3, against 5.7 for the ship and water shots. Combined with heavy handheld shake, this is the shot that looks like a low-bitrate transfer now; the face shot no longer does.
  - The hand moves on the wheel are grabs and releases, not clearly "tiny" adjustments. The picture says "working the wheel" more than "small corrections".
- **The red track's corrections barely read.** At ±4 px on lines about 5 px wide, the red mostly covers the blue. At normal size the "continual small correction" that makes the Pilot's case is close to invisible. Without a measurement claim it could be drawn schematically with a clearly visible weave.
- **The narrow channel is never seen as narrow (1.875–5.25).** The ship passes the end of a breakwater with open water on the near side. The chart shows the channel; the footage only shows a passage.
- **The ring pops on, full strength, at the cut at 1.875** and disappears at the cut at 5.25. That is acceptable, but a 2–3 frame fade would seat it.
- **The face subtitle "The Planner watches nervously"** runs 0.50–1.875: 29 characters in 1.375 s, about 21 characters per second. That is fast, but it flows into the next cue mid-sentence. "She does not look at the chart." is about 20 characters per second (5.33–6.875).
- **Audio (measured only, not heard).** The bed drops about 15 dB within 40 ms at 5.25 and about 11 dB at 12.583. These are hard picture-locked cuts in the ambience. I cannot tell by measurement whether they sound intentional or abrupt. Someone who can hear should check them.
- **The first and last frames stand as images** (see What works). Once the label is fixed, the last frame is the film's strongest graphic statement.
