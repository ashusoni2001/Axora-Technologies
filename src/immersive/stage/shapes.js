/* Point clouds for every form the 3D stage can take.

   Each shape is a Float32Array of N xyz positions for the SAME particles:
   indices below H = N / 2 are the "human" half (left hemisphere, organic,
   varied dot sizes) and the rest the "AI" half (right hemisphere, snapped to a
   0.045 lattice), so the two colours persist through every morph.

   The maths is ported unchanged from the approved prototype (js/brain.js).
   Order matters — the index is the `shape` id used in src/data/immersive.js:
   0 brain · 1 split brain · 2 agent graph · 3 wave · 4 sheets · 5 grid ·
   6 helix · 7 globe · 8 neural net · 9 bars. */

const R = Math.random;
const TAU = Math.PI * 2;

export const WAVE = 3;

/** Uniform random direction on the unit sphere. */
export function dir() {
  const u = R() * 2 - 1;
  const a = R() * TAU;
  const s = Math.sqrt(1 - u * u);
  return [s * Math.cos(a), u, s * Math.sin(a)];
}

/** Cortical folding field — the brain's surface skips points near its zero set. */
const fold = (x, y, z) =>
  Math.sin(9 * x + 3 * Math.sin(6 * y + 2 * z)) * Math.sin(8 * y + 3 * Math.sin(5 * z + 4 * x)) +
  0.6 * Math.sin(11 * z + 4 * Math.sin(7 * x + y));

/** One point of the brain for a hemisphere: side -1 = human (left), +1 = AI (right). */
function brainPoint(side) {
  for (;;) {
    const r = R();
    let x, y, z;
    if (r < 0.74) {
      // cerebrum
      const d = dir();
      const dep = R() < 0.86 ? 1 : 0.55 + 0.45 * R();
      x = Math.abs(d[0]) * 0.6 * dep;
      y = d[1] * 0.7 * dep;
      z = d[2] * 0.98 * dep;
      if (y < 0) y *= 0.75;
      const f = fold(x, y, z);
      if (dep === 1 && Math.abs(f) < 0.22) continue;
      const k = 1 + 0.04 * f;
      x = x * k + 0.04;
      y = y * k + 0.1;
      z *= k;
    } else if (r < 0.86) {
      // temporal lobe
      const d = dir();
      x = 0.36 + Math.abs(d[0]) * 0.22;
      y = -0.3 + d[1] * 0.2;
      z = 0.18 + d[2] * 0.46;
      if (Math.abs(fold(x, y, z)) < 0.2) continue;
    } else if (r < 0.97) {
      // cerebellum
      const d = dir();
      x = 0.04 + Math.abs(d[0]) * 0.34;
      y = -0.5 + d[1] * 0.2;
      z = -0.62 + d[2] * 0.27;
      if (Math.sin(y * 80) < -0.1) continue;
    } else {
      // brain stem
      const k = R();
      const a = R() * TAU;
      const rad = 0.09 * (1 - 0.3 * k);
      x = Math.abs(Math.cos(a)) * rad;
      y = -0.5 - 0.5 * k;
      z = -0.3 - 0.1 * k + Math.sin(a) * rad;
    }
    x *= side;
    if (side > 0) {
      const q = 0.045;
      x = Math.round(x / q) * q;
      y = Math.round(y / q) * q;
      z = Math.round(z / q) * q;
    }
    return [x, y, z];
  }
}

