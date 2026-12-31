# The films

The show is code. These tools play it one picture at a time, at a quality no phone could draw live, and write films.

    film/make.sh 1 2 3          pictures, sound, a still and a small picture for each, into films/
    node build.cjs              the page around them (index.html)

Set W, H, FINE and CRF for a quick look, for example `W=960 H=720 FINE=1 CRF=20 film/make.sh 4`.
Pictures already drawn are kept if TMP_FILMS names a folder that lasts: pNN.mp4 with an empty pNN.ok beside it.

- `core.cjs` opens live.html in a browser with no window, holds its clock, and steps it by 1/24 s.
- `render.cjs ep out.mp4 [W H fine crf from to]` draws and encodes. Pictures that did not change are not drawn twice.
  `fine` is how many times larger than the film each picture is drawn before it is made smaller; 2 is the finished quality.
- `sound.cjs ep out.wav out.json` runs the same episode through the page's own sound engine without waiting, and lists the words with their times.
- `make.sh` joins the two and sets every episode to the same loudness (-16 LUFS, peaks under -1.5 dB).

On four processor cores and no graphics card, one episode takes about an hour at the finished quality, four at a time.
