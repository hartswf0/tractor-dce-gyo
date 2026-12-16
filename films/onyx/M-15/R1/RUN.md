# M-15 · R1 "The stratigraphic method" · SCION 15 (Omid Poursaeed: Learned Layered Puppet), with SCION 45 supporting

`round.mp4`: 1280×720, 24 fps, 1112 frames (46.33 s), H.264 with the voice track (`voice.wav`, synthetic Kokoro-82M voices), encoded by `render.mjs`. The house subtitles are on.

## Thesis and protected invariants

**Thesis.** The sleeping dancer is one figure made of four real layers, cut from three drawings of the same panel. The Anatomist lifts the layers off in his own order (Cultural, Social, Psychological) on the words that name them. What is left, the "Biological bedrock", is the one part of the figure that no page ever drew, and the film marks it that way. The viewer should feel the method work, and then see that it ends on a guess.

**The defining passage.** 28.55–36.0 s, "My method is Stratigraphic. I shall remove the Cultural layer, then the Social layer, then the Psychological layer." Each layer comes away in the Anatomist's hand on its word and lands on the heap of costumes.

**What would make it bland.** Cross-fading between pages 1 and 2, or labels on a picture that does not change. In this round the layers are separate objects in a stack. They occlude one another and move one at a time.

**Protected invariants:**
- *Numeric, tested* (`test_layers.mjs` → `test_result.json`, all 11 PASS):
  - Layers leave from the top down in template order: headdress 27.68 s, cultural 32.42, social 33.74, psychological 35.53. The bedrock never leaves.
  - Each layer is grabbed while the phrase that names it is spoken. For example, Cultural is grabbed at 31.60 s and the word "Cultural" is at 31.60.
  - Only one layer is in the air at a time.
  - The three source drawings agree in the template frame: p5→p1 median residual 0.91 px (353 RANSAC inliers); p2→p1 shift under 0.5 px.
- *Artistic, judged only by viewing:* the dancer has to read as the same sleeper through every state: costumed, crownless, veiled, bare. Limbs have to keep their identity across the swap from dancer to mannequin (feet to feet, resting hand to resting hand).

## What is on screen, and why

| time (s) | words | picture |
|---|---|---|
| 0–2.0 | "He is asleep." | Wide shot from page 1: the Anatomist with calipers, the dancer asleep in the chair, the Architect's finger on her temple. The camera pushes in and she breathes. |
| 2.0–4.6 | "…he is trapped in that costume." | On "trapped" an orange line traces the outline of the Cultural layer. The stratigraphic column (a HUD listing the layers top-left) appears with four rows, each with a thumbnail of the real layer. |
| 4.6–7.7 | "…we must strip him." | The Anatomist leans in and measures her shoulder with the calipers. On "strip him" the costume lifts off her body for a moment and settles back. |
| 7.7–11.0 | "the silk, the batik, the golden fingernails" | Three pieces of the costume are pinned on their words: the red sash, the batik sarong, the hand and bracelets. Each piece lifts inside its ring, and the calipers point at each one. |
| 11.4–15.4 | "mere accretions… garb and appearance" | Exploded view. The four layers fan apart in depth, with shadows and labels L3–L0. The veils and the white mannequin can be seen under the costume. |
| 15.9–21.2 | "Beneath them lies the Universal Man… unchanged by time or place" | An x-ray lens, aimed by his calipers, shows the bedrock layer beneath the costume: the torso, then the blank head on "naked reasoner", then down the legs and back. |
| 21.5–24.2 | "…moved by the Greeks." | The lens closes, the camera pulls back and the Anatomist makes a rhetorical lift of the calipers. |
| 24.7–28.1 | NARRATOR: "reaches out to remove the dancer's headdress" | He leans and reaches, grips the crown with the calipers, lifts it and throws it onto the heap of costumes. The hair under the crown is marked "INFERRED · NOT DRAWN ON ANY PAGE". |
| 28.6–30.3 | "My method is Stratigraphic." | The column grows and shows each layer's source. His arm changes drawing from the calipers (p1) to the grasping hand (p2). |
| 30.6–32.4 | "…the Cultural layer," | He grabs the dancer at the shoulder. The costume peels through a deforming mesh, comes away whole and lands on the heap. Under it are the veiled mannequin of page 2 and the SOCIETY veil, whose corner is already in his hand, as page 2 draws it. |
| 32.6–33.8 | "then the Social layer," | He pulls the SOCIETY veil off and onto the heap. |
| 34.1–35.6 | "then the Psychological layer." | He stoops, grips the PSYCHOLOGY veil at the lap and pulls it off. |
| 36.0–39.0 | "Finally, I shall reveal the Biological bedrock." | The mannequin is bare and the camera pushes in. He makes a presenting gesture. On "bedrock" the uncertainty hatch covers the part of the body that was never drawn (25 % of the layer), tagged "LOW CONFIDENCE → FLAG FOR HUMAN CORRECTION". |
| 39.4–43.0 | "Only when he is naked… the Consensus Gentium" | Close on the blank head. *Consensus Gentium* is typed in letter by letter as it is spoken. |
| 43.3–46.3 | "the common denominator of humanity." | An orange rule draws under the title and the camera pulls back to the wide shot. Final image: the bare mannequin, the heap of four removed layers, the column showing only BIOLOGICAL, the Architect's finger still on the head. |

