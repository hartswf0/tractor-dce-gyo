# M-18 R2 "Define this" — SCION 61 Matter, Material Affordance Chain (lead) · SCION 33 Contact and Reach (support)

Run by one agent that played the material investigator, the cinematographer/editor and the transition/sound editor in turn.
No independent critic has reviewed this yet. Acceptance is **pending**.

## Thesis and protected invariants

**Thesis.** A label leaves the thing as it was. A hand changes the thing and is changed by it. So in this round the Taxonomist's
answer is a list of dry cards hanging beside the cube. The Interpreter's answer is a chain of contacts: press, scoop, pat, plunge,
grasp, pull, flick, drop, grasp, carry, set down. Each contact leaves a residue you can still see at the end.

Protected invariants I set for the round, from SCION 61 §2:
1. Every claimed transformation is visible in the shot where it happens. The round is one continuous drawn shot with camera
   moves and no cuts, so nothing shown as a physical change is made by an edit.
2. Each sample keeps its identity: mud M1, mud block M2, cube C1, cards K0–K5, plank W1 (see `ledger.json`). The cube that
   lands on the plank is the one pulled from the mud, and it carries that mud.
3. Nothing is presented as measured. Every response is drawn and simulated, and `ledger.json` says so for each sample and action.
   The search overlay (pointer, brackets, X1, procedure panel) is marked there as a *constructed association*, not a material event.
4. The voice is the clock (SCION 47). Every action cue is a line index plus an offset taken from `seg.json`.

## What is on screen, and why

- **0–3 s.** A bog at dusk, drawn in ink and flat colour. On the left, the Taxonomist stands on his dry plank platform next to a
  bare pole. The Interpreter, in a hard hat (her colour), wades in thigh-deep from the right, and ripples spread from her waist.
- **"actively reshaping the mud" (≈3.6 s).** Her right palm presses into the mud and lifts. The handprint slumps back about 30 %
  and then **holds to the last frame** (response 1: plastic, partial recovery).
- **"She is THE INTERPRETER…" (5.3–10 s).** Her name card appears. Under it she scoops a lump, slaps it down and pats it three
  times, and it squares into a mud block that slowly slumps but never goes back to a lump.
- **"toolbelt… subroutines, specialists, and pointers" (10.4–14.8 s).** The camera pushes in to her belt. On each word her hand taps
  the tool named (coils, wrench and calipers, arrows), which lights up and gets a tag.
- **"the world is a construction site."** The camera pulls back. Survey stakes rise out of the bog, strung with orange line, and
  she opens both arms.
- **"You are sorting index cards while the building burns."** She points at him while he riffles his cards. A far building
  behind him catches fire on "burns" and dies down to embers by ~30 s.
- **"a label you attach to a word."** The word tag "red cube" appears at the top of his pole, and a blue "N." label flies from his
  stack and sticks to it. **"a program you run"**: her hand gestures, then plunges into the mud on "run".
- **"She picks up a red cube from the mud."** A bulge travels over her hidden hand. She grasps, pulls, and mud strands stretch
  between cube and surface, then break on "mud" (response 2: adhesion, then release). A hole is left that partly refills into a
  dark pool. The cube now carries a mud coat and drips.
- **"Define this." / "Easy."** She holds the cube out toward his pole, and he pushes up his spectacles.
- **"Noun. Physical Object. Inanimate. Red. Rectangular."** On each word one index card flies from his hand and clips to the pole:
  his list, beside the cube.
- **"Useless."** A wrist flick throws two blobs of mud from the cube onto RED and RECTANGULAR. The stains spread with a darker edge,
  and those two cards droop and curl while the dry ones stay flat (response 3: wetting changes how paper holds its shape).
  On "That is just data" the whole list dims.
- **"Here is what 'Red Cube' means to me:"** She drops the cube back into the mud among SHRDLU-style blocks (response 4: splash,
  ring, droplets, half-sunk). Her procedure then runs, one step per phrase:
  - A procedure panel (top right) adds each step as she says it.
  - She draws the Noun Group Specialist from her belt.
  - A pointer leaves the belt on "Search Routine" and hops over every object on "Scan".
  - Brackets snap onto the three #BLOCKs on "Block". The green and blue brackets fall away on "Red", and X1 binds to the cube.
