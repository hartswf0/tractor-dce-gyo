# Race to the Couch

A cartoon race through the real furnished 3D house, in one unbroken shot. The show starts in 16 seconds and everybody wants the couch.

- **Swipe** up to jump, down to slide, sideways to dodge. Arrow keys work too. Chalk arrows on the floor show how for the first few runs.
- **Run well** and you go faster. Fast enough, keep left in the dining room and go straight through the wall.
- **Get there in time** and something new happens on the couch. There are 16, and each leaves its picture on the string over the fireplace. Tap a picture to see it again.
- **On the start screen** swipe the TV to change the way in, swipe the person to change who you are, tap to go. Two, four and seven pictures open the other three ways.
- Nothing lies over the picture. The only controls outside it are the strip at the bottom.

## The whole house, opened up

Press **house** on the strip, or put two fingers on the TV room, or open the page with `#house`. The roof and ceilings are off, the top floor floats over the bottom one, and whichever outside walls face you drop to knee height. The same rooms, the same things, the same people, still one camera take.

- **Drag** to turn, pinch to come nearer, tap a room to fly to it, tap it again to fly back.
- **Pick anybody up** and drop them on something: they sit, bathe, nap, cook, or meet somebody. Left alone, they live here and find things to do.
- **Hold a thing** to lift it. Another finger turns it. It lands on the nearest free spot. **undo** puts everything back, step by step.
- **Seventeen real things do what they should not.** A few red marks show where to start; the rest are found by tapping. Finds are kept on the device.
- **Touch the paper sun** for night. Every lamp comes on, and a tap on the dark sends up a firework. After dark on your own clock it opens at night.
- **film** plays the last surprise again and films it, with its sound. **send** hands the film and a link to whatever you send things with. The link shows a picture and opens on that very surprise. After a race, **send** passes on your time to beat.
- **replay** runs your last race from above. Drag along the strip to run it back and forth, one pose at a time.
- Tap the painting over the couch for pencil or paint. Each room has its own quiet sound when you are near it.

How it is made: `node build.cjs` puts everything in one file, `index.html`, with no network. The house, the physics and the sound kit come from `../arena`, the people and dogs from `../cast`. The signs in the shed are drawn ones. `SIGNS=<file> OUT=<outside this folder> node build.cjs` makes a copy that hangs photographs instead; it will not write one in here, and that copy never films: it only sends the public link.

| File | What is in it |
|---|---|
| `route.js` | the four ways through the rooms |
| `race.js` | the race itself, no pictures: jumps, slides, the others and their habits |
| `look.js` | the inked look, and the paper people posed twelve times a second while the camera stays smooth |
| `gags.js` | what happens on the couch |
| `dolls.js` | the opened house: the people living in it, picking up and putting down, the surprises, undo, the replay |
| `isles.js` | the shed and the farm beside the house: their walls, signs and furniture, what people do there, four more surprises |
| `night.js` | the night and its lamps, the bonfire, fireworks (seventeen surprises in all) |
| `play.js` | two games out there: fetch everybody with the truck, thirty seconds of bottle caps |
| `share.js` | filming a surprise as a clip, sending it, links that open on something |
| `../go/build.cjs` | the small pages with a picture that those links go through |
| `app.js` | the camera, the TV, the string of pictures, sound, touch |

Whatever comes between the camera and the runner opens up, so a wall or a door never hides you.

Tests: `node tests/couch.cjs` (ways and robot players) and `node tests/couch-page.cjs` (real swipes and taps, every gag, memory). `PART=phone`, `small`, `wide` or `gags` runs one part. `node tests/doll.cjs` does the same for the opened house (`PART=hands`, `small`, `all1`, `all2`, `isles`, `back`, `night`, `links`, `film`, `drive` or `toss`).
