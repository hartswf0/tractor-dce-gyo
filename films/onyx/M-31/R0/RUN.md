# M-31 R0 "Bell: the marketplace" · SCION 70 Report — Event and Broadcast Divergence

Revision: the scene.js, assets and round.mp4 saved with this file (539 frames, 22.46 s, 1280×720, 24 fps, H.264 + AAC voice).
Supporting swarm: SCION 84 Pickpocket. I used it as one rule: follow the megaphone, the object that moves between hands.
One agent played the event researcher, the broadcast editor and the sound and picture composer, one after another. No independent
critic has reviewed this round yet, so acceptance is **pending**. I did not watch the round in real time with sound. I looked at
contact sheets and single frames.

## Thesis and protected invariants
**Thesis.** The narrator says that two figures "struggle over a megaphone", one megaphone. The chapter's pages are the only
records of that scene, and they do not show it that way. Page 1 and page 11 show two megaphones, one in each man's hand. Page 4
shows one megaphone, and it is THE HEGEMON's. Page 2 shows no megaphone at all; the channel's host wears the microphone. No page
shows one megaphone in two hands. The round lets the viewer see three things apart: the event as narrated, the drawn records, and
the channel's own captions on them.

Protected conditions, as I applied them:
- **Quoted speech stays recoverable in its full context.** The Populist's own words are shown as the balloons on their pages, with
  him and his megaphone in frame: page 2 "IT'S ALL HERE! IF THEY BUY IT, IT'S AUTHENTIC CULTURE!" and page 1 "IT'S WHAT THE
  PEOPLE DO!". The narrator's paraphrase sits beside the page-1 balloon and is labelled a paraphrase.
- **This film's repetition is kept apart from the source's own.** My loop has an orange frame round the whole picture, a rewind
  tear at the head of each pass, and the plate "↻ EDITORIAL LOOP n/3 · repeated by this film". Page 11 repeats page 1's line-up,
  which is the chapter's own repetition. That gets a different mark, a white dashed plate reading "SOURCE REPEAT".
- **Missing images are not filled in.** No page shows the struggle over a single megaphone, so I left that interval as a plain
  dark card reading "NO RECORD". I made no image of it and did not move any figure to act it out. No figure is moved, added
  or cut out; the pages are shown whole or through a camera move. One page is altered: see Repair (page 1's swastika armband
  is painted out).

## What is on screen and why
Word times were measured on voice.wav: 10 ms RMS, pauses are runs below 2% of peak, and words inside a phrase come from the
energy dips. They are listed in `MEAS` and mapped through the line's t0/t1 in `setup()`.
- **Every frame:** the film's own top line (`topBar`) holds three clocks. EVENT TIME reads "not stated on any page". RECORD is a
  1–12 page rail; the current page is lit and visited pages stay dim, so the film's order 1→4→11→2→1→2→3→2→1 can be seen against
  the pages' order. BROADCAST is this film's own timecode. A red dot pulses with the voice.
