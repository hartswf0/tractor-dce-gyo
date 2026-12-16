# M-44 · R1 "I have won" · SCION 64 Parabolas (etc.) — Curves With Different Causes

Round 1 of 7 of THE VICTOR vs THE DEVIL. 9.250 s, 222 frames at 24 fps, 1280×720, with the synthetic voice track (Kokoro-82M).
Lead swarm for this round: SCION 64 (prompt SHA-1 45891374da5d4d39d80462f0b869316a976fd9cc). Supporting swarm: SCION 33 (contact and reach).
Treatment: cut. One builder played the geometry researcher, source observer, and motion and sound editor in turn. An independent critic
reviewed the first render (verdict: repair; see CRITIC.md and the Repair section below). The repair has not been re-reviewed, so acceptance is **pending**.

## Thesis and protected invariants

Thesis: three curves in the Victor's hall look alike (the arrow's path through the axes, the bow in his hand, the rope he cut), but each has
a different cause, and the one guide that fails, a parabola on the bow, fails because the drawn bow curls back at the tip.

What the round must show, from the casting note: the arrow's line through the axes, and the hand that still holds the bow.

Protected conditions I kept, from SCION 64:
- Not every curve is called a parabola. The arrow gets a straight line, the rope gets a parabola with its error printed, and the bow's parabola is shown failing.
- Static shape, drawn image and moving trajectory stay separate evidence types. Every comparison panel carries a tag: `TRAJECTORY · tracked once a frame`
  for the arrow, and `STATIC OUTLINE · bow on page 3` and `STATIC OUTLINE · rope on page 5` for the other two.
- Every fitted guide is labelled `MODEL`. Guides sit on top of the source picture and never replace it. The bow and rope guides are drawn over the
  **unaltered page crops** (`assets/p3_bow.jpg`, `assets/p5_rope.jpg`), not over the cut-outs.
- No physical law is claimed. Each label states only what was measured: "they were set on it", "it rose into the line and fell out of it",
  "misses the tip by 65 px: the limb curls back". The voice says nothing about curves.

The thing to avoid: footage that only decorates a diagram lesson. To guard against it, each curve is shown moving, unannotated, before any guide appears.

## What is on screen, and why (times come from the voice; see `cues()`)

