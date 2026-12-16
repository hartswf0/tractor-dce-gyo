// films/onyx/M-12/R4/cues.js — word times estimated from the voice itself (SCION 47: the voice is the clock).
// No forced aligner is here, so a word's time is found by its character position in the line, mapped onto the
// frames where that speaker's loudness envelope is voiced (pauses are skipped, so sentence breaks land in the gaps).
export function makeCues(seg) {
  const cache = {};
  function voiced(line) {
    if (cache[line.i]) return cache[line.i];
    const e = seg.env[line.speaker], fps = seg.fps, f0 = Math.floor(line.t0 * fps), f1 = Math.ceil(line.t1 * fps), fr = [];
    for (let f = f0; f < f1; f++) if ((e[f] || 0) >= 0.06) fr.push(f);
    return (cache[line.i] = fr);
  }
  // cue(i, needle, n): time (s) at which the n-th occurrence of `needle` in line i starts being spoken
  return function cue(i, needle, n = 0) {
    const line = seg.lines.find(l => l.i === i); if (!line) throw new Error('no line ' + i);
    let p = -1; for (let k = 0; k <= n; k++) { p = line.text.indexOf(needle, p + 1); if (p < 0) throw new Error(`"${needle}" not in line ${i}`); }
    const fr = voiced(line); if (!fr.length) return line.t0;
    const x = p / line.text.length * fr.length, j = Math.min(fr.length - 1, Math.floor(x));
    let t = (fr[j] + (x - j)) / seg.fps;
    // a word that opens a phrase (after . ? ! : , or at the line start) snaps to the nearest start of a voiced run within 0.6 s
    const before = line.text.slice(0, p).replace(/["“”'\s]+$/, '');
    if (!before.length || /[.?!:,]$/.test(before)) {
      let best = null; for (let k = 0; k < fr.length; k++) if (k === 0 || fr[k] - fr[k - 1] > 2) { const ts = fr[k] / seg.fps; if (Math.abs(ts - t) < 0.6 && (best === null || Math.abs(ts - t) < Math.abs(best - t))) best = ts; }
      if (best !== null) t = best;
    }
    return t;
  };
}
