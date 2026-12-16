// puppet.js — the Sceptic puppet, the teleprinter and the stage for M-32 R1. scene.js (edited take) and
// scene_live.js (raw live take, for the live/processed comparison) both build from makeScene(mode).
import { editedTake, liveTake, resolveBeats, impulse } from './perf.js';

// ---- puppet layer naming (Character Animator style: named layers with their own pixels, pivots and handles) -------
// All coordinates are pixels of assets/sceptic.png (577×848, cut from page 6 of the chapter's figure pages).
export const RIG = {
  name: 'THE SCEPTIC',
  '+Head': { poly: [[0, 0], [577, 0], [577, 676], [470, 666], [420, 636], [330, 616], [250, 596], [180, 561], [90, 561], [0, 576]], pivot: [300, 600] },
  '+Body': { poly: [[0, 560], [90, 545], [180, 545], [250, 580], [330, 600], [420, 620], [470, 650], [577, 660], [577, 848], [0, 848]] },
  'Jaw':   { poly: [[455, 507], [490, 498], [522, 488], [577, 488], [577, 560], [540, 600], [515, 611], [480, 611], [440, 603], [395, 588], [380, 560], [400, 530]], pivot: [300, 480], maxRot: .046, frontX: 485 },
  'Mouth': { upperLip: [[455, 507], [490, 498], [522, 488]], colour: '#2a1210' },
  'Right Eye': { upper: [[432, 327], [452, 315], [471, 305]], lower: [[432, 328], [452, 334], [474, 336]], iris: [464, 321], skin: '#f7eabd', white: '#ebe1c3', ink: '#1c1611' },
  'Brow':  { poly: [[400, 313], [420, 290], [450, 265], [482, 264], [506, 271], [506, 301], [488, 299], [460, 291], [430, 299], [405, 317]], pivot: [455, 285], skin: '#f7eabd' },
  'Gears': [[165, 162, 71, 1], [117, 270, 53, -1], [125, 372, 45, 1], [295, 287, 35, -1], [215, 70, 24, -1]],   // cx, cy, r, direction
  'Tubes': [[273, 140, 40], [340, 150, 36], [404, 152, 36]],
};
const SC = { x: 18, y: -14, s: .86 };                       // where the Sceptic stands on screen
const TP = { x: 662, y: 14, s: .72 };                      // the teleprinter (677×885 PNG, page 6)
const PAPER = { x: 190, y: 16, w: 284, h: 276, line: 250 };  // paper face in teleprinter pixels; 'line' = print line above the platen
const BH = 236;                                              // paper feed per block