Occlusion and staging (SCION 45):
- Plate, then heap, then the dancer stack (L0 to L3h), then lens, then the Anatomist's body, then the layer in his hand, then his arm, then the Architect.
- The hand is therefore over the cloth it holds, and the Architect's finger stays on top of whatever the head currently is.
- Contact shadows sit under the chair and under both men's feet.

## How each native primitive exists in `scene.js` / `build_layers.py`

- **2.5D layered mesh template.**
  - The template frame is page-1 pixels. Every layer PNG carries `figure_box` and `scale` in `assets/assets.json`.
  - The stack order is the constant `STACK`.
  - `meshL()` and `tri()` draw a layer through a 14×14 triangle mesh with one affine per triangle.
  - `peel()` defines the deformation: the cloth near the grab point follows the hand, the falloff grows, it becomes rigid, then it flies along an arc to the heap.
  - `bodyM()` is the Anatomist's lean and crouch as an affine. `armSolve()` turns a hand target into arm rotation and stretch.
- **Sparse example drawings.** Three drawings of the same panel: p1 (dancer, upper body, headdress side), p5 (same dancer, legs clear of the title type) and p2 (mannequin under a veil printed SOCIETY / PSYCHOLOGY). They are listed in `assets/manifest.json` → `examples`. The Anatomist's arm has two drawings, p1 calipers and p2 grasp (`ARM`).
- **Correspondence network.** `register_p5()` uses SIFT features, a ratio test and a RANSAC affine (405 matches, 353 inliers, median residual 0.91 px). `register_p2()` uses phase correlation on two background windows. It is *not* a learned network (see substitutions).
- **Differentiable render loss.** Not built. Nothing is optimised through a renderer. The nearest thing is the registration residual, which is measured, and the visual check of every layer over its source page (`tmp/overlay.py`, deleted with tmp/).
- **Visibility layers.** Each lower layer has a `_worn` drawing clipped to the costume silhouette (`build_layers.py`, "visibility" block). `draw()` cross-fades worn to full while the costume comes off (`wornOff`). The lens draws the bedrock layer from the model inside a clip.
- **Uncertainty estimates.**
  - `*_conf.png` maps are written by `save_layer(conf=…)`: 1 means drawn on a page, 0.2–0.3 means inferred. `inferred_fraction` is stored per layer (cultural 0.19, bedrock 0.25, Architect 0.05).
  - In the film, `HATCH` and the tags show the low-confidence regions at the moment they are exposed: the hair cap under the crown, and the bedrock under the veil.
- **Human override path.** `BEDROCK_CORRECTION` in `build_layers.py` holds hand-authored outlines (torso, two legs) that replace the heuristic guess of the body under the veil. The heuristic result is kept as `assets/L0_biological_model.png`. `compare_bedrock.jpg` shows the two side by side. To correct it, edit the points and run `python3 films/onyx/M-15/R1/build_layers.py masks layers`.

## The hard proof passage and what it showed

- **Proof passage.** 24.5–36.5 s (crown, then cultural, social and psychological peels), rendered first on its own and looked at as a dense contact sheet and four full-size stills before the full round was rendered.
- **What it showed:**
  - The peel order and the word timing work.
  - The SOCIETY veil, once the costume is gone, is already held at the corner by his hand, because page 2 draws it that way. That made the social peel the most convincing of the four.
  - The costume peel bends the dancer's whole body toward his hand. It is grotesque rather than cloth-like, and I kept it as the Anatomist's violence. It is a judgement call a critic may reject.
