# M-49 THE PLANNER vs THE PILOT: the full film

`M-49_film.mp4`: 173.625 s, 1280x720, 24 fps. This is a web encode (CRF 28, AAC 160k). The master is CRF 16 and is not kept in git.
`storyboard_vs_film.jpg`: each of the ten storyboard panels beside the film frames that realise it.

## How it is made

- **Voice.** The chapter's own voice track (`../TITLE` ... `../DEC`, `voice.wav` per segment). The edit is cut to it: each subtitle phrase is timed by its place in the line, then snapped to a measured voice onset (`edit.py`).
- **Archive.** 36 shots from the cineosis-lab archive (public-domain educational and industrial films, 1920s-60s). They were found by CLIP text queries and by the storyboard panels used as image queries (`find2.py`, `search/q1-q5.json`). Each was chosen by eye from contact sheets (`picks.json`).
- **Code.** The Planner's sea chart (`chart.py`), the coastline turned into ruler segments, the port blueprint and its tide curve, the average-depth graph, the sandbar the Pilot pencils west, the cross-current over the chart, her track running in alongside, the notebook that grows a line at a time, the chart flooding into surf, salt blooming through the blueprint, the VOID stamp, and the ledger with grades (`render.py`).
- **Storyboard.** Panels 2, 5, 6 and 9 appear in the film. Each is printed in the film's stock and develops into the footage or drawing darks-first, like a print in a bath. This follows the request to use parts of the storyboard.
- **One stock.** Silver, toned cool for the Planner's world and warm for the Pilot's. Grain, vignette and a 24 px matte.
- **Characters.** The Planner keeps one face, the bespectacled man from *Friendship Seven* (1962). The archive has no usable woman at a ship's helm, so the Pilot is kept faceless: a white cap from behind, a figure from behind, hands on wheels, her pencil on the chart and her notebook. Name labels follow storyboard panel 1.
- **Inserted sample.** R4 opens with the sample beat B ("the narrow channel", blind-critic PASS in `../../samples/M-49-channel`). Its first 1.85 s are replaced by the Planner's face.
- **Sound.** `mix.py` puts the voice over a code-made room for each place: office hum, the chart room with a clock tick each second, open sea, harbour, wheelhouse, land, and the city. Three places are keyed to picture: the factory winds down as its take stops, the sea rises under the blueprint as the salt blooms, and the harbour fades out with the picture. Measured at -18.0 LUFS integrated with a -1.9 dBTP true peak; a 5 ms look-ahead limiter takes at most 1.35 dB. **Not listened to: measured only.**

## The storyboard check: five blind critic rounds

Each round used a fresh critic who saw only the ten panels, frames every 2 s, the cue sheet and the film. Every round said "do not soften".

| round | mean panel score /5 | verdict | what changed before it |
|---|---|---|---|
| 1 | 2.65 | REPAIR | first cut |
| 2 | 3.15 | REPAIR | one Planner face, faceless Pilot, a two-figure split with the coastline drawn across it, a ledger verdict, new sea shots, a cross-current chart, a bright docking shot, the factory going dark |
| 3 | 3.4 | REPAIR | panels push and dissolve, beat B opens on the Planner, the verdict counts up with the voice, the blueprint toned toward the stock, the Planner and Pilot share a split in the argument |
| 4 | 3.6 | REPAIR | her pencil track runs in to the berth, tide-line salt, DISTINCTION and DANGEROUS, "the map is not the territory", a boarding figure from behind, the notebook for "do not scrub the slate clean" |
| 5 | 3.2 | REPAIR | timing fixes (the "No." cue, no dip to black under "Metis is not a rule", the score card held), the cap shot no longer used three times |

Reports: `critic/round1.md` ... `critic/round5.md`. Rounds 4 and 5 differ by critic, not by much in the film, so the film sits at about 3.2-3.6.

**Not passed.** What every critic since round 3 still blocks on:

1. **The climax has no picture of its own.** "The ship docks safely / The Pilot jumps onto the pier" (120.5-124 s) is carried by her pencil track reaching the berth and a 1925 Dordrecht quay. No archive shot was found of a vessel coming alongside with someone stepping ashore.
2. **Panel 9 (143.4 s) reads as a modern still with a different Planner.** It is kept because it is the storyboard's own image of him on the pier. It develops into the stained blueprint, not into footage.
3. **The Pilot is never visibly "she",** and the wheel shots are men's hands. This is declared, not solved.
4. **The two never share one frame.** They are joined only by split screens with a coastline drawn across.
5. **Smaller gaps:** "lab coat and ruler" shows a shirt and pen; the "perfect port" is a city-block model with no water; the Planner wears a radio headset.

## Archive sources used

| name | film | year |
|---|---|---|
| alongside | Dordrecht, Holland's aelteste Stadt | 1925 |
| blocks | Story Without End | 1950 |
| breakwater | Safe In Port |  |
| burnt | Airport America | 1954 |
| climb | Boulder Dam |  |
| corn_man | Climate Factor | 1984 |
| depth_staff | Vertrek dok Tandjong Priok naar Nederlands-Indië | 1923 |
| draft_sleeve | Friendship Seven | 1962 |
| eye_close | Knights on the Highway | 1938 |
| facade | No Time for Ugliness (Part I) | 1965 |
| factory_idle | Master Hands (Part IV) | 1936 |
| firefighter | Watershed wildfire | 1958 |
| grid_sf | San Francisco by the Golden Gate | 1932 |
| hand_wheel | Master Hands |  |
| harbour_dusk | Oud-Amsterdam | 1923 |
| leaves | Rustling Leaves 2 (Wide Screen 16:9) | 2007 |
| model_blocks | How Our Country Grew | 1950 |
| office_wide | Friendship Seven | 1962 |
| old_book | The National Library of Medicine | 1963 |
| pilot_cap | Back-Room Boy | 1942 |
| planner_glasses | Friendship Seven | 1962 |
| plantation | Forestry and Forest Industries | 1946 |
| planting | Victory Gardens |  |
| robot | Leave It to Roll-Oh | 1940 |
| rows | THE PHOTOGRAPHER | 1948 |
| ruler_tornado | Tornado |  |
| sea_chop | Alaska's Silver Millions (Part I) | 1936 |
| sea_gnsr | THE GREAT NORTHERN SEA ROUTE | 1947 |
| sea_port | Safe In Port |  |
| shallow | Zuyderzee works | 1930 |
| spit_aerial | Celebrating Chincoteague National Wildlife Refuge | 2006 |
| stacks | National Archives Building | 1937 |
| steamer | Muller en co n.v. Rotterdam | 1928 |
| tangle | THE PHOTOGRAPHER | 1948 |
| valve_wheel | Master Hands |  |
| waves_photog | THE PHOTOGRAPHER | 1948 |

## Rebuild

From a working folder holding `clips/` (fetched per `picks.json`), `fonts/` (Merriweather, Inter, JetBrains Mono, Nothing You Could Do, all OFL) and `out/` (`chart.png` from `chart.py`, `beatB_v.mp4` from the sample, `voice.npy`):
`python3 edit.py && python3 render.py && python3 compose.py && python3 mix.py`, then mux `out/film_v.mp4` with `out/mix.wav`.
