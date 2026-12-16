// films/onyx/M-12/R1/scene.js — ONYX M-12 R1 "The golden thread" · SCION 1 (Terry Gilliam — Comic Cutout Metamorphosis)
// Only the Bishop's pointing finger moves. Each time it lands, a museum plaque and a gold thread snap onto what he names.
// Stage: page 1 of the chapter (the site at the edge of the city), Bishop's arm cut off the page as two paper cards
// (sleeve on a shoulder pivot, hand on a wrist pivot). Everything is in page-1 pixels; one camera matrix maps them to 1280x720.
// Choreography is data: gag.json (the transformation graph) -> build_timeline.py -> timeline.json (word-anchored seconds).
let TL, plate, sleeve, hand, slab, child, CAM;
const ARM = { piv: [85, 100], wrist: [222, 140], tip: [331, 157] };      // in the cut's own pixels (assets.json: arm.png)
const SLAB_AT = [989, 1144], CHILD = { x: 1450, s: 0.6, up: 950, down: 1330, eyes: [[57, 187], [102, 190]] };
const D2R = Math.PI / 180, TW = 12;                                     // the puppet is animated on twos (12 drawings a second)
const V = (a, b) => [a[0] - b[0], a[1] - b[1]], len = v => Math.hypot(v[0], v[1]), ang = v => Math.atan2(v[1], v[0]);
const rot = (v, r) => [v[0] * Math.cos(r) - v[1] * Math.sin(r), v[0] * Math.sin(r) + v[1] * Math.cos(r)];

export async function setup(api) {
  TL = await api.json('timeline.json');
  [plate, sleeve, hand, slab, child] = await Promise.all(['assets/plate.jpg', 'assets/sleeve.png', 'assets/hand.png', 'assets/slab.png', 'assets/child_warm.png'].map(p => api.img(p)));
  const S = api.W / 1930; CAM = [S, 0, 0, S, -300 * S, -385 * S];        // stage window on page 1: x 300..2230, y 385..1471
  const P = TL.pivot, wv = V(ARM.wrist, ARM.piv), hv = V(ARM.tip, ARM.wrist), ah = ang(hv);
  // pose solver (two-bone reach with a telescoping first bone): the fingertip lands on the target
  const pose = name => {
    const T = TL.targets[name]; let r, k, hb = 0;
    if (T.arm) { r = T.arm[0] * D2R; k = T.arm[1]; const w = wrist({ r, k }); hb = T.hand != null ? T.hand * D2R : ang(V(T.tip, w)) - r - ah; }
    else { const d = V(T.tip, P), D = len(d), along = Math.sqrt(Math.max(1, D * D - (wv[1] + hv[1]) ** 2)); k = Math.max(0.55, (along - hv[0]) / wv[0]); r = ang(d) - Math.atan2(wv[1] + hv[1], wv[0] * k + hv[0]); }
    return { r, k, hb };
  };
  const wrist = p => { const v = rot([wv[0] * p.k, wv[1]], p.r); return [P[0] + v[0], P[1] + v[1]]; };
  TL.wristOf = wrist; TL.ah = ah; TL.hv = hv;
  // keyframes: hold, depart at t - travel, arrive (contact) at t
  const keys = [{ t: 0, p: { r: 0, k: 1, hb: 0 }, e: 'hold' }]; let last = keys[0].p;
  for (const b of TL.beats) if (['raise', 'land', 'point'].includes(b.op)) {
    const p = pose(b.target), tr = b.travel || 0.3;
    keys.push({ t: b.t - tr, p: last, e: 'hold' }, { t: b.t, p, e: b.op === 'land' ? 'land' : 'point', b }); last = p;
  }
  TL.keys = keys; TL.lands = keys.filter(k => k.e === 'land').map(k => k.t);
  // names: plaques in the order they are spoken (the necklace order)
  TL.names = []; for (const b of TL.beats) if (b.op === 'name' || (b.op === 'land' && b.name)) TL.names.push({ id: b.target, t: b.t, ...TL.targets[b.target] });
  TL.neck = TL.beats.find(b => b.op === 'necklace'); TL.spin = TL.beats.find(b => b.op === 'spin');
  TL.emerge = TL.beats.find(b => b.op === 'emerge').t; TL.eyes = TL.beats.filter(b => b.op === 'eyes'); TL.frame = TL.beats.find(b => b.op === 'frame');
  TL.wag = TL.beats.find(b => b.op === 'wag'); TL.press = TL.beats.find(b => b.op === 'press');
  TL.toks = TL.beats.filter(b => b.op === 'land' && b.tok).map(b => ({ t: b.t, at: TL.targets[b.target].tip }));
  TL.mouthPings = TL.beats.filter(b => b.target === 'mouth' || b.op === 'name').map(b => b.t);
}

