# M-40 R3 “The accidental agreement” · SCION 58 Laughs! — Audible Contagion (support: SCION 96 BLA BLA)

Prompt: `bolas/paeleo/allways/scion/scion-allways.json` id 58, sha1 `62fb8481e3b1ce5880daee9353cc7a898e693d09`, executed from BRIEF.md.
Output: `round.mp4`, 1280×720, 24 fps, 676 frames, 28.17 s, H.264 + AAC voice track (rendered by `tools/onyx/render.mjs`).
Revision: this commit. Critic verdict: **pending**. An independent critic reviews it after this run. This file is the maker's account only.

## Thesis and protected invariants

**Thesis.** At the start, each man has his own loop on his own page. By chance, two of the loops reach the same drawn meeting point in step. When one man stops, the other turns toward the silence. The round keeps two things apart and labels each one. **MONTAGE** means separate pages that the edit puts one after another. **SOURCE** means a page that itself draws people together.

What the round must do: two loops fall into phase by chance, and each man turns because the other paused. In the round, the Doctrine Man stops first, at 10.18 s. The Jovial Man starts to turn 0.22 s later and his laugh breaks off at 10.51 s. The Doctrine Man starts to turn 0.3 s after that break. The cause and the order are in `timing()` in `loops.js` (`stopD → turnJ, stopJ → turnD`) and in `score.json`.

Protected conditions, as this round applies them:
1. A reaction is attributed to another person only where the page itself draws the relation. The meeting of the two waves appears only on page 7, which draws the Jovial Man and the Doctrine Man facing each other with their waves colliding. Page 1 draws two diners laughing together at one table, with a thought balloon that says “A miracle. An agreement.”. The three monads in the opening (pages 2, 3 and 4) are never shown reacting to one another. They come one after another, each tagged “MONTAGE · separate pages”.
2. No laugh is placed over an unrelated identifiable person's difficulty. The Jovial Man's laugh trace only travels toward the Doctrine Man, as page 7 draws it. On page 2 the golden bird flies over the mirrors and above the shouting man's head. I moved its path up from an earlier one that crossed his face.
3. The voices stay recognizable. The only sound is the round's own synthetic voice track (Kokoro-82M), unchanged: no pitch change, no added laughter, no music.

## What is on screen and why (times from the voice, through `timing()`)

| t (s) | page | what moves | why |
|---|---|---|---|
| 0.00–1.25 | p.2 | The IRRITABLE MAN's POWER! balloon pulses at 2.4 Hz. A ring at top right shows that loop. | “amidst the chaos”: separate situation 1 |
| 1.25–2.33 | p.3 | The VIRTUE! balloon swells at 1.55 Hz. A second ring joins. | separate situation 2 |
| 2.33–3.48 | p.4 | The THEREFORE… balloon stutters at 3.1 Hz. Three rings spin over one another while the pictures stay successive. | separate situation 3: the overlap exists only in the score, never in one picture |
| 3.48–5.18 | p.7 left, close | The Jovial Man holds a breath (torso rises, about 0.45 s). On his name his laugh escapes: the HA HA HA balloon pops and an orange pulse train runs from his mouth out of frame. | “The Jovial Man hears…”: the held laugh and the quiet breath before it escapes (SCION 58 proof) |
| 5.18–6.75 | p.7 right, close | The Doctrine Man nods in his own slower rhythm (about 1.1 Hz). A blue zig-zag runs from his hands out of frame. | “…a phrase from the Doctrine Man.” |
| 6.75–12.53 | p.7 whole panel | Both traces now reach the page's own meeting point. Their frequencies drift with noise and the phase error closes (HUD: “phase drift N°” → “IN PHASE” at 9.19). When both pulses arrive together, the meeting point flashes, and the page's own drawn wave fades in. At 10.18 the Doctrine Man stops. At 10.40 the Jovial Man leans toward him, and his laugh and balloon die (10.51). At 10.81 the Doctrine Man leans toward the Jovial Man. At 11.42 (“They listen”) the page's “?” balloon appears. From 12.04 to 12.58 nothing is spoken and nothing pulses: only breathing and a faint glow. | the theorem itself, plus SCION 96 (the turn is caused by the other's pause) |
| 12.53–19.69 | p.1 right panel | On “A miracle.” the thought balloon pops with only its first line. “An agreement.” appears when it is said (13.92). The camera goes down to the table vortex, which pulses on “collision of signals”. Until then the golden bird labelled Naivete is a blurred glimmer. It sharpens and rises, flapping, on “a new idea is born” (17.75–19.35). | the page draws the diners laughing together, so this is the SOURCE kind of shared laughter |
| 19.69–22.00 | p.2 | The mirrors repeat one metronomic POWER! pulse (2 Hz, with darkening in lockstep). The golden bird crosses above them on a noisy path, off the beat. | “not a repetition of the old” |
| 22.00–28.17 | p.8 | The paper bird enters from the left, flies an unsteady path with one swerve (24.48, “the unpredicted”), comes down and lands on the cheese at its own drawn place on “table” (26.54), squashes and settles. The camera pulls back after the last word, uncovering the page caption “Naivete.”. The last frame is page 8 whole, with the bird in place. | “It lands on the table like a bird.” |