/** Builds all ten shapes for N particles (N must be even). */
export function buildShapes(N) {
  const H = N / 2;
  const side = (i) => (i < H ? -1 : 1);
  const make = (fn) => {
    const a = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const p = fn(i);
      a[i * 3] = p[0];
      a[i * 3 + 1] = p[1];
      a[i * 3 + 2] = p[2];
    }
    return a;
  };

  const brain = make((i) => brainPoint(side(i)));

  const split = make((i) => [brain[i * 3] + side(i) * 0.5, brain[i * 3 + 1], brain[i * 3 + 2]]);

  // Agent graph: six nodes, six edges.
  const GN = [[0, 1.05, 0], [0, 0.5, 0.15], [-0.75, -0.05, -0.1], [0.75, -0.05, -0.1], [0, -0.55, 0.15], [0, -1.1, 0]];
  const GE = [[0, 1], [1, 2], [1, 3], [2, 4], [3, 4], [4, 5]];
  const graph = make((i) => {
    if (R() < 0.62) {
      const n = GN[i % 6];
      const d = dir();
      const rr = (i % 6 === 1 || i % 6 === 4 ? 0.2 : 0.16) * (R() < 0.8 ? 1 : R());
      return [n[0] + d[0] * rr, n[1] + d[1] * rr, n[2] + d[2] * rr];
    }
    const e = GE[i % 6];
    const a = GN[e[0]];
    const b = GN[e[1]];
    const t = R();
    const j = 0.012;
    return [
      a[0] + (b[0] - a[0]) * t + (R() - 0.5) * j,
      a[1] + (b[1] - a[1]) * t + (R() - 0.5) * j,
      a[2] + (b[2] - a[2]) * t + (R() - 0.5) * j,
    ];
  });

  const wave = make(() => {
    const c = Math.floor(R() * 64);
    const x = (c / 63 - 0.5) * 2.3;
    const env = Math.sin((c / 63) * Math.PI);
    const h = 0.06 + env * 0.8 * Math.abs(Math.sin(c * 0.55) * Math.cos(c * 0.19));
    return [x, (R() * 2 - 1) * h, (R() - 0.5) * 0.1];
  });

  // Stacked document sheets with text-like rows.
  const sheets = make((i) => {
    const k = i % 5;
    const row = Math.floor(R() * 14);
    const len = 0.35 + ((row * 7 + k * 3) % 10) / 16;
    const edge = R() < 0.12;
    let x = -0.6 + R() * 1.2 * (edge ? 1 : len);
    let y = 0.75 - row * 0.11;
    if (edge) {
      const e = Math.floor(R() * 4);
      if (e === 0) y = 0.86;
      else if (e === 1) y = -0.8;
      else {
        x = e === 2 ? -0.68 : 0.68;
        y = -0.8 + R() * 1.66;
      }
    }
    return [x + (k - 2) * 0.13, y - (k - 2) * 0.07, (k - 2) * -0.36];
  });

  const grid = make((i) => {
    const c = i % 171;
    const col = c % 19;
    const row = Math.floor(c / 19);
    const s = 0.125;
    return [(col - 9) * s + (R() - 0.5) * 0.085, (4 - row) * s + (R() - 0.5) * 0.085, (R() - 0.5) * 0.03];
  });

  const helix = make((i) => {
    const y = (R() * 2 - 1) * 1.35;
    const a = y * 3.6 + (side(i) > 0 ? Math.PI : 0);
    if (R() < 0.22) {
      const yy = Math.round(y / 0.17) * 0.17;
      const aa = yy * 3.6;
      const t = (R() * 2 - 1) * 0.42;
      return [Math.cos(aa) * t, yy, Math.sin(aa) * t];
    }
    const rr = 0.44 + (R() - 0.5) * 0.05;
    return [Math.cos(a) * rr, y + (R() - 0.5) * 0.03, Math.sin(a) * rr];
  });

  // Fibonacci sphere with three orbit rings.
  const globe = make((i) => {
    if (R() < 0.16) {
      const a = R() * TAU;
      const t = [0.5, -0.3, 1.1][i % 3];
      const rr = 1.12 + (i % 3) * 0.08;
      const x = Math.cos(a) * rr;
      const z = Math.sin(a) * rr;
      return [x * Math.cos(t), x * Math.sin(t), z];
    }
    const y = 1 - 2 * ((i + 0.5) / N);
    const r = Math.sqrt(1 - y * y);
    const a = i * 2.39996;
    return [Math.cos(a) * r * 0.95, y * 0.95, Math.sin(a) * r * 0.95];
  });

  // Four-layer neural net: neurons + weighted connections.
  const NL = [4, 6, 6, 3];
  const NX = [-0.95, -0.32, 0.32, 0.95];
  const nny = (l, k) => (k - (NL[l] - 1) / 2) * 0.34;
  const net = make((i) => {
    if (R() < 0.42) {
      const l = i % 4;
      const k = Math.floor(R() * NL[l]);
      const d = dir();
      const rr = 0.085 * (R() < 0.8 ? 1 : R());
      return [NX[l] + d[0] * rr, nny(l, k) + d[1] * rr, d[2] * rr];
    }
    const l = i % 3;
    const a = Math.floor(R() * NL[l]);
    const b = Math.floor(R() * NL[l + 1]);
    const t = R();
    return [NX[l] + (NX[l + 1] - NX[l]) * t, nny(l, a) + (nny(l + 1, b) - nny(l, a)) * t, (R() - 0.5) * 0.02];
  });

  const BH = [0.5, 0.8, 0.65, 1.1, 0.9, 1.4, 1.75];
  const bars = make((i) => {
    if (R() < 0.08) return [(R() * 2 - 1) * 1.15, -0.92, (R() - 0.5) * 0.3];
    const b = i % 7;
    const top = R() < 0.15;
    return [(b - 3) * 0.32 + (R() - 0.5) * 0.2, -0.9 + (top ? BH[b] : R() * BH[b]), (R() - 0.5) * 0.2];
  });

  return [brain, split, graph, wave, sheets, grid, helix, globe, net, bars];
}
