# M-35 R1 "Get in line" · SCION 83 Berlin: Symphony of a Great City (Civic Rhythm with Unequal Pulses)

Revision: repaired state of this round (one repair pass after independent critique; see **Repair** at the end). The render of
`scene.js` + `plan.json` + `score.py` as saved with this file. The first made state is in the git history of this folder.
Supporting swarm: SCION 85 (Jeanne Dielman: routine as a measuring instrument). Mode: forage.
Critic verdict on the first made state: **repair** (`CRITIC.md`, `critic.json`, independent). The repaired state has not been
re-reviewed. Everything below is the builder's own account.

## Thesis and protected invariants

**Thesis.** The Warden's eight sentences become one constructed day in the disciplinary district: the gate at dawn,
school, pay desk, family table, drill yard, the clock, the street, the cell, the ward, and the gate again at night. His
beat (a count every 0.5 s) runs over all of them. The people in the footage keep their own recorded tempo under it; at the
clock the count has to wait on one man's own action, and on the street the beat stops.

Casting note for the round: "Family table, school line, barracks drill, factory clock: the same order at four addresses."
All four are here since the repair: family table, school line, drill, clock.

Protected conditions, as named for this round:
1. **No continuous documented day is implied.** The footage comes from four films and four years (1927, 1947, 1949, 1953) plus two
   drawn pages. A permanent line in the top right says "A CONSTRUCTED DAY · FILM FROM 1927, 1947, 1949, 1953 · DRAWN PAGES", and each
   shot's own film and year are on screen while it plays (`hud()`).
2. **One slower activity resists the beat.** No footage is cut or retimed to the beat. Every clip plays at its recorded speed
   (`sourceTime()`), so the girl crossing the school floor, the clerk's hands and the walking crowd keep their own pace.
   For the street (11.04–13.13 s) the beat is suspended. The counter stops and greys out with "THE BEAT STOPS", the clink
   stops, and only the walkers' pulse and the composed street wash go on.
3. **Graphic matching does not erase what a place is for.** The recurring orange line runs through the queue's caps, the wall
   the children stand against, and the firemen's row. Each time it sits on footage that still shows the practical action:
   children standing in a classroom, firemen holding hoses with spray, a clerk entering figures. The drill shot opens
   abstracted (zoom 1.7 on the repeating row) and pulls out to the whole yard before "time" (the contextual shot).
4. **Voice is synthetic.** The voice is Kokoro-82M, synthetic. The score is newly composed synthetic sound. No archive
   soundtrack is used, and nothing is presented as location audio.
5. **Feature-film frames are never shown.** No WarGames frame was fetched or used.

## What is on screen, and why (times are the round's own seconds)

| time | address · phase | what moves, and on which word |
|---|---|---|
| 0.00–1.75 | THE GATE · DAWN, drawn page 7 | The queue of men (a SAM 2 cut) takes one step toward camera on each beat. The orange line draws through their caps on "line". The turnstile counter counts 0001, 0002… |
| 1.75–3.21 | SCHOOL · 1953 | Children stand along a wall, and the line runs under their feet. On "Individual" the MOLD corners close on one boy, labelled INDIVIDUAL. A girl crosses the floor at her own pace. |
| 3.21–5.08 | PAY DESK · 1927 | A clerk enters figures. A record card writes its SIGNATURE on "signature", and a red Nº 04xx is stamped on the beat that lands on "number". |
| 5.08–6.50 | FAMILY TABLE · MIDDAY MEAL · 1949 | A family of four at one table; the father turns in from the left edge and settles. On "concentrate" the four corners close from the frame's edges onto the family (CONCENTRATION). (Repair: this replaced the hall of desks.) |
| 6.50–8.71 | DRILL YARD · 1947 | Opens abstracted: zoom 1.7 on a row of hats and hoses. It pulls out to the whole yard. On "time" a ruler with beat ticks draws across the frame, and on "space" dashed verticals fall between the firemen. |
| 8.71–11.04 | THE CLOCK · SHIFT · 1927 | The MOLD corners close on a wall clock on "mold". At the source's own cut (9.375) a man arrives at the coat rack and looks a long while into his palm. The Warden's count stands on Nº 0018 while he does (THE COUNT WAITS ON HIM); three demanded beats fall as hollow notches, uncounted; a HIS OWN PACE bar fills with his action. When he pockets what he held (10.79) he is COUNTED IN, off the grid (Nº 0019). PRODUCTIVE FORCE lands on "productive". (Repair: this is the held two-tempo shot.) |
| 11.04–13.13 | THE STREET · SHIFT CHANGE · 1947 | The pause: a crowd walks at its own pace with nothing drawn on it. The beat stops. |
| 13.13–13.71 | THE CELL · NIGHT, drawn page 2 | On "the Prison": eyes behind wire, with the page's own balloon "Get in line." (the first command comes back). |
| 13.71–14.96 | THE WARD · NIGHT · 1953 | On "or the Hospital": an attendant's hands at a patient's head. |
| 14.96–17.75 | THE GATE · ZERO, page 7 at night | The same frame as the opening in night light, with one orange lamp at the turnstile. The count rolls back to 0000 and starts again. The queue steps again from where it started. FROM ZERO lands on "zero" and holds to the last frame. |

