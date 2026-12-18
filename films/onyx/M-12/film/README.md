# M-12: The Bishop vs The Foreman (film)

This is the second full ONYX film, and the first made entirely with the shared kit (`films/onyx/kit/`). It runs 256.1 s at 1280×720 and 24 fps. The web encode is `M-12_film.mp4`.

**Rebuild it** from the repository root (the clips are fetched again; it takes about 25 minutes on 4 CPUs):

```
python3 films/onyx/kit/make.py films/onyx/M-12/film fetch
python3 films/onyx/kit/make.py films/onyx/M-12/film all
```

## Casting

| figure | who plays them | tone |
|---|---|---|
| **The Bishop** (reference: "a word names a thing") | One man throughout: the stage actor Louis Bouwmeester, in robe and staff on a stage of columns and at his make-up mirror, from *Herinnering uit het leven van onzen grootsten toneelspeler* (1919). | cool |
| **The Foreman** (use: "the meaning of a word is its use") | His world is a single film: *Scatter radar: space research from the ground* (1963), shot in and around Lima. It supplies 25 of the 49 picks: the cathedral, the old streets and boulevards, the market, the new suburbs, the site, the block wall, the surveyor, the poles raised, the formulas, the clouds. Also from it: the mason who strikes stone ("this mallet", "every time he swings his arm"). His face is the seated straw-hat worker. | warm |
| The Slab! beat (85.5–100.5 s) | The sample beat `samples/M-12-slab`, dropped in whole with its own text and its own rooms. | warm |

The film uses 10 archive films in all. Besides the two above:
- Ivan Besse's amateur films (1938);
- the 1939 World's Fair (Medicus collection);
- *Brandkastenfabriek De Haas* (1926);
- *Two Pay Days* (1927);
- *De Joodsche invalide* (1939);
- *What Makes a Fine Watch Fine?* (1947);
- *Master Hands*;
- *Builders of the Broad Highway*.

All are public domain, through cineosis-lab.

## How the storyboard becomes film

