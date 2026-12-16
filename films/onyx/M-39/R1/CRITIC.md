# M-39 R1 "The stick" — independent critic

**Verdict: repair.**

I judged only `round.mp4`. It runs 13.54 s at 24 fps, 1280x720. It has one AAC audio track with an audible voice (mean -25.4 dB, peak -3.5 dB). I read eight sheets: one 48-frame overview, four 24-frame passes (0-3 s, 4.8-7.6 s, 7.4-10.4 s, 10.4-13.54 s), a crop of the stick crossing at 9.7-10.3 s, a crop of duck B at 10.8-13.5 s and a crop of the constraint panel. I also looked at full frames at 0, 8.75, 9.5, 9.96, 10.04, 10.125, 11.0, 12.6, 13.0 and the last frame.

## What works
- The theorem is on screen. From 7.5 s a CONSTRAINTS panel lists A and B held by the duck beaks and M held by the tortoise's jaw, each with a residual in px. It also shows a rigid |AB| = 560 row and a feet-planted/airborne row. A status line turns amber (RELAXING) as each contact snaps on and back to green (SOLVED within tolerance). A pointer crosshair moves around the beam. When the beam moves, the ducks and the tortoise follow it. Nothing teleports.
- The contacts happen when the words say. The ducks take the ends during "The Ducks take the ends in their beaks". The jaw catches after "The Tortoise bites the middle". The feet go "airborne" on "They lift off".
- The ending works. The tortoise hangs and swings by its bite, the camera rises and the residuals stay at 0.00 px. The last frame stands as a complete image, and so does the first.
- The cut-paper figures are clean, with no halos, holes or stray fragments. Every subtitle is readable, appears within three frames of its line and covers nothing important.
- The first 7.4 s carry only idle motion and small gestures: the tortoise lifts its head and the front duck leans in. It is quiet, but there is no stretch of more than four seconds where nothing changes.

## Largest gap
The second beak contact is wrong to the eye. From about 9.9 s to 12.6 s the right-hand duck (B) faces outward with its beak on the right end of the stick. So the stick is drawn running back through its breast and wing, and the duck looks skewered in the middle of the frame. Meanwhile the panel says B is held at 0.00 px. The solver meets the point contact but the figure does not, and that weakens the "two beaks and one bite on a single beam" the round has to show. A smaller case of the same problem: at 9.9-10.1 s the rising stick is drawn across the tortoise's legs, basket and shell for about six frames.

## Repair condition (checkable in frames)
From 9.5 s to the end, the stick must never be drawn over duck B's body or wing. Either duck B faces left, toward the stick, so the beam leaves its beak away from its body, or the beam sits behind duck B with only the beak in front of it. In the 9.9-10.1 s frames the stick must not be drawn over the tortoise's legs, basket or shell: it passes behind the tortoise or rises in front of its head. Keep the panel, the residuals and the timing as they are.
