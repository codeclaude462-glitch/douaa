/* bouquet.js — procedural particle data for the rose bouquet (pure math, no dependencies).
   Each particle: start position (funnel stage) A, final position B, colour C, size + mode Z, random + bloom delay S.
   mode 0 = part of the funnel from the start · 1 = emerges from the funnel mouth later · 2 = faint ribbon that unfurls */
(function (root) {
  const TAU = Math.PI * 2, R = Math.random;
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  const hex = h => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];
  const cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const nm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const mouth = () => [(R() - 0.5) * 0.7, 0.9 + R() * 0.3, (R() - 0.5) * 0.7];

  function set() {
    const o = { A: [], B: [], S: [], C: [], Z: [] };
    o.add = (a, b, c, z, m, w) => { o.A.push(...a); o.B.push(...b); o.S.push(R(), R(), R(), w); o.C.push(...c); o.Z.push(z, m); };
    o.pack = () => ({ n: o.Z.length / 2, A: new Float32Array(o.A), B: new Float32Array(o.B), S: new Float32Array(o.S), C: new Float32Array(o.C), Z: new Float32Array(o.Z) });
    return o;
  }

  /** k = quality 0..1 (particle-count multiplier) */
  function build(k) {
    k = k || 1;
    const M = set(), N = n => Math.max(1, Math.round(n * k));
    const wine = hex(0x6e1433), pink = hex(0xff8fb1), blush = hex(0xffd0dc), gold = hex(0xeed49a), ivory = hex(0xfff4d6);

    // 1 · wrapper cone + stem skirt: together the hourglass "funnel" of stage 2
    const L = Math.round(72 * Math.sqrt(k)), nv = N(70), nsk = N(50);
    for (let i = 0; i < L; i++) {
      const a = i / L * TAU;
      for (let j = 0; j <= nv; j++) {
        const v = j / nv, r = (0.12 + 1.85 * Math.pow(v, 1.3)) * (1 + 0.05 * Math.sin(a * 9 + v * 3));
        const p = [r * Math.cos(a), -1.2 + 2.1 * v, r * Math.sin(a)];
        M.add(p, p, mix(wine, v > 0.97 ? blush : pink, Math.pow(v, 0.8) * (0.8 + 0.2 * Math.sin(a * 3))), 0.026, 0, 0);
      }
      for (let j = 1; j <= nsk; j++) {
        const v = j / nsk, r = (0.12 + 0.62 * Math.pow(v, 1.7)) * (1 + 0.06 * Math.sin(a * 7));
        const p = [r * Math.cos(a), -1.2 - 1.9 * v, r * Math.sin(a)];
        M.add(p, p, mul(mix(pink, wine, v), 0.85), 0.024, 0, 0);
      }
    }
    for (let i = 0; i < N(200); i++) { // gold knot at the waist
      const a = R() * TAU, p = [0.17 * Math.cos(a), -1.2 + (R() - 0.5) * 0.18, 0.17 * Math.sin(a)];
      M.add(p, p, ivory, 0.034, 0, 0);
    }

    // 2 · roses: petals on a golden-angle spiral, outlines (rim/sides) brighter than the fill, white-hot core
    const PAL = [[0x7a1f3f, 0xff9db9, 0xffe6ee], [0x9d8a4e, 0xf5e3b3, 0xfff6dc], [0xc98aa0, 0xffd9e3, 0xffffff]].map(r => r.map(hex));
    const smax = t => 0.75 + 0.25 * Math.sqrt(Math.max(0, 1 - t * t));
    function rose(c, ax, sc, type, n, w) {
      ax = nm(ax);
      const u = nm(cr(Math.abs(ax[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], ax)), v = cr(ax, u), [fa, ra, ca] = PAL[type];
      const put = (x, y, z, col, size) => M.add(mouth(), [0, 1, 2].map(i => c[i] + sc * (x * u[i] + y * ax[i] + z * v[i])), col, size, 1, w + R() * 0.12);
      const P = 24;
      for (let q = 0; q < n; q++) {
        const i = Math.floor(Math.sqrt(R()) * P), f = i / P;
        let t = R() * 2 - 1, rim = 0, s = R() * smax(t);
        const o = R();
        if (o < 0.3) { s = smax(t); rim = 1; } else if (o < 0.42) { t = t < 0 ? -1 : 1; s = R() * 0.75; rim = 1; }
        const ang = i * 2.39996 + t * (1.15 - 0.6 * f) * (0.4 + 0.6 * Math.sqrt(s));
        const rho = (0.18 + 0.82 * Math.pow(f, 0.7)) * (0.3 + 0.7 * s) * (1 + f * 0.4 * s * s) * (1 - 0.12 * t * t);
        const y = (0.1 + 0.75 * Math.pow(1 - f, 1.3)) * Math.pow(s, 0.8) + 0.05 - f * 0.3 * s * s * s;
        let col = mix(fa, ra, rim ? 0.85 : 0.2 + 0.5 * s);
        col = mul(mix(col, ca, Math.pow(1 - f, 3) * 0.9), (rim ? 1 : 0.5 + 0.5 * Math.pow(s, 1.2)) * 0.8);
        put(rho * Math.cos(ang), y, rho * Math.sin(ang), col, rim ? 0.03 : 0.022);
      }
      for (let q = 0; q < N(50); q++) put((R() - 0.5) * 0.2, 0.2 + R() * 0.2, (R() - 0.5) * 0.2, ca, 0.07); // core glow
      const base = [0, 1, 2].map(i => c[i] - ax[i] * 0.3 * sc), stemCol = mul(mix(wine, gold, 0.35), 0.8), nst = N(60);
      for (let q = 0; q < nst; q++) { // stem down to the waist
        const t = q / nst, bow = Math.sin(Math.PI * t) * 0.25;
        M.add(mouth(), [base[0] * (1 - t) + bow * u[0], base[1] * (1 - t) - 1.15 * t, base[2] * (1 - t) + bow * u[2]], stemCol, 0.02, 1, w + R() * 0.12);
      }
    }
    const spots = [[0, 0, 0.85, 0]]; // [tilt from vertical, azimuth, scale, palette]
    for (let q = 0; q < 6; q++) spots.push([0.9, q * 1.0472 + 0.17, 0.78, [1, 0, 2][q % 3]]);
    spots.push([1.45, Math.PI / 2, 0.95, 1]); // big champagne rose, front
    spots.forEach(([ph, th, sc, type], i) => {
      const d = [Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th)];
      rose([d[0] * 2.15, 0.6 + d[1] * 2.15, d[2] * 2.15], [d[0] * 0.55, d[1] * 0.55 + 0.35, d[2] * 0.55 + 0.85], sc, type, N(2600 * Math.pow(sc / 0.8, 2)), i * 0.06);
    });

    // 3 · leaves
    const leafCol = mul(mix(hex(0x86a070), gold, 0.35), 0.8);
    for (let l = 0; l < 8; l++) {
      const th = l / 8 * TAU + 0.3, d = [Math.cos(th), 0, Math.sin(th)], sd = [-d[2], 0, d[0]], len = 1.3 + 0.3 * Math.sin(l * 1.7);
      for (let q = 0; q < N(130); q++) {
        const u = R(), vm = R() < 0.3 ? (R() < 0.5 ? -1 : 1) : R() < 0.15 ? 0 : R() * 2 - 1, wd = 0.3 * Math.pow(Math.sin(Math.PI * u), 0.8);
        M.add(mouth(), [d[0] * 1.5 + d[0] * 0.85 * len * u + sd[0] * vm * wd, 1.1 + 0.5 * len * u - 0.6 * len * u * u, d[2] * 1.5 + d[2] * 0.85 * len * u + sd[2] * vm * wd], leafCol, 0.022, 1, 0.25 + 0.05 * l);
      }
    }

    // 4 · sparkles around the roses
    for (let q = 0; q < N(320); q++) {
      const th = R() * TAU, ph = Math.acos(2 * R() - 1), r = 2.5 + R() * 1.3, y = 1.3 + r * Math.cos(ph) * 0.9;
      if (y < -2.2) continue;
      M.add(mouth(), [r * Math.sin(ph) * Math.cos(th), y, r * Math.sin(ph) * Math.sin(th)], R() < 0.5 ? ivory : blush, 0.03 + 0.06 * Math.pow(R(), 2), 1, 0.5 + R() * 0.5);
    }

    // 5 · golden ribbon: two hatched loops + two flowing tails (faint bow already visible in the funnel stage)
    const rb = (p, pa, e) => M.add(pa, p, mix(gold, ivory, e * 0.8 + R() * 0.15), 0.024, 2, 0.7 + R() * 0.2);
    for (const s of [-1, 1]) {
      for (let q = 0; q < N(900); q++) {
        const th = Math.floor(R() * 90) / 90 * TAU, t = R() < 0.4 ? (R() < 0.5 ? 0 : 1) : R(), e = 1 - 0.5 * t;
        const p = [s * 0.85 * (1 - e * Math.cos(th)), -1.15 + 0.55 * e * Math.sin(th), 0.3 + 0.12 * Math.sin(2 * th)];
        rb(p, [p[0] * 0.55, -1.2 + (p[1] + 1.2) * 0.5, p[2] * 0.5], t < 0.1 || t > 0.9 ? 1 : 0.3);
      }
      for (let q = 0; q < N(700); q++) {
        const u = Math.floor(R() * 60) / 60, t = R() - 0.5;
        rb([s * (0.12 + 0.85 * u + 0.22 * Math.sin(u * 5)) + t * 0.26 * (0.8 + 0.5 * u), -1.3 - 2.1 * u, 0.34 + 0.12 * u + t * 0.05], [0, -1.25, 0.1], Math.abs(t) > 0.45 ? 1 : 0.3);
      }
    }

    // 6 · two orbit trails (comet tails) that spin around the bouquet
    const rings = [0, 1].map(() => {
      const O = set(), n = N(220);
      for (let q = 0; q < n; q++) {
        const u = q / n, th = u * TAU, tail = Math.pow(u, 3);
        O.add(mouth(), [3.4 * Math.cos(th), 0, 1.1 * Math.sin(th)], mix(blush, ivory, tail), 0.012 + 0.07 * tail, 1, 0.8 + R() * 0.15);
      }
      return O.pack();
    });

    // 7 · background stars
    const T = set();
    for (let q = 0; q < N(320); q++) {
      const p = [(R() - 0.5) * 18, (R() - 0.5) * 14, -7 + R() * 9];
      T.add(p, p, mix(ivory, blush, R()), 0.02 + 0.05 * Math.pow(R(), 3), 0, 0);
    }
    return { main: M.pack(), rings, stars: T.pack() };
  }

  root.buildBouquet = build;
  if (typeof module !== 'undefined') module.exports = build;
})(typeof window !== 'undefined' ? window : globalThis);
