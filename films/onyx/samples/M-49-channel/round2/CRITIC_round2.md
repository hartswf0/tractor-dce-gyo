# CRITIC · ONYX M-49 "Through the channel" · beat B · round 2

Judged file: `out/beat.mp4`. Probe: 1280x720, 24 fps, 346 frames, 14.417 s, h264. Audio: AAC 48 kHz stereo, 14.416 s.
I did not listen to the audio. Every audio statement below comes from measurement (ebur128, astats, a 50 ms and 10 ms RMS envelope, a speech-band ratio, and onset detection).
My working files are in `crit2/critic/`: frames in `f/`, the contact sheet `sheet4.png`, the measurement scripts and their `.npy` outputs, and the plot `trace_vs_wheel.png`.

## Verdict: **REPAIR**

The cutting, the sound timing, the side bars and the head and tail all pass. The beat still fails the same three conditions that sank the previous version: the helm trace, the line on the water, and overlay honesty. Each overlay claims to be a measurement and none behaves like one. The final chart track is the helm trace redrawn as a ship position. All of this is fixable, either by deriving the overlays from measurements or by removing them, so I am calling it repair, not fail.

### Shot list (measured cuts)
| # | time | image | line over it |
|---|---|---|---|
| 1 | 0.000–1.875 | the Planner's face in cold, low-key light; his eyes turn to screen-left at about 1.0 s | "The Planner watches nervously" (speech 0.55–1.75) |
| 2 | 1.875–5.250 | a freighter crosses right to left in front of a breakwater with twin light towers; overlays: 3 blue channel lines and a red bow trail | "as the Pilot guides the ship…" (1.85–~4.85) |
| 3 | 5.250–6.958 | a drawn nautical chart with a slow push-in and no one in the frame | "She does not look at the chart." (5.40–6.65) |
| 4 | 6.958–8.417 | deck POV over the water with a davit ring in the foreground; the same twin-tower breakwater | "She looks at the water." (7.09–~7.85) |
| 5 | 8.417–12.583 | low-angle close-up of hands on a spoked wheel; red "helm trace" overlay with a "1°" scale bar | "She makes tiny adjustments…" (8.40–~10.3); "You are improvising." (11.09–~12.05) |
| 6 | 12.583–14.417 | drawn chart; a blue "Leading line 115°" is drawn, then a wavy red track | "accuses The Planner." (12.78–~13.75) |

## What works (with times)
- **Every cut lands on a phrase boundary.** Measured speech onset after each cut: 1.875 → ~1.85 (a 100 ms gap at 1.75–1.80); 5.250 → 5.40; 6.958 → 7.09; 8.417 → 8.40; 12.583 → 12.78. Every named action is on screen for its whole line.
- **The geography holds across shots 2 and 4.** The twin-tower breakwater from the ship shot (1.9–5.2 s) returns in the deck POV (7.0–8.4 s). The water the Pilot "looks at" is the channel we just watched. This is the beat's best piece of evidence for the Pilot's case.
- **The chart in shot 6 is internally consistent.** The leading line measures 25.2° below horizontal with north up, which is a bearing of 115.2° and matches its label. The "Bn. Fl." and "Bn. Oc." piers match the chart in shot 3.
- **Subtitles are timed to the measured speech.** They come on 0.00–0.05 s before each onset: "You are improvising." appears at 11.04 against an onset of 11.09, and "accuses…" at about 12.75 against 12.78. The quoted line is set apart in light blue and is legible.
- **Side bars are clean (condition 4).** Across all 346 frames the 24 px bars peak at grey level 29 with chroma ≤ 17, which is codec noise. There are no overlay pixels in the bars.
- **The head and tail are clean (condition 7).** The video runs 14.417 s and the audio 14.416 s. The last speech is above −30 dB at 13.80 s, decays to −45 dB by 14.17 s, and the final 30 ms sit at −75 dB. That is a fade, not a cut. The last 0.42 s (14.00–14.42) holds the finished chart with no subtitle and stands as a composed image. Frame 1 is the lit face with no fade-in and no subtitle until 0.50 s.
- **Loudness is controlled.** Integrated −18.0 LUFS, LRA 2.2 LU, true peak −2.3 dBFS.
- **No dead stretches.** No stretch of 2 s or more lacks visible change. The longest shot (wheel, 4.17 s) moves throughout, and the longest overlay-free hold is 0.42 s at the end.

