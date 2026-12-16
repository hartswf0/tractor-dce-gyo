// scene.js — M-33 R1 "We are birthing a god" · SCION 89 Wes Anderson / Robert Yeoman — Geometry That Times an Encounter.
// A pyramid cut from page 4 is built tier by tier on a dead-centre axis while THE SINGULARITARIAN, cut from the same page,
// stands on that axis and presents it. The tiers keep a schedule (lowered, left, right, left); the last one, HUMANITY
// (RESOURCE/TOOL), rolls over him and locks on the word "tool". The staging data is plan.js; the drawing is stage.js.
import { makeScene } from './stage.js';
const S = makeScene('final');
export const setup = S.setup, draw = S.draw;
export const subtitles = false;   // the scene draws the house subtitle itself (every spoken word), with his film colour
