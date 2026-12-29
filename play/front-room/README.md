# Front room makeover

One small, dim room with two doors, and six different kinds of room it could be. Every one takes the sliding door off the closet, hangs a curtain there, and gives the door a new job: rolling bench, pin-up board and folding table, low table, window shelf, daybed, or half of one big table. Each uses the same three white cases, the same desk and all three chairs.

- `rooms.js` the room, the furniture, the six designs, and how a layout is judged: does it fit, how wide is the way from door to door, how much floor is there to get up from each seat, how far you walk in a day, how much light falls where you read and work.
- `swarm.cjs` an ordinary evolutionary search. `all.sh` runs three separate swarms per design, then a last one that starts from their survivors (about 100,000 layouts per design). Layouts are kept in piles by where the armchair and the main table ended up, so different ideas survive side by side. Broken layouts are mended by moving the pieces to blame.
- `bundle.cjs` puts the results in `swarm.js`. `light.json` is the measured daylight on the floor.
- `room.js` the baked 3D pieces, `view.js` the 3D view, `app.js` the page. `index.html#bench`, `#empty`, `#closet`, `#window`, `#daybed` and `#big` open each room.

Test: `node tests/front-room.cjs`
