# ONYX: the series bible

ONYX is a series of **37 short films**, chapters M-12 to M-49 (there is no M-48). Each one is a debate between two figures, voiced, with a narrator, a presenter and a verdict. This page fixes what every film shares, so that films made by different people, or different agents, months apart, still read as one series.

Read this page first. Then read `kit/README.md` for how to make a film, and `PLAYBOOK.md` for how to pick up the next one.

## 1. What a chapter is

Every chapter has the same spine. It lives in `films/onyx/<M>/` (script and voice) and in `media/chNN_<TITLE>/` (storyboard panels).

| part | what it holds |
|---|---|
| **TITLE** | The presenter names the bout: "THE BISHOP vs THE FOREMAN", with a subtitle ("The Architecture of Meaning"). |
| **R0 … Rn** | Rounds of narration and dialogue. The narrator places the figures in the world; the figures argue in their own voices. |
| **DEC** | The presenter's decision. The winner is named first, the loser second, each with a score out of 100. |

Lengths run from 125 to 256 s, about 3 minutes on average. The voices are synthetic (Kokoro, offline) and already made for all 37 chapters (`timeline.json`). The film is cut to them; they are never re-timed.

**Who wins.** In almost every chapter the winner is the figure of **practice**: the one who works with things, in place, by feel (the Foreman, the Pilot, the Woodcutter, the Ragpicker, the Cultivator). The loser is the figure of the **system**: the one who works from the plan, the definition, the map (the Bishop, the Planner, the Engineer, the Bureaucrat). This is the series' argument, and the pictures must carry it.

There are four exceptions to know:
- **M-46** is a tie (99 / 98).
- **M-19** names "The Hybrid" as the winner.
- **M-39** names "The Man" against "The Naive View".
- **M-45** names "The Five Stages" as the loser.

Read the DEC line before casting.

## 2. The look (fixed for every film)

### Stock
**One silver stock.** Archive and code images are graded into the same monochrome with a slight tint, then given the same grain, vignette and 24 px black matte (`kit/stock.py: grade, finish`). Never show a raw colour image.

### The two worlds
| figure | tone | world |
|---|---|---|
| winner / practice | **warm** (`g='warm'`: amber paper, kraft, lamp light) | where things are made by hand: sites, workshops, boats, markets, kitchens |
| loser / system | **cool** (`g='cool'`: blue-silver) | where things are fixed: offices, stages, museums, charts, blueprints |
| narrator, neutral, title, DEC | `neutral` or `paper` | |

The tone is the quickest way a viewer tells the two sides apart, so keep it consistent within a film. The subtitle colours follow the same rule (set in `chapter.json`):
- blue-ish for the system figure;
- orange-ish for the practice figure;
- warm white italic serif for the narrator;
- white bold sans for the presenter.

### The two materials
**Archive.** Public-domain film, 1910s to 1960s, found by CLIP search over cineosis-lab (15,149 shots). It brings the real world: faces, hands, places, work.

**Code.** Drawn on paper in the figure's tone. It brings what the archive cannot show:
- the argument as a diagram;
- labels on things;
- a ledger;
- a definition struck through;
- a map that floods.

Each code image should do **one** thing that the voice is saying at that moment, and do it physically: a thread is tied, a word is struck, a lever is pulled, a chart floods. A code image must never be a slide of the subtitle.

### The storyboard develops
Every chapter has storyboard panels: 10 to 12 for most, 21 for M-36, and none for M-18, M-25, M-38, M-41 or M-45. They are the director's intent, and they appear **in** the film. At the opening of a segment a panel holds for about a second, then develops darks-first into the archive or the drawing that realises it, like a print in a bath (`develop` kind).

Use about one develop per 20 to 30 s. A panel that would only sit still is not shown: realise it instead. For chapters without panels, use the `two` shot and the code drawings as the structural punctuation instead.

### One face per figure
A figure gets **one** archive face, or none, for the whole film, and for every chapter they appear in:

| figure | chapters |
|---|---|
| THE PLANNER | M-25, M-49 |
| THE PARASITE | M-37, M-38, M-43 |
| THE ENGINEER | M-34, M-46 |
| THE SYMBOLIST | M-22, M-24 |
| THE CHILD (and THE CHILD MACHINE) | M-21 (M-32) |

When a recurring figure is cast, record the face in `plates/cast/cast.json` (shot id and the time of the face) and reuse it. If the archive has no honest face (say, a woman at a ship's helm), keep the figure **faceless** on purpose and give them a kit of objects: a cap from behind, hands, a pencil, a notebook that grows a line each round. Never swap in a stranger halfway through.

**Name tags** (`tags=`) appear on each figure's first two or three appearances.

### The fixed cards
| card | format |
|---|---|
| **Title** (`title` kind) | The two worlds split left and right, the bout name centred, the subtitle under it. About 5 s. |
| **Decision** (`ledger` kind) | Two columns on paper: winner on the left in warm ink, loser on the right in cool. The scores count up on the presenter's words. Each column gets a grade word (DISTINCTION / FAIL, or the chapter's own) and three reasons. A closing line in italic gives the chapter's thesis in one sentence ("the meaning of a word is its use"; "the map is not the territory"). Then 1.5 s on a last image of the winner's world. |

