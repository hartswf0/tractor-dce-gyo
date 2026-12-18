# ONYX playbook: picking up the series

This is for whoever makes the next ONYX film: a person, or an agent in a fresh session with none of the earlier context. Read the documents in this order:

1. `SERIES.md`: what every film shares.
2. This page: how to set up, what to do, in what order.
3. `kit/README.md`: the commands and the shot kinds.
4. `M-12/film/` and `M-49/film/`: two finished films whose edit scripts you can copy from.

## 1. Set up a machine (once)

You need three things, apart from the repository: Python 3, ffmpeg, and the Python packages numpy, opencv-python, Pillow and onnxruntime.

- **The archive index.** Clone `hartswf0/cineosis-lab` next to this repository (`/home/user/cineosis-lab`). The kit reads three files from it:
  - `lab/cache/emb.npy` and `lab/cache/emb_ids.json`: CLIP image vectors for 15,149 archive shots;
  - `lab-data.json`: each shot's source film, year, start, end and video URL.
- **The CLIP text model.** `~/.onyx-kit/clip/model.onnx`, `tokenizer.json`, `config.json`: CLIP ViT-B/32 in ONNX (onnx-community, as `tools/onyx/seek.py` describes). Needed only for `find`.
- **Voice models.** Kokoro and SAM2 in `~/.onyx-kit` (see `tools/onyx/README.md`). You don't need them to make a film: every chapter's voice is already rendered and committed.

The heavy work folders (`~/.onyx-work/<M>/`) are not in git. A new machine re-fetches the clips with `make.py ... fetch` and rebuilds the shots with `render`. A whole film rebuilds from the repository alone in about 20 minutes.

## 2. Make one chapter film: the order that worked

Plan on one working session per film: roughly 4 to 8 hours of an agent's time, most of it in looking.

1. **Read the chapter.** Look at:
   - `films/onyx/<M>/script.json` (who says what);
   - the storyboard (`media/chNN_*/1.png …`);
   - the DEC line.

   Write down, in two lines each, the winner's world and the loser's world. In M-12, the Foreman's world is a 1963 Lima building site and city; the Bishop's is a 1919 stage actor in robes. Choose worlds that can hold the whole film.
2. **Cast the worlds before the beats.** Search for one or two **source films** that can carry each figure's world, rather than a separate clip for every line. `find` the obvious queries (`plates/worlds.json` has W and L queries for every chapter), then open the source films of the best hits and strip their other shots. M-12 got 24 of its 47 picks from one film. One face per figure (see SERIES §2).
3. **Write `chapter.json` and `picks.json`**, then run `fetch`.
4. **Write `edit.py`** round by round, as a list of `add()` lines:
   - open each round with a develop of the panel that belongs there;
   - put a code shot wherever the voice states an idea that no archive shot can show;
   - copy patterns from M-12.

   Run `edit` after each round; it checks the timing.
5. **Write the chapter's own code kinds** in `shots.py`. Most chapters need two to five, such as a diagram of the argument or the thing the loser believes in, drawn and then broken. Render each alone (`render name`) and look at it with `review` before you go on.
6. **Render everything, then fix every "runs out of frames" warning.** Lower the shot's `c0`, or slow it with `speed` (0.7 to 0.9).
7. **Look at every shot** with `review` sheets. You are looking for:
   - wrong faces;
   - cuts inside a take;
   - title cards inside a take;
   - labels landing on the wrong thing;
   - anything under the subtitles.
8. Run **compose → mix → mux → board**.
9. **Critic loop** (`kit/CRITIC_BRIEF.md`): three to five rounds with fresh agents. Fix the top defects between rounds.
10. **Write `<M>/film/README.md`.** It should cover:
    - the casting (which films play which figure);
    - the critic scores, round by round;
    - the declared limits: beats the archive could not supply;
    - the sound measurements, plus the plain fact that nobody listened.
11. **Save.** Commit with `bash tools/onyx/save.sh films/onyx/<M>/film "ONYX <M>: ..."` and update the status row in `SERIES.md`.

Choose the next chapter from the movement table in SERIES §4. The rest of movement I (Words) and the rest of movement IV (Plans and places) build on worlds that already exist (building, sea), so they are the cheapest strong films to make next. M-25 (The Planner vs The Drifter) reuses the M-49 Planner face.

## 3. What tends to go wrong

- **Too many tiny clips.** The first sample beats were judged "strikingly bad" next to the earlier bolas proofs. They were made by many parallel swarms with divided attention, each grabbing its own clips. What works is one maker per film, a few source films per figure, and long looks at the material.
- **Literal mis-hits.** A clip whose CLIP score matches the words but shows something else: "lab coat and ruler" landing on a man in a headset with a pen. Critics catch these. Prefer a code drawing over a near-miss.
- **Storyboard panels that just sit.** A panel must develop into something within about 1.5 s. The one panel in M-49 that only sat drew the worst score of that film.
- **Code that explains instead of acting.** A labelled diagram that simply appears reads as a slide. Make the drawing *do* the line: tie it, strike it, pull it, flood it.
- **Running many films at once.** Make them one at a time. Run the critic loop as rounds, not as a swarm.

## 4. Sound: where it stands and what to do next

**The mix.** `kit/mix.py` is deterministic. It builds the film's sound from four inputs:
1. the voice;
2. each shot's place (`pl`), looked up in `kit/sound/places.json` (layers of loops and synths);
3. inserts, which keep their own sound;
4. `hits` in `edit.py`, one sync sound per visible action.

It gain-stages the result to −18 LUFS and limits peaks to −2 dBFS. Its numbers go to `mix.json`.

**Done in December 2026:**
- 23 Radio Aporee field recordings (Public Domain Mark) were downloaded. From each, the steadiest 30 s was cut by measurement: level spread, spikes, clipping, and a rough check for voice-like modulation.
- They are stored in `kit/sound/rooms/` and wired into `places.json`.
- Five single strikes (anvil, hammer, stone) went into `kit/sound/hits/`.
- The script that chose the loops is described in `kit/sound/LICENCES.md`. Its originals are on archive.org as `aporee_<id>`.

**Still to do:**
- Real recordings for `night`, `fire`, `cab`, `chart` and `body`.
- More hits: footsteps on gravel (`aporee_71445`, already downloaded once), typing, paper.
- **A human listen.** If a later agent has the earshot skill (`earshot realness`, `find`, `timeline`), run it over every room loop and over each finished mix.

**Fetching more recordings:**
1. `https://archive.org/metadata/aporee_<id>` gives the servers `d1`/`d2` and `dir`.
2. The file is at `https://<d1><dir>/<file>`.
3. On a restricted network, each `ia*/dn*.us.archive.org` storage host must be allowed. That was done for 20 of them in the environment used here.

**Until someone listens, every ONYX soundtrack is measured, not heard. Say so in every report.**

## 5. Conventions

- Branches: work on a `claude/...` branch. Commit one path at a time with `tools/onyx/save.sh`.
- Never commit clips, shot renders or masters. The only video in git is the film's web encode (CRF 28, about 20 to 30 MB).
- Archive footage is public domain (cineosis-lab sources). Code images are original. Fonts are OFL (`kit/fonts/OFL.txt`).
- Do not send private data to outside services. If an image service (fal) is used, send image data inline, never repository URLs.