- **0.00–3.83, page 1 whole (record A):** the frame first holds still, then pushes in slowly. The plate "RECORD A · page 1 of 12 /
  a drawn broadcast frame of the scene the narration describes / not a recording of it · no date on the page" states how the view
  relates to the event. At 1.40, on "marketplace", brackets close on the stalls ("MARKETPLACE / shown: stalls, a crowd"). At
  2.10, on "history", brackets close on the book ("'history ... sold by the pound' / shown: a book titled HISTORY, held / not
  shown: a sale, a scale").
- **3.84–5.95, page 1:** the frame moves to the two megaphones. At 3.84, on "two figures", the name tags THE HEGEMON and THE
  POPULIST appear. At 4.27, on "struggle", one ON AIR lamp swings from one megaphone to the other and back. At 5.10, on
  "megaphone", the lamp splits in two: CONTROL and AUTHENTIC. Then "SAID 'a megaphone': one, struggled over / SHOWN page 1:
  two, one in each hand" appears, and the MEGAPHONES tally starts at the top right.
- **5.95–9.70, editorial loop, three passes of 1.25 s:** the phrase "…two figures struggle over a megaphone." is set in type and
  replayed against three records. Each pass makes the same push-in. The voice goes on to "One is THE POPULIST…", so each pass
  follows him:
  - Page 1: he holds a megaphone and is ON AIR.
  - Page 4: "no cap · a list · no megaphone", OFF AIR. Only THE HEGEMON's lamp is lit.
  - Page 11: he is ON AIR again, with the SOURCE REPEAT plate.

  From 7.94, on "representing…", his tag adds "'Descriptive' view: the narrator's label". The tally grows to "said 1 | p.1: 2 |
  p.4: 1 | p.11: 2".
- **9.70–10.95, blank:** "NO RECORD / One megaphone, two hands. / The struggle is said. None of the twelve pages shows it. /
  this frame is left empty rather than filled in". The voice's own pause (10.17–10.76) falls inside the blank, so the blank
  carries the track's own silence.
- **10.95–14.10, page 2 (record D):** at 11.15, on "cap", the cap is ringed ("CAP / shown on pages 1, 2, 11 / not on page 4").
  At 12.0, on "vast", the lamp goes to the host's lapel mic ("no megaphone on page 2"). At 12.54, on "inventory list", brackets
  close on the list while the camera tilts down it.
- **14.10–16.62, page 2, the right half:** at 14.24, on "He believes", the plate "HE BELIEVES / the narrator's claim about his
  mind / a page can show only what he says" appears. At 14.99, on "popular culture", his page-2 balloon is marked "HIS WORDS ·
  verbatim, in his own frame". At 16.06 the page's own POPULARITY RATING 99,980 (RISING) is marked as channel context in the
  source.
- **16.62–17.85, page 1 close:** on "whatever the people do", the balloon "IT'S WHAT THE PEOPLE DO!" is bracketed. The plate
  reads "narration: 'whatever the people do' / a close paraphrase". The AUTHENTIC lamp is on.
- **17.85–21.58, the ledger:** the narrator's three examples are checked against the pages, one row per word, under a header
  that reads SAID / ON THE PAGES / STATUS.
  - 17.96, "pigeon-fancying": "PIGEON TIPS", page 2 ticker. SHOWN, as tips.
  - 19.24, "stamp-collecting": the cut is to page 3. The "STAMP COLLE…" badge is on THE HEGEMON's APPROVED roll. SHOWN, other
    hands.
  - 20.46, "the Daily Mirror": named on no page; the nearest is "TABLOID CLIPPINGS", page 2. NOT SHOWN BY NAME.

  The stamp row is the round's complication. The hobby the narrator credits to the Populist is drawn on the Hegemon's roll of
  approved pastimes.
- **21.58–22.46, restored:** page 1 whole again, as first shown, with both lamps lit ("both men on air at once"). The last frame
  is this complete image.

## The swarm's native primitives and where they live in scene.js
- **Event time versus recording and broadcast time:** `topBar()` (EVENT not stated / RECORD page rail / BROADCAST timecode).
  The cut list is `SHOTS` in `setup()`, which records page, record letter, camera keys and the overlay for each shot.
- **Verbatim transcript segments:** `CARDS` gives the subtitle cards one per spoken phrase, timed on the measured pauses and given
  to the house subtitle through `L._c`. The text is the line, verbatim. The page balloons are quoted in `shotBelieve()` and
  `shotDo()`.
- **Source and institutional speaker identifiers:** the RECORD plates (A page 1, B page 4, C page 11, D page 2, E page 3). The
  NARRATOR tag is the house subtitle's. In `shotBelieve()` the page's own captions (rating, balloon) are marked as the channel's,
  and the narrator's claims are marked as the narrator's ("HE BELIEVES", "the narrator's label", "a close paraphrase").
- **Repetition blocks with editorial labels:** `shotLoop()` draws the passes from `T.pass` and the shared camera move, plus the
  rewind tear, the orange frame and the EDITORIAL LOOP plate. The source's own repeat is the SOURCE REPEAT plate in the same
  function.
- **Known, inferred and unavailable-image states:** the status words in `shotMarket()`, `shotCap()` and `shotLedger()` read
  shown / not shown / SHOWN, other hands / NOT SHOWN BY NAME. The unavailable image is `shotBlank()`.
- **Adjacent broadcast or commercial context:** the POPULARITY RATING in `shotBelieve()` and the ticker in `shotLedger()` are the
  pages' own channel furniture, framed by the camera rather than added. The film adds no sponsor or ident.
- **SCION 84, object transfer:** `megAnchors()` holds, for each page, where a megaphone is and who holds it. `onAir()` and
  `offAir()` put the lamp on its holder. In `shotTwo()` the single lamp swings and then splits; `shotCap()` moves it to the host's
  mic.

## Hard proof passage and what it showed
I built the passage from 3.8 to 11.0 s first: the megaphones, the loop and the blank. I looked at stills at 3.5, 4.6, 5.5, 6.6,
7.9, 9.3 and 10.3. They showed the lamp split on "megaphone", the tally, the three loop passes and the blank card. They also
showed these faults, which I fixed:
- The tags were too small to read at 12–13 px. I set one type scale of 1.17 for all plates and made the lamps 112×28 px.
- The Populist's tags on pages 4 and 11 were clipped at the left edge or sat in the subtitle band. I moved them up onto his torso,
  and `plate()` now keeps every plate inside the frame.
- Page 4's tally plate covered the page's balloons. The tally is now one line under the bar.
- In the first version the push-in on page 1 centred on the badge on the theorist's jacket, which the narration does not mention.
  I moved it toward the stall and the book. I also reframed the page-1 balloon close-up (16.6 s) so that badge falls out of the
  frame. It still appears, uncropped, wherever page 1 is shown whole.
- Two more fixes from the stills: the page-2 cap close-up was upscaled 1.05× onto a deliberately blurred figure, so I lowered it
  to 0.86×; and the inventory-list tag sat on the balloon, so I moved it below.

## Sources
- Pages (the project's own art), copied whole to `assets/` as JPEG q88 with no crop, mask or retouch, except page 1, which has
  one retouch (see Repair). `assets/assets.json` lists
  the source path and SHA-1 of each:
  - `media/ch31_THE-POPULIST-vs-THE-HEGEMON/1.png` (record A)
  - `media/ch31_THE-POPULIST-vs-THE-HEGEMON/2.png` (record D)
  - `media/ch31_THE-POPULIST-vs-THE-HEGEMON/3.png` (record E)
  - `media/ch31_THE-POPULIST-vs-THE-HEGEMON/4.png` (record B)
  - `media/ch31_THE-POPULIST-vs-THE-HEGEMON/11.png` (record C)
- I looked at all twelve pages on a contact sheet, and at pages 1, 2, 3, 4 and 11 at 1400 px with a page-pixel grid. The claims
  "no page shows one megaphone in two hands" and "the Daily Mirror is named on no page" rest on that inspection.
- Voice: `voice.wav` as supplied. It is **synthetic (Kokoro-82M)**. I added no sound and no music.
- No archive clips were used, so I did not run forage.py. No outside material is in the round.

## Substitutions
- **Remotion (SCION 27):** not here. The kit's canvas scene and render.mjs do that job, and the cut list is data (`SHOTS`, `MEAS`,
  `CARDS`).
- **SAM 2 / GrabCut / alpha matting / occlusion (SCION 30, 29, 31, 45):** not used. This swarm treats the pages as records, and
  cutting a figure out to move it would stage an event no record shows. So no figure is cut and nothing touches a floor that would
  need a contact shadow.
- **SCION 47 visemes:** only the narrator speaks, and he is off screen. There are no mouths to animate. The voice envelope drives
  the ON AIR lamps and the top-bar dot instead. Every mark is cued to a measured word time.
- **The SCION 70 proof's announcement, editorial loop and room silence:** the "announcement" is the round's narration. The voice
  track is fixed and is the clock for the whole film, so the loop is a picture-and-type loop and the phrase is not played twice.
  The room silence is the track's own pause, 10.17–10.76, which falls inside the blank.
- **A later image whose date is known:** no page carries a date. Instead of inventing one, the round says so ("EVENT TIME not
  stated", "no date on the page") and ends on page 1 restored.
- **Speaker colours:** THE POPULIST uses `api.colour('THE POPULIST')`, #ffb347, which is the same as in R1 where he speaks. This
  segment has no Hegemon voice, so api.colour cannot give him a second colour. I set #6fc3ff by hand.

## Evidence
- round.mp4 has 539 frames at 1280×720 and 24 fps, lasts 22.458 s, and is H.264 + AAC. The voice measures mean −24.6 dB and max
  −5.2 dB. **measured** (ffprobe -count_frames, volumedetect)
- The first frame is page 1 whole with the RECORD A plate, and the last frame is page 1 restored whole with both lamps. Both are
  complete images. **watched** (stills at 0.0 and 22.4, sheet)
- The lamp swings on "struggle" and splits on "megaphone" (5.10). **watched** (dense sheet 3.8–7.8 s)
- The three loop passes are each marked LOOP n/3 with the orange frame. Page 4 shows OFF AIR and the page-11 pass shows SOURCE
  REPEAT. **watched** (stills 6.6, 7.9, 9.3; sheet)
- The blank card shows 9.70–10.95 and contains the voice pause. **watched** (still 10.3, sheet). The pause itself was
  **measured** on voice.wav.
- The cap ring lands on "cap", the lapel-mic lamp on "vast", and the list brackets on "inventory list". **watched** (stills 11.3,
  12.8, 13.6)
- The ledger rows land on "pigeon", "stamp" and "Daily Mirror", with the cuts to page 3 and back to page 2. **watched** (dense
  sheet 17.6–21.6 s)
- Every subtitle card is readable, and no tag or mark sits under the subtitle box (box top y≈609). The page's own lower bars do
  pass under it. **watched** (sheet and stills)
- No stretch of more than about 2.6 s goes without a new mark, a camera move or a cut. **watched** (sheets)
- No cut figures are used, so there are no halos or holes. **watched**
- No line of the script is skipped. All six phrase cards appear. **watched**
- The rhythm of the whole at normal speed, with sound. **not done** (I looked only at frames)
- Independent critique. **not done** (pending)

## Gaps I know about
- The editorial loop is a picture-and-type loop. The voice is not looped, because the track is the film's clock, so the sound
  never moves into a deliberate audio loop as SCION 70's proof asks.
- The round is dense with type: 17–18 px plates, plus a ledger at 17 px for the final 3.7 s. At normal speed some second lines
  will be missed. The loop passes are 1.25 s each.
- The page-2 Populist is a deliberately blurred figure, so the cap close-up (11–12 s) is soft.
- The ticker shots (17.85–19.15 and 20.40–21.58) are mostly blurred table, with the ticker and the ledger as the content.
  Motion there is a slow drift and the ledger rows.
- [Superseded by Repair: this "badge" was a swastika armband and is now painted out.] The badge on the theorist's jacket on page 1 is visible whenever page 1 is shown whole. It belongs to the page, and I neither
  removed it nor framed on it.
- "Shown on pages 1, 2, 11" for the cap and "no page shows one megaphone in two hands" rest on contact-sheet inspection of pages
  5–10 and 12, not on full-resolution reading of every page.
- The end gives no later dated image, because none exists in the corpus.

## Repair
**What the critic found.** The independent critic (CRITIC.md, critic.json; verdict: repair) found that page 1, the round's anchor
image, shows the centre figure with a red armband carrying a Nazi swastika. Page 4 labels that same figure "STUART HALL (THE
THEORIST)". Page 1 is on screen for about 8 of the 22.46 s: the first frame, the push-in at 4.5–7 s, loop pass 1, and the
"restored whole" last frame. No source supports the mark. It is a fabricated atrocity sign on a real scholar, and it breaks the
swarm's rule against manufacturing what the sources do not support. The critic also found a smaller fault: from 13.3 to 14.0 s the
narrator subtitle printed over page 2's own "INVENTORY: PIGEON TIPS…" ticker.

**The cause.** I had seen the mark, and RUN.md called it "the badge on the theorist's jacket". I reframed one close-up so it fell
out of frame, then left it in every whole-page shot because of my own rule that the pages are records and are never altered. That
rule was applied without checking what the page asserts about a real person. Treating a generated page as untouchable evidence
let a defamatory sign through as "source integrity". A source-integrity rule protects what a record shows. It does not oblige the
film to repeat an unsupported hate symbol on a real person, so the mark is not evidence the round has to keep. Reframing was only
a symptom fix: the page itself still carried the mark. The subtitle collision had a separate cause. On "inventory list" the
page-2 camera tilted down to page point (1560, 860) at scale 0.56. That carried the page's own lower third, THE POPULIST bar and
the INVENTORY ticker, into the subtitle band (screen y > 590).

**What changed.**
- `assets/page1.jpg` is rebuilt from `media/ch31_THE-POPULIST-vs-THE-HEGEMON/1.png` by `paintout.py` (new, deterministic). It finds
  the red ring (centre page px 1512, 871; radius 68), masks the disc and its red spray (19,017 px, box x 1435–1590, y 794–949),
  and fills the mask by exemplar patch fill (11 px patches). The fill takes only the same figure's own monochrome jacket, so it adds
  no colour and nothing from the crowd. The edge is feathered by 1.5 px. A 183 px red spray streak just outside the jacket edge is
  filled from the crowd by OpenCV Telea inpaint. `assets/assets.json` records the retouch, the reason and the new file's SHA-1.
  The page is the only asset changed. Pages 2, 3, 4 and 11 have no such mark: I looked at each at 1400 px.
- The film marks its own alteration in the same way it marks every other one. The opening RECORD A plate (0–2.1 s) now reads
  "not a recording · no date · one mark painted out by this film". The comment at the head of `scene.js` says the same.
- `scene.js` `SHOTS` (the page-2 cap/list shot): the end of the tilt is now (1640, 618) at scale 0.62. At that position the page's
  lower third stays below the frame edge. `shotCap()`: the INVENTORY LIST plate now sits to the left of the list, at page point
  (1620, 620), right-aligned, so it stays clear of both the balloon and the subtitle band.
- Nothing else is changed: shot times, cues, the loop, the NO RECORD blank, the tally, the ledger, the labels and the restored last
  frame are as before.

**What I saw afterwards** (re-rendered round.mp4: 539 frames, 1280×720, 24 fps, 22.458 s; all **watched** on frames from the
final render):
- A 12-frame dense sheet of 0–7.2 s, the last frame (22.44 s), and a full-size still at 5.9 s (the tightest page-1 framing,
  scale 0.545), cropped and viewed at 2×. The armband is gone in all of them. The jacket reads as dark leather with its creases,
  and I saw no halo, smear or patch outline at film scale. **Measured:** red pixels (R − max(G, B) > 40) in the armband box
  x 1420–1660, y 780–960 went from 6,864 to 228. All 228 remaining pixels lie at x ≥ 1608, in the crowd behind the figure's
  outline, not on the figure.
- The last frame is still the complete page-1 image, with both ON AIR tags (THE HEGEMON · CONTROL, THE POPULIST · AUTHENTIC) and
  the MEGAPHONES tally.
- An 8-frame dense sheet of 13.05–14.1 s. The page's THE POPULIST bar and INVENTORY ticker stay below the frame, and no page text
  sits under the subtitle box. The INVENTORY LIST plate is readable, left of the list.
- The new 24-frame `sheet.jpg` of the whole round. The structure and the strengths the critic listed are intact: the NO RECORD
  blank at about 9.7–10.9 s, the tally and the RECORD rail, the HE BELIEVES and HIS WORDS labels, the ledger with "NOT SHOWN BY
  NAME", the cuts on the line starts, and readable subtitles.
- **Not done:** watching the round at normal speed with sound. The critic's other notes (three men and two megaphones admitted
  only in overlays, the soft page-2 face, the page-11 megaphones not changing hands) are not addressed in this pass.

This repair has not been independently re-reviewed.

