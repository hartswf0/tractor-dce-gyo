# The Sirens · Book XII

The 29 shots share one 96 Hz performance track. The input is the complete stereo recording, `trance-siren-song.mp3`. Its decoded length is 99.2886 seconds. SHA-256 of the source file is `ecd1863e098ae145bd0716e880d79ab6a9ee72cf0257efb89e78df1f56ed390c`.

The singers pass a wordless call from amber to blue to red. Their parts are a staging decision based on four repetitions of three melodic shapes. All sound in the feature comes from the single supplied master. The steering game plays an excerpt beginning at 72 seconds.

## Rebuild

Use a fresh directory for each render. Keep the master outside the public website. Install Node 20 or later, Python 3.12, Mesa with EGL, and FFmpeg with x264. In this directory run

```sh
npm install --no-save three@0.160.0
python -m pip install numpy scipy moderngl opencv-python-headless
export SONG=/absolute/path/to/trance-siren-song.mp3
python score.py "$SONG"
bash record.sh output
bash encode.sh output
python segment.py output/sirens.mp4
python audit.py output/The-Sirens-Trance.mp4 "$SONG"
python audit.py output/sirens.mp4 "$SONG"
```

The shot boundaries and phrasing are specific to this recording. The script reuses complete takes, so move old renders out of `output` if you revise the staging. The 1080p master is `output/The-Sirens-Trance.mp4`. For the page copy the contents of `output/stream/` and the generated `calls.js` into the parent folder. The playlist uses fragmented MP4 and keeps the exact encoded audio and video packets. Safari plays the playlist directly. Other modern browsers load the same segments through MediaSource, with the start offset corrected for B-frames. The game excerpt is AAC, starting at 72 seconds and lasting 26 seconds, with a short fade at the end.

## Direction

- `partials.py` measures the low partial, spectral brightness, loudness and breath energy.
- `score.py` finds the twelve calls and the low turning points of the long descents. It integrates the rowing speed and distributes timing drift between calls so the blades catch on the vocal attacks.
- `cinema/model.js` builds the galley, rope, island and articulated cast. `cinema/motion.js` directs the faces, eyes, wings and oars, solves the hands against the moving handles, and sets the lens and blocking for every cut.
- `cinema/draw.js` shades individual sea tiles, spreading the crests from the island. `cinema.js` passes the Three.js geometry and transforms to the native EGL renderer.
- `audit.py` reports video timing, duplicate frames, local changes in luminance and audio correlations. Inspect flagged frames alongside their neighbors. An oar passing close to camera can legitimately change a large fraction of a frame.
