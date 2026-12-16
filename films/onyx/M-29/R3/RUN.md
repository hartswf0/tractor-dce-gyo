# M-29 R3 "Angelus Novus": SCION 69 A Movie (Borrowed Continuity, Exposed Construction)

Run by one agent that played the archive dramaturg, montage editor and sound editor in turn. No independent critic has
reviewed this round yet; the verdict is **pending**. Prompt SHA-1 `b6a92ad467981a60ba08839b9fe014dd124121c7`. Supporting swarm: SCION 67.

## Thesis and protected invariants
**Theorem for this round:** the Chronicler's "chain of events" is montage's false continuity. Four separate recordings
(a drawing, a 1927 road film, its intertitle, 1906 San Francisco) are cut on motion under a rising machine pulse so that they
read as one event heading for an arrival. The Ragpicker's "No!" stops the chain before that arrival. The chain is then laid out
with every link marked editorial and collapses into one pile of wreckage in front of the angel's feet. Played in reverse it
almost becomes whole again, the storm throws it back, the pile grows sky-high, and the "wheel" that drove the chain is shown
wide: an intertitle, "The wheel of progress ever turning." (1927).

**Protected conditions (kept):**
- The sources are never presented as one historical incident. The opening band reads "A CHAIN MADE FROM SEPARATE RECORDINGS · every link is a cut". The pile chip reads "no common cause". The register ends with "no one event · no common cause".
- Every apparent causal edge has a recorded status. All four are `editorial` (`timeline.json` → `edges`), and the status is printed on screen under each link of the chain graph and the strip.
- The construction can be seen in the film itself: source chips on every shot and tile, the laid-out strip, the "RUN IN REVERSE" tags, the wider view of the wheel, and the final source register.
- The 1906 earthquake footage is shown as aftermath only. No collapse or casualties appear, and it is labelled as an earthquake, not as a result of "progress". The 1938 hurricane footage turned up by the search was rejected because its newsreel shows a casualty headline.