- **"If found, proceed."** Her hand reaches, grasps, pulls the cube out again (strands, second hole) and wades with it. She sets it
  on his dry plank with a knock (≈50.4 s). The wet base leaves a mud print on the wood, along with drip spots.
- **"If not… 'I don't understand'"** is shown on the panel as an else-branch, struck through and marked "not taken".
- **End (51.5–52.29 s).** The camera eases onto the comparison: the muddy cube on dry wood with its print, the clean cards and
  the two wet, curled cards, the second hole, and the handprint from the opening, still there.

The last comparison is meant to change how the opening reads. The first press into the mud was not decoration: the mud kept it,
as the plank keeps the cube's print. The list kept nothing except a stain the thing put on it.

## The swarm's native primitives, in `scene.js` / `ledger.json`

| SCION 61 primitive | where it lives |
|---|---|
| material and sample identifiers | `ledger.json` `samples` (M1, M2, C1, B1, B2, Y1, S1, K0, K1–K5, W1). Objects in `OBJ` use the same ids |
| before, contact and after states | `ledger.json` `actions` (before / contact / after for A01–A10). In code: `dent()` (handprint), `holeState()` (H1, H2), `mudBlock()` / `blockH()` (M2), `cardState()` (dry → wet, droop, dim), `cubeState()` (buried → held → sunk → held → resting, with its mud coat) |
| applied action and visible response | the hand keyframes `handKeysL()` / `handKeysR()` drive contact windows `contactL()` / `contactR()`. The response functions above read the same cues |
| surface texture and deformation landmarks | `mudMarks()` (handprint with fingers, bulge, wake rings, drip rings), `hole()`, `siteMarks()` (splash, crater), `prop()` (M2 shape), `platform()` (print and drip spots on W1), `card()` (stain with tide line, curl) |
| contact-sound event records | `sfx.py` reads `ledger.json` and writes `sfx_events.json` (86 timed events, each named for the contact that causes it). Drip release times and fall time are in `ledger.json` `drips`, shared by `dripList()` and `sfx.py` |
| documentary observation vs staged experiment status | every sample and action carries `status`. All are *simulated (drawn)*. A09 (search overlay) is *constructed association*. Nothing is *observed* |
| SCION 33 contact and reach | `body()` solves two-bone IK (`api.ik`) from each shoulder to the hand target. `lean()` counterbalances the torso toward far or low reaches (visible when she gropes in the mud and when she carries the cube). The cube follows the solved hand, not the target (`cubeState`). Submerged hands are clipped at the mud plane with a collar (`arms()`). `strands()` draws adhesion while the cube leaves the mud |
| SCION 47 | mouths open with `api.env(speaker, t)` for both speakers. All cues are line index plus offset |
| SCION 45 | draw order by depth (far props → her → near props → cube → arms → overlay). Contact shadow under the cube on the plank, mud collars where things enter the mud |

## Hard proof passage

Before the full round I rendered **25–31 s** (`--from 25 --to 31`, with round.wav) and read a 24-frame sheet. That passage holds
the plunge on "run", the groping bulge, the grasp, the stretching strands, the break on "mud", the hole, the cube held out on
"Define this", and the spectacles on "Easy". It showed that the contact chain reads with the sound off, and that the cube
emerges after the narrator says "red cube". It also showed the torso lean reading as effort. It did not show the plunge
clearly enough to tell mud from shadow at sheet size; I left that as it is. The proof file was scratch and is deleted with `tmp/`.

## Sources

- Script, timing and voice: `seg.json`, `voice.wav` (synthetic voices, Kokoro-82M, made by the kit). Word positions inside long
  lines were placed on pauses I measured in voice.wav (10 ms RMS windows below −45 dB) and by character proportion between them.
  They are listed as cues in `ledger.json`.
- Picture: entirely drawn in `scene.js`. No figure pages, no cut-outs, no archive clips, no outside images. `assets/` is not needed:
  the scene loads only `ledger.json` and the kit's fonts.
- Sound: `round.wav` = voice.wav untouched + contact sounds **synthesized in numpy** by `sfx.py` (newly composed, not recorded).

## Substitutions for tools that were not here

- **Real material experiments and real contact recordings** (SCION 61 §4 asks for a filmed tabletop study and recorded contact
  sounds): there was no camera, no material and no microphone. All material behaviour is simulated as functions of time and drawn.
  All contact sounds are synthesized and labelled as such.