| time | shot | what moves | tied to |
|---|---|---|---|
| 0.00–1.66 | **S1 · the arrow through the axes.** The hall (page 8, cropped above the CLANG lettering). Six axe heads cut from page 2, each turned so its eye lies along the arrow's path, stand on posts in one row. A flaming arrow cut from page 1 flies in from the left. | The arrow enters at 0.55 s, passes through the six eyes (each eye's ring is drawn again over the shaft), and hits the timber post at **1.325 s**: the post shakes, splinters fly, the arrow quivers. A faint dot is left once a frame where it has been. | "I have won." The impact lands on "won". |
| 1.66–4.26 | **S2 · the hand that still holds the bow.** The Victor cut from page 3 stands in the page-8 hall. His bow is a separate cut, set behind his hand and turning about the grip. | Opens close on the bow and pulls back over 1.9 s to show what holds it: the hand at the grip and the string from the tip, which passes behind the forearm. The string is still humming and the bow settles. On "separated" the hand lifts the bow a little, then lowers it. The jaw moves with the voice envelope. | "I have separated the suitors from the queen." |
| 4.26–5.33 | **S3 · the rope cut at the strike.** Page 5 (the Victor's sword strike) with the rope's lower strand painted out of the plate and cut out separately. | Slow push toward the strike. At **4.635 s** a flash and a shake, and the strand drops from a raised, taut angle into the curve the page drew, swinging less each time. | "I have separated the parasites from the host." The strike lands on "separated". |
| 5.33–8.13 | **S4 · the comparison** (retimed in the repair). On top, a strip that replays S1. Below it, the page-3 bow crop and the page-5 rope crop. | The flight runs again; the orange line through the six eyes is drawn and a residual tick appears under each tracked sample as the arrow passes it. Green parabola on the rope samples (from 5.64 s), callout "close, not exact: rms 17 px" (5.89 s). Arrow strikes the post at 6.13 s: red bracket between line and tip, callout "strikes 37 px below the line". Blue parabola on the grip half of the bow (5.89 s), extended to the tip (6.2–6.45 s); on the end of "host" the miss turns red, with a circle on the drawn tip, a circle on the model's end and the callout "misses the tip: the limb curls back" (complete at 6.58 s). The complete sheet then holds through "I have restored order." | Second sentence; the bow failure completes at the end of "host", in the pause before the third sentence. |
| 8.13–9.25 | **S5 · the curled limb in the hand.** No guides. | Cut on "order" to a close view (2.45× → 3.0×) on the bow's curled-back upper limb and the hand that grips it; the bow is lowered 2° and stays in the hand. | "order", then the silence after the line. The last frame is a complete image. |

House subtitles stay on. The long line's three subtitle cards are cut at its sentences and timed by the pauses in the voice. To do this, `cues()` seeds
the house chunk cache, so no card breaks mid-phrase.

## The swarm's native primitives, and where each one lives

- **Screen-space contour samples.** `measure.py` collects 41 samples on the bow stave (`bow`). The six near the tip were picked by eye on a 4× crop,
  because the string touches the stave there. The rest are darkness-weighted centroids. It also collects 60 samples along the rope strand (`rope`),
  as brightness-weighted centroids. All are stored in `assets/fits.json → records.bow.samples / records.rope.samples` in page pixels.
  `shotCompare()` draws the rope samples as dots, and draws the bow residual ticks from the samples near the tip.
- **Curve-family hypotheses and fit residuals.** Stored in `fits.json → records.*.guides`.
  - Bow: a parabola on all samples (rms 6.1 px, max 18 px), a parabola on the grip side only and extended to the tip (misses the tip by 65.5 px),
    and a cubic, which allows an inflection (rms 2.4 px).
  - Rope: a parabola x(y) (rms 16.7 px) and a straight line (rms 33.5 px).
  - Arrow: the line through the six eyes, with the residual of every tracked sample (the flight passes the eyes within +11/−6 px and hits the post 36.5 px below the line).
  - The scene draws three of these guides: `shotCompare()` → `dashedPath()`. Coefficients come from the file, not from typed numbers.
- **Camera perspective and uncertainty notes.** Each record in `fits.json` has `camera` and `uncertainty`. S1 is a side view that is orthographic by
  construction (the row is drawn at one scale). The pages are drawings, so no real camera position exists to document.
- **Observed force or construction context.** Each record has `context`. On screen it appears as the panel tags: "they were set on it" (the axes are in
  line because someone put them there), "held at the grip, strung", and "cut at the strike, falling".
- **Tracked trajectory versus static outline labels.** The `tag()` labels in `shotCompare()`.
- **Transition anchors and source sound events.** `cues()` finds the pauses inside the long line in the voice envelope (frames under 0.02 for at least 4 frames),
  and the dip before "order". All cuts (`cut1…cut4`), the strike, and the moment the bow guide fails are placed from these. The arrow's contact time
  (`records.arrow.hit.t` = 1.325 s) is an event in the simulated flight, and it was set to land on "won".
- **SCION 33 (contact).** The bow turns about the point where the hand grips it (`bowPose()`, `shotBow()`), so the hand never lets go of it. The string's
  end is fixed behind the forearm. Posts are under the axes. The arrow stops at the post and quivers. `api.ik` is not used, because no limb reaches for anything in this round.

## Hard proof passage, and what it showed

SCION 64 asks for a 60-second proof of a hanging chain, a tossed object and a hand-bent strip. Part C limits this run to one 9.25 s round, so the
proof was the round itself, built in this order:
1. Stills at 14 times (`--stills`), then a first full render (v1), each looked at.
2. What v1 showed, and what was fixed:
   - The page-8 hall crop showed the CLANG lettering (a later round's image). It was recropped above it.
   - The axes and arrow were too small to read. They were scaled up.
   - The bow panel's labels sat on top of the bow's tip, which is the very place the guide fails. The panel was reframed to include the tip, and the labels were moved to the bottom.
   - The labels at the bottom of the panels sat behind the two-line subtitle card. The subtitle cards were cut at sentences, and all panel content was kept above y=558.
   - The house subtitle broke the line as "…parasites from the / host." The cards are now split at sentences.
   - The bow shot was too dark for its curve to read. A torchlight wash was added behind it.
   - The cut figures had a pale blue rim from page 3's wall. The alpha was eroded 2 px on the Victor and 1 px on the bow.
   - The bow's failure first showed for only about 0.5 s before the cut. It now starts on "order", and the cut was moved 80 ms later.
   - The first simulated flight missed the first axe eye (it crossed 26 px below the eye's centre, outside the eye's 19 px radius). The launch was retuned so the flight passes every eye.
3. What the proof did **not** show: whether a viewer, without the labels, sees that the three curves look alike. The arrow's path is nearly straight
   and only bends gently, so the resemblance between the curves is weakest for the arrow.

## Sources (all this project's own; nothing from outside)

| asset | from | how |
|---|---|---|
| `axe.png` | page 2, axe head (figure box 434,109–2037,1561) | SAM 2 box and points (cut.py). In measure.py: haft removed along its axis, pin-holes filled, stray pieces dropped |
| `arrow.png` | page 1, flaming arrow in the pile (239,946–503,1403) | SAM 2. Alpha limited to a band along the shaft plus the flame |
| `victor.png` | page 3, the Victor (1721,528–2041,1208), with the bow excluded by negative points | SAM 2. Edge eroded 2 px |
| `bow.png` | page 3, bow stave (1550,774–1813,969) | SAM 2. Alpha limited to 7.5 px around the measured stave. Edge eroded 1 px |
| `rope.png`, `p5_plate.jpg` | page 5, lower rope strand (287,960–839,1621), and page 5 with that strand painted out (cut.py `--plate`, OpenCV Telea) | SAM 2. Alpha limited to a band around the samples |
| `hall_p8.jpg` | page 8, crop 41,20–1150,644 | resize |
| `p3_bow.jpg`, `p5_rope.jpg` | page 3 crop 1375,690–1945,960 and page 5 crop 150,940–1600,1621 | resize only (the comparison panels show these unaltered) |
| voice | `voice.wav` (Kokoro-82M, synthetic) | unchanged |

Pages are `media/ch44_THE-VICTOR-vs-THE-DEVIL/N.png`. `assets/assets.json` records every cut's prompts, predicted IoU, figure box, scale, and the
post-processing done to it. No archive clips were used (forage.py was not run), and WarGames does not appear. The arrow's flight is a **simulation**
(`measure.py`: integrated 20 sub-steps per frame, constant downward pull of 760 px/s² and drag of 0.05/s). The pull is exaggerated so that the departure from the line can be
seen: a real arrow over a row of axes would drop far less. It is animation, not documentary evidence of any flight.

## Substitutions for tools that were not here

- **Remotion** → `scene.js` on the kit's Chromium canvas renderer (`render.mjs`). The cue times are data (`cues()` reads seg.json).
- **A tracker** → the per-frame samples of a simulated flight. The round has no footage to track.
- **SAM 2** was used through `cut.py`. **GrabCut** and **alpha matting** were not needed: there is no hair or smoke, and the arrow's flame was kept inside a band mask.
- **Occlusion compositing** → the eye ring of each axe head is drawn again over the shaft (`drawAxe(…, socketOnly)`), and the bow sits behind the hand. Sprites carry soft drop shadows. The Victor's cut-off knees fall into a floor shadow.
- **Sound design** → none. The track is the voice only. The arrow's impact, the strike and the bow's failure are timed to words, not to newly made sounds.
- **Documented camera positions** → impossible for drawn pages. Each record's `camera` field says how the projection limits the claim.

## Evidence

- round.mp4 is 222 frames, 1280×720, 24 fps, 9.250 s, with an AAC voice track (mean −24.8 dB, max −9.1 dB). Checked with ffprobe and volumedetect. **watched**: measured.
- 24-frame sheet of the final render (`sheet.jpg`), and dense sheets over 0.4–4.4 s and 5.25–9.25 s. **watched**.
- The arrow's impact falls inside "won". Frames 1.33–1.58 show it stuck and quivering; the line runs from 0.50 to 1.52 s. **watched**.
- The strike lands on "separated" in the second sentence, and the strand falls into its drawn pose by about 5.6 s. **watched** (stills at 4.4 and 5.0 s, and the sheets).
- The bow guide departs from the tip and turns red at the end of "host" (after the repair; before it, during "order"). **watched** (dense sheet 5.0–9.25 s, still at 7.5 s).
- Every spoken sentence appears as a subtitle card ("I have won.", and the three sentences of the long line). Each is readable, and nothing important sits below y≈590. The S1 posts and the Victor's knees do reach into that band. **watched**.
- The first and last frames are complete images (the row of axes; the Victor holding the bow). **watched**.
- No stretch longer than about 1.5 s without meaningful motion. The longest holds are S2 at 2.7–4.2 s, where the breath and the bow's lift and settle continue, and S3 after the strand settles at 5.6–6.4 s. **watched**.
- A last pale rim on the Victor's left upper arm is still slightly visible at full size. **watched**.
- Fit numbers (rms, misses, residuals) are computed from the sampled coordinates and stored in fits.json. **rendered, not watched**: these are measured. That the samples sit on the drawn line was checked only by eye on a 3× zoom of the bow panel, where the guide runs about 3 px to the upper side of the stave's centre.
- Guide coordinates against the right source crop and frame time: the bow and rope guides use the same page-pixel transform as their crops, and the arrow's guide uses S1's own screen coordinates. **watched** for the bow (zoom). Not separately checked numerically for the rope.
- Viewer notices the resemblance before the overlays: **not done** (needs a viewer).
- Independent critique: **done** on the first render (CRITIC.md, critic.json: repair). The repaired render: **not re-reviewed**.

## Gaps I know about

- The family resemblance is weakest for the arrow, whose path is nearly straight. A viewer may see three objects rather than three related curves before the guides arrive.
- The comparison is still dense: three guides and their callouts arrive within about 1.25 s (5.33–6.58 s), though they are then held together for 1.58 s.
- The bow failure no longer lands on "order" (it lands on "host"); "order" is now the cut to the unannotated limb.
- The rope shot is shorter (1.07 s), and the subtitle box still covers the lower, curving run of the rope there (not repaired; the strand runs to the page's bottom edge). The full strand is visible in the comparison panel.
- The final close view enlarges page 3 about 3×, so the drawn line of the limb is soft.
- The SCION's hanging chain at rest is replaced by a rope that the page draws falling, so its cause is "cut and falling", not hanging weight. The order is arrow, bow, rope, not chain first. The ending returns to the hand holding the bow, as the casting note asks, not to a chain being released.
- The arrow's path is our own simulation with an exaggerated pull. Its line misfit teaches only about the model (straight inside the row, curved outside it), not about real arrows.
- The rope samples are noisy (the glowing edges are twisted), so the rope's rms of 17 px is mostly sampling noise.
- No newly made sound for the impact, the strike or the string. The voice is the only track.
- The timber post and the axe posts are drawn shapes, not cut from a page.
- The painted-out patch where the rope strand was is briefly exposed while the strand is raised (4.26–4.9 s). It is rough inpainting, low on the left, partly under the subtitle.
- The lead swarm's idea (Samsara: victory decays into food) is not carried in this round beyond the ending's stillness.

## Repair (after independent critique)

**What the critic found.** Verdict: repair. The largest gap: the discovery happened only in text too small and too brief to read. The three
mismatches (arrow below the line, bow fit missing the tip, rope fit) arrived between 7.17 and 7.75 s as about nine lines of ~12 px monospace,
and the finished sheet was cut away at 8.71 s, under a second later, while the subtitle competed. The final shot repeated the 3.0–4.2 s plate,
so the last unannotated image gained nothing from the comparison. Smaller: the subtitle covers the lower run of the rope in S3.

**The cause.** Not the type size alone but the schedule in `cues()`: the comparison was placed after the second sentence (`cut3` = end of
"host" − 0.38 s) and its key event was anchored to "order", 0.6 s before the line ends, with the final shot fixed at `L2.t1 + 0.18`. With those
anchors no hold longer than about a second was possible, so the labels carried the argument as sentences instead of the picture carrying it.
The final shot re-used S2's end framing because `draw()` called `shotBow()` with its default framing.

**What changed** (all in `scene.js`; strengths left as they were: S1, S2, the strike on "separated", every label still says MODEL / STATIC
OUTLINE / TRAJECTORY, cut-outs unchanged):
- `cues()`: the comparison now starts inside the "parasites" sentence, 0.70 s after the strike (`cut3` = 5.33 s). The bow failure is anchored to
  the end of "host" (`fail` = pause − 0.25 s = 6.50 s; complete at `full` = 6.58 s). The cut to the last shot is `max(order + 0.05, full + 1.55)`
  = 8.13 s, on "order".
- `shotCompare()`: every mismatch is now a short phrase at 26 px (cap height about 19 px): "strikes 37 px below the line", "misses the tip: the
  limb curls back", "close, not exact: rms 17 px". The long explanatory sentence on the arrow strip is gone. The misses are drawn, not only
  written: a red bracket (`bracket()`) between the line and the arrow's tip at the post, residual ticks that appear as the replayed arrow
  passes each tracked sample, and on the bow a circle on the drawn tip and one on the model's end. Source tags are 14 px, model labels 16 px,
  all moved off the places they describe.
- `draw()` S5: a push in from 2.45× to 3.0× on the bow's curled-back upper limb and the gripping hand, both kept above the subtitle band.

**What I saw afterwards** (watched: dense sheet 5.0–9.25 s, full-resolution stills at 7.0, 7.5, 8.2, 8.7, 9.21 s, and a per-frame check of the
bow panel): the arrow callout appears at 6.13 s and stays to 8.13 s (2.0 s); the rope callout from 5.89 s (2.2 s); the bow callout from 6.42 s
(1.7 s). The bow panel stops changing at frame 158 (6.583 s) and the sheet is cut at frame 196 (8.167 s), so the complete sheet holds 38 frames
(1.58 s). Glyphs measured in a frame: about 23 px from ascender to descender at 24 px, so the 26 px callouts are above 18 px by any measure.
The final shot shows the curled upper tip at upper left and the hand on the grip at right, unannotated, with no subtitle after 8.52 s.
round.mp4 is 222 frames, 1280×720, 24 fps, 9.25 s, AAC voice. sheet.jpg was remade from it.

Not done: the rope shot's subtitle overlap; a viewer test of whether the resemblance is seen before the guides.

This repair has not been independently re-reviewed.