House subtitles are on. The p.7 source tag sits just above the subtitle band at bottom left in the whole-panel shot, because at top left it covered the HA balloon.

## Native primitives of SCION 58, and where they live

- **Laugh onset, breath, pulse and recovery segments.** `laughPulse(f)` in `loops.js` divides every loop cycle into `onset · pulse · recovery · breath` and returns that segment and the intensity contour. Every puppet, balloon, trace and ring is driven by it. The Jovial Man's held breath is `T.breath` in `timing()`, drawn by `jovial()` in `scene.js`.
- **Speaker and source-session identifiers.** Each loop made by `makeLoop()` carries `id`, `who` and `page` (POWER/IRRITABLE MAN/p.2, VIRTUE/VAIN MAN/p.3, THEREFORE/LEARNED MAN/p.4, HA/JOVIAL MAN/p.7, DOCTRINE/DOCTRINE MAN/p.7). `TAGS` and `tag()` in `scene.js` print the page and the relation kind on screen. Every cut keeps its page and box in `assets/assets.json`.
- **Visible reaction relationships within each source.** `TAGS` marks each shot SOURCE (page 7 and page 1 draw the people together; page 8 draws the bird on the table) or MONTAGE (pages 2, 3 and 4, and p.2 again). Reactions (`turnJ`, `turnD`, the “?”) occur only inside the page 7 panel.
- **Audio overlap windows and gain envelopes.** `makeLoop({gain})` holds each loop's gain envelope. `overlapAt(L, t)` gives the overlap window at the meeting point: the product of the two pulses arriving after `TAU` = 0.42 s of travel. `flash()` draws that window, and `score()` lists every overlap window.
- **Consent and contextual-use records.** All figures are the project's own drawn pages, and the voices are synthetic. `assets/assets.json` records the page and the SAM 2 prompts for each cut. `context.jpg` is the original-context review sheet: every page used, whole, with the cut boxes drawn on it.
- **Intensity contour with resting intervals.** `voicedRuns(env)` divides the real voice into sentences and rests. Every cue comes from it, including the protected rest `T.rest` (12.04–12.58). `ringHUD()` shows each loop's phase and pulse, the drift, the lock and the stop.
- **Audio-event score.** `score.mjs` runs the same `loops.js` and writes `score.json`: onsets per loop, overlap windows, lock, stops, turns with their cause, rests and voice runs.

## Hard proof passage and what it showed

I built the p.7 passage (3.48–12.53 s) first: two loops, drift, lock, stop, turn, listen. Then I looked at stills and at exact-frame sheets of 9.6–12.5 s. Findings and repairs:
- In the first build, the HA balloon and the miracle balloon were still printed on their plates. Each showed before its pop and stayed after its fade. Repair: both balloons are painted out of the plates (`make_plate7.py`, `make_plate1.py`).
- During its pop, the miracle balloon's hidden second line bled through, because both layers were translucent. Repair: a pre-made one-line balloon (`A.miracle_one` in `setup`), crossfaded to the full balloon.
- The turns were too small to read at sheet size. Repair: Jovial lean 0.055 → 0.075 rad plus 42 px; Doctrine 0.05 → 0.065 rad plus 38 px. I watched both turns in frames 10.4–11.9.
- The “?” balloon sat in the subtitle band. Repair: it is raised 120 page px.
- Plate 8 showed a beige smear, and then a lump, where the bird had been. Repair: `make_plate8.py` fills the air part from blurred background. It fills the cheese part with real cheese texture copied 330 px to the left, rims aligned and colour-matched. A faint light seam remains on the rim (see gaps).
- In p.3 the camera cut through the page's title. In p.1 it showed the gutter. In p.8 the page caption sat under the subtitles. Each was reframed: p.8 stays close during the flight, then pulls out after the last word.

The measured check, `score.json`: HA and DOCTRINE onsets coincide from 8.74 s (lock 9.19 s). Before that, overlap windows are brief and scattered (4.92, 5.83, 6.71, 7.63 s).

## Sources

