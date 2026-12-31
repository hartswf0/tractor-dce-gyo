# The Good Spot

A cartoon in 13 very short episodes. Seven people, two dogs, one house, and one good corner of the couch.

Open `index.html`. Turn the dial or pick one from the guide. The words are in the strip under the picture, never on it. `index.html#7` opens channel 7.

Nothing in it is a video. The house is the one from the games next door, the people are the drawings in `../cast/draw.js`, and every episode is a short script that runs in the page.

## The files

- `eps_0.js`: the titles, the names of everybody, the cards. `eps_a.js` to `eps_d.js`: the episodes.
- `show.js`: what a script can say. `S.say('cap', 'Who has the remote?')` speaks a line and moves the mouth, `S.act('gold', {p: 'bow'})` changes a pose, `S.go` walks, `S.cut` moves the camera, `S.on('cap')` finds a good close-up by itself and hides whoever stands in the way.
- `v01.js` to `v13.js`: the voices of each episode in one sound file, with the time of each line and how far the mouth opens. The voices are made by a computer.
- `player.js`, `page.html`: the TV and the page round it.
- `meta.js`: how long each one runs, and its small picture.

Build it from the repo folder: `node play/couch/build.cjs season`.

`index.html#bench` shows only the picture and waits to be driven from outside. Tests and films use it.

## Rules the show keeps

- 24 pictures a second for the camera. People are drawn again on every second one, and on every one when they move fast.
- A pose is held long enough to read. Moves get there early, go a little past, and settle.
- Eyes go first, then the head, then the body.
- Nothing sits on the picture except the show's own titles.
- Every episode has its own couch joke before the title.

## Where the ideas come from

The way of moving comes from the long tradition of drawn TV comedy: held poses, quick turns, one joke per shot. The people, the stories, the words, the voices and the music are our own. Nothing is copied from another show.

Test it with `node tests/season.cjs page`, and `node tests/season.cjs 1,2,3` for the episodes.
