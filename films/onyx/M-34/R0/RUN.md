# M-34 R0 "Bell: the bank of the Rhine" — SCION 77 Baraka, run record

Revision: repaired state of this round, after one independent critique (`CRITIC.md`, `critic.json`, verdict **repair**). The
sections below describe the first made state; where the repair changed something, the "Repair" section at the end says what. This
file is the builder's account, not a review.

## Thesis and protected conditions

**Thesis.** Before anyone is shown on the bank, the river and the electrical grid share the screen at their own speeds, and the
engineer appears only as his drawing laid over moving water. The aim is that the viewer feels the drawing is small and still
and the river is large and keeps going, without any image saying so.

Protected conditions I kept for this round:
1. **Documentary footage keeps its source speed and order.** Every archive shot plays at 1x from one start point (`sourceTime()`),
   with no ramps, loops, reversals or retiming. No generated image is passed off as footage.
2. **Every place gets a sustained shot with no time manipulation.** Each of the five archive shots is one uninterrupted source stretch.
3. **Drawn is marked as drawn.** The blueprint (the film's own page 10) is labelled DRAWN on screen. Where it lies over the river,
   the tag reads "with the page-10 drawing laid over it". Every archive shot carries its archive title and year, and the first
   says "stand-in, not the Rhine".
4. **No people yet** (casting note). "Two figures stand on the bank" plays over the bank with nobody on it. "One is The
   Engineer" plays over that same empty bank, and the next card plays over a pylon.
5. **The score does not cover a site's own sound.** Here that comes down to silence. The two river sources are digitally
   silent (measured at -91 dB), so the opening river shot has the voice and nothing else, and no score.

## What is on screen and why (cuts fall in the narrator's pauses)

| shot | time | source | words over it | why |
|---|---|---|---|---|
| A | 0.00–4.58 | *Winter River 1* (2006), river in mist under bare trees | "In a forest near the Rhine river, the air is thick with the smell of pine" | The longest hold in the round: thick air you can see, and water moving slowly. It opens on a complete image. |
| B | 4.58–6.75 | *Singing Wires* (1951), wires across a grey sky | "and the hum of high-voltage wires." | The wires appear on the word "hum", and the composed hum starts on this cut. |
| C | 6.75–10.33 | *Parker River NWR* (2006), reeds moving in wind on an empty bank | "Two figures stand on the bank." / "One is The Engineer" | The bank is there but the figures are not. The reeds move at the wind's pace. |
| D | 10.33–13.54 | *Singing Wires* (1951), a pylon over a village, tilting up; the source dissolves into pylons and a tree | "(representing Instrumental, Modern Technology)." | Technology shown as something set down in the land, at a scale bigger than the village. |
| E | 13.54–17.92 | This film's page 10 (drawn): the hydroelectric dam blueprint, a slow pan along the dam crest | "He wears a hard hat and holds a blueprint of a hydroelectric dam." | The engineer is shown by what he holds. The hard hat is not shown (no people). |
| F | 17.92–21.46 | *Winter River 2* (2006), a second misty river; the page-10 line art wipes on over it in orange, then `P = ρ·g·Q·H` | "He sees the river as a source of energy potential." | His way of seeing, laid on the water. The drawing stays still while the water keeps moving at source speed underneath. It ends on a complete image. |

House subtitles stay on. I hand them cards that change on the cuts (`phraseCards()`): the house chunker had put "and the" at the
end of a card and shown "He sees the river" while the blueprint was still on screen.

## The swarm's native primitives, and where each lives in `scene.js` / `score.py`

- **Observed action intervals at human and environmental scales.** `SHOTS`: one record per shot with its clip, `src0`, its `t0`/`t1`
  (set in `setup()` from the pauses), `scale` ('environmental', 'human-made', 'paper', 'environmental under measure') and the words over it.
- **Framing and horizon coordinates.** `SHOTS[].frame` holds the crop centre and zoom (start→end), `SHOTS[].horizon` holds the
  waterline/horizon height, and `drawShot()` applies them.
- **Duration and movement-density annotations.** `narratorPauses()` reads the voice envelope and returns every pause of 0.2 s or
  more; the cuts sit in the middle of pauses 1, 2, 4, 5 and 6. `SHOTS[].density` is my hand annotation of how much moves in
  each frame, taken from the clip sheets.
- **Site-specific ambient stems.** **Not present.** The river sources are silent. The *Singing Wires* and *Parker River*
  soundtracks were not used because I could not listen to them (see substitutions), and they may be narration or music.
- **Original score phrases with explicit entry and exit points.** `score.py` → `score.json`: "hum: the wires" (4.58–6.75), "hum: the
  pylon" (10.33–13.54), "paper: two tones" (13.54–21.34), "hum: under the drawing" (18.14–21.34). `score.py` computes its cut
  times with the same pause rule as `scene.js`. Stems: `score.wav` (score alone), `voice.wav` (untouched), `round.wav` (the mix).
- **Comparison pairs with documented contextual differences.** `PAIRS`. B/C: thin lines on a pale sky, but the wires hang still
  under load while the reeds move because of the wind, and neither causes the other. A/F: a misty river under bare trees, but
  these are two separate archive records, neither of them the Rhine, and F has a drawing laid over it. C/D: an upright thing in
  open land, but reeds grow while a pylon is put there.
- **Protected speed.** `sourceTime(s, t) = src0 + (t − t0)`, the only time mapping. The one transformation besides crop and zoom
  is a tonal lift on shot B (`grade: brightness(1.28) contrast(1.08)`), because the 1951 print is dim.
- `drawMeasure()`: the page-10 line art (`assets/blueprint_lines.png`, the page's dark lines turned into alpha) wiped on from
  2.6 s before the end of the line. The formula fades in 1.0–0.4 s before the end of the line.
- `drawTag()`: the source identity on screen for each shot.

## Hard proof passage, and what it showed

The prompt's proof (80 s, a bench being repaired cut against reeds) does not fit a 21.458 s round, and Part C limits this run to
one round. I also did not search the archive for bench-repair footage. In its place, the proof passage was the round's first
10.33 s (A river, B wires, C empty bank with reeds), the part that carries the counterpoint between a human-made thing and
moving reeds. I rendered it alone (`--from 0 --to 10.34`) and looked at an 18-frame sheet:
- The wires interval I first chose (source 25.5 s on) opened almost black, because the 1951 print fades up from dark. I refetched
  from 26.0 s and added the recorded tonal lift. After that the wires read as lines on sky.
- The cut from wires to reeds is carried by observed movement: still lines, then reeds moving at the wind's own pace. No warp
  or effect makes the two match.
- The sheet's timestamps run about half a step early (an artefact of the sampling in `sheet.py`). I measured the real cut frames
  from per-frame brightness: frames 110, 162, 248, 325, 430, which are 4.583 / 6.75 / 10.333 / 13.542 / 17.917 s.

## Sources

| asset | archive id | title, year | interval fetched (s, within the clip) | page | rights |
|---|---|---|---|---|---|
| `assets/river_mist` | cadf0de7-4181-5511-b736-abb4122232b4 | Winter River 1, 2006 | 0.0–4.8 of clip 0–6.974 (used 0–4.58) | movingimagearchive.com/sources/winter-river-1-17540209 | reported public-domain collection footage, not checked |
| `assets/wires` | 04e7ce53-e0fa-5ab6-8a4a-23227e67099e | Singing Wires, 1951 | 26.0–28.4 of clip (source 1280.41–1325.13) (used 26.0–28.17) | movingimagearchive.com/sources/singing-wires-d80fe718 | same |
| `assets/bank_reeds` | d1263901-c012-512e-a650-59e1a2240493 | Parker River National Wildlife Refuge, 2006 | 17.0–20.7 of clip (source 676.743–698.432) (used 17.0–20.58) | movingimagearchive.com/sources/parker-river-national-wildlife-refuge-97d2ff6e | same |
| `assets/pylon` | 04e7ce53-e0fa-5ab6-8a4a-23227e67099e | Singing Wires, 1951 | 31.8–35.4 of clip (used 32.1–35.3) | as above | same |
| `assets/river_return` | c286c27c-8654-5875-b5d7-9aa19b1914ef | Winter River 2, 2006 | 0.0–3.7 of clip 0–5.839 (used 0–3.54) | movingimagearchive.com/sources/winter-river-2-365443cd | same |
| `assets/blueprint.jpg`, `blueprint_lines.png` | this project's page `media/ch34_THE-ENGINEER-vs-THE-WOODCUTTER/10.png` | drawn page | page px (140,110)–(1460,852) and (140,110)–(1240,640) | — | project's own |

Each clip folder's `frames.json` holds the id, title, year, page, interval and the rights note. The frames were recompressed to
JPEG quality 62 to keep `assets/` at 9.0 MB. No feature-film (WarGames) material was used. The voice is synthetic (Kokoro-82M).
The score is newly composed synthetic sound (numpy): its 50 Hz figure is a composed image of mains hum, not a recording of wires.

## Substitutions for tools that were not here

- **Remotion** → `tools/onyx/render.mjs` with `scene.js`: shots and cuts are data (`SHOTS`, pause rule). The round was rendered
  with `node tools/onyx/render.mjs films/onyx/M-34/R0 --audio round.wav`, because the round's sound is voice + score. `round.wav`
  is also the file `assemble.py` picks up for a swarm round.
- **A listening tool** (the earshot skill names one; it is not installed, and I did not install it tonight) → no listening at all.
  Score levels were **measured** with ffmpeg ebur128 instead: voice −21.0 LUFS, score stem −35.3 LUFS (peak −21.1 dBFS), mix
  −21.0 LUFS (peak −5.6 dBFS in the AAC). Because of this, the archive soundtracks were not used as ambience.
- **SAM 2 / GrabCut / alpha matting / occlusion**: not needed. The round has no cut-out figures (no people yet). The drawn page
  is used as a full plate, and its line art is turned into alpha by luminance, not by a mask model.
- **Score/stem separation and an unscored export** → `score.wav` and `voice.wav` are kept as separate stems, and
  `round_unscored.mp4` is the same picture (video stream copied) with the voice only: the deliberately unscored diagnostic.

## Evidence

- **watched**: `round.mp4` has 515 frames, 1280×720, 24 fps (counted with ffprobe). I looked at the 24-frame `sheet.jpg` of the
  final render and at a dense 24-frame sheet of the final render over 13.0–17.0 s (pylon → blueprint pan). I also looked at
  earlier dense sheets over 17.4–21.4 s (blueprint → overlay, the busiest stretch) and over 3.5–7.5 s (river → wires → bank).
  Since those earlier renders, only the subtitle cards and the score changed, so their pictures of the shots and the overlay
  still hold. What I saw:
  - every subtitle card is readable in the band below y≈590;
  - the overlay stops at y=586, above the subtitle band;
  - the subtitle cards change on the cuts;
  - all seven phrases of the script are shown, none skipped;
  - the first and last frames are complete images (mean brightness 102 and 82, not black);
  - no cut-out figures, so no halos or holes are possible;
  - the wires appear on "hum", the empty bank on "Two figures stand on the bank", the pylon on "(representing … Technology)",
    the blueprint on "blueprint of a hydroelectric dam", and the drawing wipes over the river on "He sees the river" with the
    formula on "energy potential".
- **watched (measured)**: `check_speed.py` matches rendered frames to source frames.
  - A, B, C and F show the expected source frame within ±1 frame throughout, so they keep source speed and order.
  - D (pylon) is **inconclusive** by this method. A slow tilt makes neighbouring frames alike, and near its end the source's own
    dissolve makes matching ambiguous. By construction (`sourceTime`) it is 1x.
- **rendered, not watched**: the sound. Nobody has listened to the mix, the score or the unscored export. Only their loudness was measured.
- **rendered, not watched**: `round_unscored.mp4` as a whole film (same video stream as `round.mp4`, so the picture checks above cover it).
- **not done**:
  - the prompt's 80 s bench/reeds proof;
  - independent critique (pending);
  - any site ambience;
  - viewing of Baraka itself (the lineage is from the brief's text-only research record, so this is an interpretation of
    documented descriptions, not a shot analysis).

## Gaps I know about

1. **The sound is unheard.** The score was composed in code and checked only by loudness meter. The 50 Hz figure may be nearly
   inaudible on small speakers: its harmonics run up to 450 Hz, but nobody has confirmed that.
2. **No site sound at all.** The river shots are silent because their sources are. The Baraka rule about a site's own sound is
   kept here only as silence.
3. **None of the footage is the Rhine.** It is American and undated-location archive (Winter River 1/2, Parker River in
   Massachusetts, Singing Wires). The tag on shot A says so, but a viewer could still read the opening as the Rhine.
4. **No observed human action.** The swarm's theorem needs one, but the casting note says no people yet. The human scale is
   present only as artefacts: wires, a pylon, a drawing. The counterpoint between a person's work and the river is postponed to
   later rounds.
5. **The hard hat is never shown.** "Smell of pine" also has no pine on screen: shot A is bare deciduous trees in mist.
6. **Shot A holds 4.6 s** with only mist, water shimmer and a 3% push. That is at the edge of the "about four seconds" rule.
7. ~~**The page-10 blueprint has garbled pseudo-lettering**~~ (from the page art). Repaired: see "Repair" below.
8. **Shot D contains the source film's own dissolve** at about 12.4 s. It is kept, because it is source order, but it reads as a
   transition I did not choose.

## Repair (after the independent critique)

**What the critic found.** Verdict **repair**. The largest gap: the dam plan, the round's only drawn image, carried misspelled
pseudo-lettering ("HYDREELLECC DAM", "(RT oarw alwoes)", "HYDRERLECTRIC DAM", "API VIWE DISECTOR"). It filled the screen at a readable
size from 13.6 to 17.9 s, as two still holds joined by one 0.4 s jump-reframe at 15.5 s. Then it came back in orange over the river and
stayed to the last frame, with a cut-off "HY" at the right edge. The repair condition: in frames at 14.0, 16.5, 20.0 and 21.4 s every
legible word is a correctly spelled real word or a number, and nothing is cut off at the frame edge in the last frame. Minor point:
thin black bars at the sides of the reeds shot (6.7–10.2 s).

**The cause.** Both blueprint assets (`blueprint.jpg` for shot E, `blueprint_lines.png` for the overlay in shot F) were cut straight
from page 10, and its lettering is generator pseudo-text. I knew this (old gap 7) and shipped it. Because the overlay is keyed from the
same pixels, one defect showed up in two shots. The "HY" came from the overlay's crop window (page x 140–1240), whose edge ran through
the word "HYDRERLECTRIC". The 0.4 s jump had a cause of its own. Shot E panned the focus from cx .22 to .78 with a cubic ease, but
`api.cover()` clamps the crop to the plate, so the picture only moved while the focus was between about .44 and .56. That stretch is
the steep middle of the cubic, so the shot was a still hold, a jump, and another still hold. The side bars on the reeds were in the
source itself: the 960×720 frames have about 12 px of black at the left and 6 px at the right.

**What changed.**
- New `build_plate.py`, which is now the only way the two blueprint assets are made (they were made ad hoc before). It cuts the same
  window from page 10. In four lettering boxes it paints out the strokes and their grey fringe with the box's paper colour. Long
  straight strokes are kept: the grid, the leaders and the underlines (found by morphological opening with 81-px horizontal and 61-px
  vertical bars). It then sets real words in the house face (Inter 400, from `tools/onyx/fonts`) on the dam's leader:
  **HYDROELECTRIC DAM / (SPILLWAY CREST)**. The top-right label is removed and not replaced, because the overlay crop would cut it.
  The bottom-left label ("API VIWE DISECTOR") is removed too. A first try set "LEFT BANK / ABUTMENT" there, but shot E's pan carries
  that corner across the left frame edge, and the render showed "EFT BANK / UTMENT". A faint scribble ("RE.KG") is painted out.
  Following drafting convention, grid lines break around the new lettering, so no line crosses a letter. In the overlay only, the set
  words get a dark 3-px halo so they stay readable over the bright water. The overlay key is unchanged: alpha = clip((220−L)/130),
  colour (255,150,100). `assets/plate.json` records the boxes, what the page had there, what was set, and the transformation.
  Dimension numbers (15.00, 145.00, 17.26′, 38.00) are numbers and stay as drawn.
- `scene.js`: shot E's tag now reads "DRAWN · this film's page 10, lettering re-set · not a real plan". Shot E's pan now runs over
  exactly the reachable range (`px0`/`px1` = the plate's left edge to its right edge, computed from the zoom every frame) on a sine
  ease, so the plate moves for the whole shot. Shot C's zoom goes from 1.00 to 1.04, which crops the source's own side bars. This
  is a crop, not a time change.
- `check_speed.py` now takes each shot's zoom into account (C is 1.04).
- Re-rendered `round.mp4` (`node tools/onyx/render.mjs films/onyx/M-34/R0 --audio round.wav`). Remade `round_unscored.mp4` (the new
  video stream copied, with `voice.wav` only) and `sheet.jpg`. The cuts, sound, score, subtitles and every other shot are unchanged.

**What I saw afterwards** (watched: frames of the final render).
- 515 frames, 1280×720, 24 fps, with H.264 and AAC (ffprobe count). `round_unscored.mp4` also has 515 frames.
- At 14.0 s and 16.5 s (full-frame plate) the only words are HYDROELECTRIC DAM and (SPILLWAY CREST), correctly spelled and clear of
  any line. Everything else on the plate is a number (15.00, 17.26′, and at 16.5 s 145.00 and 38.00).
- At 20.0 s and 21.4 s, and in the last frame (overlay over the river), the only words are the same two, in orange with their halo,
  readable over the water. The formula P = ρ·g·Q·H sits entirely inside the frame. No word or fragment touches a frame edge: the
  "HY" is gone.
- A dense 24-frame sheet over 13.4–18.0 s shows the plate moving through the whole of shot E. The mean frame-to-frame change over
  frames 325–430 is now 2–17 grey levels, with no still stretch and no jump. While the pan is under way, the numbers 38.00 and 145.00
  enter from the right edge and are cut by it for a moment. They are numbers, not words.
- The reeds shot fills the frame edge to edge with no side bars (frame at 8.0 s). `check_speed.py`: A, B, C and F are still within
  ±1 source frame, and D is inconclusive as before.
- The 24-frame `sheet.jpg` of the whole round: shots A–D and F are the same pictures as before, at the same cut frames. The strengths
  the critic listed (the long archive holds, cuts on the words, the branch→wire and reed→pylon rhymes, the river readable under the
  overlay, the source slates, the subtitles) are untouched.
- The lettering I set is my own typesetting on the project's own drawn page. It is labelled "lettering re-set" on screen and
  recorded in `assets/plate.json`. It is still a drawing, not a real plan.

This repair has not been independently re-reviewed.