A day map runs along the top: GATE › SCHOOL › PAY DESK › … › GATE. The current address is orange, past ones are dim, and
future ones are dimmer. Subtitles are the house style, one card per sentence, timed to the sentence's own speech bursts
(`phraseCards()`, `export const subtitles = false`).

## SCION 83's native primitives, and where each lives

- **Place/time blocks with declared recording dates.** `plan.py` → `plan.json` `shots[]`: the address, the day phase, the film
  and year (or "drawn page N"), the source in-point, and the camera keys. They are shown by `hud()`. The day arc is declared
  as constructed.
- **Motion direction, cycle and density annotations.** In `plan.json` `shots[].motion` and `.density`, written from looking at
  each clip's frames. The Warden's cycle is `plan.beat` = 0.5 s. The walkers' cycle is 0.73 s in `score.py`.
- **Opening, shift-change, pause and closure events.** `plan.json` `events[]` lists OPENING (0.50), SHIFT CHANGE and PAUSE
  (11.04–13.13), and CLOSURE / RESTART (14.96). `beatState()` suspends the count in the pause. `shownCount()` rolls it back to
  zero at the restart.
- **Graphic correspondences between structures.** The orange line comes from `rule()` and `capLine()`: through the caps, along
  the wall, and through the firemen's row. The MOLD corners come from `brackets()` (taken from page 1's CONCENTRATION → MOLD
  diagram) and are used for INDIVIDUAL, CONCENTRATION and MOLD.
- **Original rhythmic score and location-sound layers.** `score.py` → `score.wav` and `score.json`, mixed into `round.wav`. It has five
  layers: `clink` (the Warden's beat, on every `plan.beats` time and silent in the pause), `steps` (a 0.73 s footfall that never
  locks to the beat), `hum` (an enclosure drone that swells on "concentrate" and drops out for the street), `wash` (filtered
  noise for the pause), and `stamp` (the number). **There are no location-sound layers.** No site recording exists, so the
  wash is labelled composed.
- **Recurring-site anchors and contextual wide shots.** The gate (page 7) opens and closes the round at the same framing
  (`GATE`), with altered light and a reset count. Contextual frames are the drill's pull-out and every clip's full action
  under its annotation.
- **The Warden's beat versus the footage's tempo (unequal pulses).** `sourceTime()` keeps every clip at 1x. The beat drives
  only the drawn layer: the counters, the tick row, the queue's steps, the stamp and the time ruler. Cuts fall on the words
  (`plan.py`: cut = sentence onset − 0.12 s), not on the beat.
- **SCION 85 (supporting).** The routine is a stable, countable order: one step and one count per beat for ten seconds. The
  deviation is the street, where the count does not advance and the people's pace takes over. It is carried by the counter
  and the sound, not by an insert.
- **Base crew.** SAM 2 + GrabCut appear as `tools/onyx/cut.py` plus `prep_queue.py` (hole fill, ragged edge trimmed;
  reproducible, checked identical). Occlusion is handled by the queue drawn over a plate masked to its own silhouette, with a drop shadow. Sound-to-action: cuts and
  annotations are cued from the voice envelope's sentence bursts (`plan.py`). Provenance: `assets.json`, each clip's
  `frames.json`, and the source table below.

## The hard proof passage, and what it showed

The proof passage covered the round's first 6.5 s (gate, school, pay desk, hall), rendered first to `tmp/proof.mp4` (removed
with `tmp/`) and looked at as a 24-frame sheet. It showed three things. The beat counter advances steadily across hard cuts
that fall on the words, not on the beat, so the two clocks really differ. The INDIVIDUAL bracket, the signature and the stamp
land on their words. The clips keep their own motion under the overlays. What it did not show: whether the drill's
abstraction-to-context worked. The first full render held the zoom too long ("space" fell while it was still abstract), so
the pull-out was moved to 6.68–7.42 s. That render also showed a pale inpainted ghost beside the stepping queue. The plate
underlay was then masked to the queue's own silhouette, and the ghost was gone in the next stills.

