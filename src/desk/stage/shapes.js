/* The dot forms of the live site, with the same maths. Each is built only when a page needs it, and always
   from the same starting number, so a form looks the same on every visit.

   In every form the first half of the dots stands for people and the second half for software, so the two
   colours stay apart while one form turns into the next. */

const TAU = Math.PI * 2;

function randomFrom(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
let R = Math.random;

/** An even random direction. */
function dir() {
  const u = R() * 2 - 1;
  const a = R() * TAU;
  const s = Math.sqrt(1 - u * u);
  return [s * Math.cos(a), u, s * Math.sin(a)];
}

/** The folds of the brain: its surface skips points near the zeros of this field. */
const fold = (x, y, z) =>
  Math.sin(9 * x + 3 * Math.sin(6 * y + 2 * z)) * Math.sin(8 * y + 3 * Math.sin(5 * z + 4 * x)) + 0.6 * Math.sin(11 * z + 4 * Math.sin(7 * x + y));

/** side -1 = the human half (organic), +1 = the AI half (on a fine grid) */
function brain(i, n) {
  const side = i < n / 2 ? -1 : 1;
  for (;;) {
    const r = R();
    let x, y, z;
    if (r < 0.74) {
      const d = dir();
      const deep = R() < 0.86 ? 1 : 0.55 + 0.45 * R();
      x = Math.abs(d[0]) * 0.6 * deep;
      y = d[1] * 0.7 * deep;
      z = d[2] * 0.98 * deep;
      if (y < 0) y *= 0.75;
      const f = fold(x, y, z);
      if (deep === 1 && Math.abs(f) < 0.22) continue;
      const k = 1 + 0.04 * f;
      x = x * k + 0.04;
      y = y * k + 0.1;
      z *= k;
    } else if (r < 0.86) {
      const d = dir();
      x = 0.36 + Math.abs(d[0]) * 0.22;
      y = -0.3 + d[1] * 0.2;
      z = 0.18 + d[2] * 0.46;
      if (Math.abs(fold(x, y, z)) < 0.2) continue;
    } else if (r < 0.97) {
      const d = dir();
      x = 0.04 + Math.abs(d[0]) * 0.34;
      y = -0.5 + d[1] * 0.2;
      z = -0.62 + d[2] * 0.27;
      if (Math.sin(y * 80) < -0.1) continue;
    } else {
      const k = R();
      const a = R() * TAU;
      const rad = 0.09 * (1 - 0.3 * k);
      x = Math.abs(Math.cos(a)) * rad;
      y = -0.5 - 0.5 * k;
      z = -0.3 - 0.1 * k + Math.sin(a) * rad;
    }
    if (side < 0) return [-x, y, z];
    const q = 0.045;
    return [Math.round(x / q) * q, Math.round(y / q) * q, Math.round(z / q) * q];
  }
}

/** Agent graph: six nodes and the links between them. */
const NODES = [[0, 1.05, 0], [0, 0.5, 0.15], [-0.75, -0.05, -0.1], [0.75, -0.05, -0.1], [0, -0.55, 0.15], [0, -1.1, 0]];
const EDGES = [[0, 1], [1, 2], [1, 3], [2, 4], [3, 4], [4, 5]];
function graph(i) {
  if (R() < 0.62) {
    const n = NODES[i % 6];
    const d = dir();
    const r = (i % 6 === 1 || i % 6 === 4 ? 0.2 : 0.16) * (R() < 0.8 ? 1 : R());
    return n.map((v, k) => v + d[k] * r);
  }
  const [a, b] = EDGES[i % 6].map((k) => NODES[k]);
  const t = R();
  return a.map((v, k) => v + (b[k] - v) * t + (R() - 0.5) * 0.012);
}

/** Five sheets behind each other, with lines of writing. */
function sheets(i) {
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
}

/** The wall of building blocks: 19 by 9. */
function wall(i) {
  const c = i % 171;
  const s = 0.125;
  return [((c % 19) - 9) * s + (R() - 0.5) * 0.085, (4 - Math.floor(c / 19)) * s + (R() - 0.5) * 0.085, (R() - 0.5) * 0.03];
}

/** Double helix: one strand each, and the rungs between them. */
function strand(i, n) {
  const y = (R() * 2 - 1) * 1.35;
  if (R() < 0.22) {
    const yy = Math.round(y / 0.17) * 0.17;
    const t = (R() * 2 - 1) * 0.42;
    return [Math.cos(yy * 3.6) * t, yy, Math.sin(yy * 3.6) * t];
  }
  const a = y * 3.6 + (i < n / 2 ? 0 : Math.PI);
  const r = 0.44 + (R() - 0.5) * 0.05;
  return [Math.cos(a) * r, y + (R() - 0.5) * 0.03, Math.sin(a) * r];
}

/** A globe with three rings. */
function globe(i, n) {
  if (R() < 0.16) {
    const a = R() * TAU;
    const t = [0.5, -0.3, 1.1][i % 3];
    const r = 1.12 + (i % 3) * 0.08;
    return [Math.cos(a) * r * Math.cos(t), Math.cos(a) * r * Math.sin(t), Math.sin(a) * r];
  }
  const y = 1 - 2 * ((i + 0.5) / n);
  const r = Math.sqrt(1 - y * y);
  const a = i * 2.39996;
  return [Math.cos(a) * r * 0.95, y * 0.95, Math.sin(a) * r * 0.95];
}

/** Four layers of a neural network and the connections between them. */
const LAYERS = [4, 6, 6, 3];
const LX = [-0.95, -0.32, 0.32, 0.95];
const ly = (l, k) => (k - (LAYERS[l] - 1) / 2) * 0.34;
function net(i) {
  if (R() < 0.42) {
    const l = i % 4;
    const k = Math.floor(R() * LAYERS[l]);
    const d = dir();
    const r = 0.085 * (R() < 0.8 ? 1 : R());
    return [LX[l] + d[0] * r, ly(l, k) + d[1] * r, d[2] * r];
  }
  const l = i % 3;
  const a = Math.floor(R() * LAYERS[l]);
  const b = Math.floor(R() * LAYERS[l + 1]);
  const t = R();
  return [LX[l] + (LX[l + 1] - LX[l]) * t, ly(l, a) + (ly(l + 1, b) - ly(l, a)) * t, (R() - 0.5) * 0.02];
}

const TOPS = [0.5, 0.8, 0.65, 1.1, 0.9, 1.4, 1.75];
function bars(i) {
  if (R() < 0.08) return [(R() * 2 - 1) * 1.15, -0.92, (R() - 0.5) * 0.3];
  const b = i % 7;
  return [(b - 3) * 0.32 + (R() - 0.5) * 0.2, -0.9 + (R() < 0.15 ? TOPS[b] : R() * TOPS[b]), (R() - 0.5) * 0.2];
}

/** Where dots come from when there is nothing on screen yet. */
function cloud() {
  const r = 1.2 + R() * 2;
  return dir().map((v) => v * r);
}

/* yaw = how a form stands in the middle of the window, turn = how far it turns while it scrolls through. */
export const FORMS = {
  brain: { point: brain, yaw: 0.78, turn: 1.3 },
  graph: { point: graph, yaw: 0.1, turn: 1 },
  sheets: { point: sheets, yaw: -0.42, turn: 0.6 },
  wall: { point: wall, yaw: 0.4, turn: 0.7 },
  strand: { point: strand, yaw: 0.2, turn: 3 },
  globe: { point: globe, yaw: 0.3, turn: 1.4 },
  net: { point: net, yaw: 0.34, turn: 0.7 },
  bars: { point: bars, yaw: 0.4, turn: 0.6 },
  cloud: { point: cloud, yaw: 0, turn: 0 },
};
export const TILT = 0.36;

/** n dots as x, y, z, group (always 0 here, see the solids). */
export function makeForm(name, n) {
  R = randomFrom(20);
  const { point } = FORMS[name];
  const out = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) out.set(point(i, n), i * 4);
  return out;
}

/** Half the width and height a form takes on screen at any angle it passes, and where its middle is. */
export function reach(name, points) {
  const { yaw, turn } = FORMS[name];
  let [left, right, low, high] = [9, -9, 9, -9];
  const step = 23 * 4; // every 23rd dot: forms repeat every 3 to 7 dots or every 171, and this meets all of their parts
  for (const a of [yaw - turn * 0.4, yaw, yaw + turn * 0.4]) {
    const [c, s, ct, st] = [Math.cos(a), Math.sin(a), Math.cos(TILT), Math.sin(TILT)];
    for (let i = 0; i < points.length; i += step) {
      const x = points[i] * c + points[i + 2] * s;
      const z = points[i + 2] * c - points[i] * s;
      const y = points[i + 1] * ct - z * st;
      const lens = 4.6 / (4.6 - (points[i + 1] * st + z * ct));
      left = Math.min(left, x * lens);
      right = Math.max(right, x * lens);
      low = Math.min(low, y * lens);
      high = Math.max(high, y * lens);
    }
  }
  return { w: Math.max(-left, right), h: (high - low) / 2, middle: (high + low) / 2 };
}
