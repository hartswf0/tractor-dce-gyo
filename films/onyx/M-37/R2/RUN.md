# M-37 R2 "Hot and cold": run record

**Lead swarm:** SCION 63 Breath: Invisible Force, Visible Consequence (prompt SHA-1 `be5ec997da879e3aaf12987e7092dee5cbc78c71`).
**Support:** SCION 31 Alpha Matting, used for the steam and the breath vapour.
**Treatment:** cut. **Output:** `round.mp4`, 1280×720, 24 fps, 254 frames, 10.58 s, H.264 + AAC (the synthetic voice).
**Revision:** this commit. Critic verdict: **pending**. An independent critic reviews the round after this run. No critic session happened in this run.

## Thesis and protected invariants

**Thesis:** the breath is never drawn as a thing of its own. We know it from what it does: it pushes the soup's steam away and thins it (it cools), and it melts the frost on the hand so the fingers flex (it warms). The narrator's paradox, "from the same mouth comes hot and cold", is shown as one mouth with two opposite effects.

Invariants I kept:
- Every visible effect has a cause the viewer can see. The steam bends only while a breath event aimed at it (or passing over it) is active. The frost melts only after the visible vapour reaches the hand. Every other motion of the steam is a slow buoyant sway, and its cause is the heat of the soup.
- The breath shows as vapour only where the line says the air is cold, at the hands. On the hot soup it stays invisible and is known only by the steam.
- No breathing sound is added, and the round gives the viewer no breathing exercise. The only sound is the synthetic narration.
- The film does not quantize breathing to one tempo. The seven breath events have different lengths and strengths, and each effect recovers more slowly than its breath stops.
- No figure's private feeling is claimed.

## What is on screen and why