## Sources

Archive clips, from the Moving Image Archive via the Cineosis Lab table. Rights are **reported** as public-domain collection
footage and were **not checked**. All are B/W, shown at 1x, scaled to 720 px, 12 fps, and given a cool multiply tint and a vignette.

| on screen | id | title (year) | source seconds used | page |
|---|---|---|---|---|
| 1.75–3.21 | 5.08–6.50 | 39fbba74-3fa5-5711-9d61-7ec5d96aaca0 | Family Life (1949) | 222.48–223.90 | movingimagearchive.com/sources/family-life?clip=39fbba74-… |
| 2ce016a3-1f1d-56b8-a916-939049aeb24e | Let's Be Good Citizens at School (1953) | 482.28–483.74 | movingimagearchive.com/sources/let-s-be-good-citizens-at-school-caf7c05a?clip=2ce016a3-… |
| 3.21–5.08 | 3b9d2889-affc-5d87-96b9-1576ceebdf94 | Two Pay Days (Part I) (1927) | 188.52–190.40 | movingimagearchive.com/sources/two-pay-days-part-i-cad20f0f?clip=3b9d2889-… |
| 6.50–8.71 | a1ae303e-48f4-5f26-b72f-95387e00539a | Fire and Police Service (1947) | 548.91–551.12 | …fire-and-police-service-525c31a5?clip=a1ae303e-… |
| 8.71–11.04 | 5f277d9d-4fa6-5c76-8cd2-5998da7567a4 | Two Pay Days (Part I) (1927) | 93.43–95.76 (contains the source's own cut at 94.09; fetched 92.09–97.49) | movingimagearchive.com/sources/two-pay-days-part-i-cad20f0f?clip=5f277d9d-… |
| 11.04–13.13 | 17819d3c-39cc-58dc-8714-33a5da0a5b5a | Fire and Police Service (1947) | 312.38–314.46 | …fire-and-police-service-525c31a5?clip=17819d3c-… |
| 13.71–14.96 | 6c8cfcf2-a785-54ab-9e31-9729557577a5 | Mental Hospital (1953) | 749.48–750.73 | movingimagearchive.com/sources/mental-hospital?clip=6c8cfcf2-… |

The project's own drawn pages:
- `media/ch35_THE-WARDEN-vs-THE-SURFER/7.png`: the gate (page px 0–1440 × 500–1310), the queue cut, and `gate_plate.jpg`.
- `media/ch35_THE-WARDEN-vs-THE-SURFER/2.png`: the cell (page px 330–1330 × 715–1277, balloon included whole).
- `media/ch35_THE-WARDEN-vs-THE-SURFER/1.png`: only the idea of the MOLD corners. No pixels from it are used.

Sound:
- `voice.wav`: synthetic (Kokoro-82M).
- `score.wav`: newly composed synthetic sound (numpy).

## Substitutions for tools that were not here

- **Remotion** → `tools/onyx/render.mjs` with data-driven `plan.json`. A re-voice re-runs `plan.py` and `score.py`. Rendered with
  `--audio round.wav` (voice + score).
- **Tracker** → none. The annotations are placed in clip coordinates (`coverMap()`) on subjects that stay put (the standing
  boy, the clock face, the vanishing point, the row). Nothing moving is tracked.
- **Alpha matting** → not needed: the cut figures have no hair, smoke or glow.
- **Listening tool** → none used. The score was checked only by loudness meter (ffmpeg ebur128): voice −21.7 LUFS, score stem
  −35.0 LUFS (pause section −35.6, body −34.4), mix −21.6 LUFS, peak −4.5 dBFS.
- **Location recording** → none exists. The pause's "ordinary traffic sound" is a composed noise band, labelled as such.

## Evidence (first made state, before the repair; the repair's own evidence is under **Repair**)

- **watched**: the final `round.mp4` has 426 frames at 1280×720, 24 fps, with an AAC track of 17.75 s (ffprobe counted).
- **watched**: the 24-frame sheet of the final render (`sheet.jpg`) and a dense 24-frame sheet over 5–9 s, the busiest four
  seconds (hall → drill → clock). Subtitles are readable in every frame, and no face, hand or prop that matters sits in the
  band below y≈590. The ward was reframed so the attendant's hands sit above it.
- **watched**: every sentence of the script has its card, and none is skipped. The cards change on the sentence bursts.
- **watched** (stills of the final scene state): INDIVIDUAL lands on "Individual", the signature on "signature", the stamp on the
  beat after "number" begins, the corners on "concentrate", the ruler on "time", the verticals on "space", MOLD on "mold",
  the cell on "Prison", the ward on "Hospital", and FROM ZERO on "zero".
- **watched**: the longest stretch without a cut is the night gate at 2.8 s, and the queue steps on every beat through it.
  The pause (2.1 s) has a moving crowd.
- **watched**: the queue cut at 0, 1.7 and 17.7 s, cropped at full size. There is no halo or stray fragment. As the queue steps
  forward a faint second edge of the page's own third man shows at the cut's left edge (see gaps).
- **watched**: the last frame is a complete image (the night gate, FROM ZERO). The first frame is a complete image (the
  dawn gate, count 0000).
- **rendered, not watched**: the sound. Nobody has listened to the mix, and only its loudness was measured.
- **rendered, not watched**: frames between the sampled ones (about 70 of 426 frames were looked at).
- **not done**: an independent critic's review, any check of the archive's rights claims, and any viewing of Ruttmann's film
  (this is an interpretation of documented descriptions, not of inspected footage).

## Gaps I know about (after the repair)

1. **The midpoint pause is not quite the prompt's.** The street pause sits at 11.0–13.1 s (62%), not at the midpoint, and holds a
   crowd walking past, not one person waiting. The repair adds a held wait at the clock (9.4–10.8 s, 53–61%), where one man's
   action holds the count, but the voice keeps talking through it, so it is a counter-tempo, not a silence.
2. **The sound is unheard.** It was composed in code and only metered. The clink, the 0.73 s footfall, the noise wash and the
   new muffled knocks for the missed beats may sound synthetic or thin.
3. **Some labels are interpretation.** The "clock" is an office wall clock in a 1927 payroll film, not a factory punch clock.
   What the man at the coat rack looks at in his palm is not visible (a pocket watch is likely after the cut from the wall
   clock, but it is not confirmed, so the frame says only HIS OWN PACE). The phases (DAWN… NIGHT) are constructed: the
   clock face reads about 8:47 while the shot is labelled SHIFT, and the family's "midday meal" is the builder's label.
4. **The queue step uncovers a faint double edge.** At the cut's left side, the page's own third man shows beside the sprite
   once the queue has scaled up, about 10 px at most. It is visible in full-size stills.
5. **The drill opens soft.** At zoom 1.7 the 720 px archive frame is blurry for about 0.6 s.
6. **The top day-map strip is small.** It uses 11 px mono and may be hard to read on a small screen.
7. **The clock face is now brief.** It is on screen 0.67 s (8.71–9.38) so that the man's action can be held 1.67 s; the MOLD
   corners close on it by 9.18 and hold four frames before the source's cut.
8. **The critic's minor notes are not addressed.** The cropped "TH" lettering in the gate drawing's bottom-right corner (first
   and last frames, kept as they were by the critic's instruction) and the 0.6 s CELL station are unchanged.
9. **The repair has not been independently re-reviewed.**

## Repair

**What the critic found.** Verdict *repair*. Largest gap: the theorem's "unequal pulses" did not show. The round ran on one
metronome: one shot per sentence, the Warden's count ticking at the same rate in every shot, the voice never stopping. No shot
set two tempos against each other, and the clock hold (8.75–10.2 s) read as a static slide: the hands never move while the
count keeps ticking. Also, the casting note's four addresses included a family table and there was none. Repair condition:
(1) a family-at-a-table shot on screen ≥ 1.0 s between 1.84 and 11.0 s, named by the station rail; (2) in one held shot of
≥ 1.5 s, two tempos visibly disagree: the Warden's count frozen on the same digits for ≥ 24 consecutive frames while
something in the picture moves. Keep the first frame, the last frame, the line sync and the gate return.

**The cause.** Not the clock shot's content alone, but the plan's model of time. `plan.py` had one pulse generator: a uniform
0.5 s grid whose only states were *on* and *suspended* (the street). Nothing a body did could act on the count, and the
count never responded to a body. The people's own tempo existed only as a negative (`sourceTime()` does not retime the
footage), which a viewer cannot see, so every shot read as one metronome with pictures under it. The clock shot made this
worst: it used the 1.4 s of static clock face (in-point 0.6 s) and only 0.9 s of the man who moves. The missing family table
was a separate cause: the first search used the casting note's words ("family table") and found nothing; the Cineosis Lab
records for "Family Life" (1949) match on their search-query notes ("couple eating dinner at home"), not on subject labels.

**What changed.**
- `plan.py` now has a **hold**: an interval in which the count waits on a body. The Warden's beats still fall inside it but are
  recorded as `missed` (demanded, not counted), and when the body's action ends the count takes him in with one beat *off the
  grid* (`off_grid: true`), after which the grid resumes. The hold is placed from frames measured in the clip, not on the
  beat: the man at the coat rack appears at the source's own cut (clip 2.0 s) and pockets what he held at clip frame 42
  (3.417 s). In the round: hold 9.375–10.792 s; missed beats 9.5, 10.0, 10.5; count Nº 0018 from 9.0 s to 10.79 s
  (frames 216–259, 44 frames; 35 of them on the man), Nº 0019 at 10.79, Nº 0020 at 11.0.
- The clock shot is re-cut by data only: `assets/clock` was re-fetched longer (source 92.09–97.49 s, 65 frames) and the
  in-point moved to 1.336 s, so the wall clock shows 0.67 s for "mold" and the man's whole look-and-pocket runs 1.67 s.
- `scene.js` draws the two tempos side by side. HUD: "THE COUNT WAITS ON HIM", the digits standing still, and a hollow notch
  in the tick row for each missed beat (white as it falls). In the frame, beside the man: "HIS OWN PACE" and one bar that
  fills with his action, with the same missed beats as notches on it; it turns to COUNTED IN when he is counted.
  `beatState()` carries `held` and `missed`.
- `score.py` adds `demand`: a muffled knock on each missed beat, where a clink would have been. The clink returns at 10.79 s,
  off the grid. Mix −21.6 LUFS integrated, score stem −35.3 LUFS, peak −4.9 dBFS (ffmpeg ebur128).
- The hall of desks (1947; its purpose in the source was unchecked, a listed gap) is replaced on "I concentrate you" by the
  **FAMILY TABLE**: "Family Life" (1949), clip 39fbba74-3fa5-5711-9d61-7ec5d96aaca0, source 222.48–223.90 s, 5.08–6.50 s in the
  round (1.42 s, 34 frames), phase MIDDAY MEAL. The CONCENTRATION corners close on the family. `assets/hall` was removed.
  The drill's phase label moved from MIDDAY to AFTERNOON, and the clock's from DAY to SHIFT, to keep the constructed day in order.
- Kept as they were: the gate at both ends (first and last frame code unchanged), every cut onto its sentence, the school at
  1.75 s, the signature and Nº 0427 stamp, the drill's line and TIME/SPACE ruler, the street pause, the cell, the ward, the
  night gate with its reset and FROM ZERO, and the subtitles.

**What I saw afterwards** (all **watched** on the repaired `round.mp4`):
- ffprobe: 426 frames, 1280×720, 24 fps, H.264, with an AAC track of 17.75 s.
- A 24-frame dense sheet over the man's shot (9.375–11.04 s) and a frame-by-frame crop of the counter over frames 214–266:
  the digits read Nº 0018 on every frame from 216 (9.000 s) to 259 (10.792 s) while the man turns in, looks into his palm and
  begins to put it away; the three hollow notches appear at 9.5, 10.0 and 10.5; Nº 0019 (white) at frame 260, Nº 0020 at 264,
  then THE BEAT STOPS at the street. His face and hands are never under the subtitle or the bar.
- A 24-frame dense sheet over 5.0–6.6 s: the family table from 5.083 to 6.5 s, the rail reading GATE › SCHOOL › PAY DESK ›
  FAMILY TABLE › … with FAMILY TABLE in orange, the father settling at the left, the corners closing to CONCENTRATION on the
  family's heads; no face under the subtitle band.
- The 24-frame sheet of the whole round (`sheet.jpg`): the order and the rest of the round are as before.
- The first frame (dawn gate, count 0000) and the last frame (night gate, ZERO, FROM ZERO, Nº 0006) as before, except
  that the top rail now names FAMILY TABLE where it named HALL OF DESKS and the disclosure line adds 1949.
- **rendered, not watched**: the sound, again only metered; nobody has listened.

This repair has not been independently re-reviewed.