- **Defects found and fixed in the round:**
  - The first plate inpaint left cream page-border bleed and blotches. It was replaced by a push-pull pyramid fill plus blur.
  - A smear patch under the title type was replaced by the drape above it, mirrored down and shaded.
  - The bedrock threshold guess was blobby. It was replaced by hand-authored outlines.
  - Ragged coat-tail fragments on the Anatomist were removed with a morphological clean-up and a new negative prompt.
  - A label notch in the Architect's tunic: the tunic strip was inpainted with the label masked out.
  - A rack garment behind the Architect was cut away.
  - The bedrock tag ran off screen and was moved.
  - The opening was too static, so the camera push is stronger and the breathing deeper.

## Sources (all this project's own pages; rights: own)

- `media/ch15_THE-ANATOMIST-vs-THE-ARCHITECT/1.png`: dancer upper body, crown hair-side, Anatomist's calipers hand, plate above y=1230.
- `media/ch15_THE-ANATOMIST-vs-THE-ARCHITECT/2.png`: mannequin and chair (bedrock), SOCIETY and PSYCHOLOGY veils, Anatomist body and grasping arm, Architect, plate floor band.
- `media/ch15_THE-ANATOMIST-vs-THE-ARCHITECT/5.png`: dancer legs (below y=1262) and the headdress (no finger over it), registered to p1.
- Every cut, with its SAM 2 prompts, predicted IoU, page and box, is in `assets/assets.json`. Registration and inferred fractions are in `assets/manifest.json`.
- No archive clips were used, and nothing else came from outside the project. The voices are synthetic (Kokoro-82M).

## Substitutions (tools the swarm names that were not here)

- **Learned layered puppet / correspondence network (Neural Puppet).** No network was trained. The substitutes are SAM 2 (ONNX, CPU) mask proposals, SIFT + RANSAC registration between drawings, hand-placed split lines and polygons, and hand-keyed mesh deformation. The motion is keyframed from the voice cues, not learned.
- **Differentiable renderer.** None. The registration residual stands in as a measured check.
- **Remotion.** The kit's canvas renderer (`render.mjs`) is used. Cues come from the voice envelope in `phrases()`, so a re-voiced line moves the actions with it.
- **GrabCut / alpha matting.** Not needed: SAM 2 masks with a 1.6 px feather. No hair, smoke or glow edges were cut.
- **Inpainting.** OpenCV Telea and a push-pull pyramid fill, not a generative model.

## Evidence

- **watched**: from the final `round.mp4`: the 24-frame sheet (`sheet.jpg`) and dense sheets over 30.5–34.5 s (the busiest four seconds) and 0–2.5 s.
- **watched**: dense sheets 0–3 s and 24.4–28.4 s from the render just before the final one. It differs only in the opening camera push and breathing amplitude.
- **watched**: full-size stills rendered from the scene while working, at 0, 9.5, 10.6, 13.8, 17.5, 19, 26.8, 27.6, 30, 31.3, 31.6, 31.95, 32, 33, 33.1, 34.8, 35, 35.6, 38, 38.3, 40, 40.5, 42.5, 46.2 and 46.3 s. Some were rendered before the last asset fixes listed above.
- **watched**: subtitles readable over the whole round. Pins, tags and layer labels sit above y≈590. The things under the subtitle band in wide shots are the dancer's feet, the lower legs of the bare mannequin and part of the uncertainty hatch on the legs.
- **watched**: every line of the script is spoken and subtitled (4 lines). Each layer action lands on its word, as listed in the table above.
- **measured**: 1112 frames (ffprobe count), 1280×720, 24/1. Audio mean −24.4 dB, max −7.6 dB. `assets/` is 5.7 MB.
- **measured**: `test_layers.mjs`, 11/11 PASS (order, timing, one-at-a-time, registration).
- **rendered, not watched**: frames between the sampled ones at normal speed. I did not play the mp4 in real time with sound, so the audio/picture sync is checked only through frames at cue times.
- **not done**:
  - Independent critique (it comes after this file).
  - The mobile operator page from the swarm's deliverable contract.
  - Out-of-distribution tests on other characters.
  - A rigid-rig-plus-swaps baseline clip as its own render. The arm is that baseline in use, but no comparison clip was made.
  - Purposeful sound effects: the delivery is the voice track only.

## Gaps I know about

