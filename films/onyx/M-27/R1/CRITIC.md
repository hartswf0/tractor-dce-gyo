# M-27 R1 "The speed of a horse": independent critic

**Verdict: repair.**

I judged only `round.mp4`. I read one 48-frame overview sheet and six dense sheets: 0-2.4 s, 1.9-4.3 s, 5.8-8.8 s, 8.6-12.6 s, 12.4-16.8 s and 16.6-20.4 s. I also looked at full-size frames at 0 s, 13.5 s, 16.0 s and the last frame.

## Technical
- The file is 20.42 s long, 1280x720 at 24 fps, with H.264 video and AAC audio.
- The voice is clearly audible: mean -25.4 dB, peak -4.1 dB.
- The pauses are effectively silent: -65 dB before the first line, -47 dB in the gap between lines and -90 dB after the last line. So this round has no music or sound bed. The "music changes its relation to action" criterion cannot be shown here.

## What works
- **One message across every cut.** A single PORK PRICE / CHICAGO -> N.Y. tag rides through every shot: it leaves the key, sits on the lead horse, slides along the wires and sits on the train. It is a clear thread for "the same message at three speeds".
- **The riders.** Archival galloping riders arrive on the second line at 2.03 s, and the horses' legs change from frame to frame.
- **The wire.** "Now, it moves at the speed of light" lands at 6.4 s on telegraph wires marked "compressed 2:1". The tag slides off the right edge. From about 7.9 s an orange spark streaks past blurred poles under a CHICAGO -> NEW YORK "TELEGRAPH · seconds" bar. The jump in tempo is felt.
- **Image lineage.** The status of altered images is shown on screen:
  - "DERIVATIVES of 'This Nation's Power' (1940) · cropped, mirrored, re-timed · not a record of any named city"
  - per-panel offsets and speeds on the train panels
  - "unaltered" on the final riders
- **The ending.** It ends on the riders, not on the fastest medium, which avoids a simple progress ladder.
- **Subtitles.** They are readable throughout, sit in their own lower band and cover nothing important. Every spoken line is on screen at its time.

## Largest gap
The train is the third of the three speeds, and it does not read as a train or as a speed.

**The train passage, 12.65-16.7 s (about 4 s).** The screen is a black field with three small thumbnails, D1, D2 and D3. Each shows nearly the same very dark grey carriage side, and they fill less than half the frame. A locomotive shows for only a few frames, at 12.65 and 14.85 s. The panels then slide into a "ONE CLOCK" strip that is just as dark and static. A viewer sees labelled grey rectangles, not a train moving.

**The comic stall, 8.83-12.5 s.** Right before the train, the still comic panel from the opening comes back for 3.8 s. The clerk never moves. For about 1.7 s only the small tag shifts. Then a slow push-in crops the balloon text off the left edge. The stall kills the wire's momentum just before the third speed arrives. It also repeats a balloon that has shown the round's last line ("Communication is transportation WITHOUT THE BODY") since frame 0.

**The first frame.** It is not a clean image. The "THE TRANSMITTER" caption is cut off at the top edge, and a stray balloon fragment ("YOU A... OBSESS...") is cut off at the bottom right.

## Repair condition (checkable in frames)
1. **Train, about 12.7-16.6 s.** A dense sheet (`--n 24`, 2-4 s window) shows a train image across most of the frame width. A locomotive or carriages visibly travel, with a position change in every sheet frame, and the PORK PRICE tag rides on it. The DERIVATIVES lineage line stays. Derivative panels stay only if each one shows its own visible motion.
2. **Comic panel, 8.8-12.5 s.** It lasts under 2 s, or it shows a visible action in every 0.5 s (the key pressed, the tag dispatched).
3. **First frame.** It has no cut-off "THE TRANSMITTER" caption at the top edge and no "YOU A / OBSESS" balloon fragment at the bottom right.
