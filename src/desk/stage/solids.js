/* The five solid objects, one per page that has something to explain.

   An object is a list of parts. `goal(p)` says what it should look like when it is this far up the window
   (0 = bottom, 1 = top), and `pose(state)` puts every part in its place for that. `peek` is how far it opens when
   you point at it while it is closed; nothing else moves the parts. `turn` is how far it can be turned.
   Dots land on it until p = 0.22, so it must not change before that, and it should have told its story by
   0.6, while all of it can still be seen. */
import { apply, stand, standTurned } from "./gl.js";
import { shared } from "../../data/desk.js";
import { SOLID as C } from "./colours.js";
import { geo, rgb } from "./geometry.js";

const asNumber = ([r, g, b]) => (r << 16) | (g << 8) | b;
const SOFTWARE = new Set([C.soft, C.softMid, C.softDeep].map((c) => asNumber(rgb(c))));
const tint = (hex) => rgb(hex).map((v) => v / 255);
const mixed = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const lerp = (a, b, t) => a + (b - a) * t;
/** How far x is through the window a..b, gentle at both ends. */
export const ramp = (x, a, b) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const part01 = (x, a, b) => clamp((x - a) / (b - a));

/** Thickness of a layer; its upper side is at this height. */
const SLAB = 38;
/** The three services from top to bottom, in the order of the list on the services page, each with the look of its layer. */
const LOOK = {
  consulting: { slab: C.warm, rim: C.person, lamps: 3 },
  automation: { slab: C.base, rim: C.soft, lamps: 6 },
  software: { slab: C.low, rim: C.soft, lamps: 4 },
};
const LAYERS = shared.services.map((s) => ({ id: s.id, name: s.label, ...LOOK[s.id] }));

/** The names of the three layers, one under the other in a single picture. */
let names = null;
function nameSheet() {
  if (names) return names;
  const c = document.createElement("canvas");
  [c.width, c.height] = [1000, 312];
  const g = c.getContext("2d");
  const size = (px) => (g.font = `600 ${px}px Sora, system-ui, sans-serif`);
  size(57.6);
  g.letterSpacing = "-0.6px";
  const widest = Math.max(...LAYERS.map((l) => g.measureText(l.name).width));
  size(57.6 * Math.min(1, 990 / widest)); // the longest name has to fit on its layer
  g.fillStyle = C.name;
  g.textBaseline = "middle";
  LAYERS.forEach((l, i) => g.fillText(l.name, 0, 54 + i * 104));
  return (names = c);
}