| time (s) | shot | what moves | on the word |
|---|---|---|---|
| 0.00–1.83 | Page 5, the table. The Parasite is cut out of the page. | He lowers into his seat: a stretch from tall to seated with a small give. A tag "THE PARASITE" in his film colour #6fc3ff. The bowl's steam shimmers. | "sits" 1.35 |
| 1.83 (hard cut, in the voice's pause) | Page 2, close on the mouth and the soup | The matted steam rises and sways | |
| 2.19–4.20 | same shot | **b1:** the steam is pushed right, away from the mouth, and flattened toward the soup. Wisps tear off and drift away, and rings spread on the soup surface. The steam then recovers slowly and thinner, because the soup has cooled. **b2** is a second, shorter blow. | "blows" 2.15, "cool" 3.39 |
| 3.79–4.43 | the camera moves right to include the hand | The thumb and fingers, cut from the page, are frosted: a blue tint and rime | |
| 4.29–6.66 | mouth and hand | **b3:** the page's own drawn breath vapour grows from the lips to the hand. The frost melts from the fingertip toward the knuckle. A warm flush. The thumb grips and flexes twice and the fingers follow. The same air drifts over the steam and leans it a little. | "blows" 4.24, "hands" 5.16, "warm" 5.61 |
| 6.20–6.85 | the camera pulls back to the whole page | | |
| 6.98–8.9 | whole page | Two dashed paths grow from the one mouth: a blue one to the soup and an orange one to the hand. On "hot" the soup path lights, the steam bends (**b4**) and "COOLS" appears. On "cold" the hand path lights, a puff of vapour reaches the hand (**b5**), the hand flushes and "WARMS" appears. | "same" 6.98, "hot" 7.89, "cold" 8.32 |
| 8.92–9.94 | whole page | "Yes" gives a small blow on the steam (**b6**) and COOLS turns into **YES**. "No" gives a small puff toward the hand and a thumb twitch (**b7**), and WARMS turns into **NO**. | "Yes" 8.96, "No" 9.59 |
| 9.94–10.58 | whole page | Nobody blows. The paths fade. The steam rises straight and undisturbed, thinner than at the start, and the hand is still. The final image is complete, with YES and NO dimmed. | |

The house subtitles stay on.

## The native primitives of SCION 63, and where they are in `scene.js`

- **Breath action and visible-effect pairs.** The `BREATHS` ledger is built in `setup()` with `breathEvent()`. Each entry has a cause label, a target (`soup` or `hands`), an amplitude and a note naming the effect. `effect(target, t, lag)` sums the response of one surface. b3 also has `passes: 'soup'` because its air crosses the steam. The ledger is also put on `api.seg.breathLedger` so the running page can inspect it.
- **Onset, expansion, hold and release markers.** These are the fields `onset`, `expand`, `hold`, `release` and `recover` on every event. `breathAmount()` turns them into a curve: it eases in from onset to expand, holds until hold, then eases out from hold to recover. The release marker is recorded in the ledger but not used separately in the curve: the decay runs from hold to recover, so the effect outlasts the outflow. Values in this render, in seconds (onset, expand, hold, release, recover, amp):
  - b1 soup: 2.19, 2.55, 3.10, 3.40, 4.20, amp 1.0
  - b2 soup: 3.37, 3.53, 3.65, 3.79, 4.34, amp .55
  - b3 hands: 4.29, 5.21, 5.71, 6.16, 6.66, amp 1.0 (passes over the soup at .3)
  - b4 soup: 7.83, 8.03, 8.15, 8.34, 8.84, amp .7
  - b5 hands: 8.24, 8.48, 8.62, 8.87, 9.32, amp .65
  - b6 soup: 8.92, 9.08, 9.14, 9.26, 9.71, amp .45
  - b7 hands: 9.55, 9.71, 9.79, 9.94, 10.39, amp .45

  All of them come from the voice. `phrases()` finds the five voiced phrases in the envelope of `seg.json`, and `wordAt()` places a word inside its phrase by where it sits in the sentence. If a re-voice changes the phrase count, `phrases()` falls back to splitting the line by sentence length.
- **Source-recorded breath and contact sound.** Not done. No recordings exist for this round. The only audio is the synthetic Kokoro narration, and I added no breath or contact sound. See the sound ledger below.
- **Surface response regions.** `REGIONS` holds the lips (where every breath starts), the soup steam box with its rim line, the plume box, and the thumb and finger boxes, all in page-2 pixels. The functions that respond in those regions:
  - `drawSteam()` warps the steam one row at a time. Push and flattening grow with height above the rim. Opacity falls during a blow. The steam's strength drops after each blow on the soup, which shows the cooling.
  - `drawTorn()` drifts torn wisps away.
  - `drawRipple()` spreads rings on the soup surface.
  - `drawPlume()` turns the vapour toward the hand, reveals it from the lips outward, then lets it drift and fade.
  - `drawHandPiece()` draws the frost (tint and rime), melts it from tip to base, and adds the warm flush.
  - `flex()` gives the thumb and finger rotations about their knuckle pivots.
  - `warmth()` only rises; a hand does not cool again in this round.
- **Human, mechanical and environmental cause labels.** Each event's `cause` is `'human breath (the Parasite, page 2)'`. The steam's sway in `drawSteam()` and the page-5 shimmer in `shotA()` are commented as an environmental cause (heat). There is **no mechanical cause** in this round; see the gaps.
- **Timing and documentary-context ledger.** This file, the `BREATHS` ledger, and `assets/assets.json`, which records every cut and matte with its page and box.

Other functions:
- `camera()` holds the shot list and the moves.
- `pageTransform()` draws everything in page pixels.
- `drawPaths()` and `drawLabels()` show the same mouth with two effects, and YES and NO.

## Hard proof passage, and what it showed

I built the defining passage first: 1.8–4.2 s, rendered as `tmp/proof.mp4` (now deleted). It covers "He blows on his hot soup to cool it". I looked at its 24-frame sheet and at five enlarged crops of the steam: upright at 2.0 s, bent right and flattened at 2.6–3.45 s, recovered upright and thinner at 4.0 s. It showed the breath works without being drawn.

It also showed a defect: horizontal striping in the steam. Strips drawn on top of each other were doubling the alpha. The repair was to warp row by row into a scratch canvas and clear each destination row before writing it. After the repair, the stills showed no striping.

Earlier stills found three more defects, each fixed and checked again in stills:
- The frost was far too blue and opaque; the tint went from .55 to .15.
- The name tag sat over his face; it was moved over the window.
- Moustache hairs had been caught in the vapour matte and floated above the plume. The matte is now zeroed over the face.

The plate still showed the page's printed caption "The same orifice produces opposites." in the last 0.7 s, once the subtitles were gone. I made the caption mask stronger and checked the crop.

## How the cuts and mattes were made (SCION 31 / 29 / 30 roles)

- `thumb.png` and `fingers.png` are cut from page 2, and `parasite5.png` with plate `p5_plate.jpg` from page 5. All three were cut with `tools/onyx/cut.py` (SAM 2, box and points, keep-largest). The prompts and predicted IoU are in `assets/assets.json`. I looked at each on magenta before using it.
- `steam_soup.png`, `breath_plume.png` and `plate2.jpg` come from `build_steam.py`, a difference matte I wrote for this round:
  - **Wall estimate.** The wall behind the vapour is estimated column by column, from low percentiles of the wall seen above and below the vapour, so the plank seams continue. Where the thin soup wisps are, a grey-level opening with a 61 px disc is used instead.
  - **Alpha and colour.** Alpha is (page luminance − wall luminance − 8) / 70, feathered. The colour is un-mixed as C = (I − (1−a)·B)/a, so a layer carries no wall.
  - **Split.** The soup and plume layers are split by region, and by warm or grey hue where the regions overlap.
  - **Plate.** The plate has the vapour, the hand and the printed caption painted out.
- For occlusion (SCION 45), the drawing order is plate, then steam, then hand pieces, then vapour, then the diagram. The vapour is drawn over the hand so the contact reads. No contact shadows were added: the hand pieces sit in their own page positions.

## Sources

- `media/ch37_THE-HOST-vs-THE-PARASITE/2.png`: this project's own figure page. It gives the mouth, the bowl, the drawn steam, the drawn breath vapour and the hand.
- `media/ch37_THE-HOST-vs-THE-PARASITE/5.png`: this project's own figure page. It gives the table, the Satyr and the Parasite.
- `voice.wav` / `seg.json`: the **synthetic** narration (Kokoro-82M, voice af_heart), made by `tools/onyx/voice.py`.
- No archive clips, no foraged footage, and nothing from outside the project.

**Sound provenance ledger:** one stream, the synthetic narration, unedited and not retimed. No breath sound, contact sound or music was added, so there is no added breath sound to label. Nothing in the round retimes any recording of human breathing; none exists here.

**Composed rhythm compared with scene timing:** no original scene timing exists, because both sources are still drawings. The rhythm of the breaths is composed and comes entirely from the narration's word times, as listed in the ledger above.

## Substitutions for tools that were not here

- **Remotion (SCION 27):** the kit's `render.mjs` in Chromium is the compiler, and cues come from `seg.json` rather than typed numbers.
- **Alpha matting (SCION 31):** there was no trained matting model, so I wrote the difference matte in `build_steam.py` with numpy and cv2.
- **Fluid or particle simulation for the steam:** there was none, so I used a row-wise displacement warp of the matted steam plus torn-wisp patches. It is a puppet of the drawn steam, not a simulation.
- **Rig or mesh deformation for the fingers:** there was none. The fingers flex as two cut pieces rotating about knuckle pivots.
- **Breath or contact recordings:** there were none and none were made.

## Evidence

- **watched:** `round.mp4` has 254 frames, 1280×720, 24 fps, H.264 video and AAC audio (checked with ffprobe frame count and streams).
- **watched:** a 24-frame `sheet.jpg` of the final render, and a 24-frame dense sheet over 6.6–10.58 s of the final render.
- **watched:** a 24-frame dense sheet over 4.2–8.2 s, and full frames at 5.35 s and 8.7 s. These came from the render just before the last two fixes (the moustache fragment in the matte and the longer orange path). Both fixes were then checked in stills at 0, 1.3, 5.35 and 8.7 s from the final scene.
- **watched:** the first frame of the final render, and the last frame of the render before the final one, are complete images. The last frame shows the page with straight steam, YES and NO, and no printed-caption ghost.
- **watched:** the steam bends away from the mouth on "blows" and recovers thinner (proof passage crops and sheets).
- **watched:** the vapour reaches the frosted thumb around "hands", and the frost is gone and the hand flushed by about 6 s.
- **watched:** COOLS appears just after "hot", WARMS after "cold", YES on "Yes" and NO on "No".
- **watched:** the subtitles are readable in every sheet frame. Nothing important is under the band: the soup surface and the thumb are above it, and the lower finger piece and the bowl's body are partly under it.
- **watched:** no stretch longer than about 4 s without meaningful motion. The longest calm stretch is the camera pull-back plus steam sway, about 6.2–6.9 s.
- **watched:** no halo, hole or stray fragment in the cut pieces at the sheet scale or in the full frames I looked at.
- **watched:** the sentences are all on screen through the house subtitles.
- **rendered, not watched:** frame-by-frame playback at normal speed. I looked at sheets and stills, not playback.
- **not done:** listening to the audio beyond confirming the AAC stream exists.
- **not done:** an independent critic review.

## Gaps I know about

1. **No mechanical comparison.** SCION 63's proof includes a small fan moving a strip, and its tribunal asks that "the mechanical comparison changes the relation while preserving the causal distinction". This round's script has no fan, and Part C limits the run to the round, so the criterion is **not met here**. The only non-human cause on screen is the heat of the soup and its steady sway.
2. **No source-recorded breath or contact sound.** The soundtrack is only the synthetic narration. The breath is silent.
3. **The steam is a warp of a drawing, not a simulation.** At the strongest bend the top of the steam smears sideways more than it curls.
4. **The plate has rough patches.** The wall behind the vapour is an estimate, so a soft area shows where the breath cloud was painted out. There is a dark inpaint smudge on the bowl's lower body where the printed caption was; it is under the subtitle band except in the last 0.7 s.
5. **The frost and flush are colour overlays on the cut pieces,** with uniform rime dots, not a painted frost.
6. **The man on page 5 and the bearded man on page 2 are drawn differently.** The round relies on the cut, the narration and the shared bowl to say they are the same Parasite.
7. **The house subtitles show the second half of the line as one card from about 4.0 s,** so "From the same mouth…" is on screen before it is spoken. That is the house chunking.
8. **The lower finger piece and the bowl's body are partly under the subtitle band.** The finger flex reads mainly in the thumb, which is above the band.
