# CRITIC · ONYX M-12 "Slab!" · beat A, v2 (repair round)

Judged blind on `out/beat.mp4` only (1280x720, 24 fps, 370 frames, 15.42 s; AAC 48 kHz stereo).
I looked at 4 fps contact sheets, every frame at full size where it mattered, and pixel measurements (cut detection, red-overlay tracking, object and head tracking, subtitle bounding boxes, edge strips).
**I did not listen to the audio. I cannot hear.** Every sound statement below comes from measurement: ebur128, astats, a 50 ms and 10 ms RMS envelope, band envelopes, attack detection, a stereo side channel and pitch estimates.

Shots (cuts measured): 0.000 Foreman with tripod, back to camera · 2.250 man in white shirt walking down a rocky slope · 3.333 B&W extreme close-up of a mouth · 5.750 colour endoscopy of the vocal folds · 7.500 back to the slope man, who bends · 9.458 a different man in a white shirt on a flat lime-marked field lifts a white tray · 11.208 a man in a blue shirt and khaki trousers at a block wall picks up a block and lays it · end 15.417.

## Verdict: **REPAIR**

The cutting is tied tightly to the voice, and the vocal-fold insert is a real idea. But the beat does not yet make the Foreman's argument. No single body and no single stone carry the command from "Slab!" to the wall. "Onto his shoulder" never happens on screen. The sound has no synchronised effects. It does not yet stand next to the hand-made archival winners.