Subtitles sit at the bottom (y 600–690). Never put a label there.

### Pace
- Shots of 1.5 to 6 s, cut to the voice's phrase onsets.
- Nothing under 0.8 s unless it is a deliberate flash.
- A round opens on a develop, or on a wide shot of the speaker's world.

## 3. The sound (fixed for every film)

ONYX has **no music**. That is a choice, not a gap. The sound is three layers, mixed by `kit/mix.py`:

1. **The voice.** Dry, centred, the loudest thing. The film is normalised to −18 LUFS integrated, with true peak at or below −2 dBFS (a 5 ms look-ahead limiter).
2. **The room.** Every shot names its place (`pl`): office, harbour, site, stage, museum, market… Each place is a bed defined in `kit/sound/places.json`, about 20 dB under the voice. A cut to a new place crossfades the room over 0.25 s. The room is what makes a cut from a 1919 stage to a 1963 building site feel like going somewhere.
3. **Actions.** One sync sound per visible physical action:
   - a stone set down;
   - a hammer;
   - a drawer opened;
   - a pencil stroke;
   - the ledger ticking as the score counts up.

   Use them sparingly: only where the picture shows the action.

**The series signature.** The same struck *clang* lands under every title card, and the same chart *tick* runs under every DEC count. Keep them identical across chapters, so the bookends are recognisable with eyes closed.

**Where the sound stands (December 2026):**
- **Rooms are real recordings.** The 23 field recordings come from Radio Aporee and carry the Public Domain Mark. Each is a 30 s loop in `kit/sound/rooms/`, credited in `kit/sound/LICENCES.md`. They cover:
  - construction sites;
  - paving stones being relaid;
  - a cathedral interior;
  - a reading room;
  - an office and a typewriter;
  - a clock room;
  - old towns;
  - a market;
  - a harbour and the sea;
  - wind in trees;
  - a paper factory;
  - bells.

  A few places are still synthesised: `night`, `fire`, `cab`, `chart`, `body`.
- **The series signature is a real anvil strike** (`hits/anvil.ogg`) under every title card. Stones set down (`hits/stone*.ogg`) stamp the DEC scores.
- **A drawing keeps the room** of the shot before it, 4 dB down, so cutting to the code images does not drop the background.
- **Voices can be balanced per speaker** with `voice_db` in `chapter.json`. The synthetic voices are not equally loud: M-12's Foreman measured 3 dB under the Bishop.
- **Nobody has listened** to any ONYX mix or to these excerpts. Everything above was chosen and checked by measurement. A person should listen to one finished film and to the room loops once.

## 4. How the 37 films fit together

The chapters are numbered, and the numbers are their order of play. They also fall into six movements of argument. Use the movements when programming the films in groups, or when choosing what to make next: making a whole movement gives a finished run sooner than making scattered chapters.

| movement | chapters | the question |
|---|---|---|
| **I. Words** | M-12 Architecture of Meaning · M-13 Procedural Turn · M-14 Map of Grammar · M-18 Meaning of Meaning · M-22 Tools of Thought · M-24 Tune of Reality | Does meaning come from definitions or from use? |
| **II. Minds and machines** | M-15 Design of the Self · M-16 Spell of Knowledge · M-17 Ghost in the Machine · M-19 Architecture of Thought · M-20 Society of Ghosts · M-21 Nature of Intelligence · M-32 Imitation Game | Is a mind a program, a body, or a crowd? |
| **III. Images and signs** | M-26 Passion of the Meat · M-27 Map of Reality · M-28 Decay of the Aura · M-29 Storm from Paradise · M-30 Anthology of Images | What do pictures do to things? |
| **IV. Plans and places** | M-23 Wisdom of the Ant-Heap · M-25 Myth of the Objective · M-33 Circle of Relations · M-34 Standing-Reserve · M-47 Aesthetic of the Village · M-49 Science of Muddling Through | Plan from above, or know the ground? |
| **V. Power and the parasite** | M-31 Dialectic of the Streets · M-35 Serpent's Coil · M-36 Black Box of Doubt · M-37 Noise at the Table · M-38 Diagonal of Power · M-41 Theory of the Joker · M-42 Differential Operator · M-43 Midnight Supper | Who feeds on whom, and who controls whom? |
| **VI. Endings** | M-39 Machine of Relations · M-40 Birth of Naivete · M-44 End of the Odyssey · M-45 Copernican Trauma · M-46 Cathedral of Code | What is left after the argument? |

