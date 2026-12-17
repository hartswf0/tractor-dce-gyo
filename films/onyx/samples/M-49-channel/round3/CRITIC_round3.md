# CRITIC · ONYX M-49 beat B · round 3

I looked only at `out/beat.mp4` (1280x720, 24 fps, 346 frames, 14.417 s; AAC 48 kHz stereo, 14.416 s). I did not listen to it. Every audio statement below comes from measurement (ebur128, a 25/50 ms RMS envelope and pause detection). My working files are in `crit3/critic/`.

Shot list (from frame differences): face 0.00–1.875 · ship in the channel 1.875–5.25 · chart close-up 5.25–6.96 · POV over the bow toward the breakwater 6.96–8.42 · hands on the wheel 8.42–12.58 · wide chart with tracks 12.58–14.42.

## Verdict: **repair**

The edit, the sync and the wheel shot now work. The one thing still failing is the overlay drawn on the water in the ship shot. It claims to be measured but does not behave like a measurement.

## What works
- **Every action is on screen while it is spoken** (speech blocks are measured as pauses below -27 dB):
  - "watches nervously" (0.70–1.9): the Planner's eyes move off to screen right at about 1.3–1.8 s.
  - "guides the ship through the narrow channel" (1.9–4.83): the ship crosses past the breakwater; cut at 1.875.
  - "does not look at the chart" (5.38–6.55): the chart close-up, 5.25–6.96.
  - "looks at the water" (7.05–8.08): POV over the bow. The lighthouse swings across the frame, so the ship is turning.
  - "tiny adjustments to the wheel" (8.28–10.38): the wheel visibly turns a little and the right hand shifts its grip several times in 8.42–12.58.
- **Subtitles track the voice to within one or two frames.** The cue spans are 0.50–1.88, 1.88–5.00, 5.33–6.88, 7.00–8.33, 8.42–, 11.04–12.33 (the Planner, blue sans) and 12.75–14.00. The last 0.42 s has no subtitle, so the last frame stays clean.
- **"You are improvising"** (speech 11.08–12.13) plays over the Pilot's hands. The Planner is not in frame, and the line has its own blue sans subtitle, so it reads clearly as off-screen. *Condition 6: met.*
- **Helm trace**: there is no overlay at all in 8.42–12.58 (0 coloured pixels). *Condition 1: met, by removal.*
- **Side bars**: 0 overlay pixels in the 24 px bars in all 346 frames. The bars' maximum luminance is 24 (left) and 21 (right). Every subtitle box falls inside x 266–1111. *Condition 4: met.*
- **No dash is drawn over the hull**: 0 of 3,543 dash components in 2.25–5.25 sit on hull-dark surroundings (the darkest surround is L 49.7; the hull is L 9–17).
- **Continuity**: the same twin-lighthouse breakwater appears in the ship shot and in the POV shot. That geography ties the shots together and is the best idea in the cut.
- **The palette has a logic**. The Planner's world is cold: face B−R +8.6, chart +12 to +16. The Pilot's footage is warm sepia (−13 to −20). Temporal grain on the chart (frame-to-frame diff std 3.3–4.4) matches the ship and POV footage (3.8), so the drawn chart sits in the same film. *Condition 5: met.*
- **The end-chart idea works.** A ruled blue "Leading line 115°" goes down first (12.75–13.0), then a red track that weaves ±4.0 px around it is drawn on (13.25–14.0). That makes the Pilot's case of continual small correction. The 115° label agrees with the drawn slope: 25.1° below horizontal with north up, i.e. 115°.
- **Audio length and ending** (measured, not heard):
  - Lengths: the audio stream is 14.416 s against 14.417 s of video. The decode is 14.421 s, a 4.7 ms difference.
  - Ending: speech ends at about 13.85 s and the level fades to -53 dB at 14.35 s and -62 dB in the final 50 ms. Nothing is cut off.
  - Loudness: -18.0 LUFS integrated, LRA 2.2 LU, true peak -2.2 dBFS.
  - *Condition 7: met.*

## The largest gap
**The dashed line and bow ring on the water (2.0–5.25 s) are not pinned to the world, and their occlusion logic contradicts the footage.**
- **It pops along its length.** In 5 places the dash pattern jumps by half its 22 px period (about 10 px) between two frames while the breakwater moves under 1.5 px: frames 55, 69, 83, 97 and 116. At frame 68→69, for example, the dash starts move 48→38 px while the lighthouse moves +0.7 px.
- **Its vertical position wobbles against the breakwater.** I tracked the lighthouse template (match score ≥ 0.95, vertical noise floor about 0.15 px std) against a line fitted to the dashes. The frame-to-frame residual has a median of 0.37 px and a p95 of 1.07 px. Only **67 % of frames are within 0.5 px**, against the ≥ 95 % required. A second, step-based method gives 52 % and a p95 of 1.43 px.
- **Its vertical drift is borderline.**
  - Frames 50–114: the span is 5.4 px (208.3–213.7, ±2.7 around the mean), with a steady +1.8 px/s trend.
  - Frames 50–125, including the last half-second where the ship partly hides the lighthouse: the span is 7.4 px, which is outside ±3.
- **Dashes vanish over open water, not behind the hull.** There are 88 gaps of 33–210 px. Each sits on water of luminance 36–54, which is the hull's reflection; the hull itself is 9–17 and open water is 68–80. The gaps change length from frame to frame. The line also stops short at random, for example at x = 1045 at 3.5 s. The line is drawn *in front of* the hull's waterline yet is hidden by the reflection, and those two depths cannot both be true.
- **The bow ring is not on the bow.** It follows the stem in x (median −2.7 px, range −7.6 to +6.1). Its centre is locked to the drawn line (median 0.15 px off it). But it sits a median 19 px (10–41 px) below the hull's dark lower edge, on open water in front of the ship.

*Condition 2: not met* (frame residual; half-period pops; drift borderline; hull rule met). *Condition 3: not met / not checkable.* The footage overlay holds the bow on the line with zero lateral error by construction. The chart's red track deviates ±4 px, about ±2.7 % of the roughly 150 px channel between the dotted limits. Nothing in the film shows where that deviation was measured, and the footage overlay, as drawn, says the deviation is zero.

## Repair conditions (checkable)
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

## Secondary issues
- **The face shot (0–1.875) is visibly macro-blocked and posterised** on the cheek and forehead. Its frame-to-frame diff std is 11.9, against 3.8 for the ship footage. The first frame is strong as a composition, but at full size it looks like a low-bitrate transfer next to the clean grain of the other shots.
- **The wheel-shot subtitle (8.42–10.58) sits over the rim and hub.** "the wheel." lands on the dark rim at about 9.5 s. It is readable thanks to the shadow, but it covers the action the line names. Raise it or move it left.
- **The narration starts 145 ms before the cut** to the wheel ("She makes…" at 8.28, cut and subtitle at 8.42). That is acceptable but slightly loose.
- **A one-frame full-width horizontal scratch** appears at y ≈ 299, frame 276 (11.50 s). It is harmless as texture, but it is the only one in the film.
- **The chart close-up (5.25–6.96) reads mainly as a still.** It is 1.7 s, under the 2 s rule. The mean frame diff of about 2.8 is mostly grain, so a slight drift would help.
- **The last frame is composed:** chart, both tracks complete, no subtitle. **The first frame is composed:** face, no subtitle.
- **Nothing static for longer than 2 s.** The lowest half-second mean diff anywhere is 2.6 (13.0–14.4, where the red track is still being drawn until 14.0).
