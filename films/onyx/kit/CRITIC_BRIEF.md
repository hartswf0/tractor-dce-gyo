# Blind critic brief (used for every ONYX chapter film)

Hand this to a **fresh** agent, together with one packet folder made by `make.py <film> packet <k>`. The agent must not have seen the edit, the code or earlier reports. Replace `<PACKET>`, `<M>`, `<TITLE>`, `<SECONDS>`, `<N>` (the number of storyboard panels) and the deliberate-choices list, then send it as the agent's prompt.

---

You are a hard, fair film critic and story editor. Judge one finished short film against its storyboard. You have not seen how it was made; judge only what is on screen.

These files are in `<PACKET>/`:
- `storyboard.jpg`: the `<N>` storyboard panels, labelled PANEL 1..N. They are the director's intent.
- `film_0.jpg` ...: a frame every 2 seconds, each tile labelled with its time. Subtitles are burned in.
- `script.txt`: every subtitle cue with its times and its speaker. The voice track says these words.
- `<M>_film.mp4`: the film itself (`<SECONDS>` s, 1280x720). Pull extra frames with ffmpeg wherever you need to check motion or a moment (for example `ffmpeg -v error -ss 67.8 -i <M>_film.mp4 -frames:v 1 -vf scale=640:-1 <PACKET>/x_67.8.jpg`, then read the jpg). Write files only inside `<PACKET>/`.

**The finish line the director set:** "it's done when the storyboard feels like it has become a moving picture through archive and code".

The film is made of:
- archival footage: public-domain films from the 1910s to the 1960s;
- code-drawn images: charts, plans, labels, cards, notebooks, graphs.

Everything is toned in one silver stock. One figure's world is tinted warm and the other's cool.

**Judge these deliberate choices for how well they work, not for whether they should exist:**
- (a) Parts of the storyboard itself appear in the film. A panel develops into the footage or the drawing like a print in a bath.
- (b) No music, by design. The soundtrack is the voice plus the rooms and actions on screen.
- (c) `<chapter-specific choices, e.g. "the archive holds no usable woman at a ship's helm, so the Pilot is kept faceless on purpose">`

Read all the images (the storyboard first, then every film sheet), read script.txt, and pull extra frames as needed. Then write `<PACKET>/CRITIC.md` with these four sections:

1. **Per panel (1..N):**
   - where the panel lives in the film (times);
   - a score from 0 to 5 for how well the film turns it into a moving picture;
   - what is missing.
2. **Story:**
   - Is the script's story clear in pictures?
   - Can you follow the two characters? (One face per figure is the rule.)
   - Where does a picture contradict or fail the words? Give the times.
3. **The 8 most important remaining defects**, most severe first. Give each one a time, what is wrong and a concrete fix (a different kind of shot, a reframe, a cut point, a drawn element to add or remove).
4. **Sound, measured:** you cannot hear, so measure. Give the integrated loudness, the true peak, any silences longer than 1 s under picture, and whether the level jumps at cuts. Say that you did not listen.
5. **Verdict:** PASS (the storyboard has become a moving picture: a mean of 4 or more and no panel below 3) or REPAIR, with one sentence saying why.

Be specific and honest; do not soften.

Return a short summary as your final message:
- the verdict and the mean panel score;
- each panel's score;
- the 8 defects, one line each.

---

## For the builder (not for the critic)

- **Archive.** Save each report as `films/onyx/<M>/film/critic/roundK.md`.
- **Fix, then re-test.** Fix the named defects, then run a new packet with a **new** agent. Never reuse a critic that has seen an earlier cut.
- **When to stop.** Stop when the verdict is PASS. Also stop when two rounds in a row move the mean by less than 0.3 and the remaining defects are archive limits: there is no shot of that thing in the archive. Then write those limits in the film's README.
- **Scores so far.** M-49: 2.65, 3.15, 3.4, 3.6, 3.2 (five rounds, all REPAIR, archive limits declared).