## The largest gap
**The data overlays are not measurements, and the closing image reuses one invented curve as proof.**
- **The helm trace (8.46–12.54 s) does not follow the wheel.** I measured the wheel two independent ways. Hough spoke angle relative to the console edge gives r = −0.02. ECC rotation of the wheel annulus gives r = 0.01. The best |r| at any lag within ±0.5 s is 0.52.
- **The trace never behaves like a recording.** It begins at −1.67° with a flat stub, ramps 2.6° in a straight line over 0.46 s, and then swings smoothly between about −1° and +1°. The swing is quasi-periodic: autocorrelation peaks at 1.58 s with r = 0.69. It is never flat.
- **The final chart track (drawn 13.25–13.92 s) is the same curve.** Its cross-track deviation from the leading line correlates r = 0.995 with the helm trace's shape. Against the trace's integral, r = −0.02.
- **That makes it a helm angle plotted as a position.** It swings up to 50 px off the leading line, roughly half the channel's half-width. The bow trail in the footage (shot 2) deviates only ±3.7 px on a 30 px half-width channel, about ±12%. The film's own "measured" track contradicts its closing argument.

## Repair conditions (check each: met / not met)

1. **Helm trace: NOT MET.**
   - Correlation with my wheel measurement: r = −0.02 (spoke angle) and 0.01 (ECC).
   - It never stays flat.
   - It starts at −1.67° (y = 178 px with the zero line at 128 px; scale 30 px = 1°) with a 15 px flat stub at frames 204–205. Then it climbs 79 px in 11 frames. That reads as a jump from a baseline.
   - Its "tiny corrections" (±1°) cannot be matched to anything visible. My frame-to-frame spoke-angle scatter is about 3° sd, so a ±1° claim is below what this shot can show.
2. **Line on the water: NOT MET.**
   - After compensating for the breakwater's motion, the channel lines drift 3.3–6.6 px over the shot (span 4.6–8.6 px). The two background trackers I used agree to 0.25 px sd per frame.
   - Frame-to-frame residuals have a median of 0.4 px, a p90 of 1.3 px and a max of 2.1 px. 32–35 of 75 frames exceed 0.5 px.
   - The raw lines move more smoothly than the plate (second-difference sd 0.83 px against 1.24 px). They follow a smoothed camera path, not the real shake.
   - The red bow trail is not fixed either. Its tail slides 19 px in world x (1043 → 1062), and a fixed world point on it drifts 4–8 px in y (world x 900: 513.5 → 521.0).
3. **No overlay contradicts its footage or is tied to nothing measured: NOT MET.**
   - The chart track is the helm curve replotted as a position (see the largest gap).
   - The far channel-edge line is drawn over the hull from 2.46 to 5.2 s (256–618 px of the line lie on dark hull pixels). The bow sits on the centreline, so the far edge should be hidden behind the ship.
   - The three channel lines are parallel in the image, so they cannot be parallel lines on a receding water plane. They are not "measured" geometry.
4. **Zero overlay pixels in the side bars: MET.** Bar max is 29/255 and chroma ≤ 17 in every frame.
5. **Actions visible while said: MOSTLY MET.**
   - "watches nervously" (0.55–1.75): met, mildly. There is one sideways eye shift at about 1.0 s and no blink, swallow or other agitation.
   - "does not look at the chart" (5.40–6.65): met literally. The chart is untouched, but no person is shown turning from it.
   - "looks at the water" (7.09–7.85): partly met. The water matches the channel, but the POV has no looker; the Pilot never appears as a person in the beat.
   - "tiny adjustments to the wheel" (8.40–~10.3): met. Hands stay on the wheel for the whole line with small re-grips, though camera shake dominates the frame.
