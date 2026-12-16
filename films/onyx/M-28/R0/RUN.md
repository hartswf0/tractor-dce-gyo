# M-28 R0 "Bell: the projection booth" · SCION 71 Standard Gauge — The Carrier as Evidence

Revision: the scene.js, assets and round.mp4 saved with this file (391 frames, 16.29 s, 1280×720, 24 fps, H.264 + AAC voice).
Supporting swarm: SCION 90 The Clock (used only as a rule: every on-screen event is cued to a spoken word, from the voice track).
One agent played material archivist, tabletop director, and narrator/sound editor in turn. No independent critic has reviewed this yet,
so acceptance is **pending**. I did not watch the round in real time. I looked at contact sheets and single frames.

## Thesis and protected invariants
**Thesis.** The round looks at the film strip before it shows the picture. A strip is laid on a light table, measured against a ruler, and compared with the drawn "Battleship Potemkin" strip. Only after that does the port show what the frames carry. Then the Connoisseur's unique icon is copied, frame by frame, onto the strip.

Protected conditions, as I applied them:
- **Known dimensions and uncertain identifications stay apart.** The 16 mm section is drawn to the standard dimensions and labelled "16 mm" and "7.62 mm each". The drawn Potemkin strip is labelled "gauge: not stated".
- **Every claim names its source.** The narrator's film is tagged SAID: "Battleship Potemkin, drawn strip, page 1". The frames we actually hold are tagged HELD: "Threading the 16mm Projector, 1950, Moving Image Archive". The copies are tagged with their parent.
- **The carrier stays on screen during the decisive passage.** The archive footage is never shown full frame. It appears in three ways: sideways on the strip, under a ×2.1 loupe, and small in the port window.

## What is on screen and why (cue times come from the spoken lines; word times come from the pauses in voice.wav)
- 0.00: A complete image. A drawn booth with red reels turning, a dim light table with a steel ruler, the Connoisseur (left) and the Surgeon (right), both cut out of page 2. The Surgeon points at the lens.
- 0.75, on "flicker": the lamp strikes. The vents, gate and beam flicker, with the flicker driven by noise.
- 2.36–4.2, on "two figures watch": dashed sightlines run from both heads to the reels. 3.3, on "the reels spin": the reels speed up from 2 to 7.5 rad/s and show motion ghosts.
- 3.95–4.55, in the pause: the light table lights and the strip slides on. Left to right it holds the page-1 drawn strip, a splice tape, and 11 frames of 16 mm.
- 4.7, "The film is": a "16 mm" bracket appears across the strip. 5.35, on "Battleship Potemkin": the drawn strip's lettering BATTLESHIP POTEMKIN is boxed and the SAID tag appears.
- 5.9–6.4: a red grease-pencil bracket is drawn on the glass across one frame pitch, with "7.62" beside it on the ruler. The HELD tag appears.
- 6.0–7.6: a ×2.1 loupe scans frames 1→7 of the 16 mm section, so the frames still read sideways. The port window lights with the same archive frames upright. This is the point where the round shows what the strip shows.
- 7.5, on "The Connoisseur": he brightens and steps forward a little, the Surgeon dims, his name card appears, and a gold aura glows behind the icon. 9.4 "Cult Value" and 10.5 "Traditional Aesthetics" arrive as red stamps.
- 12.5, on "velvet": a loupe on his shoulder shows that the velvet is red halftone dots on page 2 (tag "VELVET / halftone dots, page 2").
- 13.37, on "mourns": the 16 mm frames turn, one every 0.12 s, into grey copies of his icon. A dashed parent line runs from the icon to the first copy, and the port shows the grey copy. He bows (rotation 0.06 rad) and darkens. 13.97–15.0, on "the loss": the aura fades out. 14.5, on "unique object": the tag "COPY ×11, parent: the icon he holds, change: gold → grey, 10 × 7 mm, the original stays in his hands".
- (Before the repair; superseded, see Repair below.) 15.43–16.0: the strip slides off the table, which removes the images. The port goes to plain white light because the gate is empty. What remains is the ruler and the red grease-pencil bracket marking one frame. The last frame (16.29) is a complete image.

## Native primitives of SCION 71 and where they live in scene.js
- **Fragment IDs.** `assets/assets.json` gives page, box and method for connoisseur.png, surgeon.png, potemkin_p1.jpg and icon_p2.jpg. `assets/threading/frames.json` holds the archive id, interval and page. `frameIdx(k)` maps strip frame k to archive frame 12+3k.
- **Gauge, edge, perforation and soundtrack regions.** `stripAt()` draws one perforation per frame line (1.27 × 1.83 mm), an image area of 10.26 × 7.49 mm turned sideways, and an optical-track region. The track is drawn from this round's synthetic voice envelope (`api.env('NARRATOR', …)`). It is a representation, not the archive film's own track.
- **Measured scale.** The constant `PXMM = 8` is used by the ruler in `table()`, the strip width (`STRIP_H = 16·PXMM`), the frame pitch (`PITCH = 7.62·PXMM`), the "16 mm" bracket in `ledger()` and the grease bracket.
- **Handling and placement chronology.** `stripDx()` lays the strip on and takes it off. `scanK()` moves the loupe. `copyT(k)` gives each copy's time. The grease bracket is drawn stroke by stroke in `table()`. All cues sit in `T`, built from `api.seg.lines` in `setup()`.
- **Speaker testimony with knowledge status.** In `ledger()`, the SAID tag carries what the narrator states, the HELD tag carries what the carrier is, and "gauge: not stated" marks what is uncertain.
- **Source, derivative and preservation relationships.** The copy frames in `stripAt()` (`cp` branch) are a greyscale derivative of `icon_p2.jpg`, whose parent is drawn in his hands in `figures()`. The parent line and COPY tag are in `ledger()`, and the port also shows the derivative in `wall()`.
- **SCION 90 Clock.** Every cue in `T` is an offset from a line's t0 or t1 in seg.json, so a re-voiced script moves the events with it.