// ---------- pieces that are used more than once ----------
const drawPlate = (g, { slab, rim, lamps }) => {
  g.paint(slab).block(0, 0, 0, 300, SLAB, 300, { r: 26, edge: 2.6, steps: 7 });
  g.paint(rim, { glow: true }).frame(0, SLAB + 0.4, 0, 286, 286, 20, 3.2, 7);
  for (let k = 0; k < 7; k++) g.paint(k < lamps ? rim : C.off, { glow: true }).lamp(150.3, SLAB / 2, 100 - k * 15, 2.6);
};
const drawBelt = (g, y = 0) => {
  g.paint(C.low).block(0, y, -3, 280, 10, 78);
  g.paint(C.dark);
  for (let i = 1; i < 14; i++) g.block(-140 + i * 20, y + 10, -3, 1.3, 0.5, 74, { r: 0.5, edge: 0 });
};
const drawArch = (g, y = 0) => {
  g.paint(C.soft);
  for (const z of [-51.5, 46.5]) g.block(9, y, z, 18, 56, 13, { r: 3, edge: 0.8 });
  g.block(9, y + 54, -2.5, 18, 14, 111, { r: 4, edge: 2.4 });
};
const drawTray = (g, y = 0) => g.paint(C.person).block(60, y, 51, 12, 4, 30, { r: 1.5, edge: 0.8 }).paint(C.low).block(61, y, 95, 66, 9, 66, { r: 4 });
/** A sheet of paper; its colour and its writing are set per part. */
const drawSheet = (g, paper = "#ffffff", ink = null, x = 0, y = 0, z = 0) => {
  g.paint(paper).block(x, y, z, 46, 2.6, 50, { r: 1.6, edge: 0.6 });
  if (ink) g.paint(ink);
  else g.write();
  [0.55, 0.85, 0.7, 0.45].forEach((len, i) => {
    const w = 32.2 * len;
    g.block(x - 16.1 + w / 2, y + 2.6, z - 25 + 6.9 + i * 9.05 + 3.8, w, 0.7, 3.7, { r: 0.6, edge: 0 });
  });
};
const drawTool = (g, x, z, h, y = 0) => {
  g.paint(C.tool).block(x, y, z, 64, h, 64, { r: 5, edge: 2.2 });
  g.paint(C.slot).block(x, y + h, z - 18.5, 46, 0.8, 9, { r: 0.8, edge: 0 });
  g.paint(C.key).block(x - 13, y + h, z + 8, 20, 0.8, 30, { r: 0.8, edge: 0 }).block(x + 13, y + h, z + 8, 20, 0.8, 30, { r: 0.8, edge: 0 });
};
const TOOLS = [[-100, 0, 54], [0, -100, 36], [100, 0, 46], [0, 100, 28]];
const BODY = 34;
const drawHub = (g, y = 0) => g.paint(C.soft).block(0, y, 0, 76, BODY, 76, { r: 5, edge: 2 });
const drawCap = (g, y = 0) => {
  g.paint(C.soft).block(0, y, 0, 76, 10, 76, { r: 5, edge: 2.2 });
  g.paint(C.softDeep).block(0, y + 10, -23, 56, 0.8, 10, { r: 0.8, edge: 0 });
  g.paint(C.softMid).block(-16, y + 10, 9, 24, 0.8, 38, { r: 0.8, edge: 0 }).block(16, y + 10, 9, 24, 0.8, 38, { r: 0.8, edge: 0 });
};
const drawArms = (g, y = 0) => g.paint(C.soft).block(0, y + 12, 0, 150, 12, 18).block(0, y + 12, 0, 18, 12, 150);
const drawPath = (g, y = 0) => {
  g.paint(C.paper).block(-106, y, 0, 30, 9, 30, { r: 15, edge: 1.6, steps: 8 }).block(-66, y, 0, 80, 4.4, 10, { r: 1.6, edge: 0.8 });
  g.paint(C.low).block(-23, y, 0, 47, 10, 47, { r: 23.5, edge: 1.6, steps: 9 });
};
const WAYS = [
  [[-23, -51, 10, 102], [18, -97, 92, 10]],
  [[22, 0, 84, 10]],
  [[-23, 51, 10, 102], [18, 97, 92, 10]],
];
const drawWay = (g, i, y = 0) => WAYS[i].forEach(([x, z, w, d]) => g.block(x, y, z, w, 4.2, d, { r: 1.6, edge: 0.8 }));
const PADS = [-97, 0, 97];
const drawPad = (g, i, h, y = 0) => g.block(89, y, PADS[i], 66, h, 66, { r: 5, edge: 2.2 });
const drawPadTop = (g, i, y) => g.block(89, y, PADS[i] - 18, 46, 0.8, 10, { r: 0.8, edge: 0 }).block(89, y, PADS[i] + 8, 46, 0.8, 30, { r: 0.8, edge: 0 });

