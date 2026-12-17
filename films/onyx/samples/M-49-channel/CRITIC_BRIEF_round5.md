# Critic brief · ONYX M-49 "Through the channel" · sample beat B · round 5

You are an independent critic. You have not seen how this was made and should not look for builder notes.
Judge only `out/beat.mp4` (1280x720, 24 fps, about 14.4 s, AAC stereo) against this brief and the bar below.
Some images in a beat like this may be drawn rather than filmed; judge them by the same bar.

## The film this beat belongs to
ONYX M-49: a debate between THE PLANNER (scientific method, the ruled plan, the chart) and THE PILOT (practical knowledge,
local skill: "I adapt my formula to fit the world"). The Pilot wins. In this beat the Planner watches the Pilot take a
ship through a narrow channel, and accuses her of improvising.

## The words heard in this beat (the existing voice track; subtitles are burned in)
- NARRATOR: "The Planner watches nervously as The Pilot guides the ship through the narrow channel. She does not look at
  the chart. She looks at the water. She makes tiny adjustments to the wheel."
- THE PLANNER: "You are improvising"
- NARRATOR: "accuses The Planner."

## What the beat must do
1. Every action named must be visibly happening on screen while it is said.
2. The picture must make the Pilot's case (attention to the world, continual small correction), not just illustrate
   the words; any drawing or graphic laid over the footage must be honest: if it claims to show something measured,
   it should behave like a measurement, and it must never contradict what the footage shows.
3. It must hold up as a piece of cinema next to the best work in this collection (hand-made archival films that won
   blind critic passes for exact registration across cuts, honest seams, image and sound locked to the frame).
4. No stretch longer than 2 s without visible change; every cut lands on purpose; subtitles readable and clear of the
   action; the first and last frames stand as images.

## How to judge
Extract frames with ffmpeg (contact sheets at 4-8 fps over the whole beat, and full-size frames where you want to
inspect, especially 1.8-5.3 s, 6.9-10.7 s and 12.5-14.4 s). Check whether any line or mark that sits on the water
stays fixed to the water as the camera moves. You cannot hear: check the audio only by measurement (ffmpeg ebur128 /
astats, a per-50 ms RMS envelope, onsets against picture events) and say plainly that you did not listen.

## Four previous versions got REPAIR; the last was judged "close". Its repair conditions follow. Check each
(met / not met, with numbers; where a condition offered softening or removal as an alternative, that alternative
meets it). Then judge the beat as a whole; meeting the list does not by itself make a pass, and you may raise new problems.

### Round-4 repair conditions
1. **Final chart label (12.583–14.417).**
   - (a) Remove "measured" or any wording that implies the red track's lateral offsets were measured from the footage. "her track (schematic)" is enough. No honest edit of this archival footage can make the measured version true, because the shot has no lateral reference. *Pass:* the label makes no claim of measurement.
   - (b) Make the label readable. *Pass:* it is fully on screen for at least 1.2 s at no more than 17 characters per second, which means it must appear by about 13.2. No label glyph comes within 3 px of a chart glyph (soundings, contour dots, the "Leading line 115°" text). It either does not share the screen with a subtitle, or sits at least 150 px from it.
2. **Bow ring (1.875–5.25): put it on the stem's waterline or soften its claim.** *Pass:* in at least 95 % of frames 45–125, the ring centre is within 5 px (horizontally and vertically) of the stem's lower corner, defined as the first row below the hull where luminance stays above 25. No frame is off by more than 8 px. Frames 45–50 in particular must not sit on open water. The alternative is to fade the ring in after the first 6 frames, once it can be placed correctly. Either fix is achievable by honest tracking.
3. **Wheel subtitle (8.42–10.58), carried over from round 3 and still not fixed.** "She makes tiny adjustments to the wheel." still sits at y ≈ 645–680, x 360–920. "the wheel." lands on the rim and spoke in every frame from 8.42 to 10.58, and on the right hand in some (for example frames 209–214). *Pass:* the subtitle's bounding box overlaps neither the rim nor the hands in frames sampled every 0.25 s across 8.42–10.58. Move it, shorten it, or split it.


### The round-4 critic's secondary issues (for reference)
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

## Also check
- Video and audio the same length; a composed last frame; the sound not cut off.
- Zero overlay pixels inside the 24 px side bars.
- Any mark that claims to be measured must behave like a measurement; anything schematic must say so.

Write your report to `CRITIC.md` next to this file with:
- **Verdict**: pass, repair, or fail.
- What works (with times).
- The largest gap (one).
- Repair conditions: concrete, checkable, with times and pass criteria. Say which ones no honest edit of archival
  footage could meet, if any.
- Secondary issues.
Then return the same report as your final answer.