- Figure pages `media/ch40_THE-MONAD-vs-THE-CACOPHONY/` p.1, 2, 3, 4, 7, 8 (the project's own). The cuts are listed in `assets/assets.json`.
- Voice: `voice.wav`, synthetic (Kokoro-82M), unchanged.
- No archive clips. `forage.py` was not used.

## Substitutions for tools that were not here

- Remotion → `scene.js` + `tools/onyx/render.mjs` (Playwright canvas plus ffmpeg).
- SAM 2 masks and GrabCut → `tools/onyx/cut.py` (SAM 2 hiera-small ONNX on the CPU). Alpha matting was not needed: there is no hair or smoke edge.
- Occlusion compositing → explicit draw order, and a soft contact shadow under the landing bird (`shotLand`).
- Inpainted plates → cv2 TELEA (`make_plate7.py`, `make_plate1.py`), plus a two-pass air/cheese fill for page 8 (`make_plate8.py`).
- An audio-event score tool and audio editing → `loops.js` / `score.mjs`. The loops are **drawn, not heard**. No laughter recordings were supplied, and the brief allows nothing from outside, so the acoustic chain is a picture of sound over the voice track.

## Evidence

- **watched**: 24 evenly spaced exact frames of the final render (0–28.1 s); `sheet.jpg` (kit sheet); a dense kit sheet over 8.6–12.6 s (the busiest four seconds); exact-frame sheets over 0–4.2, 9.6–12.5, 9.9–12.6 and 17–28.2 s, the last three from builds before the final plate and framing tweaks. Seen in them: every subtitle readable, with no face, hand or prop that matters behind it; the action on its word (breath then laugh on “Jovial Man”, the cut on “phrase”, IN PHASE during “aligns their frequencies”, the stops on “They stop shouting”, the “?” on “They listen”, the balloon lines on the whisper, the bird rising on “born”, landing on “table”); a complete first and last image; no cut-figure halo or hole I could see at sheet size.
- **watched**: `ffprobe` gives 676 video frames at 24 fps and an AAC track of 28.166 s. volumedetect gives mean −24.7 dB and max −5.3 dB (no clipping: the voice track is unchanged).
- **watched (measured)**: `score.json` onsets, lock, stop and turn order.
- **rendered, not watched**: playback at normal speed with sound. I only looked at frames.
- **not done**: the voices-only vs music comparison. The round is voices-only: no music was made, so the music branch was never tested. **not done**: an independent critic (pending). **not done**: a separate original-context *video* reel. `context.jpg` is a still sheet instead.

## Gaps I know about

- `tools/onyx/sheet.py` stamps times that run ahead of the frames it shows: its 11.736 s tile shows the frame from about 12.6 s. I judged timing from exact-frame extracts (`select=eq(n,N)`), not from the kit sheet's labels.
- The acoustic chain is visual. No real laughter is heard, so “sound design with breath and pauses” exists only as drawn pulses and the voice's own rests.
- The Jovial Man is drawn mid-laugh, so his face still laughs after his laugh “stops”. The stop reads through the trace, the balloon and the ring, not through his face.
- The plate patches show when the puppets lean. There is a soft smear beside the “?” balloon before it appears (6.75–11.4 s), a soft glow where the golden bird was painted out on p.1 (12.5–17.7 s), and a faint light seam on the cheese rim on p.8 before the bird lands.
- The golden bird of p.1 and the paper bird of p.8 are two drawings of Naivete from two pages. The change between them happens at the p.2 → p.8 cut, without a transformation on screen.
- The HUD rings and source tags are small (11–13 px mono). They carry the MONTAGE/SOURCE distinction but may be missed on a small screen.

## Repair

This section supersedes anything above that disagrees with it: the “?” balloon, the old turn times, the p.1 framing, and the gap that the Jovial Man's face keeps laughing.

**What the critic found** (`CRITIC.md`, `critic.json`, verdict **repair**). The round's one required event, “each man turns because the other paused”, never happens on screen. Under “They stop shouting. They listen.” (10.6–12.5 s) the dial says STOPPED and the waves go straight. But the Jovial Man keeps the same wide-open laugh, neither head turns, and a “?” balloon stands in for the reaction. Next, about 6 s of the p.1 banquet panel (12.6–18.4 s) shows no movement apart from a slow fade, and a grey page-edge strip runs down the right of the frame. The repair condition: in a 24-frame sheet over 10.5–12.6 s, (1) the Jovial Man's mouth closes, (2) at least 6 frames later one man's head or shoulders turn toward the other, and (3) the other man turns after him, with no “?” balloon doing the job. Also, no 4-s window between 12.6 and 19.6 s may pass without a figure or prop moving, and the page-edge strip must go.

**The cause.** On page 7 each man was a single rigid cut-out, and the page draws the Jovial Man mid-laugh. A stop therefore had no way to reach a face. The only possible “turn” was the whole figure rotating about its feet by about 4°, which looks like nothing at sheet size. The “?” balloon was put in to cover for a rig that could not act. On page 1 the same thing happened: nothing on the page was a puppet except the balloon and the bird. The camera also sat at zoom 2.0, wider than the right panel (page x 1457–2800), so its clamp put the frame's right edge on the grey page margin.

**What changed.**
- *A head layer for each man* (`setup()` and `rig()` in `scene.js`). Each cut-out is split along its own collar line (`CUT_J`, `CUT_D`, page px). The body loses everything above the line. The head keeps everything above it plus a 60-px tongue below, and it is drawn *behind* the body, so the collar hides the neck whatever the head does. `rig()` applies the body transform about the feet and then the head transform about the neck.
- *A closed mouth* (`make_shut.py` → `assets/jovial_shut.png`, 270×290 page px). The open mouth (cavity, teeth and tongue, found by colour) is filled with the page's own chin texture. The chin is lifted 26 px and a closed, still-smiling lip line is inked on. This is a hand-made edit of the page, not a drawing from it, and `assets.json` says so. `jovial()` crossfades it in over 0.2 s when his laugh breaks off.
- *Timing* (`timing()` in `loops.js`, written to `score.json`). The causal chain is now stopD 10.18 (the Doctrine Man's nod stops) → stopJ 10.58, with the mouth shut by 10.78 (his laugh breaks off because the other paused) → turnJ 11.03–11.58 (his head comes forward and down toward the Doctrine Man by 0.23 rad, and his body leans 0.06 rad) → turnD 11.58–12.18 (the Doctrine Man's head rolls 0.22 rad and yaws (x-scale 0.9) toward him, and his shoulders follow by 0.05 rad, because the laugh paused). Then comes the rest from 12.04 to 12.58 s, with both men looking at each other.
- *The “?” balloon is gone.* Its hole on the plate showed TELEA streaks, so `make_plate7.py` now refills it as a smooth membrane with the wall's own print grain and carries the panel divider through along its slope.
- *Trace*. `trace()` now draws only sound that was actually emitted, so a stopped laugh's line leaves his shut mouth instead of staying attached to it.
- *Page 1*. The two diners whom the page draws laughing together get head cut-outs (`cut.py`, SAM 2: `assets/diner_bald.png`, `assets/diner_grey.png`). Their heads are painted out of a new full-resolution right-panel plate (`make_plate1.py` → `plate1.jpg`, page x 1440–2881). `diners()` gives them two laugh loops of their own (2.5 and 1.9 Hz). The loops recover after the whisper, and both heads lift toward the bird on “born”. Because the page draws this relation, it is SOURCE shared laughter, not montage. The camera is clamped to the panel (`cam(…, B)` with bounds 1465–2770 × 45–1565, zoom 2.26–2.30), so neither the gutter nor the page edge enters the frame.
- *Tags*: each SOURCE/MONTAGE tag now fades out after 3.4 s, leaving the picture to the figures (the critic's note on burned-in captions).

**What I saw afterwards** (re-rendered `round.mp4`: 676 frames, 1280×720, 24 fps; volumedetect mean −24.7 dB, max −5.3 dB, unchanged).
- **watched**: an exact-frame 24-frame sheet over 10.5–12.6 s (frames 252–302). Frames 252–256: open laugh. Frame 259 (10.79 s): mouth closed, and the HA balloon is fading. Frames 265–278 (11.04–11.58 s): his head comes forward toward the Doctrine Man, at least 6 frames after the shut. Frames 280–291 (11.67–12.13 s): the Doctrine Man's head and shoulders turn toward him. No “?” balloon appears anywhere. Full-size frames 10.79 s and 12.30 s: the lip line reads as closed. The collar seams hold, after I raised `CUT_D` on the right wing of the collar, which an earlier build had sliced flat.
- **watched**: an exact-frame 24-frame sheet over 12.6–19.6 s. The balloon pops on “A miracle.” and grows “An agreement.”. On a zoomed sheet of the diners (14.5–18.2 s, every 1/3 s), both heads change pose from tile to tile. Frame-difference over the diners' region never drops to zero across 12.5–19.7 s. The bird is born from 17.75 s. No grey strip or gutter is visible.
- **watched**: an exact-frame 24-frame sheet of the whole round, and the kit `sheet.jpg` (remade). The first and last images are complete. The other shots are unchanged.
- **not done**: normal-speed playback with sound, and a re-review by an independent critic. The critic's sound note (no quiet interval doing work) is not addressed: the voice track is the clock and is unchanged. `context.jpg` was not redrawn to show the new head boxes, which are listed in `assets/assets.json`.

**Gaps that remain.** The Jovial Man's eyes are still drawn squeezed in laughter, so after the shut he reads as smiling with his mouth closed. The turns are 2-D rolls and shifts of a drawn head (with a slight x-squash for the Doctrine Man's yaw), not a redrawn profile. The plate patch where the HA balloon was painted out shows faintly above his head after the balloon fades. On the first frame of p.1 (12.58 s), the balloon's painted-out patch shows for one frame before the pop.

This repair has not been independently re-reviewed.
