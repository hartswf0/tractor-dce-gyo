// control.js — the unregistered comparison cut (SCION 59 deliverable). Same sources, same order, same states, same timing
// as scene.js; the only difference is the placement: each source is fitted whole into the frame instead of being put at
// the anchor. Render: node tools/onyx/render.mjs films/onyx/M-41/R6 --scene control.js --out control.mp4 --audio round.wav
import * as S from './scene.js';
export const setup = S.setup;
export function draw(ctx, t, api) { S.drawWith(ctx, t, api, false); }
