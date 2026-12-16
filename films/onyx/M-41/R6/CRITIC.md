# M-41 · R6 "The silver burns" — independent critic

**Verdict: repair.**

I judged only `round.mp4`: 22.33 s, 1280x720 at 24 fps, H.264 with AAC audio. The voice is clearly audible (mean -24.5 dB, peak -5.4 dB). I read one 48-frame overview sheet and six dense sheets (0–2.5, 2.5–5.6, 5.4–9.4, 9.3–13.6, 13.8–17.6 and 18.5–22.33 s). I also looked at full-size frames at 0, 18.7 and 22.29 s and at a strip of the top-left corner every half second.

## What works
- **The theorem shows.** A silver denarius in an open palm is the anchor. By hard cuts, it holds the same screen place and size while it becomes a well mouth, a sack mouth, a broken loaf, a brass scale pan, a crown of thorns on a purple robe, the Money-Changer's face, a wax seal with scales and a hand mirror. The form stays steady and the material changes, with no morph. The meaning grows darker as it goes, from payment to trap to sacrifice to self-justification.
- **Picture follows the voice.** Coins drop into the palm on "thirty pieces of silver" (about 1.0–2.4 s). The coin floods red on "the substitution fails" (4.8–5.2 s). A hand empties the scale pan on "the exchange" (5.8–6.8 s). The crown of thorns comes in on "the sacrifice" (7.3 s). The pleading face cuts in exactly on "I am innocent!" (9.5 s), and the seal comes in on "I followed the rule!" (10.9 s). The coin glows on "the silver burns" (14.7 s) and turns over to a skull on "The Joker has turned up a skull" (16.4–16.9 s), which is the beat the round had to deliver. No stretch of more than about four seconds goes without a meaningful change.
- **The ending is clear.** The skull coin stands on a field, rolls off its anchor position and out of frame (18.7–20.5 s). The furrows then run red under three crosses, with a broken potter's jar in the foreground. This is the field of blood, and it closes the round properly.
- Subtitles are large and readable, carry speaker tags and hide nothing important. Every spoken line appears on screen. The first frame is complete.

## Largest gap
A debug or production HUD is burned into the top-left corner for essentially the whole round, from about 0.25 s to the last frame. It shows a shot code and caption, such as "S01 coin · payment", "S02 well · a trap (R0: the brother in the pit)", "S06 crown · the sacrifice" or "S10 wheel · Akeldama, the field of blood bought with the silver". Under that is a line reading "anchor 640,290 r150 · registration confidence 1.00" (0.91 on the crown shot). It spells out each image's meaning before the viewer can feel it, which works against the "increasing instability of meaning" the theorem asks for. It also spoils the final frame. A viewer would not call this finished.

A minor note: in the closing field, a straight horizontal red bar runs from the centre to the right edge along the path where the coin rolled (from 20.6 s). It reads as a slightly stray mark against the perspective furrows. It is acceptable as it is and is not part of the repair condition.

## Repair condition
Re-render with the top-left HUD removed. Check frames sampled at 0.5, 3.0, 7.5, 12.0, 16.9, 19.0 and 22.29 s. In each, the region x 15–615, y 15–75 must show only scene art: no "S0x"/"S10" label and no "anchor … registration confidence" line. Leave everything else in the picture and the sound as it is.
