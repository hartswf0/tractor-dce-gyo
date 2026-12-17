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
Two earlier cuts of this beat got REPAIR from other critics. The latest critic's conditions are below. Check each
against this cut (met / not met, with your measurement), then judge the beat as a whole against the brief: meeting the
list does not by itself make a pass, and you may raise new problems. If a condition cannot be met by any honest edit
of archival footage, say so rather than counting it against the cut silently.

### The previous conditions (all checkable)
1. **One bearer from bend to wall.**
   - From 7.50 to the end, every shot of "the assistant" shows the same costume, and none in the Foreman's colours: no blue shirt with khaki trousers on the bearer.
   - If the body has to change, show the change as a hand-off on screen; a cut alone does not count.
   - Pass: each bearer shot's torso is a light shirt (mean saturation of the torso region within ±0.05 of the bend shot's), and no bearer shot matches the Foreman's shirt hue.
2. **One object, continuous across the cut at about 11.2.**
   - The object leaving the heave shot is the one entering the carry shot.
   - Its height in the incoming frame is at or above its height in the outgoing frame, so a lifted stone never drops back to the ground at a cut.
   - Pass: the object's top edge in the first frame after the cut is no lower (as a fraction of frame height) than in the last frame before it, and the two objects are the same type and shape.
3. **Take off the label.**
   - Remove the red hatched box, and any other outline stuck on an object.
   - Pass: zero frames with more than 30 px where R>150, R−G>80 and R−B>80.
   - If emphasis is wanted, it has to come from picture or sound (a push in, the sound of the weight), not from a label.
4. **"Onto his shoulder" seen while it is said (about 10.9–11.8 s).**
   - Show an object resting at or above a shoulder line for at least 8 consecutive frames inside that window.
   - Show a flat object rising at least 150 px within a single shot (earlier condition 1, still open).
5. **"Now." makes something happen.**
   - The block is set at about 13.4–13.5, before "Now." (onset 13.85), so the last word changes nothing.
   - Put a visible action that starts within 0–6 frames after 13.85 (the stone set down or dropped, or the next man moving).
   - Pass: the action's first frame falls in f332–f338.
6. **Sync sound and place.**
   - Give the lift, the landing and footsteps their own sounds.
   - Pass: a transient at least 8 dB above the local bed within ±42 ms of the lift frame and the landing frame, measurable in a band or gap free of narration.
   - The bed must change between the site and the endoscopy: right now its per-octave spectrum is identical within ±2 dB across all seven gaps from five different sources, and the track is dual mono (side channel at about −90 dB).
7. **The shout is one syllable.**
   - The B&W mouth (3.33–5.75) goes through about four open-and-close cycles under "a single, sharp syllable", on a face that matches nobody else in the film.
   - Pass: at most one opening in the mouth shot, or cut straight from the site to the folds, or use the Foreman's own face from the same stock.
8. **Mask the gate edges.**
   - Black strips of 7–22 px flip from side to side across shots: f0–23 both sides (shrinking during the opening push), f54–79 right 17–18 px, f180–226 left 8–9 px, f227–268 right 17–22 px, f269–369 left 9 px.
   - Pass: no edge column with luma at or below 35 on any frame, or one matte held identical across every shot.

