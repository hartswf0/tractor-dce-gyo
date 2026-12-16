# M-20 R2 "The Valentine's seed": independent critic

**Verdict: repair**

I judged only `round.mp4`. The file is 48.50 s, 1280x720 at 24 fps, with an AAC audio stream of the same length. The voice is clearly audible (mean -24.7 dB, peak -4.0 dB). I read nine contact sheets: the full 48-frame sheet, plus dense sheets over 0-2.5 s, 2-7 s, 12.5-15.5 s, 15.5-19 s, 28.3-32.3 s, 38-42 s, 41.5-45 s and 44.5-48.5 s. I also checked twelve full-size stills.

## What works
The theorem is on screen, not just labelled. A state panel tracks Isabella through these states:
- SLEEP ("whisper received: no action while asleep")
- WAKE ("no script ran")
- REFLECT ("holding - window 1.9s before any plan")
- PLAN (with a guard)
- REFUSE ("greet() refused: no memory of Tom retrieved yet")
- RETRIEVE
- COMPOSE
- SPEAK

Tom moves from IDLE to NOTICE to LISTEN to CONSIDER.

The whisper is a single pink thought-gem that travels from the Simulacrum's hand into Isabella's ear on the whisper line. Her pause is a real hold at 29.5-33.5 s: she fades from silhouette to colour, the new memory is highlighted, and the "I WANT TO THROW A PARTY." card appears before any plan does.

The refusal has a visible consequence. A "RUN greet()" tag drops in on puppet strings at 39.8 s, turns into a REFUSED stamp, cracks and falls away by 41.7 s.

Every spoken line is captioned in a readable box with a speaker tag, and the boxes never cover a face. The picture follows the words: the Party Mode toggle is crossed out on "does not program a Party Mode", the retrieval highlights "Tom laughed at my joke", and the final bubble matches the quoted line.

## Largest gap
The cut-out plates show their edges.
- From the cafe push-in at about 38 s to the final frame, the SMALLVILLE CAFE background plate ends in a hard vertical edge mid-frame (x about 490-545). Sky and ground jump from the cafe to a flat hazy strip; this is clear at 41.2 s and 48.45 s.
- The plate's square top-left corner also shows in the sky at 29.5 s.
- In the last frame the Simulacrum is cropped to her hand, her orb and a sliver of body at the extreme left. The closing image reads as a broken composite rather than a finished picture.

A smaller defect is a thin orange outline rectangle. It flickers in empty sky above the robot at 0.31, 1.25, 1.35, 2.29, 4.17, 5.21 and 6.25 s, then outlines the robot's IF/THEN bubble at 13.375 and 14.375 s. It looks like a leftover debug box.

## Lesser notes (not required for pass)
- From about 1.6 to 6.2 s only a label changes, about 4.5 s with nothing meaningful moving.
- In the bedroom (15-28 s), Isabella is a pale, grey, long-haired figure that looks like the Simulacrum's twin. At the cafe she is a dark-haired woman in a red dress, so a viewer may not read them as the same agent.
- The Simulacrum's close-up cut shows a hard stair-step edge at lower left and a cyan smear off her fingertips (around 21 s).

## Repair condition
These must hold, checked in the frames:
1. From 29 s to 48.5 s the background is continuous, with no vertical or horizontal plate edge in sky or ground. Check 29.5 s around (665,140), and 41.2 s and 48.45 s across x = 480-560.
2. In the final frame (48.45 s) the Simulacrum is either wholly in frame or wholly out.
3. No orange outline rectangle appears in any frame from 0 to 15 s. Check 0.313, 1.25, 4.17, 5.21, 13.375 and 14.375 s.