Eleven of the twelve panels appear in the film and develop darks-first into the shot that realises them (`develop`). Panel 11 (the Foreman's toolbox) develops into the lever drawing.

The chapter's own code shots are in `shots.py`:

| kind | what it draws | what it makes physical |
|---|---|---|
| `label` | Museum plaques tied to things by a golden thread | The Bishop's theory |
| `necklace` | Nouns as beads on velvet | "a sentence is a necklace of names" |
| `lever` | The Foreman's working drawing: "SLAB!" is a lever that drives a stone onto the wall | Use |
| `definition` | A dictionary card struck through in red pencil | "I did not offer him a definition" |
| `drawers` | The shop: APPLES opens on five apples, then FIVE opens on nothing | The shopkeeper |
| `void` | An empty spotlit plinth; the FIVE plaque's thread lands on air, then the plaque falls | "you are looking for a ghost" |
| `bloat` | A bare SLAB! against a swelling "Bring me a slab" | The bloated command |
| `city` | The old crooked town ringed by straight new suburbs | "language is this city" |

The verdict is the kit's `ledger`: USE · THE FOREMAN 92 DISTINCTION against REFERENCE · THE BISHOP 35 FAIL, closing on "the meaning of a word is its use". It plays over the block wall.

`storyboard_vs_film.jpg` sets each panel beside three frames of the film.

## Sound

The film has no music, by design. It has three layers:

- **The voice.** Synthetic, already made for the chapter. The Foreman is trimmed +2.5 dB and the Bishop −0.5 dB (`voice_db` in `chapter.json`), because the Foreman measured 3 dB under the Bishop.
- **Rooms.** Real field recordings from Radio Aporee, Public Domain Mark (see `kit/sound/LICENCES.md`):
  - construction in Den Haag and Schwäbisch Gmünd for the site;
  - paving stones being relaid in Potsdam for the quarry and mason;
  - Barcelona cathedral for the Bishop's stage;
  - a Ljubljana reading room for the museum and the drawings;
  - a clock room for the nursery and the shop;
  - Hastings old town and Zadar for the streets;
  - a Shanghai market;
  - a paper factory for the machines;
  - wind in trees for the sky;
  - the bells of Caorle under the title.
- **Hits.** A real anvil strike under the title (the series signature), stones set down as the lever lands the slab and as the verdict scores stamp, ticks as the apples are counted, a creak as each drawer opens, and a tap as the mason's arm comes down.

**Measured:**
- −18 LUFS integrated, true peak −1.9 dBTP, LRA about 4 LU;
- rooms sit about 19–23 dB under speech;
- no silence over 1 s under the picture.

**Nobody has listened to this soundtrack.** Every statement about it is a measurement.

## Blind critic rounds

Each round is a fresh agent that never saw the edit or the code (`kit/CRITIC_BRIEF.md`). Each report is in `critic/roundN.md`.

| round | mean / 5 | panels under 3 | what changed before it |
|---|---|---|---|
| 1 | 3.25 | 2 | First full cut. |
| 2 | 2.92 | 3 | New ghost beat (void), ending recut to work, bedrock lifted, a missing subtitle restored, the knuckle-chewing Bishop take replaced, drawings carry their room, Foreman voice +2.5 dB. A stricter critic. |
| 3 | **3.67** | 0 | Cuts and subtitles re-timed to real pauses: they had drifted up to 1.3 s in long speeches, and the kit's timing is now fixed for every chapter. Also the mason from the Lima film, panel captions shaded under subtitles, the velvet toned into the stock. |
| 4 | 3.50 | 0 | The Bishop flinches at "No." and leans spent on his staff at "essence"; the Slab beat toned into the stock; one continuous room per place. |

The cut sits at about 3.5–3.7, against a pass mark of 4 (M-49 peaked at 3.6). Rounds 3 and 4 differ by critic more than by film, so the loop stopped there.

## Next fixes, in order of value

1. **Remake the Slab! beat (85.5–100.5 s).** Every critic named it:
   - one man carries the slab, on his shoulder;
   - he reaches the wall and sets the block, with a sync stone hit;
   - the cut ends on the wall with the block in place.

   The Lima film has men laying blocks (the `wall` pick, from 8.9 s).
2. **Crop panels to their art at each develop.** The storyboard's "CHAPTER 12 / THE ARCHITECTURE OF MEANING" banner flashes again at 5.2, 83.6, 164.0, 224.3 and 247.1 s, so the film seems to restart. Give each `develop` a `crop` that drops the banner and caption bands: the `crop` parameter exists.
3. **One Foreman.** Choose one man of the 1963 site and tag him, then give his lines three or four different takes of that man. The seated stone-breaker (`foreman` pick) is used about 8 times; keep it to two.
4. **The Bishop names a thing.** At "I point… Slab" (46.7 s) cut from his raised arm to a cool slab with its plaque and gold thread, not to a warm wall.
5. **Elders and child (58–65 s).** Find a take of an adult pointing at or handing something to a child.
6. **The toolbox (panel 11).** Branch the lever drawing into 4–5 controls (brake, switch, lever) as the panel shows.

## Declared limits

These are open after the rounds. They come from what the archive holds or from choices made, not from the code.

- **The Foreman's own face** never acts. No take in the archive has the same man shouting, carrying and building, so his actions are done by other men of the same 1963 site.
- **"The elders point at things and the child learns"** plays over toddlers with no adult pointing. No take of an adult pointing for a child was found.
- **The storyboard panels' cartoon Bishop (mitre) and Foreman (hard hat)** are seen for about a second at each develop. That is the director's chosen device, but critics read it as a second face for each figure.
- **The drawers sequence keeps its red apples and colour chart:** the colour *is* the line ("red").
- **Nobody has listened to the soundtrack.** The earshot listening skill is described in the repository (`.claude/skills/earshot`), but the tool itself is not installed here.