/** Collects the parts of one object while it is being built. */
function kit() {
  const g = geo();
  const self = {
    g,
    parts: [],
    ropes: [], // [from, to, tint, dashed]
    shades: [], // [x, z, w, d, r, y0, y1, strength]
    glows: [], // { at, w, d, tint, power }
    prints: [], // { picture, piece, at, across, down, alpha }
    anchors: {},
    /** One thing that moves by itself. */
    part(draw, more) {
      const first = g.count();
      draw(g);
      const p = { first, count: g.count() - first, at: stand(), tint: [1, 1, 1], ink: [1, 1, 1], alpha: 1, ...more };
      self.parts.push(p);
      return p;
    },
    /** The layer of a service, with its lit frame and its name. */
    layer(id, at = 0) {
      const i = LAYERS.findIndex((l) => l.id === id);
      const p = self.part((shape) => drawPlate(shape, LAYERS[i]), { at: stand(0, at, 0) });
      const glow = { at: [0, at + SLAB + 0.5, 0], w: 286, d: 286, tint: tint(LAYERS[i].rim), power: 1 };
      const name = { picture: nameSheet, piece: [0, i / 3, 1, 1 / 3], at: [8, at + SLAB / 2 + 0.5, 150.3], across: [250, 0, 0], down: [0, -26, 0], alpha: 1 };
      self.glows.push(glow);
      self.prints.push(name);
      return {
        to(y) {
          p.at = stand(0, y, 0);
          glow.at[1] = y + SLAB + 0.5;
          name.at[1] = y + SLAB / 2 + 0.5;
        },
        glow,
      };
    },
    rope(x, z, y0, y1) {
      if (y1 - y0 > 5) self.ropes.push([[x, y0, z], [x, y1, z], tint(C.guide), 1]);
    },
  };
  return self;
}

// ---------- 1. a request goes through the check and on to a person ----------
function automation() {
  const k = kit();
  k.layer("automation");
  const belt = k.part((g) => drawBelt(g));
  const arch = k.part((g) => drawArch(g));
  const tray = k.part((g) => drawTray(g));
  const who = k.part((g) => g.paint(C.person).person(-16, 0, 106, 46));
  const sheet = () => k.part((g) => drawSheet(g));
  const [next, done, followed] = [sheet(), sheet(), sheet()];
  const beam = k.part((g) => g.paint("#ffffff", { glow: true }).block(0, 0, 0, 0.4, 1, 84, { r: 0.1, edge: 0 }), { alpha: 0 });
  const [white, grey, green, deep, orange, brown] = [C.paper, C.line, C.soft, C.softDeep, C.person, C.personDeep].map(tint);
  Object.assign(next, { tint: white, ink: grey });
  Object.assign(done, { tint: green, ink: deep });

  return {
    ...k, w: 424, h: 330, middle: 34,
    /** It comes apart as it reaches the middle of the window, then one request runs through it. */
    goal: (p) => ({ apart: ramp(p, 0.22, 0.36), story: part01(p, 0.35, 0.57) }),
    start: { apart: 0, story: 0 },
    peek: { apart: 0.2 },
    speed: { apart: 1.5, story: 0.6 },
    pose({ apart, story }) {
      const up = SLAB + apart * 46; // three levels: the person and the tray, the belt, and the arch on top
      const near = SLAB + apart * 20;
      const top = SLAB + apart * 112;
      belt.at = stand(0, up, 0);
      arch.at = stand(0, top, 0);
      tray.at = stand(0, near, 0);
      next.at = standTurned(-130, up + 10.2, -3, -0.5);
      done.at = standTurned(118, up + 10.2, -3, 0);

      // along the belt, under the arch, flagged, then off to the side to a person
      const a = ramp(story, 0.02, 0.36);
      const b = ramp(story, 0.5, 0.66);
      const c = ramp(story, 0.66, 0.88);
      const flagged = ramp(story, 0.38, 0.48);
      followed.at = standTurned(lerp(lerp(-84, 9, a), 61, b), lerp(up + 10.2, near + 9.4, c) + Math.sin(c * Math.PI) * 16, lerp(-3, 95, c), lerp(-0.24, 0, a));
      followed.tint = mixed(white, orange, flagged);
      followed.ink = mixed(grey, brown, flagged);
      const looks = ramp(story, 0.82, 1);
      who.at = stand(0, near + Math.sin(looks * Math.PI) * 7, 0);
      // the light of the check reaches from the arch down to the belt, however far apart they are
      beam.alpha = 0.3 * Math.max(0.35 * ramp(apart, 0.5, 1) * (1 - ramp(story, 0.5, 0.6)), ramp(story, 0.22, 0.34) * (1 - ramp(story, 0.5, 0.6)));
      beam.at = stand(9, up + 10, -2.5, 1, top + 54 - up - 10, 1);
      beam.tint = mixed(green, orange, flagged);

      k.ropes.length = 0;
      for (const [x, z] of [[-134, 32], [134, 32], [134, -38]]) k.rope(x, z, SLAB, up);
      for (const z of [-52, 47]) k.rope(9, z, up + 10, top);
      for (const x of [32, 90]) k.rope(x, 124, SLAB, near);
      k.rope(-16, 106, SLAB, near);
      k.shades.length = 0;
      k.shades.push(
        [0, -3, 280, 78, 3, up, up + 10, 0.62], [9, -2.5, 18, 111, 4, top + 54, top + 68, 0.7], [9, -51.5, 18, 13, 3, top, top + 56, 0.7], [9, 46.5, 18, 13, 3, top, top + 56, 0.7],
        [61, 95, 66, 66, 4, near, near + 9, 0.6], [-16, 106, 26, 26, 13, near, near + 62, 0.62]
      );
      k.anchors.input = [-128, up + 14, -20];
      k.anchors.check = [9, top + 69, -48];
      k.anchors.person = [-16, near + 58, 106];
    },
  };
}

