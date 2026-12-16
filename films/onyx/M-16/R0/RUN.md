# M-16 R0 "Bell: the Library of Mind": SCION 74 run (The Falls: A World Emerging From a Directory)

Supporting swarm: SCION 44 (multiplane parallax). I used its idea in one place: a flat page treated as a space you move through. Treatment: board. Result: `round.mp4`, 1280×720, 24 fps, 702 frames, 29.25 s, H.264 + AAC.
I played every swarm role (world and schema author, evidence-scene maker, directory editor and narrator) in this one run. No independent critic has reviewed the round. Acceptance is **pending**.

## Thesis and protected invariants
**Thesis:** We enter the Library of Mind through its card catalogue. The two scholars are found inside one catalogue card. The Archivist then becomes a record that fills in field by field as he is described. His method, shuffling the whole deck blindly, finds the answer to the shelving question, and that answer is the catalogue's own first rule. The directory then has to add a field that only the unfiled second scholar could fill.

Protected conditions I kept:
- Every person is a drawn comic character from this project's pages, and every record is framed as a catalogue card. No real person gets a fictional condition. The voice is synthetic (Kokoro-82M).
- Unknown values stay unknown. Every field of case 0-B shows "—", and the new schema field `IGNORE` is added blank (`IGNORE: —`). Nothing fills them in.
- Every cross-reference points to a real card or case, or to a missing entry that is recorded as missing. `directory.py` checks this (see the structural checks below).
- Every spoken line is on screen: the house subtitles stay on and the scene sets no words of its own.

## What is on screen and why (times come from the voice's own pauses, via directory.json `cues`)
- **0.00–4.42, the catalogue.** A canvas-drawn card drawer sits over page 4's shelves (blurred and dark). Frame 0 shows the schema card: "THE LIBRARY OF MIND … SCHEMA v1: NAME · REPRESENTS · PATIENCE · IMAGINATION · METHOD". At "where the books of the world are kept" (2.54) the drawer riffles. The first card is **№ 0001 "RULE: one fact per standard card."**, held for about 0.7 s and drawn in orange so the viewer can remember it. The riffle runs on through facts (0002–0009, including "Turing is a banana?") and stops on "two scholars" (4.42).
- **4.42–7.96, the scholars found inside.** Card № 0010 "SCHOLARS, ARGUING · 2 entries · subject: how to organize the shelves" lifts out of the drawer. Its two portrait windows (entry 0-A and entry 0-B) are holes onto page 1, laid out in page-1 pixels. They are the page itself, not pasted photos. On "arguing" the two window frames take turns lighting orange in time with the voice. On "shelves" the word is underlined. The card then opens (the paper fades while the clip widens to the whole page) until page 1, the Archivist and the Wizard, fills the frame.
- **7.96–18.25, the records (page 1).** On "One is…" a blank card № 0-B with all fields "—" slaps over the Wizard, stamped **NOT FILED · see R1**. Her evidence object, the SHRDLU orb (a SAM 2 cut), stays on top of the card. The camera moves to the Archivist, and record № 0-A types itself as each field is spoken: NAME "The Archivist" (8.67), REPRESENTS "Predicate Calculus / Uniform Proof Procedures" (typed across 9.9–13.1), a PATIENCE bar that starts filling on "immense" and keeps filling slowly to the cut, and an IMAGINATION bar that stays empty, stamped **ZERO** on "zero" (16.45). METHOD stays "—" because it has not been said yet.
- **18.25–29.25, the deck (page 4).** Hard cut on "He insists". A schema strip runs across the top, with slips for 0-A (top left) and 0-B with its orb (top right).
  - On "every fact", four fact cards appear and drop into the card boxes on the desk.
  - On "standard index card", a STANDARD INDEX CARD template (3 × 5 in, one fact) stamps in.
  - On "question", the template becomes **Q-1 "How should the shelves be organized?"**, which refers back to the scholars' subject.
  - On "blindly", a black band is tied across the Archivist's spectacles.
  - On "shuffling", the deck riffles (the halves arc over each other, and each card shows the fact it carries). A CARDS TRIED counter climbs to 48,211, and 0-A's METHOD types "shuffle the entire deck".
  - On "until a logical match", the shuffle slows. On "match" one card comes out of the deck, and it is № 0001 from the riffle. On "found" it is stamped **MATCH**: the answer is the rule the method started with.
  - Then the schema revises itself: v1 becomes v2, and a dotted spark runs from 0-B's orb to a new box "NEW FIELD · IGNORE: — · v2".
  - Last frame: question, matched card, deck, counter and schema v2, all held.