## Hard proof passage and what it showed
I rendered 3.8–8.0 s first (`--from 3.8 --to 8.0`, 101 frames) and read a 24-frame sheet of it. It showed the strip arriving in the pause, SAID landing on "Battleship Potemkin", the grease bracket, the loupe scanning, and the port lighting only after the scan. I then rendered key stills of the whole round and fixed three things:
- The velvet loupe was black twice, because the coat is solid black ink. I moved it to the patch of the cut-out with the most red halftone (cut px 120,310).
- The "7.62" grease label was hidden under the ruler, so I moved it to draw after the ruler.
- The bow was too slight to read, so I raised it from 0.042 to 0.06 rad and darkened him more.

## Sources
- Pages: media/ch28_THE-CONNOISSEUR-vs-THE-SURGEON/2.png (Connoisseur cut, SAM 2, IoU 0.898; Surgeon cut, SAM 2, IoU 0.943; icon crop) and 1.png (drawn strip lettered BATTLESHIP POTEMKIN, rotated 17° and cropped, no mask). These are the project's own art.
- Archive clip: **547b8d0f-0413-5314-9620-a9dc4480e0d5**, "Threading the 16mm Projector", 1950, interval 33.066–59.96 s of the source (first 8 s fetched, 12 fps, 640 px; frames 12–42 and up to 95 used), https://www.movingimagearchive.com/sources/threading-the-16mm-projector-9bdb3e9d?clip=547b8d0f-0413-5314-9620-a9dc4480e0d5. Found via the Cineosis Lab table. Rights are as reported by the Moving Image Archive record (public-domain collection footage), not checked.
- Not used: no Battleship Potemkin footage was found in either index (searches "potemkin", "battleship"). The film the narrator names appears only as the drawing on page 1, and it is labelled that way.
- Voice: synthetic (Kokoro-82M), voice.wav as supplied. No added sound or music.

## Substitutions
- Remotion (SCION 27) is not here. The kit's render.mjs and canvas scene do the same job: the scene is data-driven from seg.json.
- SAM 2 (SCION 30) and GrabCut (SCION 29) ran through cut.py. Alpha matting (SCION 31) was not needed because there is no hair, smoke or glow edge on the cut-outs.
- Occlusion (SCION 45): the bench is drawn in front of both figures' lower bodies. The figures get canvas drop shadows, but there is no contact shadow because nothing in the scene touches the floor.
- SCION 47 visemes: the narrator is off screen, so there are no mouths. Gestures (bow, step forward, sightlines) are cued to words instead.
- The physical light table, ruler and strip are drawn, not photographed. This is a demonstration staged in canvas. The 16 mm layout follows standard 16 mm dimensions, but the strip is not a scan of a real print.

## Evidence
- round.mp4 has 391 frames at 1280×720, 24 fps, 16.29 s, H.264 + AAC; voice mean −24.7 dB, max −5.8 dB. **measured** (ffprobe, volumedetect)
- The first and last frames are complete images: the first is the booth with reels and an empty table, the last is the empty lit table with ruler and grease bracket. **watched** (frames)
- Every subtitle is readable and sits in the band below y≈600. The ruler ends at y 594 and nothing important is under the subtitles. **watched** (24-frame sheet and single frames)
- SAID lands on "Battleship Potemkin", the loupe and port follow the examination, the stamps land on "Cult Value" and "Traditional Aesthetics", the velvet loupe on "velvet", the copies and aura loss on "mourns the loss", and the COPY tag on "unique object". **watched** (sheet plus dense sheet 12–16 s)
- No stretch longer than about 1.5 s passes without a new event, and the reels move throughout. **watched** (sheets)
- Both spoken lines appear in the house subtitles. **watched**
- The cut-outs have no halo or hole. The gold wisps beside the icon are the page's drawn aura flames, kept on purpose. **watched**
- Ruler, strip width, frame pitch and brackets share one calibration (PXMM). **structural** (one constant in scene.js), and also **watched**: the "7.62" bracket spans one frame line to the next against the ruler ticks.
- The derivative has a parent id and a recorded transformation (icon_p2.jpg → greyscale, 10.26 × 7.49 mm, rotated −90°). **structural** (assets.json and scene.js)
- Real-time viewing of the whole round with sound: **not done**.
- Independent critic review: **not done** (pending).