The two finished films open movements I and IV. M-12 (the Foreman's building site) and M-49 (the Pilot's harbour) set the two strongest worlds of the series: **building** and **sea**. Later films should reuse those worlds where their figures belong to them, so the series builds a shared geography:
- the 1963 Lima film is the Foreman's city;
- the harbour and channel footage is the Pilot's sea.

The CLIP index `plates/worlds.json` lists, for every chapter, the archive queries for the winner's world (W) and the loser's (L). `plates/films.json` and `plates/rank.json` rank which archive films serve the most chapters. **Reuse a source film across chapters freely**, but never the same take for two different figures.

## 5. Status (December 2026)

| chapter | bout | s | panels | film |
|---|---|---|---|---|
| M-12 | THE BISHOP vs THE FOREMAN | 256 | 12 | **made** (`M-12/film/`): made with the kit, real rooms; 4 critic rounds, 3.25 / 2.92 / 3.67 / 3.50 |
| M-13 | THE SCRIBE vs THE GOLEM | 194 | 12 | |
| M-14 | THE NAVIGATOR vs THE CARTOGRAPHER | 181 | 12 | |
| M-15 | THE ANATOMIST vs THE ARCHITECT | 208 | 12 | |
| M-16 | THE ARCHIVIST vs THE WIZARD | 202 | 12 | |
| M-17 | THE BARD vs THE MECHANIC | 181 | 10 | |
| M-18 | THE TAXONOMIST vs THE INTERPRETER | 214 | 0 | |
| M-19 | THE WEAVER vs THE CONSTRUCTOR | 234 | 12 | |
| M-20 | THE SIMULATOR vs THE SIMULACRUM | 195 | 11 | |
| M-21 | THE ORACLE vs THE CHILD | 168 | 10 | |
| M-22 | THE SYMBOLIST vs THE VISUALIZER | 191 | 12 | |
| M-23 | THE PLAIN MAN vs THE ANTHROPOLOGIST | 207 | 7 | |
| M-24 | THE FUNCTIONALIST vs THE SYMBOLIST | 201 | 11 | |
| M-25 | THE PLANNER vs THE DRIFTER | 177 | 0 | |
| M-26 | THE PROMOTER vs THE SEMIOLOGIST | 202 | 11 | |
| M-27 | THE TRANSMITTER vs THE RITUALIST | 178 | 8 | |
| M-28 | THE CONNOISSEUR vs THE SURGEON | 154 | 10 | |
| M-29 | THE CHRONICLER vs THE RAGPICKER | 188 | 10 | |
| M-30 | THE TOURIST vs THE PHILOSOPHER | 154 | 12 | |
| M-31 | THE POPULIST vs THE HEGEMON | 187 | 12 | |
| M-32 | THE SCEPTIC vs THE CHILD MACHINE | 174 | 12 | |
| M-33 | THE SINGULARITARIAN vs THE KIN MAKER | 186 | 12 | |
| M-34 | THE ENGINEER vs THE WOODCUTTER | 193 | 12 | |
| M-35 | THE WARDEN vs THE SURFER | 178 | 12 | |
| M-36 | THE HUNTER vs THE FUNCTIONARY | 188 | 21 | |
| M-37 | THE HOST vs THE PARASITE | 157 | 11 | |
| M-38 | THE PRODUCER vs THE PARASITE | 147 | 0 | R0 animated as a round test |
| M-39 | THE TORTOISE vs THE DUCK | 149 | 12 | |
| M-40 | THE MONAD vs THE CACOPHONY | 166 | 12 | |
| M-41 | THE BROTHER vs THE MONEY CHANGER | 172 | 0 | |
| M-42 | THE WARRIOR vs THE TROUBLEMAKER | 168 | 11 | |
| M-43 | THE SPECTATOR vs THE PARASITE | 169 | 10 | |
| M-44 | THE VICTOR vs THE DEVIL | 148 | 10 | |
| M-45 | THE GRIEVER vs THE ASTROBIOLOGIST | 183 | 0 | |
| M-46 | THE PROPHET vs THE ENGINEER | 125 | 10 | |
| M-47 | THE BUREAUCRAT vs THE CULTIVATOR | 186 | 10 | |
| M-49 | THE PLANNER vs THE PILOT | 174 | 10 | **made** (`M-49/film/`): own scripts, 5 critic rounds, 3.2–3.6 / 5 |

Every chapter already has its script, its voice (`timeline.json`) and its round folders. Two have sample beats in `samples/`: M-12 slab and M-49 channel.

The other folders here:
- `plates/`: archive casting per chapter;
- `residue/`: code images from earlier bolas work;
- `inventory/`: storyboard crops.

When a film is made, change its row here in the same commit.
