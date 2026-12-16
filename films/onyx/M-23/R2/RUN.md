# M-23 R2 "The Zande boy's toe": run record

Lead swarm: SCION 65 Five — Parallel Lives, Unequal Details (prompt SHA-1 38898fc07047c3f90067cd372a4964c2d23ae5ad). Support: SCION 93 What Is Neorealism? — Counterfactual Cuts from Shared Material. Treatment: cut. Output: `round.mp4`, 1280×720, 24 fps, 1206 frames, 50.25 s, H.264 with the synthetic voice track (Kokoro-82M; all three voices are synthetic).

## Thesis and protected invariants

**Thesis.** One stubbed toe exists once, as a single master take. It is told twice at exactly equal length (6.50 s each): first as the Anthropologist tells it (witchcraft) and then as the Plain Man tells it (carelessness). Both tellings use the same frames of the take. What changes is where each telling spends its seconds and what it draws on top of them. The two accounts share the event without becoming the same account.

How SCION 65's theorem maps onto this round. The proof the prompt asks for (five consenting participants filmed for 100–120 s) is outside this round's scope and material, and Part C of the brief wins on scope. This round has two tellers and one shared action. The "parallel lives" are two accounts of the same 6.5 seconds. The shared gesture is the toe meeting the root. The exception the prompt asks for is the Zande account: it does not deny the stump. It answers a different question ("why this stump, why now"), and its why-section gets the longest share of its telling (3.35 s, against 1.50 s in the Plain Man's).

Protected invariants I set and kept:
1. **One take, never altered by a telling.** `boyPose(m)` in `tellings.js` is the only source of the boy's motion. Both edit lists index into it. Neither telling edits the take.
2. **Equal length.** Both tellings total 6.50 s. `audit()` in `tellings.js` checks this (`node -e "import('./tellings.js').then(m=>console.log(JSON.stringify(m.audit())))"` gives `equal: true`, and both tellings show the contact frame).
3. **The boy is not made to testify.** The script never gives the Zande boy a voice. His "Witchcraft!" reaches us only as the Anthropologist quotes it, in English. The page's own balloon "WITCHCRAFT! MALICE!" is shown only inside the Anthropologist's telling, and the strip labels that telling as his ("1 · THE ANTHROPOLOGIST'S TELLING"). No original-language speech exists, and none is invented. Translation status: a quotation inside a synthetic English line, not testimony (`PARTICIPANTS` in `tellings.js`).
4. **Identities come from the script and the page labels, never from appearance.** The two speakers are named by page 2's own lettering and by the script. Each keeps its house colour (`api.colour`) in tags and on the strip.
5. **No sacred or quoted words under someone else's act.** Each balloon is shown only inside its own teller's telling.

## What is on screen, and why

| time (s) | page | what moves | the words it answers |
|---|---|---|---|
| 0.0–6.5 | 2 | Opening image: the cloud, both men under their umbrellas, and a type card where the page's balloon was ("Round 2 of 6 · The Zande boy's toe · One stubbed toe, told twice."). The Plain Man darkens. The Anthropologist steps forward and his figure brightens. The card types "Cultural Interpretivism", then "after Geertz". | "The other figure is The Anthropologist (… after Geertz)." |
| 6.5–13.4 | 3 | A close-up on the spectacled figure, with a glint crossing both lenses. The camera pans down to the notebook. "Zande", the next line and the "hermaphrodites" line get ink underlines. | "He wears spectacles and carries a notebook … Zande witches and Navaho hermaphrodites." |
| 13.4–20.6 | 2 | Rain thickens from the cloud and stops on both umbrellas, with splashes. The COMMON SENSE umbrella figure glows, then the CULTURE one. The card reads: "COMMON SENSE" / ~~raw truth~~ / "a cultural story" / "to keep the chaos at bay". | "He believes that 'Common Sense' is not a raw truth, but a cultural story …" |
| 20.7–28.3 | 2 | The Anthropologist turns to the Plain Man, his jaw driven by his voice envelope. The camera pushes into the Plain Man's face and spectacles fade onto it (tag "GLASSES HE CANNOT FEEL"). The camera pulls back, the rain gets heavier, and the Plain Man turns to go (tag "COMMON SENSE: RAIN WETS → COME INSIDE"). | "You think you are seeing reality neat. But you are wearing glasses you cannot feel. You say, 'Rain wets, come inside.'" |
| 28.3–34.8 | 3 | **Telling 1, the Anthropologist's (witchcraft), 6.50 s.** Approach 1.85 s (wide), toe 1.30 s (the boy close, impact star on the contact frame, pain strokes, "WITCHCRAFT! MALICE!" balloon), why 3.35 s (the stump's flank, the glyph wall flaring, "BLIND? NO.", then a dotted sight line from his eyes to the stump: "HE SEES THE STUMP"). | "But the Zande boy who stubs his toe says, 'Witchcraft!' Is he blind? No. He sees the stump." |
| 34.8–40.5 | 3 | The sight line holds into the next sentence. "HIS COMMON SENSE": the glyph wall breathes behind him. "STUMPS DON'T HURT PEOPLE…": the camera moves to the stump. "…UNLESS THERE IS MALICE": red threads run from the wall to the stump's flank. | "But his common sense tells him that stumps don't hurt people unless there is malice involved." |
| 40.5–42.8 | 3 | A close-up on the Plain Man (page 3). He tosses his head with a quick shake, and puff strokes come from his mouth. | "The Plain Man scoffs." |
| 42.8–49.3 | 3 | **Telling 2, the Plain Man's (carelessness), the same 6.50 s, the same take.** Approach 2.60 s (wide). On "Witchcraft is nonsense" the glyph wall is wiped down to plain bark and the boy's glowing eyes become ordinary eyes (repair, see below); a sight line from his eyes upward: "NOT LOOKING AT THE GROUND". Toe 2.40 s (the boy's face close, the same impact frame; his eyes drop to his foot; no runes, no glow, no balloon because the Plain Man is off frame). Why 1.50 s (wide): "IT'S JUST A STUMP. OBVIOUS." pops with its tail on the Plain Man's hat. On "strip away the nonsense" the page drains to grey, but the figures keep their colour. | "Witchcraft is nonsense. It's superstition. Common sense is what's left when you strip away the nonsense." |
| 49.3–50.25 | 3 | The closing image: the grey clearing with plain bark where the glyph wall was, the boy with ordinary eyes, the Plain Man's balloon on him, both edit lists full on the strip, "CAUSE: HE WASN'T LOOKING → A FOOL". | (silence) |

From 28.3 s on, a strip at the top shows both edit lists on the same 6.50 s scale, each segment labelled with its length. Telling 1 reads approach 1.85 / toe 1.30 / why: malice 3.35. Telling 2 reads approach 2.60 / toe 2.40 / why: careless 1.50. With the sound off, the viewer can see the same seconds being redistributed (the SCION 93 idea). It also makes the equal length visible.

## Native primitives in code

- **Participant records** (names, self-description from the script, source page, voice and translation status): `PARTICIPANTS` in `tellings.js`.
- **Parallel situation identifier**: `SITUATION` (`TOE-1`) in `tellings.js`.
- **Individual action sequence and duration**: `boyPose(m)` (the master take: walk, contact at `CONTACT_M` = 2.6, lurch, hops, settling, standing) in `tellings.js`.
- **Comparable passages (edit lists)**: `TELLINGS.Z` and `TELLINGS.P`, `FRAMES`, `at(T, T0, t)`, and the invariant check `audit()` in `tellings.js`. In `scene.js`: `telling()` draws one telling (framing, the shared take, that teller's own account layer) and `strip()` draws the editorial ledger.
- **Speech and timing**: the voice is the clock. In `setup()`, the voice envelope's own pauses (3 or more frames under 0.06) split each script line into phrases, and every cue (`CUE`) hangs on a phrase start taken from `seg.json`. There are no typed times. The words inside each phrase are my estimate (see gaps).
- **Location and relationship context**: page 2 for the bench-and-umbrella relation, page 3 for the stump clearing. The relation of each teller to the boy is shown by tags in the teller's colour.
- **Crosscut relation and representational-scope notes**: the balloons are confined to their own telling (`telling()`), and the scope notes are in `PARTICIPANTS['THE ZANDE BOY']`.
- **Puppetry**: `fig()` (a cut placed in page pixels, with pivot, rotation, a voice-driven jaw and a glow), `cam()`/`plate()` (page-pixel cameras), `world3()` (the page-3 stage with occlusion order: plate, glyph layers, threads, Plain Man, boy), `rain()`/`canopy()` (drops that stop on both umbrellas), `specs()`, `lensGlint()`, `underline()`, `burst()`, `stress()`, `balloon()`, `threads()`, `card()`.

## Hard proof passage and what it showed

Before the full round I rendered telling 1 alone (28.2–35.4 s) and read a 24-frame sheet of it. It showed that the contact lands on "stubs his toe" (30.17 s): the impact star appears on the first frame of the close shot. It also showed three problems, which I fixed before the full render:
- The "WITCHCRAFT!" balloon popped at the very end of the toe shot and vanished on the cut. It now carries into the why-shot.
- The sight line "HE SEES THE STUMP" completed only as the telling ended. It now starts on the word and holds into the next sentence.
- The approach movement was too small to read in the wide shot. The approach is now 70 page px, up from 46.

Earlier stills showed four more problems, also fixed:
- A rectangle darkened the Plain Man; it was replaced by a filter on the figure itself.
- The cards were empty while waiting for their words; their content now starts early and is larger.
- The notebook underlines were misplaced; they were recalibrated against a still.
- The spectacles drawn on the Plain Man were offset; they were moved 10 px.

## Sources

- `media/ch23_THE-PLAIN-MAN-vs-THE-ANTHROPOLOGIST/2.png`: cuts `anth2.png`, `plain2.png`, `cloud.png`. `bal2_plateonly.png` is the page's balloon, cut only so it could be painted out. Plate: `plate2.jpg`.
- `media/ch23_THE-PLAIN-MAN-vs-THE-ANTHROPOLOGIST/3.png`: cuts `boy.png`, `plain3.png`, `bal_witch.png`, `bal_stump.png`; plate `plate3.jpg`; glyph layer `glyphs.png` (made by `glyphs.py`); after the repair, `boy_plain.png`, `wallbark.png` and `plain.json` (made by `plain.py`; `wallplain.png` is gone).
- Every cut's box, prompts, predicted IoU and page are in `assets/assets.json`. SAM 2 (hiera small, ONNX, CPU) made all the cuts.
- `plates.py` paints several cuts out of one page (Telea inpaint at half resolution).
- No archive clips were used. `forage.py` was not run. Nothing came from outside the project.
- Voices: Kokoro-82M, synthetic.

## Substitutions

- **Remotion (SCION 27)**: not installed. Its role is played by the house `render.mjs` with Chromium canvas, plus the edit lists as data in `tellings.js`, so a re-edit is a data change.
- **Alpha matting (SCION 31)**: not needed. No edge in these cuts is hair, smoke or glow. The SAM masks are feathered by cut.py.
- **A real participant documentary (SCION 65's proof)**: replaced by the chapter's own drawn figures and synthetic voices. They are stated as such and are not presented as testimony.
- **Plate painting**: OpenCV Telea inpainting, not a generative fill. The patches are rough and are kept behind the puppets or under the type card.

## Evidence

- Final round.mp4 is 1206 frames, 1280×720, 24/1 fps, 50.25 s, with mean audio −24.7 dB (ffprobe/volumedetect): **watched** (measured).
- 24-frame sheet of the final render (`sheet.jpg`): **watched**.
- Dense sheet 29.6–33.6 s, the contact, the balloon and the start of the why-shot: **watched** (before the repair; the file `sheet_dense.jpg` now holds the post-repair dense sheet over 42.6–50.25 s, see Repair).
- Dense frames 45.2–50.25 s (telling 2's contact, balloon and stripping, and the last frame) were read from the render just before the final one. The final change only added the balloon to the last 0.95 s, and I read that from stills of the same code at 49.6 and 50.2: **watched** (one render earlier), **rendered, not watched** in the final file.
- Opening frame t=0 is a complete image: **watched** (still).
- Every line of the script is on screen in the house subtitles. No subtitle covers a face or the action, and the action sits above y≈590: **watched** on the sheets.
- Both tellings are 6.50 s, and both include the contact frame: **measured** (`audit()`).
- The contact lands on "stubs his toe", and the balloons on "Witchcraft" and on the Plain Man's line: **watched** on the dense sheets. The exact word times are estimated, see gaps.
- No cut figure shows a halo or stray fragment at sheet scale: **watched** (not checked at full resolution frame by frame).
- No stretch over about 4 s without meaningful change: **watched** on sheets. The longest near-holds are the notebook close (8.4–13.4, carried by the pan and underlines) and the face close in telling 2 (45.9–47.6).
- Independent critique: **not done** (pending; CRITIC_BRIEF.md is for a separate reviewer).

## Gaps I know about

- Word times inside phrases are estimates. Phrase boundaries come from the envelope pauses; positions inside a phrase (for example "stubs" at 64 % of its phrase) are guesses, not forced alignment.
- The Anthropologist has two bodies. He is the hooded spectacled figure on page 2 and the spectacled figure with the notebook on page 3, as the pages draw him. A viewer may not connect them; only the tags and colour do.
- The toe itself is never seen, because the pages show the boy only from the waist up. The contact is shown by the lurch, an impact star beside him and pain strokes.
- The Plain Man's balloon "IT'S JUST A STUMP. OBVIOUS." is page art that he does not speak in this round. It paraphrases his position (and the Anthropologist's "He sees the stump") but is not in the voice track.
- The painted-out patches (`plate2.jpg` balloon area, the hole behind the boy) are smeary. The type card covers the first. The second shows as a thin strip while the boy walks (at most about 35 screen px in the wide shot).
- Telling 1's approach shot is wide and the boy is small in it, so his walk reads weakly.
- The strip's text is small (10.5–12 px mono). It reads at 1280×720, but not on a phone.
- SCION 65's own proof (five people, 100–120 s) and its alternative long-passage sequence were not attempted; that is out of scope for one round.

## Repair

**What the critic found.** Verdict: repair. The largest gap: the two tellings never look different in the picture. The carelessness toe beat (about 44.9–47.9 s) reused the witchcraft close-up unchanged: glowing white eyes, the full neon rune wall, the same starburst. The Plain Man's balloon "IT'S JUST A STUMP. OBVIOUS." floated over that close-up with its tail pointing at nobody, because he was off frame, so it read as the boy speaking. The difference between the tellings came only from labels, the strip and a late grey-out, and that grey-out left a dark blurred oval where the rune wall was, with the boy still glow-eyed at 50.2 s. Smaller: the two designs of each character, soft patches at the top of the forest plate, a thin dark strip along the top edge.

**The cause.** Page 3 paints the Zande account into the picture itself: the glyph wall and the boy's glowing eyes and face marks. In `world3()` I had treated all of page 3 as the shared take, so both tellings drew the page as painted, and the Plain Man's telling inherited the Anthropologist's picture. Only the balloons, tags and strip belonged to a telling. The grey-out was a patch over that, and its layer (`wallplain.png`, a Telea inpaint of the dense glyphs) was a blurred hole. The balloon problem had the same root: it was placed by screen position in the toe shot, not by where its speaker is.

**What changed.**
- `plain.py` (new) separates the witchcraft rendering from the take. `boy_plain.png` is the same boy cut with ordinary eye whites and the glowing face marks inpainted; `plain.json` holds the two eye ellipses in page pixels. `wallbark.png` replaces the glyph wall's oval with bark taken from the plain trunk on the same page (x 700–1040, y 430–1380), feathered at the edge. `wallplain.png` was deleted and is no longer loaded.
- `world3()` takes a new account parameter `plain` (0..1). At 0 it draws the page as painted (the Anthropologist's telling, unchanged). At 1 the glyph glow is off, the wall is bark, and the boy is `boy_plain` with irises drawn by `irises()` inside the eye ellipses, so his gaze can move. The contact (impact star, lurch, pain strokes) stays shared by both tellings: that is the fact both accounts agree on.
- In `telling('P')` the wall is wiped from top to bottom and the eyes cross-fade to ordinary over 42.92–43.92 s, on "Witchcraft is nonsense", in the wide approach shot, where the change can be seen. The boy's gaze in this telling goes up and to the right while he walks (matching "NOT LOOKING AT THE GROUND") and drops to his foot within 0.35 s of the contact.
- The Plain Man's balloon is removed from the toe close-up. `stumpBalloon()` draws it at its own place on page 3, lowered 80 page px so that the tail tip (page 636,554) touches his hat. It appears only in the wide why-shot (from 47.80 s) and in the closing image. The cause tags moved to the top right so the balloon does not cover them.
- The editorial strip's background is now opaque, so the page's caption box no longer shows through as a strip along the top edge.
- Not changed: the Anthropologist's telling, the narration section, the strip's two equal edit lists and every cue time. These are the strengths the critic listed.

**What I saw afterwards** (full re-render, 1206 frames, checked with ffprobe; `sheet.jpg` of the whole round; a dense sheet over 42.6–50.25 s; single frames at 30.2, 43.0, 43.6, 44.3, 45.5, 46.5, 47.0, 47.85, 48.3, 49.0 and 50.2 s): **watched**.
- 30.2 s (witchcraft toe) is the same as before: glowing eyes, rune wall, starburst.
- 43.35 s on: the wall is bark and the boy's eyes are ordinary in the wide shot. 45.3–47.8 s (carelessness toe): the same close-up and the same starburst at contact, but in front of bark, with brown irises that look down at his foot, no runes, no face glow and no balloon.
- 47.85 s (during the pop) and 49.0 s: the balloon's tail touches the Plain Man's hat.
- 50.2 s: plain grey bark where the rune wall was, with no dark oval. The boy's eyes are ordinary. The top edge is clean.
- Still open: the toe itself is still never seen (the page has no feet). The two designs of each character are not bridged. The top of the forest plate still has soft inpainted patches where the balloons were, visible during the two wide approach shots. The bark oval has a soft edge that can read as mist around a trunk.

This repair has not been independently re-reviewed.
