# ONYX M-12 "Slab!" · sample beat A (v6)

The Foreman's demonstration, 14.9 s, on the R2 voice track (from 15.2 s):
"The Foreman gestures to a subordinate, Builder B. The Foreman shouts a single, sharp syllable: **Slab!** Immediately,
the assistant bends down, heaves a flat stone onto his shoulder, and marches it to the wall. **Now.**"

**Thesis.** A word is a mechanism. The beat shows the word being made (lips, then the vocal folds closing in the
200 ms before "Slab!") and bodies answering it. Every body comes from one 1963 building site in the archive, so the
place never changes. There are no drawings in this beat.

`beat_v6.mp4` is the web encode (CRF 22). The sound was **not listened to**. It was checked only by measurement:
-18.1 LUFS, peak -1.4 dBFS, LRA 2.8, and audio and picture both 14.917 s long.

## Shots (film time, from `render.py`)
| time | source | what it shows |
|---|---|---|
| 0.00–2.25 | 4fb9fae5 (radar site, 1963) | the Foreman from behind at a tripod; he points, then spreads both arms |
| 2.25–3.30 | 4fb9fae5 | Builder B, white shirt and hat, on a slope |
| 3.30–5.45 | 0e7c97e2 (1949) | lips, at 0.5x, one opening |
| 5.45–7.50 | ccc779e5 (Fastax laryngoscopy) | the vocal folds; they close 6.12–6.29, and "Slab!" is spoken at 6.33 |
| 7.50–8.44 | 4fb9fae5 | the same take of B resumes; he bends 3–7 frames after "Immediately" |
| 8.44–11.24 | a5f2192e | a hatted, white-shirted man lifts a flat white tray (leaves the ground at 10.33) and walks with it until the take ends |
| 11.24–14.92 | 3c5abcfd @8.40 | the block wall, framed on the wall alone (only a mason's hand at the top edge); the beat ends on it |

Grade: 'match', a fixed per-shot grey-world gain toward one warm target. Matte: 24 px pillars. Sound (`mix3.py`):
- a code-made stereo bed for each place;
- the voice;
- one sync sound, on the frame the tray leaves the ground.
The room fades out over the last 0.2 s.

## Ledger: five blind critics, six versions
| round | verdict | what it caught | what changed |
|---|---|---|---|
| 1 (v1) | REPAIR | ink did the work; three objects, four men; folds open during the shout; fade to black; silent gaps | one site; a real lift; folds retimed; continuous bed |
| 2 (v2) | REPAIR | the ink box read as a label; tray only to the waist; "Now." caused nothing; mono bed; four lip openings | ink removed; 24 px matte; lips at 0.5x; place beds |
| 3 (v3) | REPAIR | a third man in the Foreman's blue; "shoulder" on a lowered object; picture 0.15 s short | white-shirted mason at the wall; B bends right after the cut; mux without `-shortest` |
| 4 (v4) | REPAIR | the first 9 s "better than anything the repair list asked for"; a one-frame flash of the Foreman at 8.458; the tray vanishes at 11.21; a hatless stranger's face over "shoulder / wall / Now."; no audible effect; the sound stopped dead | v5, below |
| 5 (v5) | REPAIR | flash gone (shortest shot 23 frames); folds locked to "Slab!" within a frame; lift on "heaves"; clean fades. Still: "marches it to the wall" and "Now." play over an unchanging wall; a differently dressed man walks out of the wall shot at 11.25–11.75; the last 6 frame differences average 4.13 (limit 4) | v6, below |

**v5 changes (judged in round 5):**
- The flash frame is gone: the bend shot ends before the source cut, and the shortest shot is now 23 frames.
- The tray take runs to its last frame before the source cut (11.24).
- The wall shot is reframed so that no face is visible.
- The lift sound sits on the measured lift frame. The set-down sound is removed, because no set-down is visible.
- The mean frame difference over the last 6 frames is 3.2, so the beat ends on a still image.
- The audio fades out over 0.2 s.

**v6 changes (no critic round; self-measured):**
- The wall take starts 0.57 s later in its source (c0 8.40), after the teal-shirted man has walked out, so no other
  body crosses the wall shot.
- The last 6 frame differences now average 3.28 (round-5 limit: 4.0).
- The round-5 critic's numeric test for the left region (MAD <= 4 for x < 260) still fails on 20 frames (max 8.2).
  Those spikes fall on the same frames as whole-frame film weave and cadence repeats; no figure is visible there.
- Not done, and why:
  - **The critic's suggested "Now." reframe (2.5x onto a hand seating a block at the top course).** The source is
    natively 320x240 and is already shown at 6x, so 2.5x more would put about 20 source pixels across the frame.
  - **A separate set-down shot.** A CLIP search of the archive ("hands set a stone block down on top of a wall" and
    similar) found none in a matching stock: only the same teal take, a hard-hatted man in blue, or unrelated hands.
  - **The man who carries a block to this wall at the head of the take.** He wears teal and khaki, the Foreman's
    colours, which round 3 ruled out.

## Declared limits (this footage cannot meet them)
- **No shoulder carry.** The tray never goes above waist height in any take found. Round 4 judged that the beat did not
  contradict "onto his shoulder"; round 5 judged that it does, because the stone is visibly at the waist under that
  subtitle (10.4–11.2 s).
- **Not one bearer.** Builder B (the slope take) and the tray man are different men in the same clothes at the same site.
- **The stone never reaches the wall.** The tray take ends 1.56 s before "wall", and the narration says the stone is
  carried there. The critic asked for 1.5 s more of the same carry without slowing the footage, and the take does not have it.
- **"Now." lands on the standing wall, not on a set-down.** The only block set in the wall take is small and done by a
  man whose face would have to be in frame.
- **"marches it to the wall" has no marcher, and the last 3.7 s are a still wall.** The round-5 critic's largest gap.
  It stands until the archive yields a carry to a wall in this stock.
- **The effect sounds are made in code** (play/odyssey-game/sfx plus noise synthesis). They are not recordings.

## Files
| file | what it is |
|---|---|
| `render.py` | v6 renderer (`render_v1..v5.py` are the earlier versions) |
| `mix3.py` | v5/v6 mix (v6 changed only picture) |
| `v6_wall_sheet.jpg`, `v5_tail_sheet.jpg`, `v2_sheet.jpg` | contact sheets |
| `trace.json` | per-frame source map |
| `mix.json` | mix cues |
| `track*.json` | hand-keyed SAM2 tracks (v1–v2) |
| `CRITIC_BRIEF*.md`, `CRITIC_round*.md` | the blind critics' briefs and reports |
| `clips.json` | archive shots |

To fetch the clips: `python3 ../fetch_clips.py .` from this folder (they go to `clips/`, at 480p).
The renderer expects `fonts/` (Inter, Merriweather TTFs from `tools/onyx/fonts`) next to it.
