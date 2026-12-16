// scene_diag.js — the reduced-decoration diagnostic cut of the same round: same routes, locks, camera and timing,
// no texture, glow, shadow or cables, with cue names and camera state printed. Render: --scene scene_diag.js --out diag.mp4
import { makeScene } from './stage.js';
const S = makeScene('diag');
export const setup = S.setup, draw = S.draw;
export const subtitles = false;