// ---------- 2. the tools you have, and the one that joins them ----------
function software() {
  const k = kit();
  k.layer("software");
  const tools = TOOLS.map(([x, z, h]) => k.part((g) => drawTool(g, x, z, h)));
  const hub = k.part((g) => {
    drawHub(g);
    g.paint(C.soft, { glow: true }).sheet(0, BODY + 0.5, 0, 58, 58, 8);
  });
  const cap = k.part((g) => drawCap(g));
  const arms = k.part((g) => drawArms(g));

  return {
    ...k, w: 424, h: 330, middle: 34,
    /** Taken apart in the middle of the window, then everything plugs together. */
    goal: (p) => ({ apart: ramp(p, 0.22, 0.42) * (1 - ramp(p, 0.56, 0.72)) }),
    start: { apart: 0 },
    peek: { apart: 0.24 },
    speed: { apart: 1.2 },
    pose({ apart }) {
      const joined = 1 - ramp(apart, 0, 0.35);
      const gap = (1 - joined) * 14;
      const low = SLAB + apart * 24;
      const high = SLAB + apart * 78;
      const lid = high + BODY + apart * 36;
      k.ropes.length = 0;
      k.shades.length = 0;
      TOOLS.forEach(([x, z, h], i) => {
        const [dx, dz] = [Math.sign(x) * gap, Math.sign(z) * gap];
        tools[i].at = stand(dx, low, dz);
        for (const [a, b] of [[-26, 26], [26, 26], [26, -26]]) k.rope(x + dx + a, z + dz + b, SLAB, low);
        k.shades.push([x + dx, z + dz, 64, 64, 5, low, low + h, 0.62]);
      });
      hub.at = stand(0, high, 0);
      cap.at = stand(0, lid, 0);
      const reach = lerp(0.45, 1, joined);
      arms.at = stand(0, high, 0, reach, 1, reach);
      for (const [a, b] of [[-32, 32], [32, 32], [32, -32]]) {
        k.rope(a, b, SLAB, high);
        k.rope(a, b, high + BODY, lid);
      }
      k.shades.push([0, 0, 76, 76, 5, high, high + BODY, 0.66], [0, 0, 76, 76, 5, lid, lid + 10, 0.6]);
    },
  };
}