- No learned model of the puppet. The layers and deformations are cut and keyed. "Learned" in the swarm's title is met only by SAM 2's mask proposals.
- The costume peel bends the whole dancer like rubber rather than lifting cloth. It reads as violent but not as fabric.
- Things that were never drawn, and are inferred:
  - The dancer's lower right drape (under the title in p1, under a close-up in p5): mirrored and darkened, conf 0.2.
  - The hair under the crown: a hand-placed dark cap, conf 0.25.
  - The bedrock body under the veil: hand-authored outlines, conf 0.3.
  - The Architect's tunic strip under his name label.
  Only the hair and the bedrock are flagged on screen. The drape patch and the tunic are not.
- The plate behind the figures is a blurred fill. Where the Anatomist leans, a slightly darker, hard-edged band of that fill shows beside his coat. A thin dark fringe of chair drape shows at the right edge of the chair.
- The Architect is silent and almost still for the whole round (breathing only). His finger stays on the head, which is staging, not acting.
- No sound design beyond the voice.
- Rebuilding the assets needs the masks stage first (`build_layers.py masks layers`), because the SAM masks lived in tmp/, which was deleted before saving.

## Repair

This section was added after the independent critique (`CRITIC.md`, `critic.json`, verdict **repair**). Where it disagrees with the sections above, it supersedes them.

### What the critic found

- **Largest gap.** The Cultural layer was not a layer of the dancer. At 31.8–32.5 s the Anatomist pulled the whole dancer (face, hair, arms, bare feet and costume) off the chair as one cut-out and threw her on the heap. A blank white mannequin was already sitting underneath. From then on the dancer existed twice. The SOCIETY and PSYCHOLOGY veils appeared only on the mannequin and had never been seen on her.
- **Smaller defects.**
  - A dark rectangular band left of the Anatomist.
  - Broken vertical bars on the chair's right edge.
  - A grey rectangular seam across the mannequin's lap at 37–46 s.
  - A loose fragment of batik lap, wrist and bangles floating in the exploded diagram.
- **Repair condition.**
  - From 31.5 to 38.0 s the seated figure keeps her own face and head.
  - Cultural, social and psychological come off that same body, in order.
  - After 31.8 s no second figure with her face appears anywhere in frame.
  - The social and psychological layers are visible on her before they are removed.
  - The band, the bars and the seam are gone.

### The cause

The fault was in the decomposition, not the animation. In `build_layers.py`, the `layers` stage cut L3 CULTURAL as the dancer's whole SAM silhouette (`cult = body & (1 - head) | cap`), so face, skin and limbs belonged to the layer that gets peeled. The p2 mannequin was then the only body in L0. Peeling "culture" therefore removed the person and swapped in a different one. No change of timing or mesh in `scene.js` could fix that.

Three of the smaller defects came from cuts the same stage made:

- **Dark band.** The p2 name label "THE ANATOMIST" (page 360–790 × 890–975) was masked out of the plate as a flat fill. It also left a rectangular bite in the Anatomist's silhouette.
- **Lap seam.** The chair under the veil was inferred as a flat grey Telea fill.
- **Chair-edge bars.** Thin shadow strips of p2 between the drapes were kept.

The floating fragment had two sources: the mirrored drape patch under the title, which had mirrored her wrist and bangles too, and small islands of the veil mask.

### What changed

There is a new stage, `split()` in `build_layers.py` (run: `python3 films/onyx/M-15/R1/build_layers.py split`). It reads a snapshot of the `layers` output in `layers_src/`, because the SAM masks and models are not on this machine. It writes `assets/`.

- **The dancer's drawing is re-decomposed.** Inside hand-placed regions (`SKIN_POLYS`: head, near arm, far arm, feet), GrabCut separates skin from cloth. Teal, blue and red-sash colours are excluded, and gold is excluded with `JEWEL_POLYS` and `GOLD_OFF`.
  - **`L0_skin.png` (new).** Her own skin as p1 and p5 draw it: head and face, neck, shoulders, arms, hands and feet. It is part of BIOLOGICAL and never leaves. Inferred parts are flagged in `L0_skin_conf.png` (inferred fraction 0.32):
    - skin under the armlet, armband and bangles, filled along each limb's axis;
    - the hair under the crown, a rounded cap where the page had cut the head flat.
  - **`L3_cultural.png`.** Now cloth and gold only, with no face, hair or skin. The mirrored drape patch is dropped and p2's chair shows there.
