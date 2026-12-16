// scene.js — M-32 R1 "Can machines think?" · SCION 22 (Adobe Character Animator — live performance capture), EDITED take.
// The Sceptic (cut from page 6) argues at a silent teleprinter (page 6). His own voice is the capture: perf.js gates it into
// phrases and word dips, an editable beat sheet turns those into held poses, jabs, stamps and props; puppet.js draws the rig.
// The raw live take of the same capture is scene_live.js (render it with --scene scene_live.js for the comparison).
import { makeScene } from './puppet.js';
const S = makeScene('edited');
export const setup = S.setup, draw = S.draw;