// ---------- 3. three options, then one of them ----------
function consulting() {
  const k = kit();
  k.layer("consulting");
  const path = k.part((g) => drawPath(g));
  const who = k.part((g) => g.paint(C.person).person(-23, 0, 0, 50));
  const ways = WAYS.map((_, i) => k.part((g) => drawWay(g.paint("#ffffff"), i)));
  const pads = PADS.map((_, i) => k.part((g) => drawPad(g.paint("#ffffff"), i, 44)));
  const tops = PADS.map((_, i) => k.part((g) => drawPadTop(g.paint("#ffffff"), i, 0)));
  const [off, dark, green, deep] = [C.tool, C.low, C.soft, C.softDeep].map(tint);

  return {
    ...k, w: 424, h: 320, middle: 34,
    /** The options float side by side, all alike; then one lights up. */
    goal: (p) => ({ apart: ramp(p, 0.22, 0.4) * (1 - ramp(p, 0.62, 0.8)), chosen: ramp(p, 0.49, 0.6) }),
    start: { apart: 0, chosen: 0 },
    peek: { apart: 0.24 },
    speed: { apart: 1.2, chosen: 1.4 },
    pose({ apart, chosen }) {
      const up = SLAB + apart * 24;
      const high = SLAB + apart * 70;
      path.at = stand(0, up, 0);
      who.at = stand(0, up + 10, 0);
      k.ropes.length = 0;
      k.shades.length = 0;
      for (const [x, z] of [[-106, 0], [-23, -96], [-23, 96]]) k.rope(x, z, SLAB, up);
      PADS.forEach((z, i) => {
        const on = i === 0 ? chosen : 0;
        const h = lerp(lerp(0.3, 0.52, apart * (1 - chosen)), 1, on);
        ways[i].at = stand(0, up, 0);
        ways[i].tint = mixed(off, green, on);
        pads[i].at = stand(0, high, 0, 1, h, 1);
        pads[i].tint = mixed(dark, green, on);
        tops[i].at = stand(0, high + 44 * h, 0);
        tops[i].tint = mixed(off, deep, on);
        for (const [a, b] of [[62, 27], [116, 27], [116, -27]]) k.rope(a, z + b, SLAB, high);
        k.shades.push([89, z, 66, 66, 5, high, high + 44 * h, 0.62]);
      });
      k.shades.push([-23, 0, 28, 28, 14, up + 10, up + 78, 0.6]);
    },
  };
}