- **The bedrock is her body.**
  - The mannequin's own head is removed from `L0_biological(_worn).png` (`MANNEQUIN_HEAD`), and her head sits there.
  - The white body is toned to her skin, keeping lightness and ink.
  - Her near forearm was never drawn because the sash hid it. It is inferred (`NEAR_FOREARM`), hangs from the elbow behind her thigh, and is flagged in the conf map.
- **The seam.** The flat grey under the lap is now a shadow between her thighs, fading to the floor.
- **The bars.** Dark strips at the chair's right edge are removed (zone x 1818–1882).
- **The dark band.** The plate's label hole is refilled with a vertical gradient plus texture from above. The bite in the Anatomist is closed, with the coat tail and trouser continued (inferred).
- **The veils.** Islands under 800 px are dropped from `L1_psychological.png` and `L2_social.png`. The worn veils are re-clipped to the new silhouette.
- **`scene.js`.**
  - A draw order `DRAW` puts `L0_skin` over the veils and under the cloth, as p1 draws her (`STACK`, the removal order, is unchanged).
  - The exploded view keeps her skin with the body.
  - The x-ray lens and the bedrock hatch draw `L0_biological` + `L0_skin`.
  - The BIOLOGICAL thumbnail in the column includes her skin.
- **`test_layers.mjs`.** Three new numeric checks:
  - L0_skin is never removed;
  - no face pixels are in the peeled CULTURAL layer (measured 0.0 of the face box);
  - her face is carried by L0_skin (0.91 of the face box).

  All 14 checks pass (`test_result.json`).
- **Unchanged.** Timing, cues, camera, the peel mechanics and the strengths the critic listed:
  - the calipers taking the crown on the narrator's line;
  - the panel striking CULTURAL, SOCIAL and PSYCHOLOGICAL in spoken order;
  - the hatch and the "LOW CONFIDENCE → FLAG FOR HUMAN CORRECTION" tag;
  - the lens reveal;
  - subtitles, and the first and last frames.

### What I saw afterwards

Re-rendered `round.mp4`: 1112 frames (ffprobe count), 1280×720, 24 fps, H.264 + AAC. Voice mean −24.4 dB, max −7.6 dB. `assets/` is 6.4 MB.

**watched** (frames of the final render: a 24-frame sheet `sheet.jpg`, a dense 24-frame sheet over 30.5–38.5 s, and full-size frames at 2.0, 14.5, 32.2, 32.5, 37.5 and 46.29 s, with zooms on the defect areas):

- **31.5–38.0 s.** The seated figure is her throughout, with her face, her bare head after the crown, her arms and feet.
  - **32.0–32.4.** The costume alone is dragged up and off, headless and armless.
  - **32.6–33.7.** The SOCIETY and PSYCHOLOGY veils lie on her body, under her arms, with her head above them. Then the SOCIETY veil comes off.
  - **34.6–35.6.** The PSYCHOLOGY veil comes off.
  - **36 s on.** Her skin-toned bedrock body.
- **Heap.** The crown, an empty costume and two veils. No face appears anywhere after 31.8 s, including the final frame.
- **Defect areas.**
  - Left of the Anatomist at 2.0 and 14.5 s there is no dark rectangle, only the blurred background.
  - At the chair's right edge there are no broken bars, only one hanging drape and the dark gap behind the chair.
  - At the lap from 37.5 to 46.3 s there is no grey seam, only a shadow between her thighs.
  - In the exploded view at 12.5 s, the costume flies out without her. The batik and wrist fragment is gone.
- **Lens.** On "naked reasoner" the lens now shows her bare head (no crown) inside the ring.

**Still visible** (perceptually judged by me, not by a critic):

- The inferred skin under the armband and bangles reads as slightly flatter patches.
- The inferred near forearm is a plain shape.
- The bedrock torso under the veil is flat, hand-authored colour, flagged by the hatch.
- There is a straight hairline at the top of her forehead.
- The closed bite in the Anatomist's trousers is a flat, vertically streaked patch.
- The costume still bends toward his hand as a mesh while it is pulled.

**rendered, not watched:** frames between those sampled. I did not play the file in real time.

**Updated gaps.** These replace the corresponding lines in "Gaps I know about":

- The costume peel bends the cloth, no longer the dancer.
- The mirrored drape is gone.
- The plate band and the chair fringe are gone.
- New inferred regions are flagged in `L0_skin_conf.png` and `L0_biological_conf.png`: skin under gold, the rounded hair cap, the near forearm, and the Anatomist's trouser patch (the last not flagged on screen).

This repair has not been independently re-reviewed.