## What is on screen, and when (cue times come from `timeline.json`)
| time | voice | picture |
|---|---|---|
| 0.0–4.98 | Narrator: points to the painting | Page 2. The camera starts on the Chronicler. On "points" an amber dashed pointer grows from his hand to the framed Klee pastiche. On "Paul Klee's" the camera pushes into the painting, and a chip says it is a drawing of Klee's 1920 work. |
| 4.98–10.17 | Chronicler: "A lovely image. An angel flying toward the future." | **The chain.** Shot 1 CUE: the painting. Shot 2 ACTION: the 1927 horse cart coming at the lens. Shot 3 ACTION (cut on "flying"): a tight crop of a turning wheel. Shot 4 REACTION (just before "future"): men walking toward the lens. A top band builds the graph node by node (1 CUE → 2 → 3 → 4 REACTION → dashed "5 ARRIVAL ?"), with each edge marked editorial. An amber "FUTURE →" arrow slides right. Each shot carries its source chip. |
| 10.17–10.72 | "No!" | **Empty interval**: a plain dark field. Only the graph stays, with "5 ARRIVAL ?" crossed out in the Ragpicker's blue. Sound: the pulse is cut dead and a residual ratchet ticks and slows. |
| 10.72–12.75 | "Look at his eyes. He is staring backward." | Page 4. The camera opens tight on the angel's eyes and pulls back on "staring". A blue arrow from his eyes points to the pile: "HE LOOKS AT THE PAST". An amber dashed arrow behind him reads "FUTURE: behind his back". |
| 12.75–14.97 | "Where you see a chain of events," | The four chain shots laid out as a strip of prints, joined by chain links. Under each link: EDITORIAL, plus what is actually known ("drawing (2026) \| film (1927)", "not the cart's wheel: an intertitle", "1927 -> 1906, another city"). On "he sees" the links snap. |
| 14.97–18.83 | "…one single catastrophe… piling wreckage upon wreckage and hurls it in front of his feet." | The prints fall one by one onto the drawn pile. The "arrival" print widens to its full frame and is tagged "WIDER: 1906 RUINS": the men were walking through earthquake ruins. Rubble from 1906, 1960 and a tornado film is hurled in. The big 1906 rubble print lands at the angel's feet with a shake. |
| 19.38–22.92 | "He wants to stay, awaken the dead, and make whole what has been smashed." | The angel leans toward the pile. **Every print flies back up along its own path, run in reverse**, and its footage plays backward ("◀ RUN IN REVERSE"). The strip is nearly whole, but not quite. The sound keeps crashing forward. |
| 23.71–28.75 | "But a storm is blowing from Paradise… cannot close them." | The archive tornado funnel appears behind page 4 (page kept only over the pile), with wind streaks blowing right to left. The prints are thrown back onto the pile. The angel is buffeted, and twice his wings pull in and spring open (on "violence" and "close them"). |
| 29.12–34.79 | "The storm propels him into the future… grows sky-high." | The angel is blown backward (left), up and away, shrinking, still facing the pile. From "while the pile", six more prints of the same recordings stack up to the top of the frame, and a big tornado-house print comes toward the lens. |
| 35.08–36.86 | "This storm is what we call progress." | The top print of the pile (the chain's "wheel") is lifted out and opened wide: the crop pulls back to the whole intertitle, "The wheel of progress ever turning." (Wheels of Progress, 1927). The source register fills in beside it. |
| 36.86–37.58 | (silence; the score finishes its phrase) | Shot 1, the painting, at rest beside the complete register. Final frame: painting + register. |

## How each native primitive exists
- **Source-shot function (cue/action/reaction/aftermath):** `timeline.json` `shots[].fn`, built in `build_timeline.py`. Drawn by `chainGraph()` (node labels) and `draw()` section B (shot chip `SHOT n · FUNCTION · source`).
- **Apparent causal edges and their status:** `timeline.json` `edges[]` (`implies`, `status`, `known`, `short`). Drawn by `chainGraph()` (status under each arrow) and by the strip-link code in `draw()` (EDITORIAL chip + the known-facts line).
- **Motion direction and action-phase markers:** `shots[].motion` and `shots[].phase`. The cuts sit on the motion (cart → wheel on "flying", wheel → walkers before "future"). `angelPose()` holds the angel's direction (faces the pile, travels left).
- **Interruption cards and empty intervals:** `timeline.json` `intervals[]`, drawn in `draw()` section C with `chainGraph(…, broken=true)`.
- **Music/image counterpoint score:** `timeline.json` `score[]` (each cue says what it argues against the picture), rendered by `build_sound.py` into `round.wav`.
- **Source dates, places, genre context:** `timeline.json` `sources{}`, shown through `srcLabel()`, `chip()`, `drawTile()` captions and `register()`.
- Montage and its undoing: `drawShot()` (montage view with crop), `tiles()` + `tileState()` (strip → fall → reversal → storm → sky-high. The reversal evaluates the same path backward, and the clip time runs backward), `shake()`, `stormLayer()`, `exposure()` (wider view of the wheel; shot 1 at rest), `cam4()`/`toScreen()`/`drawAngel()`/`drawPage4()` (camera on page 4 in page pixels), `frameOf()` (clip frame access: hold, loop, ping-pong).
- Voice as the clock (SCION 47): every cue is computed in `build_timeline.py` from `seg.json`. Line t0/t1 for the narrator and the Chronicler. For the Ragpicker's 26.7 s line, six voiced groups are found as pauses in his loudness envelope (`voiced_groups()`), and words inside a group are placed by character position with sentence-stop weighting (`word_time()`). That placement is an estimate.

## Hard proof passage and what it showed
The proof passage was the chain plus interruption plus wider view (4.98–14.97 with the 35.08 exposure), rendered first as stills at 4.6/5.8/6.9/8.0/9.5/10.4/10.9/12.0 s and looked at. It showed three things:
1. The wheel crop at 3× zoom of a 640 px source was mush. I refetched the intertitle at 960 px and reduced the crop to 2.3×.
2. The first Klee crop caught a slice of the Chronicler's speech balloon ("SWIMMING WIT"). I recropped page 2 to x1495–2150, y25–760.
3. The empty interval reads as deliberate rather than as a playback failure, because the crossed-out "5 ARRIVAL ?" node stays on screen during it.

Then the full round was rendered, with a 24-frame sheet, a dense sheet at 14.8–18.8 s (the busiest passage: the fall) and a dense sheet at 34.6–37.58 s (the exposure and the ending). After that check I lowered the score by 3 dB (from 6 to 9 dB under the voice) so the crashes would not sit on the words.

The SCION's proof brief (lever → wheel → door/waiting group → empty interval → dispersal → wider views → lever at rest, 60–75 s) is **adapted, not done as written**. This run is one 37.6 s round. There is no lever footage in the index (search "lever": 0 archive clips), so the cue is the painting. The "door opening and group waiting" is the 1906 men walking toward the lens. "Dispersal" becomes the strip collapsing. The wider views are the 1906 print widening to its ruins and the wheel crop pulling back to the intertitle. The "lever at rest" is shot 1, the painting, at rest at the end.

## Sources
Archive clips were fetched with `forage.py`, at 10 fps and 640 px (the intertitle at 960 px). All are silent in the round. The records report public-domain collection footage; this is reported, not checked.
| asset | id | title | year | interval in the lab shot (s) | page |
|---|---|---|---|---|---|
| cart | cf0e0223-fae7-529f-b99d-a34621c75ae6 | Wheels of Progress | 1927 | shot 231.80–244.81; used 1.5–6.5 | Moving Image Archive (lab record `page`, in `assets/cart/frames.json`) |
| wheelcard | cf0e0223-fae7-529f-b99d-a34621c75ae6 | Wheels of Progress (intertitle) | 1927 | used 8.0–11.0 | same |
| sf_walk | dcc3c5bd-f293-5876-b3c4-182177f74698 | San Francisco Earthquake Aftermath, Part 6 | 1906 | shot 0–20.55; used 0.6–13.6 | see `assets/sf_walk/frames.json` |
| sf_rubble | f125ae2e-fed3-553e-99c0-aed6528847d3 | San Francisco Earthquake Aftermath, Part 1 | 1906 | shot 569.04–595.90; used 4.0–11.0 | see `assets/sf_rubble/frames.json` |
| mse_rubble | 3e715a85-7f0d-5329-8ec7-7779de3b270a | Men, Steel and Earthquakes | 1960 | shot 1067.13–1079.51; used 0–7.5 | see `assets/mse_rubble/frames.json` |
| tor_house | 59683b41-7cd0-506b-b86b-3b683c1c3f80 | Tornado | n.d. | shot 123.72–145.85; used 0–2.4 | see `assets/tor_house/frames.json` |
| tor_funnel | 59683b41-7cd0-506b-b86b-3b683c1c3f80 | Tornado | n.d. | used 18.6–21.9 | see `assets/tor_funnel/frames.json` |

Each `frames.json` holds the archive page URL and the reported rights.
- Figure pages (this project's own): `media/ch29_…/2.png` → `assets/p2.jpg` (1600 px), `assets/klee_p2.jpg` (crop x1495–2150, y25–760). `media/ch29_…/4.png` → `assets/angel.png` (SAM 2, box 980,250,1850,1220 + 4 positive points, IoU 0.864, alpha eroded 1 px, 255-colour PNG) and `assets/p4_plate.jpg` (painted out). Records are in `assets/assets.json`.
- Voice: `voice.wav`, synthetic (Kokoro-82M).
- Score: `round.wav` = the voice plus newly composed sound from `build_sound.py` (synthesized, fixed seeds, no recordings). The score sits about 9 dB under the voice.
- No feature-film (WarGames) frames are used. Candidates fetched and rejected: Dust Storm 1936 (mostly blank sky), Hidden Danger 2000 bulldozer (off-subject), 1938 hurricane newsreel (casualty headline), The Changing City (static), Wind in Trees 2007 (too gentle).

## Substitutions for tools not here
- Remotion (SCION 27) → the kit's canvas scene + `render.mjs`, compiled from `timeline.json`.
- SAM 2 mask proposal and GrabCut (SCION 30/29) → `cut.py` with SAM 2 for the one cut figure (the angel). Alpha matting (SCION 31) was not needed: no hair or smoke edges were cut.
- Occlusion (SCION 45) → draw order. Prints sort by their pile size so bigger ones land in front, and drop shadows stand in for contact shadows. The angel is behind the prints at his feet.
- Visemes (SCION 47): none, because no speaker's face is on screen while they speak. The voice clock drives cuts and gestures instead.
- Provenance graph (SCION 54) → `timeline.json` sources/shots/edges + `assets.json` + each clip's `frames.json`.
- Music/image counterpoint → `build_sound.py` synthesis. No DAW and no recorded music.
- Wing motion: there is no rig. The wings "trying to close" are a horizontal squeeze of the whole angel cut-out about his body (`angelPose()` `sx`).

## Evidence
- 902 frames, 1280×720, 24 fps, H.264 + AAC, 37.58 s (ffprobe count) — **watched** (measured).
- Audio present: mean −24.4 dB, max −5.4 dB (volumedetect). Score about 9 dB rms under the voice (build_sound.py print) — **measured**. Not listened to by a person.
- The chain builds four shots with source chips and editorial edges, then the empty interval with the crossed-out arrival — **watched** (stills 4.6–12.0 s, 24-frame sheet).
- The angel's eyes and the gaze/back arrows on "Look at his eyes / staring backward" — **watched** (stills 10.9, 12.0).
- The strip with EDITORIAL links, the fall, the widened 1906 print, the big print at the feet — **watched** (dense sheet 14.8–18.8).
- The reversal: prints fly back and the clips run backward, with RUN IN REVERSE tags — **watched** (stills 20.5, 22.0; sheet 20.4–23.5). That the *sound* keeps crashing forward there — **rendered, not watched/heard** (by construction in `build_sound.py`).
- Storm, wing squeezes, angel blown back, pile sky-high — **watched** (stills 24.5–34.5; sheet).
- The wide intertitle, the register, shot 1 at rest as the last image — **watched** (dense sheet 34.6–37.58).
- Subtitles readable, nothing important under the band below y≈590 — **watched** on the sheets. Low print captions near y≈580 sit just above the box.
- Every line of the script appears in the house subtitles — **watched** (sheets show all four lines). The chunk timing within the Ragpicker's long line is the kit's length estimate.
- Word-level sync inside the Ragpicker's line: placed by estimate. The group boundaries are measured from the envelope — **rendered, not watched** at word precision.
- Cut quality of the angel (no halo/hole) — **watched** on magenta and in frames. Some red page colour remains inside the wing gaps; that is page art.
- Whether the intertitle's wheel itself rotates in the source — **not done** (not verified frame by frame).
- Alternate interruption cut (SCION deliverable) — **not done**.
- Independent critic — **not done** (pending).

## Gaps I know about
- The SCION's 60–75 s proof was adapted to a 37.6 s round. There is no lever footage, and no alternate interruption cut was made.
- Word times inside the Ragpicker's 26.7 s line are estimates (envelope groups + character position). Actions may land a few tenths of a second off their word.
- The house subtitles chunk the long line by length, so a card can run slightly ahead of or behind the voice.
- Archive detail is soft at the montage crops (the wheel at 2.3×, the walkers at 1.6×).
- From 24 to 29 s the pile holds still. Only the angel, wind streaks and storm footage move.
- The page-4 plate's painted-out patch is hidden by the storm layer once the angel moves. Before the storm the angel moves less than 50 px, so the patch stays covered by the angel.
- The tornado film has no date. "Men, Steel and Earthquakes" gives no place, so the round says "n.s.".
- Rights are as reported by the archive records, not checked.
- No one has listened to the mix. The claim that sound and image disagree in the reversal rests on the code, not on a listening test.