// ---------- the arm (pivot/card joints, held on twos) ----------
function armPose(t, api) {
  let tq = Math.floor(t * TW) / TW; for (const tl of TL.lands) if (tl <= t && tl > tq) tq = tl;   // a contact frame is never skipped
  const K = TL.keys; let i = K.length - 1; while (i > 0 && K[i].t > tq) i--;
  let p = { ...K[i].p };
  if (i < K.length - 1) { const a = K[i], b = K[i + 1]; if (tq > a.t) { const x = api.clamp((tq - a.t) / (b.t - a.t)); const e = (b.e === 'land' ? api.ease.out : api.ease.back)(x);
    p = { r: api.lerp(a.p.r, b.p.r, e), k: api.lerp(a.p.k, b.p.k, x * x * (3 - 2 * x)), hb: api.lerp(a.p.hb, b.p.hb, e) }; } }
  const { wag, press, spin } = TL;
  if (wag) p.hb += 0.32 * Math.sin((tq - wag.t0) * 2 * Math.PI * 2.4) * api.pulse(tq, wag.t0, wag.t1, 0.2);
  if (press) { const s = api.pulse(tq, press.t0, press.t1 + 0.1, 0.15); p.k += 0.035 * s * Math.sin(tq * 2 * Math.PI * 6); p.r += 0.012 * s * Math.sin(tq * 2 * Math.PI * 5); }
  if (spin && tq > spin.t0 && tq < spin.t1) { const u = (tq - spin.t0) / (spin.t1 - spin.t0); p.r -= 2 * Math.PI * api.ease.inOut(u); p.k += 0.8 * Math.sin(Math.PI * u); }   // windmill: the card swings wide
  for (const tl of TL.lands) { const d = t - tl; if (d >= 0 && d < 0.17) p.k -= 0.06 * (1 - d / 0.17) * Math.max(0.5, p.k / 2); }   // the jab recoils a little
  return p;
}
function drawArm(ctx, p) {
  const P = TL.pivot, w = TL.wristOf(p), lifted = Math.min(1, Math.abs(p.r) * 3 + Math.abs(p.k - 1) * 2);
  ctx.save(); ctx.shadowColor = `rgba(20,8,0,${0.45 * lifted})`; ctx.shadowBlur = 14; ctx.shadowOffsetX = 6; ctx.shadowOffsetY = 9;
  ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(p.r);
  const [px, py] = ARM.piv, cut = ARM.wrist[0] + 2;
  ctx.drawImage(sleeve, 0, 0, px + 1, sleeve.height, -px, -py, px + 1, sleeve.height);                      // shoulder card: never stretched
  ctx.drawImage(sleeve, px, 0, cut - px, sleeve.height, 0, -py, (cut - px) * p.k, sleeve.height);           // forearm: telescopes along its card
  ctx.restore();
  ctx.translate(w[0], w[1]); ctx.rotate(p.r + p.hb); ctx.drawImage(hand, -ARM.wrist[0], -ARM.wrist[1]);    // wrist card
  ctx.restore();
  const hr = p.r + p.hb, tv = rot(TL.hv, hr); return [w[0] + tv[0], w[1] + tv[1]];
}

