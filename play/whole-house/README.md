# Whole House

A furnished house in 3D, two floors. Be a person (take 12 things home), a cat (catch 8 mice) or a mouse (steal 10 cheeses while a cat hunts you).

- `house.js` the shapes and the solid map, packed. Shapes only: no photos, no film, no place. The garden is made up.
- `world.js` walking, stairs, animals and the three games. No drawing, runs in Node.
- `app.js`, `page.html` the page. `node build.cjs` makes the one-file `index.html`.
- `node tests/whole-house.cjs` robot players. `NODE_PATH=$(npm root -g) node tests/whole-house-page.cjs` the page by touch and keyboard.