export function makeScene(mode = 'edited') {
  let I = {}, take, hc, hx, B;
  async function setup(api) {
    for (const k of ['sceptic', 'teleprinter', 'stamp', 'strawberry', 'cream', 'zero_one']) I[k] = await api.img(`assets/${k}.png`);
    I.plate = await api.img('assets/plate6.jpg');
    take = mode === 'live' ? liveTake(api.seg) : editedTake(api.seg);
    B = take.beats;
    hc = document.createElement('canvas'); hc.width = I.sceptic.width; hc.height = I.sceptic.height; hx = hc.getContext('2d');
    // the backdrop: the page's own green plate, painted out and softened, so the puppets read in front of it
    const bg = document.createElement('canvas'); bg.width = 1280; bg.height = 720; const b = bg.getContext('2d');
    b.fillStyle = '#4b5a41'; b.fillRect(0, 0, 1280, 720);
    b.filter = 'blur(10px) brightness(.62) saturate(.8)'; b.globalAlpha = .42; api.cover(b, I.plate, -20, -20, 1320, 760, { zoom: 1.0 }); b.filter = 'none'; b.globalAlpha = 1;
    b.strokeStyle = 'rgba(230,225,190,.05)'; b.lineWidth = 1;
    for (let x = 0; x <= 1280; x += 32) { b.beginPath(); b.moveTo(x + .5, 0); b.lineTo(x + .5, 720); b.stroke(); }
    for (let y = 0; y <= 720; y += 32) { b.beginPath(); b.moveTo(0, y + .5); b.lineTo(1280, y + .5); b.stroke(); }
    const g = b.createLinearGradient(0, 618, 0, 720); g.addColorStop(0, 'rgba(20,26,18,0)'); g.addColorStop(.06, 'rgba(20,26,18,.55)'); g.addColorStop(1, 'rgba(12,15,11,.8)');
    b.fillStyle = g; b.fillRect(0, 618, 1280, 102);                                                   // the desk
    b.fillStyle = 'rgba(230,220,180,.12)'; b.fillRect(0, 620, 1280, 2);
    I.bg = bg;
  }

  const poly = (c, pts) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };
  const rotP = ([x, y], [px, py], a) => [px + (x - px) * Math.cos(a) - (y - py) * Math.sin(a), py + (x - px) * Math.sin(a) + (y - py) * Math.cos(a)];

  // ---- the head layer, rebuilt each frame from the PNG: gears, soul tubes, eye, jaw -----------------------------------
  function buildHead(S) {
    const im = I.sceptic; hx.setTransform(1, 0, 0, 1, 0, 0); hx.clearRect(0, 0, hc.width, hc.height); hx.drawImage(im, 0, 0);
    // Gears: each turns by the accumulated (gated) voice, meshing neighbours counter-rotate
    for (const [cx, cy, r, dir] of RIG.Gears) {
      hx.save(); hx.beginPath(); hx.arc(cx, cy, r, 0, Math.PI * 2); hx.clip(); hx.translate(cx, cy); hx.rotate(dir * S.gear * 2.2 * 60 / r); hx.drawImage(im, -cx, -cy); hx.restore();
    }
    // Tubes: the "immortal soul" lights in his valves on the word, and stays lit
    if (S.glow > .01) {
      hx.save(); hx.globalCompositeOperation = 'source-atop';
      for (const [cx, cy, r] of RIG.Tubes) { const g = hx.createRadialGradient(cx, cy, 2, cx, cy, r * 1.25); g.addColorStop(0, `rgba(255,170,70,${.85 * S.glow})`); g.addColorStop(.5, `rgba(255,107,53,${.55 * S.glow})`); g.addColorStop(1, 'rgba(255,107,53,0)'); hx.fillStyle = g; hx.fillRect(cx - r * 1.3, cy - r * 1.3, r * 2.6, r * 2.6); }
      hx.restore();
    }
    // Right Eye: lid closure and iris (eyeline) redrawn in ink over the page's eye
    const E = RIG['Right Eye'];
    hx.save(); poly(hx, [...E.upper, ...E.lower.slice().reverse()]); hx.fillStyle = E.white; hx.fill(); hx.clip();
    hx.fillStyle = E.ink; hx.beginPath(); hx.ellipse(E.iris[0] + 0, E.iris[1] + S.gy, 3.6, 9.5, 0, 0, Math.PI * 2); hx.fill(); hx.restore();
    const lidPts = E.upper.map(([x, y], k) => [x, y + (E.lower[k][1] - y) * S.lid]);
    hx.save(); poly(hx, [...E.upper.map(([x, y]) => [x - 1, y - 3]), [475, 302], ...lidPts.slice().reverse()]); hx.fillStyle = E.skin; hx.fill(); hx.restore();
    hx.save(); hx.strokeStyle = E.ink; hx.lineCap = 'round'; hx.lineJoin = 'round';
    hx.lineWidth = 3.4; hx.beginPath(); lidPts.forEach(([x, y], i) => i ? hx.lineTo(x, y) : hx.moveTo(x, y)); hx.stroke();
    hx.lineWidth = 1.8; hx.beginPath(); E.lower.forEach(([x, y], i) => i ? hx.lineTo(x, y) : hx.moveTo(x, y)); hx.stroke(); hx.restore();
    // Brow: raised for the question, lowered and tilted for the verdict
    const Bw = RIG.Brow;
    if (Math.abs(S.brow) > .2) {
      hx.save(); poly(hx, Bw.poly); hx.fillStyle = Bw.skin; hx.lineWidth = 3; hx.strokeStyle = Bw.skin; hx.fill(); hx.stroke(); hx.restore();
      hx.save(); hx.translate(Bw.pivot[0], Bw.pivot[1] + S.brow); hx.rotate(S.brow * .012); hx.translate(-Bw.pivot[0], -Bw.pivot[1]); poly(hx, Bw.poly); hx.clip(); hx.drawImage(im, 0, 0); hx.restore();
    }
    // Jaw + Mouth: viseme opening rotates the chin block about the jaw hinge
    const J = RIG.Jaw, a = S.jaw * J.maxRot;
    if (a > .002) {
      hx.save(); poly(hx, J.poly); hx.clip(); hx.clearRect(J.frontX, 0, hc.width - J.frontX, hc.height); hx.restore();
      const lip = RIG.Mouth.upperLip, low = lip.map((p, k) => k === 0 ? p : rotP(p, J.pivot, a));   // corner pinned: the opening is a wedge
      hx.save(); poly(hx, [...lip, ...low.slice().reverse()]); hx.fillStyle = RIG.Mouth.colour; hx.fill(); hx.restore();
      hx.save(); hx.translate(J.pivot[0], J.pivot[1]); hx.rotate(a); hx.translate(-J.pivot[0], -J.pivot[1]); poly(hx, J.poly); hx.clip(); hx.drawImage(im, 0, 0); hx.restore();
    }
  }

  function drawSceptic(ctx, S) {
    buildHead(S);
    const H = RIG['+Head'], [px, py] = H.pivot;
    // head (with neck) first, then the collar over it; the body follows the lean at a third
    ctx.save(); ctx.translate(SC.x + S.lean, SC.y + Math.max(0, -S.lean) * .08); ctx.scale(SC.s, SC.s);
    ctx.translate(px, py); ctx.rotate(S.pitch); ctx.translate(-px, -py);
    poly(ctx, H.poly); ctx.clip(); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 22; ctx.shadowOffsetX = 6; ctx.drawImage(hc, 0, 0); ctx.restore();
    ctx.save(); ctx.translate(SC.x + S.lean * .33, SC.y); ctx.scale(SC.s, SC.s); poly(ctx, RIG['+Body'].poly); ctx.clip(); ctx.drawImage(I.sceptic, 0, 0); ctx.restore();
  }

  // ---- the teleprinter: the Child Machine's only body in this round. It prints his words and takes his stamps. -------
  function drawTeleprinter(ctx, t, api) {
    const typing = t > B.ask && t < B.think + .6 ? 1 : 0;
    let jolt = 0; for (const s of take.stamps) jolt += 4 * Math.max(0, impulse(t, s.t, { pre: .01, rise: .03, decay: .12, anti: 0 }));
    const dx = typing * .8 * api.noise(t * 30, 2);
    // contact shadow on the desk (who touches what: the machine sits on the desk)
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.filter = 'blur(9px)'; ctx.beginPath(); ctx.ellipse(TP.x + 338 * TP.s, TP.y + 876 * TP.s + 2, 226, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(TP.x + dx, TP.y + jolt); ctx.scale(TP.s, TP.s);
    ctx.drawImage(I.teleprinter, 0, 0);
    // the paper feeds one block per challenge
    const feeds = [B.sonnet, B.straw, B.mistake];
    let feed = 0; for (const tf of feeds) feed += api.span(t, tf - .28, tf - .02, api.ease.inOut);
    ctx.save(); ctx.beginPath(); ctx.rect(PAPER.x, PAPER.y, PAPER.w, PAPER.h); ctx.clip();
    for (let k = 0; k < 2; k++) drawBlock(ctx, k, PAPER.line - 200 + (k - feed) * BH, t, api);
    ctx.restore();
    // props sit on the paper but may overhang it; they ride up with the feed and fade as they pass the roll
    for (let k = 2; k < 4; k++) { const y0 = PAPER.line - 200 + (k - feed) * BH; ctx.save(); ctx.globalAlpha = api.clamp((y0 + 140) / 120); if (ctx.globalAlpha > 0) drawBlock(ctx, k, y0, t, api); ctx.restore(); }
    // landed stamps are ink on the paper (multiplied, so the thing they condemn still reads) and travel with it
    ctx.save(); ctx.beginPath(); ctx.rect(PAPER.x - 40, PAPER.y, PAPER.w + 80, PAPER.h); ctx.clip(); ctx.globalCompositeOperation = 'multiply';
    take.stamps.forEach((s, i) => { const y0 = PAPER.line - 200 + (s.block - feed) * BH; if (t >= s.t) { ctx.globalAlpha = api.clamp((y0 + 100) / 100); if (ctx.globalAlpha > 0) drawStamp(ctx, s, i, y0, t, api, true); } });
    ctx.restore();
    // stamps still in the air are not clipped
    take.stamps.forEach((s, i) => { if (t < s.t && t > s.t - .2) drawStamp(ctx, s, i, PAPER.line - 200 + (s.block - feed) * BH, t, api, false); });
    // the machine's whole reply in this round: a cursor, waiting
    if (t > B.end + .15) { const on = Math.floor((t - B.end - .15) / .27) % 2 === 0; if (on) { ctx.fillStyle = '#2a2a24'; ctx.fillRect(PAPER.x + 26, PAPER.line + 2, 16, 26); } }
    ctx.restore();
  }

  const CX = PAPER.x + PAPER.w / 2;
  function drawBlock(ctx, k, y0, t, api) {        // y0 = top of block k in paper pixels; block content spans y0 .. y0+200
    if (y0 > PAPER.y + PAPER.h || y0 + 210 < PAPER.y) return;
    ctx.save(); ctx.textAlign = 'center'; ctx.fillStyle = '#26231d';
    if (k === 0) {                                   // "CAN MACHINES / THINK?" typed as he says it
      const p0 = take.ps[0], a = 'CAN MACHINES', b = 'THINK?';
      const na = Math.round(a.length * api.span(t, p0.t0, B.think)), nb = Math.round(b.length * api.span(t, B.think, p0.t1 - .1));
      ctx.font = '700 34px "JetBrains Mono"'; ctx.textAlign = 'left';
      const w = ctx.measureText(a).width, x0 = CX - w / 2;
      ctx.fillText(a.slice(0, na), x0, y0 + 92); ctx.fillText(b.slice(0, nb), x0, y0 + 140);
    } else if (k === 1) {                            // the sonnet: a title and fourteen empty lines' worth of nothing
      const v = api.span(t, B.sonnet - .25, B.sonnet + .5);
      if (v > 0) {
        ctx.font = 'italic 700 30px "Merriweather"'; ctx.globalAlpha = Math.min(1, v * 3); ctx.fillText('Sonnet', CX, y0 + 50);
                ctx.strokeStyle = 'rgba(40,36,30,.55)'; ctx.lineWidth = 1.5;
        for (let i = 0; i < 6; i++) { const w = 200 * api.clamp(v * 6 - i); ctx.beginPath(); ctx.moveTo(CX - 100, y0 + 88 + i * 22); ctx.lineTo(CX - 100 + w, y0 + 88 + i * 22); ctx.stroke(); }
      }
    } else if (k === 2) {                            // strawberries … and cream
      const s1 = api.span(t, B.straw - .1, B.straw + .25, api.ease.back), s2 = api.span(t, B.cream - .3, B.cream - .02, api.ease.back);
      if (s1 > 0) api.sprite(ctx, I.strawberry, { x: CX - 70, y: y0 + 92, scale: 1.5 * s1, rot: -.08, shadow: 8 });
      if (s2 > 0) api.sprite(ctx, I.cream, { x: CX + 72, y: y0 + 100, scale: 1.4 * s2, rot: .05, shadow: 8 });
    } else if (k === 3) {                            // the mistake it "cannot" make
      const s = api.span(t, B.mistake - .08, B.mistake + .22, api.ease.back);
      if (s > 0) api.sprite(ctx, I.zero_one, { x: CX, y: y0 + 86, scale: .4 * s, shadow: 8 });
    }
    ctx.restore();
  }

  function drawStamp(ctx, s, i, y0, t, api, landed) {
    const rot = [-.16, .1, -.12, .14][i % 4], d = t - s.t;
    let sc = .5, al = .95, lift = 0;
    if (!landed) { const x = api.clamp((d + .2) / .2); sc = .5 * (1.9 - .9 * api.ease.in(x)); al = .3 + .62 * x; lift = -140 * (1 - api.ease.in(x)); }
    else if (d < .12) sc = .5 * (1 + .06 * (1 - d / .12));
    api.sprite(ctx, I.stamp, { x: CX + 34, y: y0 + 150 + lift, scale: sc, rot, alpha: al, shadow: landed ? 0 : 20 });
  }

  function draw(ctx, t, api) {
    ctx.drawImage(I.bg, 0, 0);
    const S = take.state(t);
    drawTeleprinter(ctx, t, api);
    drawSceptic(ctx, S);
    // a dust puff of ink at each stamp impact, so the hit reads with the sound off
    for (const s of take.stamps) { const d = t - s.t; if (d >= 0 && d < .3) { ctx.save(); ctx.globalAlpha = .5 * (1 - d / .3); ctx.strokeStyle = '#ff6b35'; ctx.lineWidth = 3;
      const cx = TP.x + TP.s * (CX + 34), cy = TP.y + TP.s * (PAPER.line - 50); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + .3, r0 = 80 + 160 * d, r1 = r0 + 26; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 * .7); ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1 * .7); ctx.stroke(); } ctx.restore(); } }
    api.vignette(ctx, .5);
    api.text(ctx, 'R1 · CAN MACHINES THINK?', 560, 30, { size: 13, font: 'JetBrains Mono', weight: 700, color: '#ff6b35', align: 'center', alpha: .9 });
    if (mode === 'live') api.text(ctx, 'LIVE CAPTURE · RAW', 560, 50, { size: 12, font: 'JetBrains Mono', color: '#c9c2b8', align: 'center' });
  }
  return { setup, draw, take: () => take };
}
