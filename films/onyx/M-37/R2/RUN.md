# M-37 R2 "Hot and cold": run record

**Lead swarm:** SCION 63 Breath: Invisible Force, Visible Consequence (prompt SHA-1 `be5ec997da879e3aaf12987e7092dee5cbc78c71`).
**Support:** SCION 31 Alpha Matting, used for the steam and the breath vapour.
**Treatment:** cut. **Output:** `round.mp4`, 1280×720, 24 fps, 254 frames, 10.58 s, H.264 + AAC (the synthetic voice).
**Revision:** this commit. Critic verdict on the first version: **repair** (CRITIC.md, critic.json). This version is the one repair pass after that verdict; see **Repair** at the end. The repair has not been independently re-reviewed.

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
| 0.00–1.83 | Page 11, the table: the Satyr holding the steaming bowl, and the Parasite (brown hair, beard, olive jacket), cut out of the page. *(Repair: was page 5.)* | He lowers into his seat: a stretch from tall to seated with a small give. A tag "THE PARASITE" in his film colour #6fc3ff points at him. The camera pushes in to his face. The bowl's steam shimmers. | "sits" 1.35 |
| 1.83 (hard cut, in the voice's pause) | Page 2, close on the mouth and the soup | The same THE PARASITE tag now points at this bearded face and fades before the first blow. The matted steam rises and sways | |
| 2.19–4.20 | same shot | **b1:** the steam is pushed right, away from the mouth, and flattened toward the soup. Wisps tear off and drift away, and rings spread on the soup surface. The steam then recovers slowly and thinner, because the soup has cooled. **b2** is a second, shorter blow. | "blows" 2.15, "cool" 3.39 |
| 3.79–4.43 | the camera moves right to include the hand | The thumb and fingers, cut from the page, are frosted: a blue tint and rime | |
| 4.29–6.66 | mouth and hand | **b3:** the page's own drawn breath vapour grows from the lips to the hand. The frost melts from the fingertip toward the knuckle. A warm flush. The thumb's end segment folds down over the rim (5.2–5.9 s), opens past rest (about 6.1 s) and settles (6.5 s); the fingers follow at a smaller angle. The same air drifts over the steam and leans it a little. | "blows" 4.24, "hands" 5.16, "warm" 5.61 |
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
  - `flex()` gives the thumb's fold at its joint over time (keyframes from the word times), and `bendPiece()` draws each hand piece bent at that joint (repair; before it, the pieces only turned rigidly).
  - `warmth()` only rises; a hand does not cool again in this round.
- **Human, mechanical and environmental cause labels.** Each event's `cause` is `'human breath (the Parasite, page 2)'`. The steam's sway in `drawSteam()` and the page-11 shimmer in `shotA()` are commented as an environmental cause (heat). There is **no mechanical cause** in this round; see the gaps.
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

- `thumb.png` and `fingers.png` are cut from page 2, and `parasite11.png` from page 11 (repair; it replaces `parasite5.png` and `p5_plate.jpg` from page 5, which are removed). All three were cut with `tools/onyx/cut.py` (SAM 2, box and points, keep-largest). `parasite11_halo.png` is made from that cut by `make_sit_layer.py` (see Repair). The prompts and predicted IoU are in `assets/assets.json`. I looked at each on magenta before using it.
- `steam_soup.png`, `breath_plume.png` and `plate2.jpg` come from `build_steam.py`, a difference matte I wrote for this round:
  - **Wall estimate.** The wall behind the vapour is estimated column by column, from low percentiles of the wall seen above and below the vapour, so the plank seams continue. Where the thin soup wisps are, a grey-level opening with a 61 px disc is used instead.
  - **Alpha and colour.** Alpha is (page luminance − wall luminance − 8) / 70, feathered. The colour is un-mixed as C = (I − (1−a)·B)/a, so a layer carries no wall.
  - **Split.** The soup and plume layers are split by region, and by warm or grey hue where the regions overlap.
  - **Plate.** The plate has the vapour, the hand and the printed caption painted out.
- For occlusion (SCION 45), the drawing order is plate, then steam, then hand pieces, then vapour, then the diagram. The vapour is drawn over the hand so the contact reads. No contact shadows were added: the hand pieces sit in their own page positions.

## Sources

- `media/ch37_THE-HOST-vs-THE-PARASITE/2.png`: this project's own figure page. It gives the mouth, the bowl, the drawn steam, the drawn breath vapour and the hand.
- `media/ch37_THE-HOST-vs-THE-PARASITE/11.png`: this project's own figure page (copied as `assets/page11.jpg`). It gives the table, the Satyr, the steaming bowl and the Parasite. (Page 5 was used before the repair and is no longer in the round.)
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
6. **Page 11 and page 2 are still two drawings of the Parasite.** They share brown hair, a beard and olive cloth, but his beard is shorter on page 11 and page 2 shows only the lower face. The tag that crosses the cut carries the rest.
7. **The house subtitles show the second half of the line as one card from about 4.0 s,** so "From the same mouth…" is on screen before it is spoken. That is the house chunking.
8. **The lower finger piece and the bowl's body are partly under the subtitle band.** The finger flex reads mainly in the thumb, which is above the band.

## Repair

**What the critic found** (CRITIC.md, verdict **repair**). The largest gap: the man who breathes is not the man who is named. At 1.2 s the THE PARASITE tag pointed to the clean-shaven, dark-haired man with a napkin on page 5. From the cut at 1.84 s, every breath comes from a man with a full beard and a green hood, who looks more like the horned, bearded figure on page 5. So the viewer cannot be sure whose breath causes the effects. A second, smaller gap: the fingers do not flex. The hand only changes colour, frosted blue to brown (4.2–5.8 s), and keeps its pose. The repair condition: from 1.84 s on, the man who blows must clearly be the man labelled at 1.2 s, or the wide shot must show and label the bearded man; and between 5.0 and 6.5 s, the fingers on the bowl rim must visibly change shape (curl, then open) in a crop of the hand.

**The causes.**
- *Identity.* This was a casting error in the establishing shot, not a labelling or timing problem. I took the opening from page 5, where the guest is drawn as a different man (clean-shaven, grey vest) from the man on page 2 who does all the breathing (full beard, olive hood). Nothing in the edit bridged the two drawings. My own gap list had already named this (gap 6) and I left it as acceptable. Page 11 draws the guest as the page-2 man: brown hair, a beard, olive-green cloth, at the same table with the steaming bowl and the Satyr.
- *Flex.* This was in the rig, not in the timing. I reproduced it in stills at 4.4, 5.65 and 6.35 s: the thumb had the same shape in all three. `flex()` turned each hand piece as one rigid card by at most 0.07 rad (4°). The thumb's pivot was at [.9, .5], which is its rounded tip, not its base. A rigid turn that small, about the wrong end, never changes the drawn shape of a finger.

**What changed** (`scene.js`, assets):
- **Shot A is now page 11.** `parasite11.png` was cut with SAM 2 (box 1730,190–2690,1300; 4 positive and 3 negative points; predicted IoU 0.96; checked on magenta). The camera starts wide inside the page's printed frame (`ART11`, which keeps the printed caption box out of the picture) and pushes in to his face by the cut. The cut is now face to face.
- **The tag crosses the cut.** `drawTag()` puts THE PARASITE on him on page 11 (from "Parasite", 0.6 s). The same tag, in the same colour, points at the bearded face on page 2 from the cut and fades during the first blow (2.2–2.6 s).
- **"Sits" without a ghost.** The first stretch on page 11 showed a ghost of his own face beside the cut-out when the page was the base. With the cut.py plate as the base, it would have shown an inpaint smudge instead. `make_sit_layer.py` builds `parasite11_halo.png`: the cut-out plus a soft halo of the page around it (alpha 1 out to 34 px, 0 at 96 px). It is stretched up from its bottom edge by at most 5 % (was 7.5 %), so the halo always covers where he was. The unused plate `p11_plate.jpg` was deleted.
- **The thumb bends.** `bendPiece()` draws each hand piece as 2-px columns along a spine. The spine's angle grows smoothly across a joint, so the segment past the joint folds. The thumb's base is now at its tapered left end [.1, .55]; the joint is at 33–47 % of its width (the knuckle creases) and the tip is to the right. `flex()` is now a keyframed fold: none until "hands" (5.16 s), curled +0.34 rad by "warm" (5.66 s), held, opened to −0.10 rad (about 6.16 s), back to rest by 6.46 s, plus small curls on "cold" and "No". The fingers piece bends at its own joint by −0.4 times the fold.
- I also fixed a bug I introduced while making these changes: `shotA()` could leave the page transform set, which drew the vignette as a dark rectangle in the top-left corner. `draw()` now resets the transform before the vignette.
- Unchanged: the breath ledger, the steam, the plume, the frost and thaw, the paths and labels, the camera from 1.83 s on, and the voice.

**What I saw afterwards** (final render, `round.mp4`, 254 frames, checked with ffprobe):
- **watched:** a 12-frame dense sheet over 0.6–2.6 s, plus full frames at 1.75 s and 1.88 s. The tag sits on the page-11 man (brown hair, beard, olive jacket) through the push-in. The cut lands on the bearded, olive-hooded face, and the same tag points at it.
- **watched:** a crop of the hand at ten frames from 5.0 to 6.58 s. At 5.0–5.25 s the thumb is straight and frosted. At 5.58–5.92 s the end segment is folded down over the rim; the outline itself has changed shape. At 6.08 s it is lifted open, at 6.25 s it is coming back, and at 6.42 s it is at rest.
- **watched:** stills at 0, 0.5, 0.8, 1.1, 1.3 and 1.6 s, plus a crop of his face at 0.8 s. There is no ghost face and no smudge around the stretched figure.
- **watched:** the new 24-frame `sheet.jpg`, and the first and last frames. The first frame is wide (Satyr, steaming bowl, candle, the Parasite) and complete. The last frame is unchanged: face, bowl, warm hand, YES/NO. The strengths the critic listed are still in place: the steam shears right on "blows on his hot soup" (2.2–2.6 s), the plume rolls to the frosted hand and it thaws, the quiet beats remain, COOLS/WARMS turn to YES/NO on "Yes and No", and the subtitles are unchanged.
- **seen, not fixed:** when the thumb lifts open (about 6.1 s), a small dark patch of the page-2 plate shows under its tip for about 0.2 s. That is why I kept the open to −0.10 rad. The two drawings of the man still differ in beard length (gap 6).
- **not done:** playback at normal speed and listening. The audio track is the same voice.wav.

This repair has not been independently re-reviewed.