## What works
- **Cuts land on the voice.** The cut to B at 2.250 falls on "Builder B". The cut to the mouth at 3.333 comes one frame before narration onset (3.35). The cut out of the larynx at 7.500 sits exactly on the onset of "Immediately" (7.50–7.55).
- **The vocal folds are the best thing in the beat, and they argue the Foreman's case.** The word is shown as a mechanism. The folds are open (breathing) from 5.75 to 6.20 and close by f150–151. The voice onset is at 6.30, so adduction finishes 2 frames before the sound, which is physiologically right. They stay closed on every frame while "Slab!" sounds (f151–f164, 100%). The "Slab!" subtitle appears at f152 (6.333).
- **The gesture is a flat-hand arm sweep, not an index point.** It runs to screen-left from 0.25 to 1.0 s, on the word "gestures", and opens into both arms spread from 1.8 to 2.2 s (a surveyor's hand signal, which is itself a word used as a tool). There is no printed label naming anyone.
- **The bend reads.** The slope man's head drops about 150 px (hat at y≈185 at f200 → y≈335 at f226), 21% of frame height, while the background moves only about 14 px. The cut at 9.458 is a match on posture, bent to bent.
- **There are no dead stretches.** No 2 s window lacks visible change, there are no duplicate or frozen frames, and I found no interpolated frames (blend test, every shot).
- **Subtitles.** The narration is legible: white italic serif with an outline, text box y 648–678, and it holds through the cuts. The "Now." subtitle runs 13.75–14.75 (voice 13.85–14.25). The film ends on 0.67 s of clean picture with no subtitle.
- **Last frame.** Luma 90.6. The bearer at the wall and the bricklayer behind it are both recognisable, with no fade.

## The largest gap
**The command never moves one body and one stone. The only thread joining the pieces is a red label drawn on whatever object is on screen, and that makes the Bishop's argument.**
- "The assistant" is played by three different men in three places:
  - a white shirt with grey trousers on a rocky slope (2.25–3.33 and 7.50–9.46);
  - a darker-skinned man in a white shirt and black trousers on a flat field (9.46–11.21);
  - a man in a blue shirt and khaki trousers with a light hat at a block wall (11.21–end). That costume is close to the Foreman's in shot 1 (blue-grey shirt, khaki trousers, light hat), so at the wall it can read as the Foreman carrying the stone himself.
- The object changes too. The second man lifts a large white tray only to waist height (top edge rises 113–122 px). At the 11.208 cut the stone drops back to the ground, and a different man picks up a small block and lifts it again.
- A hand-drawn red box with hatching follows the object from 9.54 to 13.54 and switches from the tray to the block across the cut. That box is the beat's only continuity. It is literally a label stuck on a thing ("this is the slab"), the Bishop's picture of meaning, not the Foreman's.
- From 12.96 to 13.50 the box frames the bearer's elbow and existing wall blocks, while the actual block sits at its lower edge.

## Earlier repair conditions, checked against this cut

| # | Condition | Result | Measurement |
|---|---|---|---|
| 1 | Heave in the plate, top edge rises ≥150 px, outline ≤40 px | **NOT MET** | The flat object (tray, 9.46–11.21) rises only 122 px by overlay top (y511 at f243 → y389 at f259) and 113 px by the tray's bright top (y541 → y428). It stops at waist height. The 244 px lift (box top y400 at f269 → y156 at f280) belongs to a different man, a small block, in the next shot. In the heave shot the outline does hug the tray. |
| 2 | Bend, head drops ≥15% of frame height | **MET** | About 150 px, 21% (f200 → f226). |
| 3 | March to the wall, arrives in someone's hands, outline ≤40 px | **PARTLY MET** | The bearer moves about 500 px leftward (box centre x≈860 at f269 → x≈345 at f305), but he is at the wall from his first frame, so this is a sidestep, not a march to the wall. He lays the block himself; nobody receives it. The outline stays within about 40 px of the arm and block, but from 12.96 to 13.50 it encloses the elbow, not the object. |
| 4 | Command gesture, screen direction matched, B responds, no label | **PARTLY MET** | The gesture is a flat-hand sweep (met) and there is no label (met). He signals to screen-left, toward two distant figures on a flat plain, but B then appears on a rocky slope, which is a different place. B is already walking when the shot opens and shows no visible response to the signal. |
| 5 | Vocal folds closed in ≥80% of shout frames | **MET** | 14 of 14 frames, 100%. |
| 6 | Last frame luma ≥60, content in last 6 frames | **MET** | Luma 90.6, with content in every frame. |
| 7 | No overlay stroke inside the subtitle box | **MET (narrowly)** | The lowest red stroke is at y=626 (f244); the narration text top is at y=648, a 22 px gap. |
| 8 | No 50 ms window below −50 dBFS from 0.30 to 15.0 s; sync sounds at lift and landing within ±1 frame | **Floor MET, sync NOT MET** | The minimum 50 ms RMS after 0.30 s is −37.3 dBFS (at 5.75). There is no transient within ±1 frame of the tray lift (f246–248), the block lift (f269–272) or the block setting (f322–326). The 13.20–13.84 gap holds only the bed (about −34 dBFS, no attack above 9 dB, low band falling to −50). |

## Repair conditions (all checkable)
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

## Secondary issues
- **Geography.** The Foreman stands on a flat plain, B on a rocky slope, the lift happens on a lime-marked field, and the wall is on a hillside with scaffolding: four places, with no shot that links them.
- **"Marches it to the wall"** is three steps along a wall he is already standing at.
- **The two subtitle styles split** between a fine italic serif and a heavy generic sans for "Slab!" and "Now.". "Slab!" (y about 540–627) touches the posterior end of the folds.
- **After "Now."** the last 1.15 s holds the bearer bent over the wall with his head hidden. It works as an image but adds nothing.
- **The first frame** carries edge slivers (7 px left, 14 px right).
- **The slope man's arm smears** in a long pale streak from f206 to f226. This is source motion blur, not interpolation, but at full size it reads as a ghost.
- **Loudness** (measured only): −18.0 LUFS integrated, true peak −1.3 dBFS, LRA 2.4 LU. "Slab!" peaks at −8.5 dBFS RMS (50 ms), against narration peaks around −12. Estimated pitch is about 125 Hz for the Foreman ("Slab!", "Now.") against about 190–210 Hz for the narrator, so the two voices are distinct.

Work files: `/tmp/claude-0/s/026075556152/scratchpad/beat/v2/critic/` (contact sheets `contact_0.png` and `contact_1.png`, grids `g_*.png`, crops `crop_*.png`, overlay track `red.txt`, envelope `env.txt`).
