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
Three earlier cuts got REPAIR. The latest critic's conditions are below, with its own note on what no honest edit of
archival footage can meet. Check each (met / not met, with your measurement), then judge the beat as a whole against
the brief; meeting the list does not by itself make a pass, and you may raise new problems.

## Repair conditions (concrete, checkable)
1. **One credible bearer and no Foreman look-alike, f227 to the end.**
   - No shot after f180 may show the bearer in a blue or teal shirt with khaki trousers.
   - Pass: every bearer torso has mean saturation within ±0.05 of the bend shot's (0.108), and none has a weighted hue within 60° of the Foreman's shirt (about 200°).
   - The simplest honest route is to keep the white-shirt lifter and end on him, or on a shot of the wall with no identifiable bearer. Do not introduce a third man.
2. **"Shoulder" must not land on a lowered object.**
   - Over the word "shoulder" (about 10.9–11.8 s, f262–283), the frame must show the object at its highest point in the beat, not a bent man with a brick at his knee.
   - Pass: no cut inside f262–283 to a shot where the carried object's top edge is lower in the frame than in the frame before the cut.
   - The object stays the same kind (flat tray or slab) from f227 until it reaches the wall.
   - If the stock holds a shoulder carry: at least 8 consecutive frames in f262–283 with the object at or above shoulder line. If it holds none, see the last section.
3. **"Now." has to start something.**
   - Pass: the first frame of a foreground action (the object set down or dropped, the bearer turning or stepping away, or a cut to the next man starting) falls in f332–338, and it is visible at 25% of frame height or larger, not in a 40 px background figure.
   - Trimming the carry so that the set-down lands on f332 is a legitimate edit.
4. **The landing gets a sound that can be measured.**
   - Make the set-down visible (not behind the bearer's back).
   - Pass: a transient at least 8 dB above the local bed, broadband or in a band free of narration, within ±42 ms (±1 frame) of the first contact frame.
   - Footsteps under the carry: Pass: at least 2 transients in the 4–12 kHz band, each within ±42 ms of a visible heel strike.
5. **"Immediately" should look immediate.**
   - Builder B strolls for 1.2 s (f180–208) before he bends, 1.8 s after "Slab!" ends.
   - Pass: the first frame of his bend (or of any response) falls within 12 frames of the f180 cut.
6. **Picture and sound end together.**
   - Pass: the picture covers the full 14.90 s of audio (358 frames), or the audio ends at 14.75 s with its tail fade inside the picture.


### The previous critic on limits

## Conditions that no honest edit may be able to meet
- **A shoulder carry (previous condition 4 and my condition 2, shoulder branch).**
  - If no shot in the available stock shows a man with a flat stone on his shoulder, no edit can show it. Compositing, or reframing until a waist carry looks like a shoulder carry, would not be honest.
  - In that case the condition should be waived to "never contradict the word" (my condition 2's first pass test), and the narration's "onto his shoulder" accepted as partly unillustrated.
- **"One bearer" across different archival sources.**
  - The same man cannot be made to appear in footage shot at different places by different crews. An on-screen hand-off is only possible if such a shot exists.
  - What an honest edit can do is avoid contradicting the identity: use fewer bodies and none in the Foreman's colours. That is what my condition 1 asks for.
- **"Same object across the cut" (previous condition 2).**
  - Across different sources it can only ever be the same kind and shape of object, never literally the same object. Same kind and shape is reachable.
- **"The Foreman's own face from the same stock" (one branch of previous condition 7).**
  - The Foreman is only seen from behind and about 300 px tall, so a close-up of his mouth almost certainly does not exist. The alternative branch (cut straight to the folds) is reachable.
- **Footsteps under continuous narration.**
  - They can only be shown in a band free of narration, never as au