## How each native primitive exists (scene.js, directory.py, sound.py)
- **Fictional person and case identifiers:** `directory.json.cases` (0-A, 0-B) and `cards` (№ 0001–0010, Q-1). In the scene: `caseRecord()`, `notFiled()`, `miniA()`, `miniB()`, `drawerCard()`, `tab()`.
- **Shared event specification and unknown fields:** the shared event is the shelving argument (card 0010's subject, which becomes Q-1). Unknowns are stored as `v: null` in the database and drawn as "—" by `notFiled()` and `fieldRows()`. `schemaStrip()` adds IGNORE blank.
- **Biography schema with assertion sources:** `schema.v1` / `schema.v2` with field types. Every 0-A field carries `src` (the narration line, synthetic voice) and the `cue` word it is written on. `fieldRows()` types each one on its cue.
- **Cross-reference graph and contradictions:** `directory.json.xrefs`:
  - Q-1 → 0010 (the subject)
  - Q-1 → 0001 (the match)
  - 0-B → schema v2.IGNORE
  - 0-A.METHOD → 0001

  Contradictions are flagged, not fixed: the circular answer is *deliberate*, and "Turing is a banana?" in a deck of facts is *unresolved*. In the scene the edges appear in `answerCard` (the match block in `boardC()`), the orb spark, and the Q-1 text.
- **Portrait and evidence-object media:** `scholarsCard()` uses the page-1 crops `cases[].portrait.crop` as windows. `orbOn()` draws `assets/orb.png` (the SAM 2 cut recorded in `assets/assets.json`).
- **Narration register and recurring sound cues:** `directory.py` splits the two script lines into 10 phrases at the voice's own pauses (loudness below 0.06 for at least 3 frames, read from seg.json) and gives word times by character position. `sound.py` puts the same wooden drawer knock at every entry boundary in `directory.json.boundaries` (0.00, 4.42, 7.96, 18.25, 28.10). It adds paper ticks timed to the riffle and the shuffle, and knocks for the template card, the ZERO stamp and the landing match card.

## Hard proof passage and what it showed
Before the full render I rendered the defining passage, 24.00–29.25 (the shuffle → № 0001 matches → schema v2), with `--from 24 --to 29.25 --audio round.wav` and looked at a 24-frame sheet.
- **What it showed:** the match and the revision read with the sound off. The counter alone was invisible over the busy page, so I gave it a dark plate. The MATCH stamp first sat on the blindfolded face and could not be read, so I moved it onto the answer card's corner. An explanatory caption sat behind the two-line subtitle box, so I removed it.
- **Earlier stills** led to further fixes:
  - The schema card's title collided with its sub-label.
  - The riffle showed blank cards mid-flip; the next card's face is now drawn behind.
  - The 0-B NOT FILED stamp was off-frame; it moved into view and the camera was eased out.
  - The deck covered the Archivist's face; it now sits on the right with the question card on the left.
  - The template card hid his face; it was lowered.
  - The scholars card was too small and static; it gets a slow push and sits lower.
  - Overlapping index tabs on frame 0.

## Sources
- Pages `media/ch16_THE-ARCHIVIST-vs-THE-WIZARD/1.png` (boards A's windows and B) and `4.png` (board A background, board C): the project's own art, used whole.
- `assets/orb.png`: SAM 2 cut from page 1, box 1745,410–2025,690, figure_box [1749,410,2029,691] (`assets/assets.json`).
- Voice: `voice.wav`, synthetic (Kokoro-82M), not altered. `round.wav` = voice + sound synthesized in `sound.py` (newly composed, from numbers, no recordings).
- No archive clips used (forage.py not used). Nothing else from outside.

## Substitutions
- **Remotion** (SCION 27): not installed. The scene is compiled by the kit's `render.mjs` from `scene.js` + `directory.json`, so a re-voiced script changes the timing through data.
- **SCION 44 multiplane:** no depth layers. Its idea is done as one 2D move: a card in page coordinates whose windows open onto the page (`scholarsCard()`).
- **SCION 31 alpha matting / SCION 45 occlusion:** not needed. There is one cut (the orb, a glow edge, used as is). Cards carry drop shadows and there are no figures with feet.
- **Recurring room sound:** synthesized in numpy (damped modes + filtered noise), not recorded.
- **Viseme lip sync (SCION 47):** there are no on-screen speakers (narration only). The voice envelope drives the arguing windows, and all field writes and stamps are cut to word times.
- I tried two full-figure cuts (Archivist, Wizard). The Archivist cut lost the cards and had a hole, and the Wizard cut lost her wand. I deleted both and used page windows instead.

## Structural checks (measured)
`python3 directory.py` runs 26 checks and all 26 pass: case ids, field types (or unknown), sources and cues for every asserted value, the missing register matches the missing cases, missing fields left unknown, every xref resolves, the answer card is a drawer card, v2 only adds, cues are in speech order, and the voice pauses are found (10 phrases).

## Evidence
- **watched:** round.mp4 has 702 frames, 1280×720, 24 fps, 29.25 s (ffprobe count). Audio mean −25.3 dB, max −4.1 dB.
- **watched:** a 24-frame sheet `sheet.jpg`; a dense sheet over 4.4–8.4 (the scholars card opening into page 1); a dense sheet over 24–28 (the busiest stretch: shuffle, counter, match); frames 0, 300 and 701 at full size.
- **watched:** frame 0 and frame 701 are each a complete image (schema card in its drawer; the matched card with schema v2).
- **watched:** subtitles stay readable in every frame I looked at. Board C darkens the floor so page 4's own caption does not show around the subtitle box. Nothing that matters sits below y≈574 (the top of a two-line subtitle box).
- **watched:** actions land on their words at the frames I checked: "The Archivist" (8.67), ZERO stamp (16.45), template card ("standard"), Q-1 typing ("question"), blindfold ("blindly"), METHOD and the shuffle ("shuffling"), № 0001 out on "match", MATCH stamp and v2 on "found".
- **watched:** no stretch longer than about 2.5 s without meaningful motion. The longest are 0–2.5 (schema card, only the background drifts) and 13.1–15.07 (record complete, camera drifting).
- **watched:** the orb cut shows no halo or stray piece at the sizes used.
- **rendered, not watched:** I did not play the audio at normal speed with the picture (no listening tool used). The cue times are computed, not heard.
- **not done:** independent critic review. Comparison with The Falls (1980): only the BFI text descriptions in the prompt, no viewing.

## Gaps I know about
- Word times inside a phrase are estimated by character position. Phrase starts come from the voice's pauses, but a field may land up to a few tenths of a second off its word.
- Board A (0–2.5 s) is calm: only the background drifts before the riffle starts.
- The 0-B card's "№ 0-B" header is partly under the orb in board B (it reads "-B"), and its NOT FILED stamp overlaps the PATIENCE label.
- Board C is dense: schema strip, two slips, question, deck, counter and answer are all on one page. At small sizes the schema strip and slips are hard to read.
- The blindfold is a drawn black band over the page art. It is a comic gag, not a cut-out of the page.
- The sound mix was checked only by numbers (level, length), not by listening.
- Whether 0-B is filed in R1 is outside this round. The "see R1" pointer is a promise that R1's maker has to keep.

## Repair
**What the critic found** (CRITIC.md, critic.json; verdict *repair*). Largest gap: from 18.2 s to the end, page 4's own printed caption, "To stay complete you must document non-change forever.", showed through directly under the narrator subtitle. It was legible from 18 to 24 s, and after that a dark strip with faint lettering stayed along the bottom edge. It read as a second subtitle and as a stray piece of the source page. Secondary: from 8 to 17.5 s card 0-B ran off the right edge, and the SHRDLU orb covered its number. Repair condition: at 18.3, 22.0, 26.0 and 29.2 s, the bottom 80 px show no lettering and no dark band other than the subtitle box. At 9.5 s, card 0-B fits in the frame and "0-B" is not covered by the orb.

**Cause.** `camOf()` clamped every camera to the whole page rectangle (0..2881 × 0..1621), so it treated the page's furniture as picture. That furniture is the cream outer border and the printed caption plate along the bottom. Board C framed page 4 at scale 0.46–0.50, so the caption plate (page y 1392–1538) was inside the frame. The gradient I had drawn over the floor ("darken the floor for the subtitle band") hid only the symptom. It dimmed the caption without removing it, and it caused the dark band. The same cause also put a cream border line along the top of board C and a sliver of page 1's "FEATURING…" strip along the bottom of board B. The 0-B problem had a separate, plain cause: the card was laid out in page pixels at x 1760–2700, which is past the right edge of the camera's final framing (about x 2285), and its number sat at the top left, right under the orb's page position.

**What changed (scene.js only).**
- `ART` records the drawn panel of each page, measured from the page's own ink rules: page 4 is [40, 36, 2840, 1386] (it stops above the caption plate's outline at y 1392), and page 1 is [40, 22, 2840, 1498].
- `camOf(fx, fy, s, box)` now clamps the centre and the minimum scale to that box, so no framing can show the border or the caption plate.
- Board C uses `ART[4]` at scale 0.54–0.575, centred so the Archivist's face sits where it did before (y ≈ 250–258). The floor gradient is deleted.
- Board B blends its clamp box from the whole page (at 7.96 s, the page-whole hold the card opens into) to `ART[1]` (`boxLerp`) as the camera moves in.
- Board A's blurred background also uses `ART[4]`.
- Card 0-B is now [1720, 330, 2300, 1300], with its number right-aligned in the header, clear of the orb, and its fields below the orb. It still covers the Wizard, and the orb, its evidence object, stays on top. The board B drift goes slightly right (+20 page px) instead of left (−40), so the card stays inside the frame.
- Unchanged: the timing, the cues, directory.json, sound and every overlay in board C.

**What I saw afterwards (watched).**
- Re-rendered with `--audio round.wav`: 702 frames, 1280×720, 24 fps, 29.25 s, H.264 + AAC. Audio is mean −25.3 dB, max −4.1 dB, the same as before.
- I looked at the bottom 80 px at 18.3, 22.0, 26.0 and 29.2 s, stacked in one strip. There is no caption lettering and no dark band. Outside the subtitle box the strip shows only the drawn desk: the scattered "ON(A,B,S0) / NOT-MOVED…" slips that are part of the page's drawing. If "no lettering" is read literally, those slips are lettering. I did not cover them, because they are the picture and not page furniture.
- At full size, 22.0 and 29.2 s show no cream border line at the top either.
- At 9.5 and 17.0 s, card 0-B is inside the frame (right edge at about x 1237 and 1260), "№ 0-B" reads in full at its top right, and the orb sits on the card's upper left without covering it. NOT FILED and "see R1" are on the card, under the fields.
- New 24-frame `sheet.jpg`: the catalogue entrance, the word-locked field writes, the ZERO stamp, the blindfold, the CARDS TRIED counter, the № 0001 MATCH and the v2 IGNORE field are all still there and on their words.
- Not changed, and still visible: from about 7.3 to 8.5 s the whole of page 1 is held as the scholars card opens. That includes its title band and the "FEATURING…" strip at the bottom, under the subtitle, for about a second. This is the page-whole board moment. The critic noted the cropped top title there as minor, and I left it.

This repair has not been independently re-reviewed.
