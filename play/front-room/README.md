# Front room

One real room, measured from film, with two doors, a dim middle and three white cube cases. The page shows four ways to set it up, lets you move the furniture, and shows what twelve schools of feng shui and kitchen flow end up with.

- `plans.js` the room, the furniture sizes, the four builds, and the checks (door swings, closet, walking paths, sight lines)
- `room.js` the 3D room, exported piece by piece from the house model
- `view.js` the 3D view
- `app.js` the page
- `swarm.cjs` the search. `node swarm.cjs edge` runs one. Each plan and each school has its own, with its own weights. It is a plain evolutionary search, not AI agents
- `light.json` foot-candles at leaf height on a half-foot grid for December, March and June
- `bundle.cjs` packs the search results and the light map into `swarm.js`

No plan uses more than the three cases that are in the room. The schools are a reading of published ideas. Nobody named made or approved this.

Test: `node tests/front-room.cjs`
