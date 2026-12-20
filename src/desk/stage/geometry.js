/* Builds the few kinds of shape the solid objects are made of, all into one set of lists, so an object is
   uploaded once and its parts are ranges of it.

   x runs right and towards you, z left and towards you, y up. Every corner carries a colour; with `ink` it
   takes the part's ink colour instead, and with `lit` it gives light: no shade, exactly its own colour. */

export const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

export function geo() {
  const pos = [];
  const nor = []; // x, y, z, lit
  const col = []; // r, g, b, ink
  const idx = [];
  let colour = [255, 255, 255];
  let ink = 0;
  let lit = 0;

  const corner = (x, y, z, nx, ny, nz) => {
    pos.push(x, y, z);
    nor.push(Math.round(nx * 127), Math.round(ny * 127), Math.round(nz * 127), lit);
    col.push(...colour, ink);
    return pos.length / 3 - 1;
  };
  /** Joins two rings of corners, the second one above (or inside) the first. */
  const join = (a, b) =>
    a.forEach((_, j) => {
      const k = (j + 1) % a.length;
      idx.push(a[j], a[k], b[k], a[j], b[k], b[j]);
    });
  /** The round corners of a rectangle: centre of the rounding and the direction outwards. */
  const outline = (w, d, r, steps) => {
    const out = [];
    for (let k = 0; k < 4; k++)
      for (let j = 0; j <= steps; j++) {
        const a = ((k + j / steps) * Math.PI) / 2;
        out.push([(k < 2 ? 1 : -1) * (w / 2 - r), (k % 3 ? -1 : 1) * (d / 2 - r), Math.sin(a), Math.cos(a)]);
      }
    return out;
  };
  const cap = (ring, x, y, z) => {
    const middle = corner(x, y, z, 0, 1, 0);
    ring.forEach((_, j) => idx.push(middle, ring[j], ring[(j + 1) % ring.length]));
  };

  const g = {
    pos, nor, col, idx,
    count: () => idx.length,
    /** Colour of what follows. */
    paint(hex, { glow = false } = {}) {
      colour = rgb(hex);
      ink = 0;
      lit = glow ? 127 : 0;
      return g;
    },
    /** What follows takes the part's ink colour. */
    write() {
      ink = 255;
      return g;
    },
    /** A block standing at height y with its middle at (x, z): round corners, and a soft upper edge that catches the light. */
    block(x, y, z, w, h, d, { r = 3, edge = 1.6, steps = 3 } = {}) {
      const round = Math.min(r, w / 2, d / 2);
      const soft = Math.min(edge, round, h);
      const around = outline(w, d, round, steps);
      const ring = (inset, at, up) =>
        around.map(([cx, cz, nx, nz]) => corner(x + cx + nx * (round - inset), y + at, z + cz + nz * (round - inset), nx * Math.cos(up), Math.sin(up), nz * Math.cos(up)));
      let below = ring(0, 0, 0);
      for (const [inset, at, up] of soft > 0.3 ? [[0, h - soft, 0], [soft * 0.293, h - soft * 0.293, Math.PI / 4], [soft, h, Math.PI / 2]] : [[0, h, 0]]) {
        const above = ring(inset, at, up);
        join(below, above);
        below = above;
      }
      if (soft <= 0.3) below = ring(0, h, Math.PI / 2);
      cap(below, x, y + h, z);
      return g;
    },
    /** A flat frame lying at height y, `t` wide. */
    frame(x, y, z, w, d, r, t, steps = 6) {
      const ring = (inset) => outline(w, d, r, steps).map(([cx, cz, nx, nz]) => corner(x + cx + nx * (r - inset), y, z + cz + nz * (r - inset), 0, 1, 0));
      join(ring(0), ring(t));
      return g;
    },
    /** A flat sheet lying at height y. */
    sheet(x, y, z, w, d, r, steps = 6) {
      cap(outline(w, d, r, steps).map(([cx, cz, nx, nz]) => corner(x + cx + nx * r, y, z + cz + nz * r, 0, 1, 0)), x, y, z);
      return g;
    },
    /** A small round lamp on a side that faces +x. */
    lamp(x, y, z, r) {
      const middle = corner(x, y, z, 1, 0, 0);
      const ring = Array.from({ length: 10 }, (_, j) => corner(x, y + Math.sin((j / 10) * Math.PI * 2) * r, z - Math.cos((j / 10) * Math.PI * 2) * r, 1, 0, 0));
      ring.forEach((_, j) => idx.push(middle, ring[j], ring[(j + 1) % 10]));
      return g;
    },
    /** Turned on a lathe: [radius, height] from bottom to top. */
    turned(x, y, z, profile, steps = 22) {
      const rings = profile.map(([r, h], i) => {
        const [a, b] = [profile[Math.max(0, i - 1)], profile[Math.min(profile.length - 1, i + 1)]];
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const [out, up] = [(b[1] - a[1]) / l, (a[0] - b[0]) / l];
        return Array.from({ length: steps }, (_, j) => {
          const t = (j / steps) * Math.PI * 2;
          return corner(x + Math.sin(t) * r, y + h, z + Math.cos(t) * r, Math.sin(t) * out, up, Math.cos(t) * out);
        });
      });
      for (let i = 1; i < rings.length; i++) join(rings[i - 1], rings[i]);
      return g;
    },
    /** A person, as a simple board-game figure. `s` is the height of the body. */
    person(x, y, z, s) {
      const body = [[0.35, 0], [0.35, 0.09], [0.32, 0.14], [0.285, 0.3], [0.21, 0.6], [0.15, 0.86], [0.14, 0.98], [0.19, 1.03], [0.19, 1.07], [0.02, 1.1]];
      g.turned(x, y, z, body.map(([r, h]) => [r * s, h * s]));
      const r = s * 0.275;
      return g.turned(x, y + s * 1.3, z, Array.from({ length: 12 }, (_, i) => [Math.max(0.01, Math.sin((i / 11) * Math.PI)) * r, -Math.cos((i / 11) * Math.PI) * r]));
    },
  };
  return g;
}
