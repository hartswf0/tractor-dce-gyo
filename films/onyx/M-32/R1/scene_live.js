// scene_live.js — the same argument driven by the raw capture (continuous response, loudness-bound triggers). Comparison only.
import { makeScene } from './puppet.js';
const S = makeScene('live');
export const setup = S.setup, draw = S.draw;