// ---------- plaques and threads (substitution objects + the semantic graph made visible) ----------
function plaqueBox(ctx, n) { ctx.font = '700 46px "Merriweather"'; const w = ctx.measureText(n.label).width + 64; return { w, h: 78 }; }
function drawPlaque(ctx, n, t, api, bump) {
  const dt = t - n.t; if (dt < 0) return; const { w, h } = plaqueBox(ctx, n);
  const s = dt < 3 / 24 ? 1.55 - 0.55 * dt / (3 / 24) : 1 + 0.06 * Math.exp(-dt * 14) * Math.sin(dt * 60);   // slams in, then rings
  ctx.save(); ctx.translate(n.plaque[0], n.plaque[1] - bump); ctx.rotate((n.rot || 0) * D2R); ctx.scale(s, s);
  ctx.shadowColor = 'rgba(25,10,0,.55)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 7;
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#fbe6a2'); g.addColorStop(0.45, '#e2b45a'); g.addColorStop(1, '#b07f2c');
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 9); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.lineWidth = 5; ctx.strokeStyle = '#1c1006'; ctx.stroke();
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(60,32,8,.7)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16, 5); ctx.stroke();
  ctx.fillStyle = '#3b2208'; for (const x of [-w / 2 + 17, w / 2 - 17]) { ctx.beginPath(); ctx.arc(x, 0, 4.5, 0, 7); ctx.fill(); }
  ctx.font = '700 46px "Merriweather"'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#24140a'; ctx.fillText(n.label, 0, 3);
  ctx.restore();
}
const pin = (n, bump = 0) => [n.plaque[0], n.plaque[1] - 39 - bump];
function curve(a, b, sag) { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag]; return u => [(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * m[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * m[1] + u * u * b[1]]; }
function drawThread(ctx, a, b, t, t0, twist, phase, upto = 1) {
  const L = len(V(b, a)), dt = t - t0, sag = L * 0.1 * (1 + (dt > 0 ? 0.9 * Math.exp(-dt * 5) * Math.sin(dt * 26) : 0)), C = curve(a, b, sag), N = Math.max(12, Math.round(L / 12));
  const pts = []; for (let i = 0; i <= N; i++) { const u = i / N * upto; pts.push(C(u)); }
  const strand = (off) => { ctx.beginPath(); pts.forEach((p, i) => { const u = i / N, q = pts[Math.min(N, i + 1)], pr = pts[Math.max(0, i - 1)], nx = -(q[1] - pr[1]), ny = q[0] - pr[0], nl = Math.hypot(nx, ny) || 1;
    const o = twist * Math.sin(u * L / 26 + phase + off) * Math.min(1, u * 8, (1 - u) * 8); const x = p[0] + nx / nl * o, y = p[1] + ny / nl * o; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); };
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(40,18,2,.8)'; ctx.lineWidth = 10; strand(0); if (twist > 0.3) { ctx.lineWidth = 7; strand(Math.PI); }   // ink under the gold
  ctx.shadowColor = 'rgba(255,196,70,.9)'; ctx.shadowBlur = 12;
  ctx.strokeStyle = '#ffcf55'; ctx.lineWidth = 6; strand(0); if (twist > 0.3) { ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = 3.4; strand(Math.PI); }
  ctx.restore(); return C;
}
function drawGraph(ctx, t, api, bumpOf) {
  const M = TL.mouth, nk = TL.neck, sp = TL.spin;
  const restring = nk ? api.span(t, nk.t0, nk.t1, api.ease.inOut) : 0;
  TL.names.forEach((n, i) => {
    const grow = api.clamp((t - (n.t - 3 / 24)) / (3 / 24)); if (grow <= 0) return;
    const prev = i ? TL.names[i - 1] : null, fromPrev = prev ? (n.t >= nk.t0 ? 1 : restring) : 0;
    const a = prev ? [api.lerp(M[0], pin(prev, bumpOf(prev, t))[0], fromPrev), api.lerp(M[1], pin(prev, bumpOf(prev, t))[1], fromPrev)] : M;
    const b = pin(n, bumpOf(n, t));
    let twist = 6, phase = 0;
    if (i === 0 && sp) { twist = 9 * api.span(t, sp.t0, sp.t1, api.ease.out); phase = 2 * Math.PI * 3 * api.span(t, sp.t0, sp.t1, api.ease.inOut); }
    const C = drawThread(ctx, a, b, t, n.t, twist, phase, grow);
    const g = (t - n.t) / 0.45; if (g > 0 && g < 1) { const p = C(g); ctx.save(); ctx.fillStyle = '#fffbe6'; ctx.shadowColor = '#ffcf4a'; ctx.shadowBlur = 22; ctx.beginPath(); ctx.arc(p[0], p[1], 9 * (1 - g * 0.5), 0, 7); ctx.fill(); ctx.restore(); }   // the sound runs down the thread
  });
}

// ---------- impacts: held frames, action lines, the "TOK!" ----------
function impactLines(ctx, at, t, t0, r0, n = 8, col = '#2a1405') {
  const d = t - t0; if (d < 0 || d > 5 / 24) return; const k = d / (5 / 24);
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 6 * (1 - k) + 2; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI + 0.3, r1 = r0 + 30 * k, r2 = r1 + 34 * (1 - k * 0.5); ctx.beginPath(); ctx.moveTo(at[0] + Math.cos(a) * r1, at[1] + Math.sin(a) * r1); ctx.lineTo(at[0] + Math.cos(a) * r2, at[1] + Math.sin(a) * r2); ctx.stroke(); }
  ctx.restore();
}
function tok(ctx, b, t, api, word) {
  const d = t - b.t; if (d < 0 || d > 0.55) return; const s = d < 2 / 24 ? 1.4 : 1, a = d > 0.4 ? 1 - (d - 0.4) / 0.15 : 1;
  ctx.save(); ctx.translate(b.at[0] - 60, b.at[1] - 95); ctx.rotate(-0.16); ctx.scale(s, s); ctx.globalAlpha = a;
  ctx.font = 'italic 700 70px "Inter"'; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 12; ctx.strokeStyle = '#1a0d04'; ctx.strokeText(word, 0, 0);
  ctx.fillStyle = '#f39a2b'; ctx.fillText(word, 0, 0); ctx.restore();
}

// ---------- the child (emerge operator) ----------
function drawChild(ctx, t, api) {
  const te = TL.emerge; if (t < te - 0.1) return null;
  const tq = Math.floor(t * TW) / TW, x = api.clamp((tq - (te - 0.1)) / 0.25);
  const y = api.lerp(CHILD.down, CHILD.up, api.ease.back(x));
  ctx.save(); ctx.beginPath(); ctx.rect(1300, 800, 600, 1215 - 800 + 60); ctx.clip();
  ctx.drawImage(child, CHILD.x, y, child.width * CHILD.s, child.height * CHILD.s); ctx.restore();
  return CHILD.eyes.map(e => [CHILD.x + e[0] * CHILD.s, y + e[1] * CHILD.s]);
}
function drawEyes(ctx, t, api, eyes, tip) {
  if (!eyes || !TL.eyes.length || t < TL.eyes[0].t) return;
  const e2 = TL.eyes[1], all = e2 && t >= e2.t; const shown = TL.names.filter(n => t >= n.t);
  const targets = all ? shown.map(n => pin(n)) : [pin(TL.names[0])];
  const a = all ? 0.85 - 0.45 * api.span(t, e2.t + 0.4, e2.t + 1.6) : 0.7 * api.span(t, TL.eyes[0].t, TL.eyes[0].t + 0.25);
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#fff3c0'; ctx.shadowColor = '#ffd24a'; ctx.shadowBlur = 14; ctx.lineWidth = 2.4; ctx.setLineDash([10, 9]);
  ctx.lineDashOffset = -t * 90;
  for (const T of targets) for (const e of eyes) { ctx.beginPath(); ctx.moveTo(e[0], e[1]); ctx.lineTo(T[0], T[1]); ctx.stroke(); }
  ctx.setLineDash([]); ctx.fillStyle = '#fffbe0'; for (const e of eyes) { ctx.beginPath(); ctx.arc(e[0], e[1], 7, 0, 7); ctx.fill(); }
  ctx.restore();
}

// ---------- the last beat: a gilt museum frame round the whole site ----------
function drawFrame(ctx, t, api) {
  const F = TL.frame; if (!F || t < F.t) return; const W = api.W, H = api.H, d = t - F.t, s = d < 4 / 24 ? api.lerp(1.12, 1, api.ease.out(d / (4 / 24))) : 1 + 0.004 * Math.exp(-d * 8) * Math.sin(d * 50);
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(s, s); ctx.translate(-W / 2, -H / 2);
  const b = 30, g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#f6d77e'); g.addColorStop(0.35, '#b8862f'); g.addColorStop(0.6, '#f0c868'); g.addColorStop(1, '#8a5d1a');
  ctx.fillStyle = g; ctx.beginPath(); ctx.rect(-40, -40, W + 80, H + 80); ctx.rect(b, b, W - 2 * b, H - 2 * b); ctx.fill('evenodd');
  ctx.strokeStyle = '#1c1006'; ctx.lineWidth = 3; ctx.strokeRect(b, b, W - 2 * b, H - 2 * b); ctx.strokeRect(b - 12, b - 12, W - 2 * b + 24, H - 2 * b + 24);
  ctx.strokeStyle = 'rgba(255,240,190,.7)'; ctx.lineWidth = 2; ctx.strokeRect(b - 6, b - 6, W - 2 * b + 12, H - 2 * b + 12);
  ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6; ctx.fillStyle = 'rgba(0,0,0,0)'; ctx.restore();
  // the museum label, hung on the top rail
  const ld = t - Math.max(F.t + 3 / 24, TL.phrases[TL.phrases.length - 1].t1 + 1 / 24); if (ld < 0) return; const ls = ld < 3 / 24 ? 1.5 - 0.5 * ld / (3 / 24) : 1;
  ctx.save(); ctx.translate(W / 2, H - 70); ctx.scale(ls, ls); const w = 330, h = 74;
  ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
  const lg = ctx.createLinearGradient(0, -h / 2, 0, h / 2); lg.addColorStop(0, '#fff0c2'); lg.addColorStop(1, '#d6a548'); ctx.fillStyle = lg; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 6); ctx.fill();
  ctx.shadowColor = 'transparent'; ctx.strokeStyle = '#1c1006'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#24140a'; ctx.textAlign = 'center'; ctx.font = '700 34px "Merriweather"'; ctx.fillText(F.label, 0, 8);
  ctx.font = '400 12px "JetBrains Mono"'; ctx.fillText('NAMED BY THE BISHOP', 0, 28); ctx.restore();
}

