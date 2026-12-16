// tools/onyx/lib.js — what a scene gets as `api`. A scene is an ES module:
//   export async function setup(api) { ... load images ... }
//   export function draw(ctx, t, api) { ... draw the frame for time t (seconds) ... }   // pure in t: no clocks, no Math.random
//   export const subtitles = true   // optional; false if the scene sets its own type (then it must show every spoken word itself)
// The canvas is 1280×720 and the voice track is the clock: api.seg.lines has every spoken line with t0/t1.
const COL = { PRESENTER: '#ff6b35', NARRATOR: '#c9c2b8' };
const PAIR = ['#ffb347', '#6fc3ff', '#b6e36b', '#e58bff'];
export const ease = {
  lin: x => x, in: x => x * x * x, out: x => 1 - Math.pow(1 - x, 3), inOut: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2,
  quadOut: x => 1 - (1 - x) * (1 - x), back: x => { const c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); },
  elastic: x => x === 0 || x === 1 ? x : Math.pow(2, -10 * x) * Math.sin((x * 10 - .75) * 2.0944) + 1,
  bounce: x => { const n = 7.5625, d = 2.75; if (x < 1 / d) return n * x * x; if (x < 2 / d) return n * (x -= 1.5 / d) * x + .75; if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + .9375; return n * (x -= 2.625 / d) * x + .984375; },
};
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, x) => a + (b - a) * x;
export const span = (t, a, b, e = ease.lin) => e(clamp((t - a) / (b - a)));          // 0→1 as t goes a→b
export const pulse = (t, a, b, edge = .3) => clamp((t - a) / edge) * clamp((b - t) / edge);   // 1 between a and b, soft edges
export function key(t, ks, e = ease.inOut) {                                         // ks: [[t, v], ...] with v a number or an array
  if (t <= ks[0][0]) return ks[0][1]; const L = ks[ks.length - 1]; if (t >= L[0]) return L[1];
  let i = 1; while (ks[i][0] < t) i++; const [t0, v0] = ks[i - 1], [t1, v1, e1] = ks[i]; const x = (e1 || e)((t - t0) / (t1 - t0));
  return Array.isArray(v0) ? v0.map((v, k) => lerp(v, v1[k], x)) : lerp(v0, v1, x);
}
export function rand(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
export function noise(x, seed = 0) { const i = Math.floor(x), f = x - i, h = n => { const v = Math.sin((n + seed * 57.3) * 127.1) * 43758.5453; return v - Math.floor(v); }; const u = f * f * (3 - 2 * f); return lerp(h(i), h(i + 1), u) * 2 - 1; }

export async function makeApi(seg, segPath, canvas) {
  const root = new URL('../../', import.meta.url).pathname, W = canvas.width, H = canvas.height, fonts = root + 'tools/onyx/fonts/';
  const faces = [['Inter', 'fontsource-inter/inter-latin'], ['JetBrains Mono', 'fontsource-jetbrains-mono/jetbrains-mono-latin'], ['Merriweather', 'fontsource-merriweather/merriweather-latin']];
  await Promise.all(faces.flatMap(([fam, p]) => [['400', 'normal'], ['700', 'normal'], ['400', 'italic'], ['700', 'italic']].map(async ([w, s]) => {
    const f = new FontFace(fam, `url(${fonts}${p}-${w}-${s}.woff2)`, { weight: w, style: s }); await f.load(); document.fonts.add(f); })));
  const url = p => p.startsWith('http') ? p : p.startsWith('/') ? (p.startsWith(root) ? p : root + p.slice(1)) : segPath + '/' + p;      // 'assets/x.png' is in the segment; '/media/...' is from the repo root
  const speakers = seg.speakers.filter(s => !COL[s]); const colour = s => COL[s] || PAIR[Math.max(0, speakers.indexOf(s)) % PAIR.length];
  const api = {
    W, H, fps: seg.fps, dur: seg.duration, frames: seg.frames, seg, segPath, ease, clamp, lerp, span, pulse, key, rand, noise, colour,
    async img(p) { const im = new Image(); im.src = url(p); try { await im.decode(); } catch (e) { throw new Error('image did not load: ' + url(p)); } return im; },
    async json(p) { const r = await fetch(url(p)); if (!r.ok) throw new Error('not found: ' + url(p)); return r.json(); },
    async clip(dir) {                                   // frames written by forage.py --fetch: dir/frames.json + dir/0001.jpg ...
      const m = await api.json(dir + '/frames.json'); const ims = await Promise.all(Array.from({ length: m.count }, (_, i) => api.img(`${dir}/${String(i + 1).padStart(4, '0')}.jpg`)));
      return { ...m, images: ims, at: (t, loop = true) => { let i = Math.floor(t * m.fps); i = loop ? ((i % m.count) + m.count) % m.count : clamp(i, 0, m.count - 1); return ims[i]; } };
    },
    env(speaker, t) { const e = speaker ? seg.env[speaker] : seg.env_all; if (!e) return 0; const x = t * seg.fps, i = Math.floor(x); return i < 0 || i >= e.length ? 0 : lerp(e[i], e[Math.min(e.length - 1, i + 1)], x - i); },
    line(t) { return seg.lines.find(l => t >= l.t0 && t < l.t1) || null; },                // the line being spoken at t, or null in a pause
    lineAt(i) { return seg.lines.find(l => l.i === i) || null; },                           // by script index
    speaking(t) { const l = api.line(t); return l ? l.speaker : null; },
    cover(ctx, im, x, y, w, h, o = {}) {                 // fill the box, cropping; o.zoom ≥ 1, o.cx/o.cy = focus 0..1, o.alpha
      const z = o.zoom || 1, s = Math.max(w / im.width, h / im.height) * z, sw = w / s, sh = h / s;
      const sx = clamp((o.cx ?? .5) * im.width - sw / 2, 0, im.width - sw), sy = clamp((o.cy ?? .5) * im.height - sh / 2, 0, im.height - sh);
      ctx.save(); if (o.alpha != null) ctx.globalAlpha *= o.alpha; ctx.drawImage(im, sx, sy, sw, sh, x, y, w, h); ctx.restore();
    },
    contain(ctx, im, x, y, w, h, o = {}) { const s = Math.min(w / im.width, h / im.height) * (o.zoom || 1), dw = im.width * s, dh = im.height * s; ctx.save(); if (o.alpha != null) ctx.globalAlpha *= o.alpha; ctx.drawImage(im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh); ctx.restore(); },
    sprite(ctx, im, o = {}) {                            // o: x, y (where the pivot lands), scale, sx, sy, rot (radians), pivot [0..1, 0..1], alpha, flip, shadow
      const p = o.pivot || [.5, .5], s = o.scale ?? 1; ctx.save(); ctx.translate(o.x || 0, o.y || 0); ctx.rotate(o.rot || 0); ctx.scale(s * (o.sx ?? 1) * (o.flip ? -1 : 1), s * (o.sy ?? 1));
      if (o.alpha != null) ctx.globalAlpha *= o.alpha; if (o.shadow) { ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = o.shadow; ctx.shadowOffsetY = o.shadow / 2; }
      const ox = -p[0] * im.width, oy = -p[1] * im.height; ctx.drawImage(im, ox, oy);
      if (o.jaw && o.jaw.open > .5) { const j = o.jaw, d = j.open, w = j.x1 - j.x0, h = j.y1 - j.y0; ctx.shadowColor = 'transparent';   // jaw: {x0,y0,x1,y1 (chin block in image px, y0 = the mouth line), open (px), colour}
        ctx.fillStyle = j.colour || '#2a1210'; ctx.fillRect(ox + j.x0 + w * .12, oy + j.y0 - 1, w * .76, d + 2); ctx.drawImage(im, j.x0, j.y0, w, h, ox + j.x0, oy + j.y0 + d, w, h); }
      ctx.restore();
    },
    wrap(ctx, str, maxW) { const out = []; let cur = ''; for (const w of str.split(/\s+/)) { const n = cur ? cur + ' ' + w : w; if (ctx.measureText(n).width > maxW && cur) { out.push(cur); cur = w; } else cur = n; } if (cur) out.push(cur); return out; },
    text(ctx, str, x, y, o = {}) {                       // o: size, font ('Inter' | 'Merriweather' | 'JetBrains Mono'), weight, style, color, align, maxW, lh, stroke, alpha
      const size = o.size || 32; ctx.save(); ctx.font = `${o.style || 'normal'} ${o.weight || 400} ${size}px "${o.font || 'Inter'}"`; ctx.textAlign = o.align || 'left'; ctx.textBaseline = o.base || 'alphabetic';
      if (o.alpha != null) ctx.globalAlpha *= o.alpha; const lines = o.maxW ? api.wrap(ctx, str, o.maxW) : [str]; const lh = (o.lh || 1.25) * size;
      lines.forEach((l, i) => { if (o.stroke) { ctx.lineWidth = o.strokeW || size / 6; ctx.lineJoin = 'round'; ctx.strokeStyle = o.stroke; ctx.strokeText(l, x, y + i * lh); } ctx.fillStyle = o.color || '#fff'; ctx.fillText(l, x, y + i * lh); });
      ctx.restore(); return lines.length * lh;
    },
    chunks(l, maxChars = 84) {                           // a long line cut into subtitle cards, timed by length
      if (l._c && l._m === maxChars) return l._c; const words = l.text.split(/\s+/), cs = []; let cur = '';
      for (const w of words) { const n = cur ? cur + ' ' + w : w; if (n.length > maxChars && cur) { cs.push(cur); cur = w; } else if (/[.!?…]["”’']?$/.test(w) && n.length > maxChars * .55) { cs.push(n); cur = ''; } else cur = n; }
      if (cur) { if (cs.length && cur.length < 14) cs[cs.length - 1] += ' ' + cur; else cs.push(cur); }
      const tot = cs.reduce((a, c) => a + c.length + 6, 0); let t = l.t0; l._c = cs.map(c => { const d = (l.t1 - l.t0) * (c.length + 6) / tot, o = { text: c, t0: t, t1: t + d }; t += d; return o; }); l._m = maxChars; return l._c;
    },
    subtitles(ctx, t, o = {}) {                          // the house subtitle: speaker tag and the words being spoken
      const l = api.line(t); if (!l) return; const c = api.chunks(l).find(c => t >= c.t0 && t < c.t1) || api.chunks(l).slice(-1)[0];
      const size = o.size || 27, maxW = o.maxW || 980, y0 = o.y || H - 54; ctx.save(); ctx.font = `${l.type === 'narration' ? 'italic ' : ''}${l.type === 'shout' ? 700 : 400} ${size}px "${l.type === 'narration' ? 'Merriweather' : 'Inter'}"`;
      const full = ctx.measureText(c.text).width, lines = api.wrap(ctx, c.text, full > maxW ? Math.min(maxW, Math.max(320, full / Math.ceil(full / maxW) * 1.1)) : maxW), lh = size * 1.32, top = y0 - (lines.length - 1) * lh, w = Math.max(...lines.map(s => ctx.measureText(s).width));
      ctx.fillStyle = 'rgba(8,8,10,.74)'; const bx = W / 2 - w / 2 - 20, by = top - size - 30, bw = w + 40, bh = lines.length * lh + 44; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 8); ctx.fill();
      ctx.fillStyle = colour(l.speaker); ctx.fillRect(bx, by, 4, bh);
      ctx.font = `700 13px "JetBrains Mono"`; ctx.textAlign = 'left'; ctx.fillText(l.speaker, bx + 16, by + 19);
      ctx.font = `${l.type === 'narration' ? 'italic ' : ''}${l.type === 'shout' ? 700 : 400} ${size}px "${l.type === 'narration' ? 'Merriweather' : 'Inter'}"`; ctx.textAlign = 'center'; ctx.fillStyle = '#f4f1ea';
      lines.forEach((s, i) => ctx.fillText(s, W / 2, top + i * lh)); ctx.restore();
    },
    vignette(ctx, a = .55) { const g = ctx.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .95); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); },
    // a two-bone limb: returns the elbow given shoulder, hand target and bone lengths (bend = ±1)
    ik(ax, ay, tx, ty, l1, l2, bend = 1) { const dx = tx - ax, dy = ty - ay, d = clamp(Math.hypot(dx, dy), Math.abs(l1 - l2) + 1e-3, l1 + l2 - 1e-3), a = Math.atan2(dy, dx), b = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)) * bend; return { ex: ax + Math.cos(a + b) * l1, ey: ay + Math.sin(a + b) * l1, hx: ax + dx / Math.hypot(dx, dy) * d, hy: ay + dy / Math.hypot(dx, dy) * d, reach: d / (l1 + l2) }; },
  };
  return api;
}
