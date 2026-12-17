# Critic brief · ONYX M-12 "Slab!" · sample beat A

You are an independent critic. You have not seen how this was made and should not look for builder notes.
Judge only `out/beat.mp4` (1280x720, 24 fps, about 14.9 s, AAC sound) against this brief and the bar below.

## The film this beat belongs to
ONYX M-12, "When THE BISHOP meets THE FOREMAN: The Architecture of Meaning". A debate on a building site.
The Bishop says a word names a thing ("I point, and I utter the sound: Slab. The word names the thing").
The Foreman (who wins the debate) says a word is a tool: "When I shout 'Slab!', I am not describing the world;
I am modifying it. The word is a mechanism." This beat is the Foreman's demonstration.

## The words heard in this beat (the existing voice track; subtitles are burned in)
- NARRATOR: "The Foreman gestures to a subordinate, Builder B. The Foreman shouts a single, sharp syllable:"
- THE FOREMAN: "Slab!"
- NARRATOR: "Immediately, the assistant bends down, heaves a flat stone onto his shoulder, and marches it to the wall."
- THE FOREMAN: "Now."

## What the beat must do
1. Every action the narrator names must be visibly happening on screen while it is said: a gesture toward a
   subordinate, Builder B identified, a shout, the bend, the heave, the stone on the shoulder, the march, the wall.
2. The picture must make the Foreman's argument, not the Bishop's: the word should read as something that sets bodies
   and stones moving, not as a label stuck on a stone.
3. It must hold up as a piece of cinema next to the best work in this collection (hand-made archival films that won
   blind critic passes for exact registration across cuts, honest seams, image and sound locked to the frame).
4. No stretch longer than 2 s without visible change; every cut lands on purpose; subtitles readable and clear of the
   action; the first and last frames stand as images.

## How to judge
Extract frames with ffmpeg (contact sheets at 4-8 fps over the whole beat, and full-size frames at moments you want
to inspect, especially around 7.4-8.0 s, 10.0-11.0 s and 10.0-14.5 s). You cannot hear: check the audio only by
measurement (ffmpeg ebur128 / astats / volumedetect, a per-50 ms RMS envelope) and say plainly that you did not listen.

Write your report to `CRITIC.md` next to this file with:
- **Verdict**: pass, repair, or fail.
- What works (with times).
- The largest gap (one).
- Repair conditions: concrete, checkable, with times and pass criteria.
- Secondary issues.
Then return the same report as your final answer.

## This is a repair round
Four earlier cuts got REPAIR. The latest critic's conditions are below. Check each (met / not met, with your
measurement), then judge the beat as a whole against the brief; meeting the list does not by itself make a pass, and you
may raise new problems. Where a condition can only be met by footage that may not exist (a shoulder carry, one bearer
across different archival sources, a visible set-down), say whether this cut at least never contradicts the words.

### Round-4 repair conditions
1. **Remove the flash frame.**
   - f203 (8.458 s) must belong to the slope take or the tray take.
   - Pass: no shot shorter than 12 frames anywhere in the beat. If the Foreman watching is meant as an idea, it must be a real shot of at least 12 frames, not one frame.
2. **Keep the tray in the hatted man's hands through "marches".**
   - The tray take (or another take of a hatted, white-shirted man carrying a flat white tray or slab) stays on screen from the lift until at least the onset of "wall" (≈12.8 s, f307).
   - Pass: in every frame f250–f306 a flat white object is clear of the ground in a hatted man's hands, with at least 2 visible heel strikes inside 12.05–12.75 s.
   - Do not slow the footage down to reach this length. If the stock runs out, branch 3b below applies.
3. **The wall must receive the object, not a third man.** Choose one:
   - a. A shot in which a rigid, flat, white rectangular object is lowered onto a course and stops. The first contact frame must be identifiable, at 25 % of frame height or larger, and no hatless face may be readable as the bearer (no face above 40 px that differs from the hatted man).
   - b. If no such shot exists: the wall shot shows only the wall and hands or blocks (honest reframing that excludes the face is acceptable; adding motion is not), and it starts on "wall" (≥ f307), not at f269.
   - Pass for either: no frame after f269 shows a hatless man's face larger than 40 px.
4. **"Now." starts the change.**
   - The voice onset is 13.82 s (≈f331.7). The first contact frame of the set-down, or the cut to it, falls in f330–f336.
   - Pass: measured onset (centroid or object displacement greater than 10 px per frame, or a hard cut) inside that window, on a foreground subject at least 25 % of frame height.
5. **The contact gets a measurable sound.**
   - "Now" has no fricatives, so the 4–12 kHz band is free under it.
   - Pass: a transient at least 8 dB above the local 4–12 kHz bed within ±1 frame (±42 ms) of the contact frame. If the contact falls outside the word, a broadband transient at least 8 dB above the −36 dBFS bed also passes.
6. **End as an image, and let the sound out.**
   - Pass: mean absolute frame difference over the last 6 frames is 4 or less (the wall shot's median is 2.9; it is 10.8 now). Also, the audio tail fades over at least 150 ms, ending no later than 14.917 s (it is about 10 ms now).