- **Remotion** (SCION 27): the kit's `render.mjs` canvas renderer. The cue table in `ledger.json` makes re-timing a data change.
- **SAM 2 / GrabCut / matting** (SCION 30/29/31): not used, because there were no pages to cut. Every figure is drawn as vector
  shapes, so there are no cut edges.
- **IK solver / rig**: the kit's two-bone `api.ik` with a torso lean term written in this scene.
- **Render command**: `node tools/onyx/render.mjs films/onyx/M-18/R2 --audio round.wav`. I added `--audio round.wav` to the brief's
  command so the contact sounds are in the file. `assemble.py` already prefers round.wav when it exists.

## Evidence

- **watched**: 24-frame sheet of the final render (`sheet.jpg`). Its time labels run i·dur/24, but its frames span to the last
  frame, so a label reads up to ~2 s early. I read the sheet with that in mind.
- **watched**: dense 24-frame sheet over 47.9–51.9 s of the final render (grasp, pull, wade, set-down). The movement is continuous
  and nothing jumps.
- **watched**: frames 0.1, 16.9, 37.2 and 52.2 s pulled from the final round.mp4 at full size. The first and last frames are
  complete images. The site stakes rise on "construction site". The wet cards are stained and curled while the dry cards are flat.
  The end shows cube, print, cards, hole and handprint together.
- **watched**: 12-frame sheet over 0–4 s of an earlier build. It showed the wading and also showed stake flags drawn too early
  (a floating-point epsilon). I fixed that, re-rendered, and checked frame 0.1 of the final render: the flags are gone.
- **watched** (on an earlier build): full-size stills at about 30 times between 0.2 and 52.25 s while working. After those stills
  I changed only the stain look, the card dimming, the #BLOCK tag positions, the end camera and the stake fix.
- **watched**: the subtitle band. Nothing important sits below y≈590. The front-row blocks sit just above the two-line box, and I
  moved the #BLOCK tags above the brackets for that reason.
- **watched**: the action lands on its word at the cues I checked in stills (press, pats, tool taps, label, run, grasp/snap on
  "mud", the five cards, the flick on "Useless", the brackets on "Block", the filter on "Red", X1, set-down during "If not…").
- **watched**: no stretch longer than ~4 s without meaningful movement, checked by walking the cue table against the sheets.
  The longest is 9.0–10.4 s (patting done, then the camera starts to move), and the mud block keeps slumping through it.
- **watched**: every script line is spoken and subtitled (house subtitles on).
- **measured**: round.mp4 has 1255 video frames (ffprobe count), is 1280×720 at 24 fps, H.264 + AAC, and 52.29 s long.
  Mean −25.0 dB, max −4.0 dB. round.wav is 52.292 s, 24 kHz mono, with 86 sfx events and a mix peak of 0.89.
- **rendered, not watched (not heard)**: the soundtrack. I had no listening tool, so I have not heard whether the synthesized
  squelches, pops, plops and knock sound like mud and wood or like code. The timing is tied to the ledger cues, but how it sounds
  is unverified.
- **not done**: independent critique (CRITIC_BRIEF.md is for that). There is no acceptance verdict here.
- **not done**: the SCION 61 §4 50-second tabletop proof with real paper, cloth and weights. It is outside tonight's scope (one
  round) and there were no materials.

## Gaps I know about

- Every material response is drawn, not filmed. The film shows *ideas* of pressure, adhesion and wetting, not observed physics.
- Contact sounds are synthetic and I did not listen to them.
- Word timings inside long lines are estimates from pauses, not forced alignment.
- The figures are simple: tube arms, mitten hands, profile heads, jaw-only lip sync. The Taxonomist does little besides riffling,
  flicking cards, pushing his spectacles and a small startle when the cube lands on his plank.
- At the very end, hole H1 is hidden behind her body because she has waded left. The handprint and H2 stay visible.
- The burning building is a literal picture of a metaphor and is small. The construction-site stakes are small too.
- The colour per speaker follows `api.colour`, which makes the Taxonomist blue in this round. In R1 (where he speaks alone) the
  same call makes him amber. That is a cross-round inconsistency from the kit's colour order, not fixed here.
- SCION 61's "analogical cut" to a different surface has no counterpart: the round is one continuous shot. The only constructed
  association is the search overlay, marked as such.
