# Critic brief · ONYX M-49 "Through the channel" · sample beat B · round 3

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

## Two previous versions failed. The last critic's repair conditions (check each: met / not met, with numbers)
1. A helm trace must follow the wheel's measured rotation and be independently re-checkable, or be removed.
2. Any mark on the water stays pinned to the breakwater: frame-to-frame residual <= 0.5 px in at least 95 % of frames,
   drift within +-3 px across the shot; and no line may be drawn over the ship's hull where the hull would hide it.
3. No overlay may contradict its footage, or be tied to nothing measured. A track on a chart must come from a measured
   track, at the same proportion of the channel's width, not from some other signal.
4. Zero overlay pixels inside the 24 px side bars.
5. Actions visible while said (as before); a drawn image must sit in the same film as the footage (density, grain).
6. "You are improvising": staged clearly off-screen or lip-synced.
7. Video and audio the same length; a composed last frame; the sound not cut off.

Write your report to `CRITIC.md` next to this file with:
- **Verdict**: pass, repair, or fail.
- What works (with times).
- The largest gap (one).
- Repair conditions: concrete, checkable, with times and pass criteria. Say which ones no honest edit of archival
  footage could meet, if any.
- Secondary issues.
Then return the same report as your final answer.
