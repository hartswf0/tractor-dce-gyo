# ONYX M-49 R4 "Through the channel" · sample beat B (round 5)

14.4 s, on the R4 voice track (`films/onyx/M-49/R4/voice.wav`, 0–14.40):
"The Planner watches nervously as The Pilot guides the ship through the narrow channel. She does not look at the
chart. She looks at the water. She makes tiny adjustments to the wheel." / THE PLANNER: "You are improvising" /
"accuses The Planner."

**Thesis: map against feel.** The Planner's world is drawn and cool: his face, and a sea chart made in code with a
ruled leading line. The Pilot's world is film and warm: the ship passing the beacons, the harbour mouth over the rail,
hands on a wheel. The film ends on his chart, with her track laid along his line.

`beat_r5.mp4` is the web encode (CRF 22). The sound was **not listened to**. It was checked only by measurement:
−18.0 LUFS integrated, true peak −2.2 dBFS, LRA 2.2 LU, and video and audio both 14.417 s long.

## Shots (film time, from `renderb5.py`)
| time | source | what it shows |
|---|---|---|
| 0.00–1.85 | 8ff8e757 *Dusk to Dawn* (1971) | a face, cool; the eyes move at 1.1–1.7 s ("watches") |
| 1.85–5.25 | 5c80f5c2 *Muller en co n.v. Rotterdam* (1928) | a steamer passes the breakwater and its two lattice beacons, warm; no overlay |
| 5.25–6.95 | code (`chart.py`) | the chart close-up under a lamp, pushing in 3.7 % ("She does not look at the chart") |
| 6.95–8.40 | 4d666c58 *Muller en co* (1928) | the harbour mouth over the rail, the same breakwater ("She looks at the water") |
| 8.40–12.55 | 8958f73b *Hydraulic Steering* (1956) | hands on a wheel; "You are improvising" off screen |
| 12.55–14.42 | code | the wide chart: his ruled line on the leading line, then her track, labelled "her track (schematic)" |

The chart is invented. It names no real place. Its two beacon symbols (Bn. Fl., Bn. Oc.) stand for the two lattice
towers in the footage.

## What is measured, and what is not
- **The ship shot carries no mark.** Rounds 2–4 drew the Planner's course on the water and a ring on the bow. The
  critics measured the course sliding 3–7 px on the water. Two trackers (`tower2.py` ECC on the beacons, `round4/tower3.py`
  on the whole breakwater band) still left frame-to-frame errors far over 0.5 px (`round4/check_pin.py`), so the course
  was removed in round 4.
- **The bow ring was removed in round 5.** By the round-4 critic's definition (the first row below the hull where luma
  stays above 25), the stem's lower corner moves by up to 15 px between frames: the forefoot is rounded and grain makes
  the hull's lower edge ragged. The best measured ring was within 5 px in 31 % of frames (`check_ring.py`). The critic
  also showed that the ring's red is what made the chart track read as a measured trace of the bow.
- **Her track on the chart is schematic, and says so.** Its shape comes from the bow's wobble on screen in the ship
  shot. The round-4 critic showed that this wobble follows the bow's horizontal screen position (r 0.73), which in a
  broadside view is motion along the track, not across it. Its reference is the straight line fitted through the bow's
  own track. The footage has no lateral reference, so no cross-channel measurement exists. The weave is drawn 2.5× so the
  corrections read. The label is placed by `place_label()` where no chart ink lies within about 3 px.
- **The wheel has no overlay.** The measured spoke angle (`wheel_slow.py`, `wheel_angle.json`) drifts about ±1.5°,
  under the shot's frame-to-frame noise of about 3°.
- **The wheel line** ("She makes tiny / adjustments / to the wheel.") is set in three left-aligned lines in the
  dashboard's shadow (x 110, y 578–690). Measured across the line's 2.16 s, that region stays below luma 70 in every
  frame, so it is clear of the rim and the hands.

## Ledger: blind critics
| round | verdict | what it caught | what changed |
|---|---|---|---|
| 1 | REPAIR | the wheel trace didn't follow the wheel; the track's wiggle re-randomised each frame; the last shot's channel contradicted the wake; overlays in the side bars | new shots; a drawn chart |
| 2 | REPAIR | the helm trace sat below the measurement noise (r 0.01); lines followed a smoothed camera path and crossed the hull; the chart track was the helm curve replotted | helm trace removed; source-frame pinning; hull occlusion; chart track from the bow |
| 3 | REPAIR | dashes jumped half a period; residual ≤ 0.5 px in only 67 % of frames; gaps on the hull's reflection; ring 19 px below the hull; chart width not checkable | world-fixed dashes; ECC beacon track; stem-measured ring; width labelled schematic |
| 4 | REPAIR (close) | water line gone, its conditions met by removal; cuts, sound edits, colour logic and side bars all praised; "bow measured" was a false claim, unreadable in 0.67 s, printed over soundings; ring within 5 px in 56 of 81 frames; the wheel subtitle on the rim | round 5, above |
| 5 | **PASS** | all three round-4 conditions met by measurement: the label claims no measurement, is on screen 1.3 s at 16 cps, 5 px from the nearest chart glyph and 306 px from the subtitle; no mark on the footage; the wheel line 85–90 px clear of rim and hands. Largest gap (not a condition): the wheel shot's source transfer (17 % clipped, macroblocking), and its hands grab rather than adjust | delivered as judged |

Each round's brief and report are in `roundN/` (round 5's at the top level: `CRITIC_BRIEF_round5.md`, `CRITIC_round5.md`).

**Optional next steps from the round-5 critic (not done, so that the film here is the one that passed):**
- Grade the wheel shot's sky down to at most 5 % clipped pixels, with grain within 20 % of the ship shot's.
- Move "You are improvising." (11.04–12.33) off the rim's lower arc, into the dashboard shadow.

## Sound (`mixb5.py`, unchanged since round 3; not listened to, measured only)
- **Voice:** R4.
- **A code-made bed per place:** control room, harbour, chartroom, deck, truck cab, chartroom. Each bed changes on the
  picture cut, within 20–40 ms by the round-4 critic's measurement.
- **Clock ticks** in the chartroom.
- **A pen scratch** whose level follows the drawing of the track.
- **Effects** come from the code-made odyssey-game library (`play/odyssey-game/sfx`) or are synthesised; none are recorded.

## Declared limits
- The archive has no woman pilot. "She" is the hands and the deck, never a face, and the hands on the wheel are a man's.
- The wheel is a 1956 army truck's, from a film on hydraulic steering. No archival ship's helm with small corrections
  was found.
- The chart is invented and drawn in code.
- Nothing on the footage is measured any more. The only measured result that survives is a negative one: the
  overlays could not be held to the footage at the required precision, so they were removed.
- Her track's lateral scale is schematic. No cross-channel measurement exists in this footage.
- The sound is made in code and has not been listened to.

## Rebuild
1. `python3 ../fetch_clips.py .` fetches the clips into `clips/`.
2. Put Merriweather italic and Inter TTFs in `fonts/`.
3. `python3 chart.py` writes `out/chart.png` and `out/chart.json`.
4. `python3 renderb5.py && python3 mixb5.py`, then mux `out/beat_v.mp4` with `out/mix.wav` (no `-shortest`).
