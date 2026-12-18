# ONYX film kit: how to make a chapter film

This kit turns one ONYX chapter into a finished film of its full length (about 2.5 to 4.3 minutes). It uses:

- the chapter's voice track;
- shots from the archive;
- shots drawn in code;
- the chapter's own storyboard panels, which develop on screen into the footage.

Two films were made with it: **M-49** (*The Planner vs The Pilot*), whose scripts predate the kit and live in `M-49/film/`, and **M-12** (*The Bishop vs The Foreman*), which uses the kit as it stands. Read `../SERIES.md` first: it sets what every film shares (stock, title card, verdict, cast, sound).

Everything runs from the repository root:

```
python3 films/onyx/kit/make.py films/onyx/<M>/film <step> [args]
```

## What a chapter film folder holds (in git)

| file | what it is |
|---|---|
| `chapter.json` | id; speakers with subtitle style and colour; `fade_from` (s); `board_times` for the storyboard check; optional extra `places` |
| `picks.json` | archive shots by name: cineosis-lab rows (id, title, year, start, end, video) |
| `clipinfo.json` | written by `fetch`: width, height, fps and duration of each clip |
| `edit.py` | **the film**: the shot list, cut to phrases of the voice |
| `shots.py` | the chapter's own code shots (kinds), added to the kit's |
| `edit.json`, `mix.json` | written by `edit` and `mix` |
| `search/*.json` | the archive queries that found the picks |
| `critic/roundN.md` | blind critic reports |
| `storyboard_vs_film.jpg` | each panel beside the film frames that realise it |
| `<M>_film.mp4` | the web encode (about 25 MB; the master stays in the work folder) |

Heavy files stay outside git, in `~/.onyx-work/<M>/`: `clips/`, `shots/`, `out/` (voice, picture, mix, master), `sheets/` and the critic packets.

## Steps

| step | command | time (4 CPUs) |
|---|---|---|
| 1. search | `find films/onyx/<M>/film/search/q1.json 18` | 25 s, then read the contact sheets |
| 2. check takes | `strip /path/out.jpg <pick or shot id> ...` | 10 s per take |
| 3. fetch | `fetch` | 1 min |
| 4. voice | `voice` | seconds |
| 5. edit | `edit` | seconds |
| 6. render | `render` (or `render name name` to redo some, `render missing` after adding shots) | 8 to 12 min for a whole film |
| 7. review | `review /path/out.jpg name ...` | seconds |
| 8. compose | `compose` | 3 min |
| 9. mix | `mix` | 1 min |
| 10. mux | `mux` | 2 min |
| 11. board | `board` | seconds |
| 12. critic | `packet 1`, then hand it to a fresh agent with `CRITIC_BRIEF.md` | 10 to 15 min |

## How to write `edit.py`

Each shot is `add(start_seconds, name, kind, **params)` and runs until the next shot starts.

**Starts.** Use `a('phrase')`: the moment the voice says that phrase, snapped to a measured speech onset, 0.05 s early. Times inside a shot are `rel('phrase', t0)`: seconds from the shot's own start.

**`pl`.** Every shot names its place, which is the room you hear in the mix (see `sound/places.json`).

**Tone.** `g` is `'cool'` for the losing or system figure's world, `'warm'` for the winning or practice figure's, `'neutral'` for neither.

**Name tags.** `tags=[['THE BISHOP', 'left']]` puts a name box on screen while the shot runs. Use it on each figure's first appearances.

**Shot kinds in the kit** (`stock.py`):

| kind | what it does |
|---|---|
| `arch` | An archive take. Params: `src`, `c0` (s into the clip), `g`, `push`, `focus`, `speed`, `halt` (the take slows to a stop and dims), `reverse`, `dim`. |
| `develop` | A storyboard `panel` (optionally `crop`) holds, then develops darks-first into `src`. `src` can also be `'kind:<name>'` with params `tp`. Other params: `hold`, `dev`, `soft`, `fadein`. |
| `two` | The two figures side by side, each toned to its own world. |
| `title` | The series title card. |
| `notes` | Handwriting appearing line by line on paper. |
| `card` | A slip of paper with words on it. |
| `ledger` | The DEC verdict: two columns, scores counting up on the presenter's words, grade words, a closing line. |
| `insert` | A finished beat, such as a sample beat's encode. Its own subtitles stay with `own_subs=True`, and it can carry `places` for the mix. |

