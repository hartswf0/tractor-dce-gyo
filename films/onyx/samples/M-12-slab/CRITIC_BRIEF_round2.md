# Critic brief · ONYX M-12 "Slab!" · sample beat A

You are an independent critic. You have not seen how this was made and should not look for builder notes.
Judge only `out/beat.mp4` (1280x720, 24 fps, about 15.4 s, AAC sound) against this brief and the bar below.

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
to inspect, especially around 7.4-8.0 s, 10.0-11.0 s and 11.0-14.0 s). You cannot hear: check the audio only by
measurement (ffmpeg ebur128 / astats / volumedetect, a per-50 ms RMS envelope) and say plainly that you did not listen.

Write your report to `CRITIC.md` next to this file with:
- **Verdict**: pass, repair, or fail.
- What works (with times).
- The largest gap (one).
- Repair conditions: concrete, checkable, with times and pass criteria.
- Secondary issues.
Then return the same report as your final answer.

## This is a repair round
An earlier cut of this beat got REPAIR from a different critic. Its conditions are below. Check each one against this
cut (met / not met, with your measurement), then judge the beat as a whole against the brief: meeting the list does
not by itself make a pass, and you may raise new problems.
1. Heave in the plate: a body visibly lifts a real flat object from low to high; its top edge rises at least 150 px in
   the footage itself; any drawn outline stays within 40 px of that object on every frame.
2. Bend: the shot over "bends down" shows a descent (head height drops at least 15% of frame height).
3. March: a bearer carries the object toward the wall and it arrives in someone's hands; no drawn outline more than
   40 px from a hand or an object.
4. Gesture: a command gesture (not an index-finger point), screen direction matched to Builder B, B visibly responds;
   no printed label doing the identifying.
5. Vocal folds (if shown under "Slab!"): closed in at least 80% of frames while the shout sounds.
6. Last frame: average luma at least 60, recognisable content in the last 6 frames (no fade to black).
7. No overlay stroke inside the subtitle box on any frame.
8. Sound: no 50 ms window between 0.30 and 15.0 s below -50 dBFS; a sync sound at the lift and at the landing, each
   within one frame of its picture event.