// ---------- 4. the box with the three services ----------
const LID = 18;
/** Light between two closed layers. */
const GAP = 15;
const INSIDE = {
  automation(g) {
    drawBelt(g);
    drawArch(g);
    drawTray(g);
    g.paint(C.person).person(-16, 0, 106, 46);
    drawSheet(g, C.paper, C.line, -106, 10.2, -5);
    drawSheet(g, C.paper, C.line, -48, 10.2, -1);
    drawSheet(g, C.soft, C.softDeep, 58, 10.2, -3);
    drawSheet(g, C.soft, C.softDeep, 114, 10.2, -3);
    drawSheet(g, C.person, C.personDeep, 61, 9.4, 95);
  },
  software(g) {
    TOOLS.forEach(([x, z, h]) => drawTool(g, x, z, h));
    drawHub(g);
    drawCap(g, BODY);
    drawArms(g);
  },
  consulting(g) {
    drawPath(g);
    g.paint(C.person).person(-23, 10, 0, 50);
    WAYS.forEach((_, i) => drawWay(g.paint(i ? C.tool : C.soft), i));
    PADS.forEach((_, i) => {
      drawPad(g.paint(i ? C.low : C.soft), i, i ? 13 : 44);
      drawPadTop(g.paint(i ? C.tool : C.softDeep), i, i ? 13 : 44);
    });
  },
};
const INSIDE_SHADES = {
  automation: [[0, -3, 280, 78, 3, 0, 10], [9, -2.5, 18, 111, 4, 0, 66], [61, 95, 66, 66, 4, 0, 10]],
  software: [[-100, 0, 64, 64, 5, 0, 52], [0, 0, 78, 78, 5, 0, 44], [100, 0, 64, 64, 5, 0, 44]],
  consulting: [[89, -97, 66, 66, 5, 0, 44], [-23, 0, 28, 28, 14, 10, 74]],
};
function box({ logo }) {
  const k = kit();
  const layers = LAYERS.map((l) => k.layer(l.id));
  const inside = LAYERS.map((l) => k.part((g) => INSIDE[l.id](g)));
  const lid = k.part((g) => g.paint(C.low).block(0, 0, 0, 300, LID, 300, { r: 26, edge: 2.6, steps: 7 }));
  const seams = LAYERS.map((l) => k.part((g) => g.paint(l.rim, { glow: true }).sheet(0, 0, 0, 288, 288, 22, 7), { seam: true }));
  const mark = { picture: () => logo, piece: [0, 0, 1, 1], at: [0, 0, 0], across: [168, 0, 0], down: [0, 0, 148], alpha: 1 };
  k.prints.push(mark);

  // closed, the stack stands around 0: the three layers from top to bottom, then the lid
  const bottom = -((SLAB + GAP) * 3 + LID) / 2;
  const closed = [2, 1, 0, 3].map((n) => bottom + (SLAB + GAP) * n);
  let away = [52, -30, -112, 108]; // how far each of them goes when the box opens

  const self = {
    ...k, w: 424, h: 572, middle: 0,
    /** What is made of glass when the glass look is on, from bottom to top: [part, the light on it, thickness]. */
    glass: [...[2, 1, 0].map((i) => [k.parts[i], seams[i], SLAB]), [lid, null, LID]],
    goal: (open) => ({ open }),
    start: { open: 0 },
    peek: { open: 0.16 },
    speed: { open: 0.9 },
    /** Where the middle of each layer should end up, to stand next to its service. */
    beside(heights) {
      const y = heights.map((h) => h - SLAB / 2);
      away = [...y, y[0] + 146].map((v, i) => v - closed[i]);
    },
    /** Dots that become the box belong to a layer, and follow it. */
    groups: [...[0, 1, 2].map((i) => [k.parts.indexOf(inside[i]), i]), ...[0, 1, 2].map((i) => [i, i]), [k.parts.indexOf(lid), 3]],
    lifts: [0, 0, 0, 0],
    pose({ open }) {
      // the lowest layer leaves first and has the furthest to go
      const when = [[0.16, 1], [0.08, 0.96], [0, 0.92], [0.02, 0.8]];
      self.lifts = away.map((v, i) => v * ramp(open, ...when[i]));
      const y = closed.map((v, i) => v + self.lifts[i]);
      k.shades.length = 0;
      layers.forEach((l, i) => {
        l.to(y[i]);
        const above = i ? y[i - 1] : y[3];
        const room = above - y[i] - SLAB; // what is between this layer and the one above it
        const tall = clamp((room - 5) / 82, 0.06, 1); // everything in a layer rises as far as there is headroom
        inside[i].at = stand(0, y[i] + SLAB, 0, 1, tall, 1);
        const glow = 1 - ramp(room, GAP + 2, GAP + 26); // the light between two layers; further apart you see into them
        Object.assign(seams[i], { at: stand(0, y[i] + SLAB + 1, 0), alpha: glow });
        l.glow.power = lerp(0.75, 1.5, glow);
        for (const [x, z, w, d, r, y0, y1] of INSIDE_SHADES[LAYERS[i].id]) k.shades.push([x, z, w, d, r, y[i] + SLAB + y0 * tall, y[i] + SLAB + y1 * tall, 0.58]);
        if (i) k.shades.push([0, 0, 300, 300, 26, y[i - 1], y[i - 1] + SLAB, 0.34]);
      });
      k.shades.push([0, 0, 300, 300, 26, y[3], y[3] + LID, 0.34]);
      lid.at = stand(0, y[3], 0);
      mark.at = [0, y[3] + LID + 0.6, 0];
      k.ropes.length = 0;
      for (const [x, z] of [[-141, 141], [141, 141], [141, -141]])
        for (const [a, b] of [[0, 3], [1, 0], [2, 1]]) if (y[b] - y[a] - SLAB > 34) k.rope(x, z, y[a] + SLAB + 3, y[b] - 2);
    },
  };
  return self;
}