export function draw(ctx, t, api) {
  ctx.fillStyle = '#0b0a09'; ctx.fillRect(0, 0, api.W, api.H);
  ctx.save(); ctx.setTransform(...CAM);
  ctx.drawImage(plate, 300, 385, 1930, 1086);
  const eyes = drawChild(ctx, t, api);
  ctx.drawImage(slab, SLAB_AT[0], SLAB_AT[1]);                                       // matte layer: the slab is in front of the child
  // The arm is the tool, the names are what it makes: the puppet goes UNDER the semantic layer (threads, plaques), so a
  // landed name can never be hidden by the arm that made it, however far the forearm telescopes or however long it holds.
  const tip = drawArm(ctx, armPose(t, api));
  const bumpOf = (n, tt) => { if (n.id !== 'slab') return 0; let b = 0; for (const tl of TL.lands) { const d = tt - tl; if (d > 0 && d < 0.35 && tl > n.t + 0.5) b = Math.max(b, 26 * Math.sin(Math.PI * d / 0.35)); } return b; };
  // mouth: a ring each time a sound is made into a name
  for (const tp of TL.mouthPings) { const d = t - tp + 0.05; if (d > 0 && d < 0.35) { ctx.save(); ctx.strokeStyle = `rgba(255,214,110,${1 - d / 0.35})`; ctx.lineWidth = 5; ctx.shadowColor = '#ffcc44'; ctx.shadowBlur = 16; ctx.beginPath(); ctx.arc(TL.mouth[0], TL.mouth[1], 12 + 70 * d, 0, 7); ctx.stroke(); ctx.restore(); } }
  drawGraph(ctx, t, api, bumpOf);
  drawEyes(ctx, t, api, eyes);
  for (const n of TL.names) drawPlaque(ctx, n, t, api, bumpOf(n, t));
  for (const n of TL.names) impactLines(ctx, n.plaque, t, n.t, 70, 10);
  for (const tl of TL.lands) impactLines(ctx, tip, t, tl, 14, 6, '#1a0d04');
  for (const b of TL.toks) tok(ctx, b, t, api, b === TL.toks[TL.toks.length - 1] ? 'TOK!' : 'TOK!');
  ctx.restore();
  drawFrame(ctx, t, api);
}
