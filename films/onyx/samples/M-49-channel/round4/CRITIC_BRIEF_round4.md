# Critic brief · ONYX M-49 "Through the channel" · sample beat B · round 4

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

## Three previous versions got REPAIR. The last critic's repair conditions follow (check each: met / not met, with
numbers; where a condition offered "or remove it", removal meets it). Then judge the beat as a whole; meeting the list
does not by itself make a pass, and you may raise new problems.

### Round-3 repair conditions
1. **Water overlay, 1.875–5.25 s.** Re-render it from a per-frame homography of the breakwater/water plane, or remove it.
   - Pass: dash-start positions relative to the lighthouse never jump more than 1 px between frames, so the five half-period pops are gone.
   - Pass: the vertical frame residual against the lighthouse is ≤ 0.5 px in ≥ 95 % of frames 50–125.
   - Pass: the total drift across that shot stays within ±3 px.
2. **Occlusion.** Either hide the line only where the hull is (luminance below about 25, the hull's own pixels) or never hide it.
   - Pass: 0 gaps over water of luminance above 30.
   - Pass: no gap changes length by more than 5 px from one frame to the next unless the hull edge has moved by that much.
3. **The bow marker** must sit where the stem meets the water.
   - Pass: the centre is within 5 px of the hull's lower edge at the stem in every frame.
   - If the ship does not ride on the line, the overlay must not imply that it does.
4. **Footage overlay and chart track must agree.** The red track at 13.25–14.0 must be the same lateral deviation measured in the ship shot, scaled to channel width.
   - Pass: the sign and shape of the bow's offset from the water line, sampled at the same along-track points, matches the red track's offset from the blue line with correlation ≥ 0.8.
   - Pass: amplitude in the same proportion of channel width, ±25 %.
   - If no such measurement exists, label the red line as schematic or drop the water overlay so the two do not disagree.

Feasibility: conditions 1–3 are achievable by honest tracking. Condition 4 is only partly achievable, because the shot shows a single line with no visible channel limits, so the channel's width in that shot cannot be measured from the footage. The honest options are a schematic label, or removing the measured look from one of the two overlays. No edit of this archival footage can produce a true cross-channel proportion from the ship shot.


### The round-3 critic's secondary issues (for reference)
- **The face shot (0–1.875) is visibly macro-blocked and posterised** on the cheek and forehead. Its frame-to-frame diff std is 11.9, against 3.8 for the ship footage. The first frame is strong as a composition, but at full size it looks like a low-bitrate transfer next to the clean grain of the other shots.
- **The wheel-shot subtitle (8.42–10.58) sits over the rim and hub.** "the wheel." lands on the dark rim at about 9.5 s. It is readable thanks to the shadow, but it covers the action the line names. Raise it or move it left.
- **The narration starts 145 ms before the cut** to the wheel ("She makes…" at 8.28, cut and subtitle at 8.42). That is acceptable but slightly loose.
- **A one-frame full-width horizontal scratch** appears at y ≈ 299, frame 276 (11.50 s). It is harmless as texture, but it is the only one in the film.
- **The chart close-up (5.25–6.96) reads mainly as a still.** It is 1.7 s, under the 2 s rule. The mean frame diff of about 2.8 is mostly grain, so a slight drift would help.
- **The last frame is composed:** chart, both tracks complete, no subtitle. **The first frame is composed:** face, no subtitle.
- **Nothing static for longer than 2 s.** The lowest half-second mean diff anywhere is 2.6 (13.0–14.4, where the red track is still being drawn until 14.0).

## Also check
- Video and audio the same length; a composed last frame; the sound not cut off.
- Zero overlay pixels inside the 24 px side bars.

Write your report to `CRITIC.md` next to this file with:
- **Verdict**: pass, repair, or fail.
- What works (with times).
- The largest gap (one).
- Repair conditions: concrete, checkable, with times and pass criteria. Say which ones no honest edit of archival
  footage could meet, if any.
- Secondary issues.
Then return the same report as your final answer.
