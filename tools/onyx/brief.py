#!/usr/bin/env python3
"""tools/onyx/brief.py ID SEG — write the brief for one swarm run: films/onyx/ID/SEG/BRIEF.md (for the maker) and
CRITIC_BRIEF.md (for the independent critic). The maker's brief carries the lead swarm's SCION prompt in full, word for word
from the bolas repository, with its INPUT fields filled in for this round."""
import sys, json, hashlib
from pathlib import Path
REPO = Path(__file__).resolve().parents[2]; BOLAS = REPO.parent / 'bolas' / 'paeleo'
def swarms():
    a = json.load(open(BOLAS / 'scion' / 'swarms.json')); a = a if isinstance(a, list) else a['swarms']
    b = json.load(open(BOLAS / 'allways' / 'scion' / 'scion-allways.json')); b = b if isinstance(b, list) else b['swarms']
    S = {}
    for x in a: S[x['id']] = dict(x, src='bolas/paeleo/scion/swarms.json')
    for x in b: S[x['id']] = dict(x, src='bolas/paeleo/allways/scion/scion-allways.json')
    return S
def section(p, n):
    i = p.find(f'## {n} ·'); j = p.find('\n## ', i + 5); return p[i:j].split('\n', 1)[1].strip() if i >= 0 else ''
def theorem(x): return x.get('creative_theorem') or section(x['prompt'], 1)
def bar(x):
    if x.get('acceptance_criteria'): return '\n'.join('- ' + c for c in x['acceptance_criteria'])
    return section(x['prompt'], 5).split('\n\n')[0]
