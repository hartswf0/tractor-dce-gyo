# M-45 R1 "Denial" — run record

Swarm: SCION 65 Five — Parallel Lives, Unequal Details (prompt SHA-1 38898fc07047c3f90067cd372a4964c2d23ae5ad), with SCION 17
South Park — Repeatable Graphic Grammar as support. Mode: make (no figure pages exist for this film; everything is drawn in code).
One agent played the producer, parallel-structure editor and sound/transcript roles in turn. No independent critic has reviewed this
yet; acceptance is pending.

## Thesis and protected invariants

Thesis: five Grievers share one structure (a seat in the circle, a ledger slot, a gaze, a statement), and Denial's slot is the
one whose eyes refuse the rack: the head-shake loops and the eyes stay away while everything around him, down to the parrot on
his own shirt, looks at the machine.

How SCION 65's theorem was scaled to one 14.8 s round of a staged, scripted film: the "five participants" are the five Grievers of
the script, not documentary people. This round fills slot 1 of 5. The other four are present only as posture silhouettes, so the
shared structure is visible without spending their details (those belong to R2–R5).

Invariants I held to:
- Denial's identity and detail come only from the script's narrator ("t-shirt that says Stochastic Parrot", "refuses to look at
  the server") and his own two lines. Nothing about his private feeling is asserted; he acts the words.
- He has one uninterrupted action: the head-shake starts on "not" (7.33 s) and never stops or is cut away from until the last frame.
  His eyes never point toward the rack in any frame from 5.0 s on.
- The four others keep their own posture (picket sign, sheet of paper, head in hands, upright) and their own gaze: three look at the
  rack (cool eye glints), one looks at the floor. Their names and words are not shown.
- Speech, subtitles and the ledger agree: every ledger word is a word he says, appearing when he says it.
- The voices are synthetic (Kokoro-82M). Nothing on screen is presented as documentary.

## What is on screen and why

| time | shot | what happens | on which words |
|---|---|---|---|
| 0.00–1.88 | A wide | The circle: five chairs on a rug around a glowing rack, four silhouettes rim-lit by it, Denial in colour. A spotlight finds him and a "1/5 DENIAL" tag pops over his head; slow push toward him. | "First is Denial." (0.50) |
| 1.88–5.02 | B close | Hard cut on the pause. He looks down at his shirt with a smug smile and tugs the hem flat; STOCHASTIC and PARROT each pop on their word, the parrot print with it. The ledger card slides in: 1/5 DENIAL, five slots, WEARS. | "Stochastic" (2.88), "Parrot" (3.67) |
| 5.02–13.21 | C two-shot | Hard cut on the pause: rack at left, Denial at right, Anger's silhouette behind him with its eyes on the rack. His head snaps away, chin up, brows down; the rack swells and throws a wedge of cool light across the floor toward him; he leans away. LOOKS fills in. | "He refuses to look at the server." (5.04), "server" (6.12) |
| | | Palm up toward the rack without looking; the head-shake loop starts (2.2 shakes a second, held on twos). | "It's not real." (7.21), "not" (7.33) |
| | | The rack's LED matrix stands up into an amber histogram (bell curve), column by column. | "statistics" (8.45–9.3) |
| | | The rack's display types "glorified" and offers "autocomplete" in ghost text about 0.4 s before he says it, then confirms it; his other hand rolls, yada yada. | "glorified autocomplete" (9.46–11.0) |
| | | Both hands pat his own chest. | "doesn't have a body" (11.25–12.42) |
| | | Finger to the temple, tapped. | "can't think" (12.83) |
| 13.21–14.83 | D two-shot, closer | Hard cut on the sentence. Jazz hands, still shaking, still looking away. The display offers "trick" in ghost before he says it. On "parlor" the parrot print on his shirt turns its head toward the rack and takes the same cool eye glint the silhouettes have. Held to the last frame. | "parlor" (13.46), "trick" (13.83) |

The ledger card (bottom left, above the subtitle band) is the same card every Griever would get: WEARS / LOOKS / SAYS. SAYS
accumulates his own words as he says them (the newest in his colour): not real · statistics · autocomplete · no body · parlor trick.

The ending is meant to change how the slogan reads: at 3.7 s "Stochastic Parrot" is his label for the machine; at 13.6 s the parrot
is the one thing on him that looks at it, while the machine finishes his sentences for him.

## SCION 65 primitives in scene.js

- Participant names and self-descriptions: `STAGES` (n, name, pronoun, seat angle, detail, gaze), filled only from the narrator's lines.
- Parallel situation identifiers: the ledger fields WEARS / LOOKS / SAYS drawn by `ledger()`, the same for all five slots.
- Individual action sequences and durations: `denialPose()` (each action an interval on a cue) and `shakeLoop()` (his uninterrupted
  action, quantised to 12 poses a second).
- Speech transcripts with provenance: `CUES` ([script line index, offset]) resolved in `setup()` against seg.json through
  `api.lineAt()`; `TRANSCRIPT` ties each ledger word to its line and cue. Translation does not apply (English only); the voices are
  synthetic.
- Location and relationship context: `FLOOR`, `seat()`, `RACK`; draw order is by depth in `draw()`; `silhouette()` sets each
  other Griever's gaze (eye glints toward the rack, or none).
- Crosscut relation and representational-scope note: `SCOPE` (what this round may and may not say about the other four).
- SCION 17 grammar: flat shapes and thick outlines in `denial()`, `chair()`, `limb()`, `hand()`, `parrotPrint()`; faces turned by
  sliding features; four fixed set-ups with hard cuts in `shot()`.
- Base crew: SCION 47 (mouth from `api.env('DENIAL')`, gestures on word cues, silences kept: he is still in the 6.71–7.21 s pause);
  SCION 45 (depth-sorted draw order, contact shadows under every chair). SCION 30/29/31 (masks, cut-outs, matting) and SCION 54
  (page provenance) had nothing to act on: there are no pages and no cut-outs in this round.

## Hard proof passage

Before the full round I rendered 7.0–10.0 s alone (`--from 7 --to 10`) and read a 24-frame sheet of it. It showed the defining
operation working: the palm rises on "not", the face slides left and right on the loop while the pupils stay pinned to the far side,
and the rack's histogram stands up on "statistics". It also showed a defect: the rolling "yada" hand folded across his chest and
hid the slogan. I moved the roll outward, then found the same cause (the IK picking the inward elbow) hiding STOCHASTIC behind the
sleeves in shot B, and changed `limb()` to always take the elbow solution that sits outward and low.

Other repairs after looking at stills: the torso widened and the slogan set smaller so the sleeves do not cover it; two silhouettes
that stood on top of each other in the wide moved to new seats; the last shot re-framed so the rack and its display are in frame
when the parrot turns.

## Sources

- Script and timing: `films/onyx/M-45/script.json` and this folder's `seg.json` (lines 2, 3, 5; line 4 is a skipped narrator tag).
- Voice: `voice.wav`, synthetic (Kokoro-82M), unchanged.
- Fonts: Inter, Merriweather, JetBrains Mono from `tools/onyx/fonts/`.
- No archive clips, no images, no pages. `assets/` is not needed: the scene loads no files.

## Substitutions

- Remotion (SCION 27): not installed; the scene is a pure function of t rendered by `tools/onyx/render.mjs`, cues are data in `CUES`.
- Sound design: none added. The round carries the voice track only, as rendered by the stated command; the rack's hum the script
  mentions is not heard.
- SCION 65's documentary participants: replaced by the script's five staged figures; no consent or testimony is implied.

## Evidence

- watched: 24-frame sheet of the final render (`sheet.jpg`) and a dense 24-frame sheet over 9.4–13.4 s, the busiest stretch.
- watched: full-resolution stills at 0, 3.0, 9.8, 11.7, 12.9, 13.3, 13.6, 13.9 and 14.79 s, and a crop of the parrot before and after
  it turns. Some of these were rendered before the last framing change; the final sheets were checked after it.
- watched: subtitles are readable and sit below y≈590; only legs and chair are behind them. The ledger card stays above them.
- watched: palm on "not", histogram on "statistics", ghost "autocomplete" before the word, pats on "body", temple on "think", jazz
  hands and parrot turn on "parlor", ghost "trick" before "trick".
- watched: every spoken line (2, 3, 5) is on screen as a subtitle; no stretch longer than about 3 s without a meaningful change.
- watched: the first frame (wide circle, no subtitle) and the last frame (two-shot, no subtitle) are complete images.
- measured: round.mp4 is 1280×720, 24 fps, 356 frames, 14.833 s; audio mean -24.8 dB, peak -6.4 dB.
- rendered, not watched: playback at normal speed with sound (I can read frames, not play video).
- not done: independent critic; the alternative sequence with longer individual passages (SCION 65 §8), out of scope for one round.

## Gaps I know about

- No sound design: the room tone, the rack's hum and its swell on "server" exist only in the picture.
- The four silhouettes are small and dark in the wide shot; Bargaining's paper is barely visible and Depression's head-in-hands
  reads more as a hunched shape than as hands.
- Word cues are read off the loudness envelope, not a forced alignment; they can be a frame or two off.
- The house subtitle splits the last line by length, so "It doesn't have a body…" appears about 0.3 s before he starts it.
- The parrot's turn is small in frame (about 60 px); a viewer looking at his face could miss it.
- The film's theorem is about five; this round only shows one revealed participant. Whether the parallel structure holds depends on
  R2–R5 using the same seat, ledger card and gaze grammar.
