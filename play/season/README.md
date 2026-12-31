# The Good Spot

A cartoon in 13 very short episodes. Seven people, two dogs, one house, and one good corner of the couch.

Open `index.html`. Turn the dial or pick one from the guide. The words are in the strip under the picture, never on it. `index.html#7` opens channel 7.

`index.html` plays finished films from `films/`. `live.html` is the same show drawn on the spot by the page, with no video at all: that is also what the films are made from. The house is the one from the games next door, the people are the drawings in `../cast/draw.js`, and every episode is a short script.

## The files

- `eps_0.js`: the titles, the names of everybody, the cards. `eps_a.js` to `eps_d.js`: the episodes.
- `show.js`: what a script can say. `S.say('cap', 'Who has the remote?')` speaks a line and moves the mouth, `S.act('gold', {p: 'bow'})` changes a pose, `S.go` walks, `S.cut` moves the camera, `S.on('cap')` finds a good close-up by itself and hides whoever stands in the way.
- `v01.js` to `v13.js`: the voices of each episode in one sound file, with the time of each line and how far the mouth opens. The voices are made by a computer.
- `player.js`, `page.html`: the TV and the page round it, for the films. `live-player.js`, `live-page.html`: the same for the live one.
- `films/`: the thirteen films, a still of each, and its words with their times.
- `film/`: what makes the films. `core.cjs` winds the live page to any moment, `render.cjs` draws the pictures, `sound.cjs` works out the soundtrack, `make.sh` does it all.
- `meta.js`: how long each one runs, and its small picture.

Build the live page from the repo folder: `node play/couch/build.cjs season`. Make a film again with `play/season/film/make.sh 7`. Then build the page with the films: `node play/season/build.cjs`.

`live.html#bench` shows only the picture and waits to be driven from outside. Tests and films use it.

## Rules the show keeps

- 24 pictures a second for the camera. People are drawn again on every second one, and on every one when they move fast.
- A pose is held long enough to read. Moves get there early, go a little past, and settle.
- Eyes go first, then the head, then the body.
- Nothing sits on the picture except the show's own titles.
- Every episode has its own couch joke before the title.

## Where the ideas come from

The way of moving comes from the long tradition of drawn TV comedy: held poses, quick turns, one joke per shot. The people, the stories, the words, the voices and the music are our own. Nothing is copied from another show.

Test it with `node tests/season.cjs page`, and `node tests/season.cjs 1,2,3` for the episodes.