**A chapter's own kinds** go in its `shots.py`. It starts with `from stock import *` and ends with `KINDS.update(...)`. M-12's are good models:

- `label`: museum plaques tied to things in an archive frame by a golden thread;
- `lever`: a working drawing where a word is a lever;
- `drawers`: a shop cabinet of labelled drawers;
- `bloat`: a bare word against a swelling sentence;
- `city`: a map with old crooked streets and straight new suburbs.

## Sound settings in `chapter.json`

| key | what it does |
|---|---|
| `voice_db` | A per-speaker voice trim in dB, applied over each speaker's lines with 40 ms ramps. M-12 uses `{"THE FOREMAN": 2.5, "THE BISHOP": -0.5}`. |
| `carry` | `true` by default: a `paper` shot carries the room of the shot before it, 4 dB down. |
| `places` | Adds or overrides places for this chapter only. |

Archive shots also take `gamma` (below 1 lifts a dark take: M-12 uses 0.62 for its bedrock).

## Timing (how cuts and subtitles find the words)

Each chapter's voice is one line per speaker turn, and a turn can run 20 s over many sentences. `timing.py` places each sentence from the start of the one before it, at the line's speaking rate, then snaps it to the nearest real pause in the voice (quiet runs of 50 ms or more, longer pauses preferred). `a('phrase')` lands on its sentence's start, or inside it by the same rate. Before December 2026 the kit spread sentences evenly over the whole turn, and long speeches drifted up to 1.3 s from their words (M-12 critic round 2). If a cut still feels late, check `edit.json` subs against the voice envelope before moving the shot by hand.

## Shot files

Rendered shots are `<work>/shots/<name>.mp4`, by shot name. `render` deletes files for names no longer in the edit. When you change a shot's timing, re-render it by name. `compose` lists every shot whose frame count no longer matches the edit (`frame-count mismatches`), so nothing stale slips through.

## Rules learned the hard way

1. **Strip every take before you use it.** Cineosis-lab "shots" sometimes contain cuts:
   - M-49's Planner clip cuts to a different man at 2.6 s;
   - a 1919 clip ends on a title card with a large Star of David.

   Choose `c0` from the strip, then check that `c0` plus the shot's length stays inside the take. `render` warns "runs out of frames (holds the last)" when it doesn't; fix every warning.
2. **One face per figure for the whole film**, and the same face wherever that figure appears in other chapters (`../cast.json`). If the archive has no honest face for a figure, keep the figure faceless (from behind, hands, the things they use) and say so in the README. Do not swap in a different stranger.
3. **A shot under about 0.8 s reads as a flash.** Merge it with a neighbour or give it a still or a push.
4. **Keep drawn labels above y = 600.** Subtitles sit between y 600 and 690.
5. **Storyboard panels are part of the film, by the director's choice.** Tell every critic so, or they will mark the panels down as "not film".
6. **The archive decides some beats.** When no real shot exists (for example, a ship docking with someone jumping ashore), draw it in code on the figure's paper, rather than use a near-miss that says something else.
7. **The handwriting font has no "?" and no "→".** Use Merriweather for those.
8. **Sound is measured, not heard**, unless a person listens. Report LUFS, true peak and LRA from `mix.json`, and say plainly that nobody listened.

## The blind critic loop

Make a packet with `make.py ... packet <k>`. Give a fresh agent the folder `~/.onyx-work/<M>/crit<k>/` and `kit/CRITIC_BRIEF.md`; it must know nothing about how the film was made. It scores each storyboard panel out of 5 for how fully the film realises it and gives a verdict: PASS (mean of 4 or more, no panel below 3) or REPAIR. Then:

- fix what it names;
- repeat with a new critic;
- keep every report in `critic/`.

M-49 plateaued at 3.2 to 3.6 after five rounds. The remaining gaps were archive limits, so the film was stopped there and the gaps were declared.

## Saving

```
bash tools/onyx/save.sh films/onyx/<M>/film "ONYX <M>: ..."
```

This commits one path and pushes. Put only the web encode in git, never clips, shots or the master.
