# tools/onyx — the kit for animating ONYX films with SCION swarms

An ONYX film is one debate chapter (`chapters/`, played by `onyx-thumb.html`). `onyx-scion.json` casts SCION swarms from
the bolas repository for every round of every film. This kit is what a swarm run uses to turn one round into a rendered
MP4. Everything for a film lives in `films/onyx/<ID>/`, one folder per segment: `TITLE`, `R0` … `Rn`, `DEC`.

| step | command | makes |
|---|---|---|
| script | `python3 tools/onyx/prep.py M-12` then correct by hand or agent | `films/onyx/M-12/script.json` (speakers, voices, text; never overwritten) |
| voice | `python3 tools/onyx/voice.py M-12` | per segment `voice.wav`, `voice.m4a`, `seg.json`; `timeline.json` |
| brief | `python3 tools/onyx/brief.py M-12 R2` | `BRIEF.md` (the lead swarm's full SCION prompt with its inputs) and `CRITIC_BRIEF.md` |
| cut | `python3 tools/onyx/cut.py PAGE.png --box x0,y0,x1,y1 --out SEG/assets/name.png --preview SEG/tmp/name.jpg` | a figure as RGBA PNG, `assets.json` |
| forage | `python3 tools/onyx/forage.py find --sign Mark --q "apples"`, then `fetch ID --out SEG/assets/name` | archive clip as JPEG frames + `frames.json` |
| render | `node tools/onyx/render.mjs films/onyx/M-12/R2` | `round.mp4` from `scene.js` and the voice |
| look | `python3 tools/onyx/sheet.py round.mp4 --n 24` | a contact sheet with times |
| save | `bash tools/onyx/save.sh films/onyx/M-12/R2 "message"` | one commit of that path, pushed |
| join | `python3 tools/onyx/assemble.py M-12 --film` | `play.json`, `film.mp4` |

Voices are synthetic (Kokoro-82M, offline). Models are not in the repository: `$ONYX_KIT` (default `~/.onyx-kit`) holds
`kokoro-v1.0.onnx`, `voices-v1.0.bin` (huggingface.co/fastrtc/kokoro-onnx) and `sam2_hiera_small.{encoder,decoder}.onnx`
(huggingface.co/vietanhdev/segment-anything-2-onnx-models).

## Writing a scene

`scene.js` is an ES module in the segment folder. The canvas is 1280×720; `t` is seconds from the start of the segment.

```js
let plate, bishop;
export async function setup(api) {
  plate  = await api.img('assets/site_plate.jpg');        // relative paths are inside the segment folder
  bishop = await api.img('assets/bishop.png');            // '/media/ch12_…/3.png' reads from the repository root
}
export function draw(ctx, t, api) {
  api.cover(ctx, plate, 0, 0, api.W, api.H, { zoom: 1.05 + 0.02 * t / api.dur });
  const talk = api.env('THE BISHOP', t);                  // 0..1 loudness of that voice now: the clock for mouths and gestures
  api.sprite(ctx, bishop, { x: 330, y: 700, pivot: [0.5, 1], scale: 0.62, rot: 0.02 * Math.sin(t * 1.3) + 0.03 * talk, shadow: 18,
    jaw: { x0: 520, y0: 505, x1: 640, y1: 590, open: 14 * talk } });   // chin block in the PNG's own pixels drops with the voice
}
// export const subtitles = false   // only if the scene itself shows every spoken word
```

`draw` must depend on `t` alone: no `Date`, no `Math.random` (use `api.rand(seed)` in `setup`, or `api.noise(x)`), no state
carried from the previous frame. The renderer calls frames in order but a quick look (`--from 20 --to 26`) starts anywhere.

What `api` has (all in `lib.js`, short enough to read): `W H fps dur frames seg` · `img(path) json(path) clip(dir)` ·
`env(speaker|null, t)` · `line(t)` (the line being spoken: `{i, speaker, type, text, t0, t1}` or null) · `lineAt(i)` ·
`speaking(t)` · `colour(speaker)` · `cover contain sprite text wrap vignette subtitles chunks` · `ease.{lin,in,out,inOut,quadOut,back,elastic,bounce}` ·
`clamp lerp span(t,a,b,ease) pulse(t,a,b,edge) key(t, [[t,v],…])` · `rand(seed) noise(x, seed)` · `ik(ax,ay,tx,ty,l1,l2,bend)`.
Times of the spoken lines are in `seg.json`; take cue times from `api.seg.lines` (for example `api.lineAt(6).t0`) rather than typing numbers,
so a re-voiced script does not break the sync.

## Things that go wrong

- **Cuts.** Look at every cut on magenta (`--preview`) before using it. Stray pieces: add `--keep-largest`. A missing arm or prop:
  add `--pos x,y` on it. Background caught: `--neg x,y`. Speech balloons and caption boxes are part of the page art: cut them
  as their own pieces or leave them on the plate, never half. `--plate` paints the figure out of the page (1600 px wide JPEG) so a
  puppet can move without its double standing behind it; inpainting is rough, so cover the patch or keep the puppet near it.
- **Where a cut sits.** `assets.json` gives `figure_box` in page pixels and `scale` of the saved PNG. A page shown with
  `api.cover(ctx, page, 0, 0, 1280, 720)` is scaled by `max(1280/2881, 720/1621)` = 0.4443 and centred, so page point (px, py) lands at
  (px·0.4443, py·0.4443) on screen (the page is 2881×1621, almost exactly 16:9).
- **Subtitles** sit in the band below y ≈ 590. Keep faces, hands and props that matter above it.
- **Long holds.** A page pushed in slowly for ten seconds is a storyboard, not a round. Something the line is about should move.
- **Speed.** Rendering runs at 20–40 frames a second; three renders at once at most, the rest wait. Use `--from/--to` and `--stills` while working.
- **Size.** `assets/` under 12 MB. Archive clips at 12 fps and 960 px wide are enough.