// ---------- 5. the purchase order and the invoice, field by field ----------
const FIELDS = 4; // supplier, reference, quantity, unit price, from top to bottom
const ODD = 2;
const SIDE = 139 * Math.SQRT1_2; // left and right on screen, for an object that stands on its corner
function documents() {
  const k = kit();
  const sides = [-SIDE, SIDE];
  const plate = (g, x) => g.block(x, 0, -x, 120, 9, 100, { r: 13, edge: 2, steps: 5 });
  const crates = (g, x, from, to) => {
    for (let n = from; n < to; n++) for (let i = 0; i < 20; i++) g.block(x + ((i % 5) - 2) * 11.4, n * 9.4 + 0.4, -x + (Math.floor(i / 5) - 1.5) * 11.4, 10.5, 8.5, 10.5, { r: 1.1, edge: 0.9, steps: 1 });
  };
  const LINES = [[0.55, 0.9], [0.75], [], [0.35, 0.5]];
  const levels = Array.from({ length: FIELDS }, (_, i) =>
    k.part((g) => {
      for (const x of i === ODD ? [sides[0]] : sides) {
        plate(g.paint(C.low), x);
        if (i === ODD) continue;
        g.paint(C.paper).block(x, 9, -x, 92, 2, 76, { r: 2, edge: 0.6 });
        g.paint(C.line);
        LINES[i].forEach((len, j) => g.block(x - 33 + (66 * len) / 2, 11, -x - 24 + (j + 0.6) * (50 / LINES[i].length), 66 * len, 0.7, 8, { r: 1, edge: 0 }));
      }
    })
  );
  const found = k.part((g) => plate(g.paint("#ffffff"), sides[1]));
  const four = k.part((g) => sides.forEach((x) => crates(g.paint(C.soft), x, 0, 4)));
  const fifth = k.part((g) => crates(g.paint(C.person), sides[1], 0, 1));
  const [calm, odd, same] = [C.low, C.person, C.soft].map(tint);
  const FROM = 44 * Math.SQRT1_2;

  return {
    ...k, w: 440, h: 384, middle: -4,
    /** Closed at first; then the fields come apart, and the one that differs changes colour. */
    goal: (p) => ({ apart: part01(p, 0.22, 0.44) }),
    start: { apart: 0 },
    peek: { apart: 0.24 },
    turn: 0.6, // two things side by side: turned further, one would end up above the other and outside its room
    speed: { apart: 0.62 },
    pose({ apart }) {
      const SPREAD = 94;
      const rise = (i) => ramp(apart, i * 0.14, i * 0.14 + 0.58); // the top field leaves first
      const all = [0, 1, 2].reduce((s, i) => s + lerp(13, SPREAD, rise(i)), 0);
      let y = -all / 2 - 6;
      const at = [];
      for (let i = FIELDS - 1; i >= 0; i--) {
        at[i] = y;
        if (i) y += lerp(13, SPREAD, rise(i - 1));
      }
      levels.forEach((l, i) => (l.at = stand(0, at[i], 0)));
      found.at = stand(0, at[ODD], 0);
      found.tint = mixed(calm, odd, ramp(apart, 0.72, 0.94));
      const grown = Math.max(0.001, ramp(apart, 0.5, 0.82));
      four.at = stand(0, at[ODD] + 9, 0, 1, grown, 1);
      fifth.at = stand(0, at[ODD] + 9 + 37.6 * grown + ramp(apart, 0.78, 1) * 13, 0, 1, grown, 1);
      four.hide = fifth.hide = grown < 0.02;

      // what joins the two copies of a field; the quantities can't be joined
      k.ropes.length = 0;
      const seen = ramp(apart, 0.72, 1);
      const across = (a, b, level, dy0, dy1, c) => k.ropes.push([[a, at[level] + 6 + dy0, -a], [b, at[level] + 6 + dy1, -b], c, 0]);
      if (seen > 0.02) {
        for (const i of [0, 1, 3]) across(-FROM * seen, FROM * seen, i, 0, 0, same);
        for (const s of [-1, 1]) {
          across(s * FROM * seen, s * 12 * seen, ODD, 0, 0, odd);
          across(-7 * seen, 7 * seen, ODD, -9 * s * seen, 9 * s * seen, odd);
        }
      }
      k.shades.length = 0;
      for (const x of sides) {
        for (let i = 0; i < 3; i++) k.shades.push([x, -x, 120, 100, 13, at[i], at[i] + 9, 0.3]);
        if (grown > 0.05) k.shades.push([x, -x, 56, 45, 2, at[ODD] + 9, at[ODD] + 9 + 37.6 * grown, 0.6]);
      }
      for (let i = 0; i < FIELDS; i++) k.anchors[`field${i}`] = [0, at[i] + (i === ODD ? 28 : 20), 0];
      k.anchors.order = [sides[0] + 55, at[3] - 14, -sides[0] + 55];
      k.anchors.invoice = [sides[1] + 55, at[3] - 14, -sides[1] + 55];
    },
  };
}