def main(fid, sid):
    C = json.load(open(REPO / 'onyx-scion.json')); F = next(f for f in C['films'] if f['id'] == fid); D = REPO / 'films' / 'onyx' / fid / sid
    R = next(r for r in F['rounds'] if r['n'] == ('D' if sid == 'DEC' else sid)); seg = json.load(open(D / 'seg.json')); S = swarms(); lead = S[R['swarms'][0]]; sup = [S[i] for i in R['swarms'][1:]]
    sha = hashlib.sha1(lead['prompt'].encode()).hexdigest(); idx = F['rounds'].index(R); rel = f'films/onyx/{fid}/{sid}'
    lines = '\n'.join(f"  {l['t0']:6.2f}–{l['t1']:6.2f}s  {l['speaker']} ({l['type']}): {l['text']}" for l in seg['lines']) or '  (no spoken lines)'
    pages = ''
    if F['figures']['count']:
        m = json.load(open(REPO / F['figures']['path'] / 'manifest.json')); pages = ', '.join(f['file'] for f in m['files'])
    near = ' · '.join(f"{'→ ' if r is R else ''}{r['n']} {r['name']} [{r['mode']}]" for r in F['rounds'])
    mode = C['modes'][R['mode']]; mode = mode if isinstance(mode, str) else json.dumps(mode)
    crew = '\n'.join(f"  - SCION {b['swarm']} {S[b['swarm']]['title']}: {b['why']}" for b in C['base_crew'])
    supt = '\n'.join(f"  - SCION {x['id']} {x['title']} — {theorem(x)}  (full prompt: {x['src']}, id {x['id']})" for x in sup) or '  (none)'
    forage = f"\n- Forage target for this round: sign “{R['forage']['sign']}”, query “{R['forage']['query']}”." if R.get('forage') else ''
    rights_key = '[CORPUS_AND_RIGHTS]' if '[CORPUS_AND_RIGHTS]' in lead['prompt'] else '[RIGHTS_SCOPE]'
    brief = f"""# RUN BRIEF · {fid} {' vs '.join(F['fighters'])} · {sid} “{R['name']}” · SCION {lead['id']} {lead['title']}

You are running one SCION swarm, for real, on one round of one ONYX film. Nobody is available to answer questions tonight:
decide, make, look at what you made, and save it. Part A is the swarm's own prompt, word for word. Part B fills in its INPUT
fields for this round. Part C says what this run must leave on disk. Where A and C differ on scope, C wins (one round, tonight);
where they differ on standards, A wins.

## A · The SCION prompt, verbatim
Source: `{lead['src']}`, id {lead['id']}. SHA-1 of the prompt text: `{sha}`.

<<<SCION PROMPT BEGINS>>>
{lead['prompt'].strip()}
<<<SCION PROMPT ENDS>>>

## B · INPUT for this run

**[WORK]** Animate round {sid} “{R['name']}” of the ONYX film {fid}, {' vs '.join(F['fighters'])} ({F['subtitle']}). ONYX films are
staged debates between two thinkers, told as a boxing card: a bell, rounds, a decision. This round is round {idx} of {len(F['rounds']) - 1};
the whole card is: {near}.
The round lasts exactly {seg['duration']:.3f} s = {seg['frames']} frames at 24 fps. Its voice track already exists and is the clock. The spoken lines and their times:
{lines}
What this round has to do (the casting note that chose this swarm): {R['why']}

**[DIRECTION_AND_REFERENCES]**
- Treatment for this round: **{R['mode']}** — {mode}{forage}
- The film's lead swarm is SCION {F['lead']['swarm']} {S[F['lead']['swarm']]['title']}: {F['lead']['why']}
- Supporting swarms cast for this round (use their idea where it serves; read their prompts if you need more):
{supt}
- The base crew behind every round (already built into the kit; keep their rules):
{crew}
- Look: the film's own figure pages are comic panels in ink and flat colour ({F['figures']['count']} pages{': ' + F['figures']['note'] if F['figures'].get('note') else ''}). Keep that drawn look; type is Inter, Merriweather and JetBrains Mono on near-black with orange (#ff6b35). The two speakers keep one colour each across the film (api.colour(name)).
- The viewer should be able to follow the argument with the sound off and enjoy it with the sound on: what moves should be what the line is about, and it should move when the words say so.

**[DELIVERY]** One file: `{rel}/round.mp4`, 1280×720, 24 fps, exactly {seg['frames']} frames, H.264 with the voice track (render.mjs does the encoding). House subtitles stay on unless your scene sets every spoken word itself. This round is later joined to its neighbours with hard cuts, so begin and end on a complete image.

**[RESOURCES]**
- Your folder: `{rel}/` (seg.json = lines, times, loudness envelopes per speaker; voice.wav). Work only here.
- Figure pages: {('`' + F['figures']['path'] + '/` — ' + pages + ' (2881×1621 PNG each). To look at one, first make a small copy: `python3 -c "from PIL import Image; im=Image.open(\'PAGE\'); im.thumbnail((1400,1400)); im.convert(\'RGB\').save(\'' + rel + '/tmp/pN.jpg\')"` and Read that. Coordinates you give cut.py are in full-page pixels.') if pages else 'none for this film: you draw everything in code from the script.'}
- Chapter text and the Guardian assessment: `chapters/{F['folder']}/` and the `ch*.md` it names. Casting for the whole film: `onyx-scion.json`.
- The kit, in `tools/onyx/` (read `tools/onyx/README.md` first — ten minutes that save an hour):
  - `lib.js` — what a scene gets (`api`): images, clips, easing, keyframes, the voice envelope `api.env(speaker, t)`, the line being spoken, sprites with pivots, two-bone IK, subtitles, type.
  - `cut.py` — cut a figure out of a page with SAM 2 (box and point prompts), with an optional painted-out plate behind it.
  - `forage.py` — find and fetch archive clips by sign or subject from the Cineosis Lab and the Moving Image Archive, as frame sequences.
  - `render.mjs` — render the scene to MP4 (`--from/--to` for a quick part, `--stills` for single frames); `sheet.py` — contact sheets to look at.
- Machine: 4 shared CPU cores, no GPU, other swarms are rendering beside you. No image or video generation models. Python has numpy, PIL, cv2, onnxruntime; node has Playwright. A tool the swarm names that is not here (Remotion, Blender, a tracker…) is not to be installed tonight: build its primitives in your scene and say so in RUN.md.
- Budget: this is one sitting. A proof passage first, then the round, then look and fix. Keep `assets/` under 12 MB.

**{rights_key}** The figure pages and the script are this project's own. The voices are synthetic (Kokoro-82M) and must be called synthetic. Archive clips fetched with forage.py come from the Moving Image Archive, whose records report public-domain collection footage; that is reported, not checked, so every clip used is listed in RUN.md with its id, title, year, interval and page. Feature-film shots in the lab (WarGames) are reference only: never in the frame. Nothing else from outside.

## C · What this run must leave in `{rel}/`

1. `scene.js` (and any modules it imports), `assets/` with everything the scene loads (`assets/assets.json` from cut.py records where each cut came from).
2. `round.mp4`, rendered with `node tools/onyx/render.mjs {rel}`, and `sheet.jpg` from `python3 tools/onyx/sheet.py {rel}/round.mp4 --n 24 --out {rel}/sheet.jpg`.
3. `RUN.md`, in plain words: the thesis and the protected invariants you named; what is on screen and why; how each native primitive of the swarm exists in `scene.js` (name the functions); the hard proof passage and what it showed; sources; substitutions for tools that were not here; and an evidence list where every claim is marked **watched** (you looked at frames of the final render), **rendered, not watched**, or **not done**. End with the gaps you know about. Do not write a critic's verdict: an independent critic reviews the file after you.
4. `run.json`: {{"film":"{fid}","seg":"{sid}","swarm":{lead['id']},"swarm_title":"{lead['title']}","prompt_sha1":"{sha}","supports":{json.dumps(R['swarms'][1:])},"mode":"{R['mode']}","frames":{seg['frames']},"status":"made","thesis":"one sentence","primitives":["…"],"sources":["…"],"substitutions":["…"],"gaps":["…"]}}
5. The swarm's roles are yours to play in turn inside this one run: do not start other agents. The one role you may not play is the independent critic.
6. Before you call it made, look at the final render (a 24-frame sheet, plus a dense sheet `--n 24 --from a --to b` over the busiest four seconds) and check: every subtitle readable and nothing important behind it (the band below y≈590); the action lands on the word it belongs to; no stretch longer than about four seconds where nothing meaningful moves; no halo, stray fragment or hole in a cut figure; no line of the script skipped.
7. Save: `bash tools/onyx/save.sh {rel} "{fid} {sid}: SCION {lead['id']} {lead['title']}"`. Remove `tmp/` scratch first.

Your final message is data for the orchestrator, not a letter: the path of round.mp4, its frame count, one sentence on what a viewer sees, and the gaps.
"""
    crit = f"""# CRITIC BRIEF · {fid} · {sid} “{R['name']}” · SCION {lead['id']} {lead['title']}

You are the independent critic for one round of an animated film. You did not make it and you owe its maker nothing.
Judge only what a viewer sees and hears in `{rel}/round.mp4`. Do **not** open RUN.md, run.json, scene.js, sheet.jpg or BRIEF.md: the maker's
account is not evidence. Nobody is available to answer questions; decide.

## What the round is
Round {sid} “{R['name']}” of {fid}, {' vs '.join(F['fighters'])} — a staged debate told as a boxing card. {seg['duration']:.2f} s, 24 fps. The voice track is the clock:
{lines}
What the round has to do: {R['why']}
Treatment: {R['mode']} — {mode}

## The bar (from SCION {lead['id']} {lead['title']})
Creative theorem the round must prove: {theorem(lead)}
Acceptance:
{bar(lead)}

## How to look
1. `python3 tools/onyx/sheet.py {rel}/round.mp4 --n 48 --cols 8 --out {rel}/tmp/c_all.jpg` and Read it. Then dense sheets over at least four passages you choose, always including the first two seconds and the start of two spoken lines: `--n 24 --cols 6 --from a --to b` (a 2–4 s window shows the motion frame to frame).
2. Sound: `ffprobe` for the streams and duration; `ffmpeg -i … -af volumedetect -f null -` for level. The file must be {seg['duration']:.2f} s with an audible voice.
3. Ask of the picture: Does something meaningful move, and move when the words say so (check the frames at each line's start time)? Is the theorem above visible, or is this a slideshow with a label? Can every subtitle be read, and is anything important hidden behind it? Are cut figures clean (no halo, stray fragment, hole, floating feet)? Is there a stretch of more than about four seconds where nothing meaningful changes? Does the first frame and the last frame stand as a complete image? Is any spoken line missing from the screen?

## What to leave
Write `{rel}/critic.json`: {{"film":"{fid}","seg":"{sid}","verdict":"pass" | "repair" | "inconclusive","evidence":[{{"t":seconds,"saw":"what is on screen there"}}],"largest_gap":"…","repair_condition":"a change that can be checked in the frames","strengths_to_keep":["…"],"sheets_read":number}}
and `{rel}/CRITIC.md` saying the same in plain sentences. `pass` means a viewer would call this round finished and the theorem shows; `repair` means a named defect a maker can fix; `inconclusive` means you could not tell, and why. Do not edit anything else. Delete what you put in `{rel}/tmp/`, then save: `bash tools/onyx/save.sh {rel} "{fid} {sid}: independent critic"`.
Your final message: the verdict, the largest gap and the repair condition.
"""
    (D / 'tmp').mkdir(exist_ok=True); (D / 'BRIEF.md').write_text(brief); (D / 'CRITIC_BRIEF.md').write_text(crit)
    print(f'{rel}/BRIEF.md', len(brief.split()), 'words; lead SCION', lead['id'], lead['title'], 'sha1', sha[:10])
if __name__ == '__main__': main(sys.argv[1], sys.argv[2])