## Gaps I know about
- The ledger tags use 12–13 px monospace. They can be read at 720p but they are small, and each is on screen for only 1.5–7 s.
- The archive frames on the strip are small (about 60 × 82 px) and run sideways. They are only legible through the loupe (6.0–7.6 s) and in the port.
- The Surgeon gets no name in this round because the narration does not name him. He only points at the lens and dims.
- The soundtrack region of the strip is drawn from the synthetic narration. It is not a real optical track.
- "Battleship Potemkin" exists here only as a drawing. Whether any real Potemkin print was examined is plainly no.
- The cards show the speakers' colours (Connoisseur #ffb347, Surgeon #6fc3ff). I took them from the film-wide speaker order, because api.colour() in R0 cannot tell them apart: neither of them speaks in this round.

## Repair
**What the critic found.** The verdict was "repair". The largest gap was that the ending removed the evidence. The COPY ×11 caption could be read only from about 14.75 to 15.3 s, and it sat on top of the copy frames it describes. From 15.5 to 15.9 s the whole strip slid off to the right, past the light table's frame. The round ended on an empty table with only the ruler and the 7.62 bracket. The critic also saw the strip overhang the table's left frame while it slid on (about 4.0–4.1 s), and one copy frame flash pure white at about 13.6 s.

**The cause.** I had read "end by removing the images" as "clear the table". In scene.js one exit, `T.clear`, did three things. It drove `stripDx()` to +1350 px, which carried the whole carrier off, the derivative copies included. It faded out the parent line and the COPY tag through the shared `out` factor in `ledger()`. And because the COPY tag was cued at `T.unique`, that left it under a second on screen, placed at `X16 + 4.5·PITCH`, right over the copies. Nothing kept the strip on the glass: `stripAt()` was drawn with no clip, so the slide-on and slide-off spilled over the frame. The white flash was in the copy crossfade in `stripAt()`, which painted a white rectangle at alpha 1 − cp over the new copy.

**What changed (scene.js only).**
- `stripDx()` now only lays the strip on. There is no exit, so the strip stays on the table to the last frame.
- `table()` draws the strip inside a clip of the glass (x 152–1144, y 432–596). The carrier can never be drawn outside the light table, so on its way in it slides out from under the frame.
- New `potLift()`: on "the loss" (13.97–14.37 s) the drawn Potemkin piece is lifted off the glass. It rises 5 px, casts a growing shadow and fades out. The splice tape stays, as a trace of handling. This is the "removing the images" now, together with the port going to empty white light at 15.53 s.
- The COPY caption moved to where the drawn piece lay (x 168–416, beside the copies, not on them). It was reflowed to five short lines ("COPY ×11 →", "parent: the icon he holds", "change: gold → grey", "size: 10 × 7 mm each", "the original stays with him"). It now fades in on "unique object" (14.32–14.57 s) and stays to the last frame. The dashed parent line from the icon to the first copy also stays to the end.
- The copy swap is a straight crossfade from archive frame to grey copy, with no white.
- Unchanged: the SAID/HELD tags, PXMM calibration, the 16 mm and 7.62 brackets, the loupe on frame 2/11, the gold original in his hands against the grey copies and the grey port, and every cue time in `T`.

**What I saw afterwards** (re-rendered round.mp4: 391 frames, 1280×720, 24 fps, 16.29 s, AAC voice; new sheet.jpg; dense sheets over 3.9–4.6 s and 13.2–16.29 s; full frames at 4.0, 13.6, 14.2 and 16.25 s):
- From 15.4 s to the last frame the light table holds all of these. The 11 grey copies of the icon sit on the 16 mm strip, with perforations and track. The splice tape is still there. The red 7.62 grease bracket spans frame lines 2–3 under the strip, against the ruler. The COPY caption sits beside the copies, and the dashed parent line runs to the icon, which he still holds in gold. The port shows empty white light. **watched** (dense sheet, frame 16.25)
- The COPY caption is fully opaque from frame 350 (14.58 s) to frame 390 (16.25 s), which is 1.71 s. It does not overlap any copy frame. **measured** (mean brightness of the caption box, constant from frame 350) and **watched**
- From 4.0 to 4.4 s and from 15.4 to 16.29 s, nothing outside the glass differs from frame 0 beyond flicker. The largest per-pixel difference in x 0–148 and x 1150–1280 at y 432–596 is 18 of 765. **measured**. The strip enters from under the left frame. **watched** (dense sheet 3.9–4.6 s)
- During the copy swap (frames 318–360), no copy cell has a mean brightness above 200, so there is no white flash. **measured** and **watched** (frame 13.6: half-dissolved cells show archive and icon together)
- The drawn Potemkin piece lifts off between 13.97 and 14.37 s. At 14.29 the left of the table is bare glass with the splice tape. **watched**
- Real-time viewing with sound: **not done**.

The final image is now evidence of work: copies, parent, measurement and tape, with the original still in his hands. It is no longer an empty display.

This repair has not been independently re-reviewed.