const BUILD = { automation, software, consulting, box, documents };
export function makeSolid(name, extras) {
  const solid = BUILD[name](extras);
  solid.state = { ...solid.start };
  solid.pose(solid.state);
  return solid;
}

/** n places on the parts that face the viewer, as x, y, z, group: where the dots go that become this object.
    Dots that stand for software look for the parts that do, the others for the rest. */
export function surface(solid, n, towards) {
  const { pos, col, idx } = solid.g;
  const group = new Map(solid.groups ?? []);
  const sides = [[], []]; // [everything else, software]
  const total = [0, 0];
  solid.parts.forEach((p, i) => {
    if (p.seam || p.alpha < 1 || p.hide) return;
    for (let t = p.first; t < p.first + p.count; t += 3) {
      const [a, b, c] = [0, 1, 2].map((k) => apply(p.at, pos[idx[t + k] * 3], pos[idx[t + k] * 3 + 1], pos[idx[t + k] * 3 + 2]));
      const [u, v] = [b.map((x, k) => x - a[k]), c.map((x, k) => x - a[k])];
      const cross = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const size = cross[0] * towards[0] + cross[1] * towards[1] + cross[2] * towards[2];
      if (size <= 0.01) continue;
      const q = idx[t] * 4;
      const soft = SOFTWARE.has(asNumber([col[q], col[q + 1], col[q + 2]])) ? 1 : 0;
      sides[soft].push({ a, u, v, upTo: (total[soft] += size), group: group.get(i) ?? 0 });
    }
  });
  const out = new Float32Array(n * 4);
  let seed = 7;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < n; i++) {
    let side = i < n / 2 ? 0 : 1;
    if (!sides[side].length || (side && random() > 0.55)) side = 1 - side; // there is far less of it than of anything else
    const list = sides[side];
    const x = random() * total[side];
    let [lo, hi] = [0, list.length - 1];
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (list[mid].upTo < x) lo = mid + 1;
      else hi = mid;
    }
    const f = list[lo];
    let [s, t] = [random(), random()];
    if (s + t > 1) [s, t] = [1 - s, 1 - t];
    for (let k = 0; k < 3; k++) out[i * 4 + k] = f.a[k] + f.u[k] * s + f.v[k] * t;
    out[i * 4 + 3] = f.group;
  }
  return out;
}
