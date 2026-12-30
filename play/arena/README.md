# House Arena

A furnished house, two floors, where everything is a real thing: 1,024 things in 2,228 pieces, on [Rapier](https://rapier.rs) physics. Furniture has weight and can be pushed, carried, thrown and broken into its parts. Inside walls come apart in 714 panels. Windows shatter. Doors swing. Outside walls, floors and ceilings hold, so the map keeps its shape. The stairs join both floors.

Games so far: Robot Raid, Smash, Seek, Hide, and Just play.

In Hide the family looks for you, drawn as flat paper figures from `../cast/`. Each one searches in their own way (`WHO` in `games.js`): one naps, one stops for a snack, one shouts for the others, two who meet stop to talk. The dog can smell you. It sits down by you and barks until somebody comes, unless you throw the ball.

## Add a game

A game is one entry in `K.list` in `games.js`:

```js
K.list.push({id:'tag', n:'Tag', d:'One line for the menu.',
  start(S){ K.player(33.4, .05, -9.5, 1.25, ['hammer','hands','blaster','boomer']); S.left = 60; S.score = 0 },
  tick(S, dt, input){ S.left -= dt; if (S.left <= 0) K.finish(true) },      // 60 times a second
  ev(S, e){ if (e.k === 'break') S.score += e.pay } });                      // things that happened
```

What the arena (`arena.js`) gives every game, in feet, x right, y up, z toward the street:

- `A.things` everything in the house: `.live`, `.k` (`move`, `mount`, `tile`, `glass`, `door`), `.mass`, `.hp`, `.body`
- `A.hurt(thing, amount, at, direction)`, `A.blast(x,y,z, reach, damage, push)`, `A.throwBall(...)`
- `A.addBody({x,y,z,r,tall})`, `A.walk(body, speedX, speedZ, dt)`, `A.jump(body, feet)`
- `A.grab(thing)`, `A.carry(...)`, `A.letGo(...)`
- `A.sees(...)` is there a clear line between two points, `A.room(x,y,z)` which room
- `A.flow(how much it minds breaking things)` a map of the way to anywhere. It changes as walls fall. `Infinity` keeps to open floor.
- `K.bot(...)` and `K.steer(...)` a robot that walks there, and says what is in its way
- events in `A.ev`: `break`, `hit`, `thump`, `boom`, `tap`, `land` and more

## Files

- `house.js` the house as pieces and boxes, packed. Shapes only: no photos, no film, no place. The garden is made up.
- `arena.js` physics, breaking, walking, finding a way. No drawing, runs in Node.
- `games.js` you, the tools, the robots, the games. No drawing.
- `app.js`, `page.html` the page. Every loose piece reads its place from one small texture, so broken things cost no extra drawing.
- `vendor/rapier.js` Rapier 0.21.0, Apache-2.0.
- `node build.cjs` makes the one-file `index.html`.
- `node tests/arena.cjs [house|smash|seek|hide|raid|all] [games]` robot players in the real physics.
- `NODE_PATH=$(npm root -g) node tests/arena-page.cjs` the page by touch, mouse and keys. `PART=phone|small|wide` runs one part.