6. **"You are improvising": MET, marginally.** The line (onset 11.09) plays over the accused hands, off-screen. The blue quoted subtitle marks it as dialogue. Nothing in the picture places the Planner (no reverse shot or eyeline), so the off-screen staging reads, but only just.
7. **Same length, composed last frame, sound not cut off: MET.** Video 14.417 s and audio 14.416 s. The tail is 0.42 s of clean chart. Audio fades to −75 dB.

### Concrete repairs, with pass criteria
- **R1 (8.46–12.54 s).** Either remove the helm trace, or build it from per-frame spoke angles measured against the console edge (the console edge is stable at 15.5–16.1°).
  - Pass if: r ≥ 0.9 against an independent re-measurement; the trace starts at the measured angle at 8.46 s with no ramp; the scale bar is in the measured units (several degrees, not "1°"); and the measured values ship with the film.
  - If the shot cannot be measured to that precision, the trace must go. **No honest edit can show ±1° corrections from this upscaled, shaking, half-occluded shot.** I would also not expect r ≥ 0.9 against any critic's re-measurement at a ±1° amplitude, because measurement noise of about 3° caps the achievable correlation. Restate the condition as "trace = published per-frame annotation, independently re-checkable", or drop the trace.
- **R2 (2.04–5.21 s).** Warp every overlay point with the measured per-frame plate motion, not a smoothed path.
  - Pass if: frame-to-frame residual ≤ 0.5 px in at least 95% of frames; drift against the breakwater within ±3 px from 2.04 to 5.21 s; the red trail's tail fixed within ±2 px in world coordinates.
  - Also clip the far edge line where it crosses the hull: 0 px of it over hull pixels from 2.46 to 5.2 s.
  - The plate is measurable to about 0.25 px, so this is achievable.
- **R3 (13.25–13.92 s).** Derive the chart track from the bow trail measured in shot 2, scaled to the chart's channel width, or remove the track.
  - Pass if: the cross-track deviation, expressed as a fraction of half-width, matches shot 2 within ±5 percentage points (currently ±12% in the footage against up to ~50% on the chart); and r with the helm trace is below 0.5 unless a physical model (integrated heading) is stated.
- **R4 (optional, for condition 5).** Insert a 0.5–1 s shot of a face or eyes for "looks at the water" before the deck POV at 6.96 s, so the POV has a looker.

## Secondary issues
- **Abrupt brightness jumps between footage and charts.** Mean luma goes 68 → 204 at the 5.25 cut, 204 → 78 at 6.96, and 123 → 203 at 12.58. The clean vector chart with subscript soundings looks digital beside the sepia archival footage. It needs paper, grain and print density to sit in the same film.
- **Subtitles over the charts collide with chart linework.** At 5.3–6.9 s a dashed line runs through "She does not look at the chart."; at 12.8–14.0 s hatching sits under "accuses The Planner." They are readable thanks to the outline but cluttered. On the wheel shot (8.4–12.3 s) the subtitles sit across the rim and column.
- **The "1°" scale label is near-invisible** (white on cream, at x ≈ 63, y ≈ 100).
- **The wheel footage shows heavy upscaling artifacts:** posterised contours and a waxy, smoothed arm (for example at 9.5 and 12.0 s). It does not hold up next to hand-made archival work at full size.
- **The Planner's nervousness is one eye-shift.** The shot (0–1.875 s) carries the word "nervously" more than it shows it.
- **The ship shot's "narrow channel" is asserted only by the overlay;** the plate shows open water beside a breakwater. With honest lines (R2) that is acceptable. With drifting lines it reads as decoration.
- **Not speech, unidentified.** The non-speech audio at 10.4–11.05 s (−29 to −34 dB, low speech-band energy) and 7.9–8.45 s (about −27 dB) is presumably sea or ambience. I could not identify it without listening.
