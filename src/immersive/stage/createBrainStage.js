/* The 3D dot-brain stage (Three.js), ported from the approved prototype's
   js/brain.js. Lazy-loaded by components/Stage.jsx so the page text paints
   before Three.js arrives.

   One fixed full-screen canvas behind the page: ~16,000 points (7,000 on
   narrow screens) in a single THREE.Points with a tiny additive shader. Every
   <section data-shape data-s data-o data-center data-name> inside `root`
   drives it: scrolling between two section centres blends shape A into shape B
   per particle (with a stagger) and eases the brightness (data-o).

   Motion: every dot hangs on its own small spring and follows its target, so
   scroll jumps, nav links and tab changes all ease in and settle. Dots in
   transit loosen into a light cloud and tighten again when they arrive.

   Placement: each form is measured on screen (sample points projected at every
   resting orientation), centred in its space and shrunk only when it would not
   fit. On wide screens that space is the area right of the widest side text
   panel; a data-center form (Work's globe) is a faint backdrop in the middle of
   the window instead. On narrow screens each section has a SLOT — the gap above
   its card — and the form scrolls with the page in it: it gathers as the slot
   comes in, and slips behind the card to the next slot.

   Dots never sit over text: the shader fades each dot by its own distance to
   the nearest text block, so a form dissolves softly where text passes and
   closes again behind it. The form is never switched off as a whole.

     fire()    radial pulse + restart the sparks (clicks, industry picks, case studies)
     destroy() stop the loop, drop listeners, free the GPU context

   Returns null when WebGL is unavailable — the caller shows the page without it. */

import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  DynamicDrawUsage,
  Group,
  Matrix4,
  PerspectiveCamera,
  Points,
  Raycaster,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderer,
} from "three";
import { buildShapes, dir, WAVE } from "./shapes";

const MAX_RECTS = 12; // text blocks that can be on screen at once

// Note: smoothstep(e0, e1, x) is undefined in GLSL when e0 >= e1, so the
// prototype's reversed calls are written as 1.0 - smoothstep(lo, hi, x).
//
// Each dot's brightness is settled here, once per dot: the further its rim is
// from every text block (uRects, CSS px) the brighter it gets — gone at
// uFade[i].x, fully lit at uFade[i].y. Same just below the header (uHead).
const VERTEX = /* glsl */ `
attribute vec3 aCol;
attribute float aSize;
uniform float uPx;
uniform float uOp;
uniform float uDpr;
uniform vec2 uView;
uniform vec2 uHead;
uniform vec4 uRects[${MAX_RECTS}];
uniform vec2 uFade[${MAX_RECTS}];
uniform int uRectN;
varying vec4 vC;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float depth = max(-mv.z, 0.1);
  float size = min(aSize * uPx / depth, 16.0 * uDpr); // no blobs right at the camera
  float a = ((1.0 - smoothstep(3.4, 6.6, depth)) * 0.75 + 0.25) * uOp;
  gl_Position = projectionMatrix * mv;
  vec2 ndc = gl_Position.xy / max(gl_Position.w, 0.1);
  vec2 p = vec2(ndc.x * 0.5 + 0.5, 0.5 - ndc.y * 0.5) * uView;
  float rim = size * 0.5 / uDpr;
  a *= smoothstep(uHead.x, uHead.y, p.y - rim);
  for (int i = 0; i < ${MAX_RECTS}; i++) {
    if (i >= uRectN) break;
    vec4 r = uRects[i];
    a *= smoothstep(uFade[i].x, uFade[i].y, length(max(max(r.xy - p, p - r.zw), 0.0)) - rim);
  }
  vC = vec4(aCol, a);
  gl_PointSize = size;
  if (a < 0.004 || -mv.z < 0.1) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); // nothing to draw
}`;

const FRAGMENT = /* glsl */ `
precision mediump float;
varying vec4 vC;
void main() {
  float d = length(gl_PointCoord - 0.5);
  gl_FragColor = vec4(vC.rgb, vC.a * (1.0 - smoothstep(0.12, 0.5, d)));
}`;

const HUMAN_COLOURS = [[1, 0.7, 0.42], [1, 0.49, 0.36], [1, 0.86, 0.62]]; // amber family
const AI_COLOURS = [[0.37, 0.96, 0.78], [0.25, 0.8, 0.95], [0.62, 1, 0.86]]; // mint family
const SPARKS = 46;

// Placement (CSS px unless noted)
const WIDE = 860; // matches the CSS breakpoint where panels become cards
const GAP = 40; // between the text panel and the dots
const EDGE = 24; // from the window's right / bottom edge, and below the header
const EDGE_NARROW = 16;
const MIN_SCALE = 0.55; // never shrink below this share of the design size
const MIN_SCALE_NARROW = 0.3;
const DOT = 4; // a dot's own radius on screen
const HEADER_FADE = 16; // dots fade out over this band just below the header
// Distance from text: dots gone → fully lit
const FADE_SIDE = [6, GAP]; // side panels, footer
const FADE_CENTRED = [8, 54]; // text laid over a backdrop: a wider, softer clearing
const FADE_NARROW = [0, 16]; // solid cards on narrow screens
const CARD_RISE = 24; // the work cards enter from this far below (CSS `rise`)

// Motion (rates per second)
const SPRING = 4.2; // how eagerly the slowest dots follow their target …
const SPRING_VAR = 4.6; // … and how much quicker the keenest ones are
const FOLLOW = 5; // how quickly the whole form glides to a new place and size
const GLOW = 3; // how quickly its brightness follows
const FOLLOW_SCROLL = 14; // narrow screens: how closely a form keeps up with the page

// Every orientation the object can rest in: any spin (a drag can leave it
// anywhere) × the resting tilt range (rotation.x 0.38 ± mouse). Flat list of
// [cos spin, sin spin, cos tilt, sin tilt].
const ORIENT = [];
for (let j = 0; j < 24; j++) {
  for (const t of [0.3, 0.46]) {
    const b = (j / 24) * Math.PI * 2;
    ORIENT.push(Math.cos(b), Math.sin(b), Math.cos(t), Math.sin(t));
  }
}

/** ~600 evenly spread points of a shape, for measuring its on-screen size. */
function sample(a, count = 600) {
  const n = a.length / 3;
  const step = Math.max(1, Math.floor(n / count));
  const out = [];
  for (let i = 0; i < n; i += step) out.push(a[i * 3], a[i * 3 + 1], a[i * 3 + 2]);
  return Float32Array.from(out);
}

const ease = (t) => t * t * (3 - 2 * t);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
/** Share of the way to a target covered in dt seconds (same at any frame rate). */
const toward = (rate, dt) => 1 - Math.exp(-rate * dt);
/** Numeric data-* attribute with a default. */
const num = (el, key, fallback) => {
  const v = el.dataset[key];
  return v === undefined || v === "" ? fallback : +v;
};
const isCentred = (sec) => sec.dataset.center !== undefined;

export function createBrainStage({ host, hud, root = document, reduce = false }) {
  const secs = [...root.querySelectorAll("main section[data-shape]")];
  if (!host || secs.length < 2) return null;

  const canvas = document.createElement("canvas");
  canvas.id = "stage";
  canvas.setAttribute("aria-hidden", "true");

  // Ask for the context ourselves so a device without WebGL 2 gets a quiet
  // fallback (Three.js would log an error before throwing).
  const context = canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
    depth: true,
    stencil: false,
    premultipliedAlpha: true,
    preserveDrawingBuffer: false,
  });
  if (!context) return null; // the page works without the stage

  let gl;
  try {
    gl = new WebGLRenderer({ canvas, context, antialias: false, alpha: true });
  } catch {
    return null;
  }
  host.appendChild(canvas);

  const R = Math.random;
  const small = innerWidth < 760;
  const N = small ? 7000 : 16000;
  const H = N / 2;
  const DPR = Math.min(devicePixelRatio || 1, 2);
  gl.setPixelRatio(DPR);

  const scene = new Scene();
  const cam = new PerspectiveCamera(40, 1, 0.1, 50);
  cam.position.z = 4.6;
  const grp = new Group();
  scene.add(grp);

  const SH = buildShapes(N);
  const SAMPLES = SH.map((a) => sample(a));

  /* ---------- particles ---------- */
  const pos = new Float32Array(N * 3);
  const col = new Float32Array(N * 3);
  const siz = new Float32Array(N);
  const seed = new Float32Array(N);
  const scat = new Float32Array(N * 3); // scattered cloud the intro flies in from
  for (let i = 0; i < N; i++) {
    const human = i < H;
    const c = (human ? HUMAN_COLOURS : AI_COLOURS)[Math.floor(R() * 3)];
    const b = 0.65 + R() * 0.35;
    col[i * 3] = c[0] * b;
    col[i * 3 + 1] = c[1] * b;
    col[i * 3 + 2] = c[2] * b;
    siz[i] = human ? 0.8 + R() * 1.6 : 1.35;
    seed[i] = R();
    const d = dir();
    const rr = 3 + R() * 4;
    scat[i * 3] = d[0] * rr;
    scat[i * 3 + 1] = d[1] * rr;
    scat[i * 3 + 2] = d[2] * rr;
  }
  const geo = new BufferGeometry();
  const posAttr = new BufferAttribute(pos, 3).setUsage(DynamicDrawUsage);
  geo.setAttribute("position", posAttr);
  geo.setAttribute("aCol", new BufferAttribute(col, 3));
  geo.setAttribute("aSize", new BufferAttribute(siz, 1));
  const mat = new ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms: {
      uPx: { value: 10 },
      uOp: { value: 0 },
      uDpr: { value: DPR },
      uView: { value: new Vector2(1, 1) },
      uHead: { value: new Vector2(0, 1) },
      uRects: { value: Array.from({ length: MAX_RECTS }, () => new Vector4()) },
      uFade: { value: Array.from({ length: MAX_RECTS }, () => new Vector2(0, 1)) },
      uRectN: { value: 0 },
    },
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: AdditiveBlending,
  });
  const pts = new Points(geo, mat);
  pts.frustumCulled = false;
  grp.add(pts);

  /* ---------- sparks: signals travelling between a human dot and an AI dot ---------- */
  const sp = new Float32Array(SPARKS * 3);
  const sc = new Float32Array(SPARKS * 3);
  const ss = new Float32Array(SPARKS);
  const sparks = [];
  for (let k = 0; k < SPARKS; k++) {
    sparks.push({ a: Math.floor(R() * H), b: H + Math.floor(R() * H), t: R(), v: 0.25 + R() * 0.5 });
    sc[k * 3] = 1;
    sc[k * 3 + 1] = 1;
    sc[k * 3 + 2] = 0.92;
  }
  const sgeo = new BufferGeometry();
  const spAttr = new BufferAttribute(sp, 3).setUsage(DynamicDrawUsage);
  const ssAttr = new BufferAttribute(ss, 1).setUsage(DynamicDrawUsage);
  sgeo.setAttribute("position", spAttr);
  sgeo.setAttribute("aCol", new BufferAttribute(sc, 3));
  sgeo.setAttribute("aSize", ssAttr);
  const spts = new Points(sgeo, mat);
  spts.frustumCulled = false;
  grp.add(spts);

  /* ---------- layout, free space + text ---------- */
  // The canvas is 100lvh tall (CSS), so a phone's address bar showing/hiding
  // doesn't resize the drawing buffer — we only resize when the canvas does.
  const header = document.querySelector("header");
  const panels = secs.map((s) => s.querySelector(".panel") || s);
  const footerEl = document.querySelector("footer");
  // The text the dots keep clear of: { el, fade, pad, w, h } (pad = extra room
  // below, w / h = its size on screen, see trackText). Side panels count as one block each; a centred
  // section's panel spans the window, so there every text block counts on its
  // own. On narrow screens every panel is a solid card.
  const block = (el, fade) => ({ el, fade, pad: el.id === "cards" ? CARD_RISE : 0, w: 0, h: 0 });
  const hudBox = hud ? hud.parentElement : null; // the corner label ("off" while hidden)
  const restBlocks = (fade) => [footerEl, hudBox].filter(Boolean).map((el) => block(el, fade));
  const cardBlocks = [...panels.map((p) => block(p, FADE_NARROW)), ...restBlocks(FADE_NARROW)];
  const textBlocks = [
    ...secs.flatMap((s, i) =>
      isCentred(s) ? [...panels[i].children].map((c) => block(c, FADE_CENTRED)) : [block(panels[i], FADE_SIDE)]
    ),
    ...restBlocks(FADE_SIDE),
  ];
  let W = 0;
  let Hh = 0;
  let wide = true;
  let unit = 0.005; // world units per CSS px at the object's depth
  let headBottom = 70;
  let centers = []; // page y where each section's form is at home
  let slots = []; // narrow screens: height (px) of the gap above each section's card
  const free = { l: 0, r: 0, t: 0, b: 0 }; // wide screens: the space beside the text (viewport px)
  const placed = new Map(); // "section:shape" → { x, y, s, h }; reset when the spaces change
  let placedFor = "";

  function layout() {
    const w = canvas.clientWidth || innerWidth;
    const h = canvas.clientHeight || innerHeight;
    if (w !== W || h !== Hh) {
      W = w;
      Hh = h;
      gl.setSize(W, Hh, false);
      cam.aspect = W / Hh;
      cam.position.z = W < 760 ? 6.2 : 4.6;
      cam.updateProjectionMatrix();
      mat.uniforms.uPx.value = (W < 760 ? 13 : 11) * DPR * Math.min(1.3, Hh / 800);
    }
    wide = W >= WIDE;
    unit = (2 * Math.tan((cam.fov * Math.PI) / 360) * cam.position.z) / Hh;
    // header height without the phone menu (which opens inside it)
    if (header && !header.querySelector(".mmenu:not([hidden])")) headBottom = header.getBoundingClientRect().bottom;

    const boxes = panels.map((p) => p.getBoundingClientRect());
    if (wide) {
      // right of the widest side panel
      const right = Math.max(0, ...boxes.filter((_, i) => !isCentred(secs[i])).map((b) => b.right));
      free.l = (right || W / 2) + GAP;
      free.r = W - EDGE;
      free.t = headBottom + EDGE;
      free.b = Hh - EDGE;
      slots = [];
      centers = secs.map((s) => {
        const r = s.getBoundingClientRect();
        return r.top + scrollY + r.height / 2;
      });
    } else {
      // the gap above each card: from the header (hero) or the previous card
      slots = [];
      centers = boxes.map((b, i) => {
        const top = i ? boxes[i - 1].bottom + scrollY : headBottom;
        const bottom = b.top + scrollY;
        slots.push(Math.max(0, bottom - top));
        return (top + bottom) / 2;
      });
    }
    mat.uniforms.uView.value.set(W, Hh);
    mat.uniforms.uHead.value.set(headBottom, headBottom + HEADER_FADE);
    const sig = [W, Hh, free.l, headBottom, ...slots].map(Math.round).join(",");
    if (sig !== placedFor) {
      placedFor = sig;
      placed.clear();
    }
  }

  /** On-screen box (px) of a shape's sample points with the group at (x0, y0)
      and scale s, across every resting orientation — real perspective included
      (an off-centre object's near side reaches further out). */
  function project(pts, x0, y0, s) {
    const D = cam.position.z;
    const k = Hh / (2 * Math.tan((cam.fov * Math.PI) / 360));
    let l = Infinity;
    let r = -Infinity;
    let t = Infinity;
    let b = -Infinity;
    for (let o = 0; o < ORIENT.length; o += 4) {
      const cb = ORIENT[o];
      const sb = ORIENT[o + 1];
      const ca = ORIENT[o + 2];
      const sa = ORIENT[o + 3];
      for (let i = 0; i < pts.length; i += 3) {
        const x = pts[i] * s;
        const y = pts[i + 1] * s;
        const z = pts[i + 2] * s;
        const x1 = x * cb + z * sb; // spin (Y), then tilt (X) — three.js Euler XYZ
        const z1 = z * cb - x * sb;
        const y2 = y * ca - z1 * sa;
        const z2 = y * sa + z1 * ca;
        const w = k / (D - z2);
        const px = W / 2 + (x1 + x0) * w;
        const py = Hh / 2 - (y2 + y0) * w;
        if (px < l) l = px;
        if (px > r) r = px;
        if (py < t) t = py;
        if (py > b) b = py;
      }
    }
    return { l, r, t, b };
  }

  /** The space section i's form is fitted into (viewport px). Narrow screens:
      its slot, as if centred in the window — frame() then moves it with the page. */
  function spaceOf(i) {
    if (wide) return isCentred(secs[i]) ? { l: 0, r: W, t: headBottom, b: Hh } : free;
    const half = Math.max(80, slots[i] - 2 * EDGE_NARROW) / 2;
    return { l: EDGE_NARROW, r: W - EDGE_NARROW, t: Hh / 2 - half, b: Hh / 2 + half };
  }

  /** Where section i's form belongs: group position, scale, and its height on
      screen (px). On wide screens a centred form is a backdrop, so it keeps its
      design size and may run past the edges. */
  function place(i) {
    const k = num(secs[i], "shape", 0);
    const key = i + ":" + k;
    let p = placed.get(key);
    if (p) return p;
    const pts = SAMPLES[k] || SAMPLES[0];
    const centred = wide && isCentred(secs[i]);
    // (a backdrop also follows the window's proportions, so its sides stay in view)
    const design = wide ? 1.12 * num(secs[i], "s", 1) * (centred ? clamp(W / Hh / 1.6, 0.75, 1.1) : 1) : 1;
    const least = design * (wide ? MIN_SCALE : MIN_SCALE_NARROW);
    const box = spaceOf(i);
    const rw = Math.max(1, box.r - box.l - 2 * DOT);
    const rh = Math.max(1, box.b - box.t - 2 * DOT);
    const cy = (box.t + box.b) / 2;
    let s = design;
    let x0 = ((box.l + box.r) / 2 - W / 2) * unit;
    let y0 = (Hh / 2 - cy) * unit;
    let h = 0;
    // A few passes: measure on screen, shrink to fit, re-centre.
    for (let pass = 0; pass < 4; pass++) {
      let e = project(pts, x0, y0, s);
      if (!centred) {
        s = clamp(s * Math.min(1, rw / (e.r - e.l), rh / (e.b - e.t)), least, design);
        e = project(pts, x0, y0, s);
      }
      // Centred. If even the smallest size is too wide (very narrow desktop
      // windows), keep it clear of the text and let it run off the right edge.
      const w = e.r - e.l;
      const cx = !wide || centred || w <= rw ? (box.l + box.r) / 2 : box.l + DOT + w / 2;
      x0 += (cx - (e.l + e.r) / 2) * unit;
      y0 += ((e.t + e.b) / 2 - cy) * unit;
      h = e.b - e.t;
    }
    p = { x: x0, y: y0, s, h };
    placed.set(key, p);
    return p;
  }

  /** Tell the shader where the text is right now. A block that grows is cleared
      at once; one that shrinks (the work cards swap) closes in gradually, so
      the dots ease back instead of popping in. */
  function trackText(dt) {
    const { uRects, uRectN, uFade } = mat.uniforms;
    const g = toward(FOLLOW, dt);
    let n = 0;
    for (const t of wide ? textBlocks : cardBlocks) {
      const b = t.el.getBoundingClientRect();
      const on = t.el !== hudBox || !hudBox.classList.contains("off");
      const w = on ? b.width : 0;
      const h = on ? b.height + t.pad : 0;
      t.w = w > t.w ? w : t.w + (w - t.w) * g;
      t.h = h > t.h ? h : t.h + (h - t.h) * g;
      const reach = t.fade[1] + 20;
      if (n === MAX_RECTS || t.w < 1 || t.h < 1 || b.top + t.h < -reach || b.top > Hh + reach) continue;
      const cx = (b.left + b.right) / 2;
      uRects.value[n].set(cx - t.w / 2, b.top, cx + t.w / 2, b.top + t.h);
      uFade.value[n++].set(t.fade[0], t.fade[1]);
    }
    uRectN.value = n;
  }

  /** How far (0–1) the stage has moved from section i's form to section i+1's. */
  function blend(i, mid) {
    const a = centers[i];
    const b = centers[i + 1];
    // done by 80%: a tall section reached from the menu rests a little before its centre
    let from = a + (b - a) * 0.2;
    let to = a + (b - a) * 0.8;
    if (!wide) {
      // while the card covers the screen: from slot A passing under the header
      // until slot B's middle reaches the bottom edge
      const half = Math.max(120, (b - a - Hh + headBottom / 2) / 2);
      const c = (a + b) / 2 - headBottom / 2;
      from = c - half;
      to = c + half;
    }
    return ease(clamp((mid - from) / (to - from), 0, 1));
  }

  layout();
  addEventListener("resize", layout);
  const bodyObserver = new ResizeObserver(layout); // content height changes (industry switch…)
  bodyObserver.observe(document.body);

  /* ---------- pointer: drag rotates, a click fires, the cursor ray parts the dots ---------- */
  const mouse = new Vector2(9, 9);
  const ray = new Raycaster();
  const inv = new Matrix4();
  const ro = new Vector3();
  const rd = new Vector3();
  let dragging = false;
  let lx = 0;
  let ly = 0;
  let moved = 0;
  let dragY = 0;
  let dragX = 0;
  let velY = 0;
  let pulse = 2;

  const fire = () => {
    pulse = 0;
    for (const s of sparks) {
      s.t = R() * 0.3;
      s.v = 0.9 + R() * 0.8;
    }
  };

  const onMove = (e) => {
    mouse.x = (e.clientX / W) * 2 - 1;
    mouse.y = -(e.clientY / Hh) * 2 + 1;
    if (dragging) {
      const dx = e.clientX - lx;
      const dy = e.clientY - ly;
      lx = e.clientX;
      ly = e.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      velY = dx * 0.008;
      dragY += velY;
      dragX = Math.max(-0.9, Math.min(0.9, dragX + dy * 0.005));
    }
  };
  const onDown = (e) => {
    dragging = true;
    lx = e.clientX;
    ly = e.clientY;
    moved = 0;
  };
  const onUp = (e) => {
    if (dragging && moved < 6) fire();
    dragging = false;
    if (e.pointerType !== "mouse") mouse.set(9, 9); // no lingering dent after a touch
  };
  // A vertical swipe hands the gesture to the browser (pointercancel); a window
  // switch mid-drag (blur) — either way the drag must end cleanly.
  const onCancel = () => {
    dragging = false;
    mouse.set(9, 9);
  };
  const onLeave = () => mouse.set(9, 9);

  addEventListener("pointermove", onMove, { passive: true });
  canvas.addEventListener("pointerdown", onDown);
  addEventListener("pointerup", onUp);
  addEventListener("pointercancel", onCancel);
  addEventListener("blur", onCancel);
  document.documentElement.addEventListener("pointerleave", onLeave);

  /* ---------- frame ---------- */
  const base = new Float32Array(N * 3); // each dot's sprung position in its form …
  const vel = new Float32Array(N * 3); // … and its speed
  let settled = false; // false: jump straight to the target (first frame, reduced-motion swap)
  let shown = ""; // reduced motion: the form on screen
  let gx = 0;
  let gy = 0;
  let gs = 1;
  let glow = 0; // brightness; starts dark so the first frames fade in
  let gather = 1; // narrow screens: 0 = the slot is only just coming in, 1 = form complete
  let intro = reduce ? 1 : 0;
  let last = performance.now();
  let time = 0;
  let curName = "";
  let raf = 0;

  function frame(now) {
    const dt = clamp((now - last) / 1000, 0, 0.05);
    last = now;
    if (!reduce) time += dt;
    intro = Math.min(1, intro + dt / 2.6);
    pulse += dt / 1.3;

    // Which two sections the viewport sits between, and how far.
    const mid = scrollY + (wide ? innerHeight : Hh) / 2;
    let i = 0;
    while (i < centers.length - 2 && mid > centers[i + 1]) i++;
    let mix = blend(i, mid);
    let ia = i;
    let ib = i + 1;
    const nearIdx = mix < 0.5 ? ia : ib;
    const near = secs[nearIdx];
    let hold = false;
    if (reduce) {
      // Reduced motion: no flying dots. Fade out, swap the form, fade back in.
      ia = ib = nearIdx;
      mix = 0;
      const want = near.id + ":" + near.dataset.shape;
      if (want !== shown && glow < 0.02) {
        shown = want;
        settled = false;
      }
      hold = want !== shown;
    }
    const sa = secs[ia];
    const sb = secs[ib];
    const A = SH[num(sa, "shape", 0)] || SH[0];
    const B = SH[num(sb, "shape", 0)] || SH[0];
    const wv = (A === SH[WAVE] ? 1 - mix : 0) + (B === SH[WAVE] ? mix : 0);
    const nearName = near.dataset.name || "";
    if (hud && nearName !== curName && intro >= 0.6) {
      curName = nearName;
      hud.textContent = "form: " + curName;
    }

    trackText(dt);

    // Group placement, blended by scroll.
    if (!hold) {
      const pa = place(ia);
      const pb = place(ib);
      let ty = pa.y + (pb.y - pa.y) * mix;
      let ts = pa.s + (pb.s - pa.s) * mix;
      let gather1 = 1;
      if (!wide) {
        // the form travels with the page, in its slot
        const slotY = centers[ia] + (centers[ib] - centers[ia]) * mix - scrollY;
        ty += (Hh / 2 - slotY) * unit;
        gather1 = ease(clamp((Hh * 1.05 - slotY) / (Hh * 0.5), 0, 1));
      } else if (footerEl) {
        // as the footer slides in, the form rises into what is left above it
        // (and shrinks if that gets too tight)
        const room = free.b - free.t;
        const lift = clamp(free.b + EDGE - footerEl.getBoundingClientRect().top, 0, room * 0.6);
        if (lift > 0) {
          ty += (lift / 2) * unit;
          ts *= clamp((room - lift) / (pa.h + (pb.h - pa.h) * mix), 0.4, 1);
        }
      }
      const snap = !settled || reduce;
      const g = snap ? 1 : toward(FOLLOW, dt);
      gx += (pa.x + (pb.x - pa.x) * mix - gx) * g;
      gy += (ty - gy) * (snap || wide ? g : toward(FOLLOW_SCROLL, dt));
      gs += (ts - gs) * g;
      // loosens at once (behind the card, or leaving with the slot), gathers gently
      gather += (gather1 - gather) * (snap || gather1 > gather ? g : toward(20, dt));
    }
    grp.position.set(gx, gy, 0);
    grp.scale.setScalar(gs);
    if (!dragging) {
      velY *= 0.94;
      dragY += velY;
      dragX *= 0.97;
    }
    grp.rotation.y = dragY + Math.sin(time * 0.22) * 0.55 + mouse.x * (Math.abs(mouse.x) < 2 ? 0.12 : 0);
    grp.rotation.x = 0.38 + dragX - (Math.abs(mouse.y) < 2 ? mouse.y * 0.08 : 0);
    // data-o dims a backdrop behind text; in a slot of its own a form is fully lit
    const o0 = wide ? num(sa, "o", 0.9) : 0.9;
    const o1 = wide ? num(sb, "o", 0.9) : 0.9;
    const glowTarget = hold ? 0 : (o0 + (o1 - o0) * mix) * Math.min(1, intro * 2.5);
    glow += (glowTarget - glow) * toward(hold ? 12 : GLOW, dt);
    mat.uniforms.uOp.value = glow * gather;
    grp.updateMatrixWorld();

    // Mouse ray in object space (desktop only).
    const useRay = Math.abs(mouse.x) < 1.2 && !small;
    if (useRay) {
      ray.setFromCamera(mouse, cam);
      inv.copy(grp.matrixWorld).invert();
      ro.copy(ray.ray.origin).applyMatrix4(inv);
      rd.copy(ray.ray.direction).transformDirection(inv);
    }
    const ox = ro.x;
    const oy = ro.y;
    const oz = ro.z;
    const dx = rd.x;
    const dy = rd.y;
    const dz = rd.z;
    const RR = 0.34;
    const RR2 = RR * RR;
    const pr = pulse * 1.9;
    const eI = 1 - Math.pow(1 - intro, 3);
    const loose = (1 - gather) * 0.07;

    for (let p = 0; p < N; p++) {
      const j = p * 3;
      const sd = seed[p];
      const m = ease(clamp(mix * 1.5 - sd * 0.5, 0, 1));
      let x = A[j] + (B[j] - A[j]) * m;
      let y = A[j + 1] + (B[j + 1] - A[j + 1]) * m;
      let z = A[j + 2] + (B[j + 2] - A[j + 2]) * m;
      if (wv > 0) y *= 1 + wv * 0.55 * Math.sin(time * 5 + x * 6 + sd);
      if (hold) {
        x = base[j];
        y = base[j + 1];
        z = base[j + 2];
      } else if (!settled || reduce) {
        base[j] = x;
        base[j + 1] = y;
        base[j + 2] = z;
      } else {
        // critically damped spring: sets off gently, travels, settles without a bounce
        const ex = x - base[j];
        const ey = y - base[j + 1];
        const ez = z - base[j + 2];
        const w = SPRING + sd * SPRING_VAR;
        vel[j] += (ex * w - 2 * vel[j]) * w * dt;
        vel[j + 1] += (ey * w - 2 * vel[j + 1]) * w * dt;
        vel[j + 2] += (ez * w - 2 * vel[j + 2]) * w * dt;
        // still under way, between two forms, or a slot just coming in → loosen a little
        const air = Math.min(0.05, Math.sqrt(ex * ex + ey * ey + ez * ez) * 0.06) + m * (1 - m) * 0.06 + loose;
        x = (base[j] += vel[j] * dt) + scat[j] * air;
        y = (base[j + 1] += vel[j + 1] * dt) + scat[j + 1] * air;
        z = (base[j + 2] += vel[j + 2] * dt) + scat[j + 2] * air;
      }
      // drift: organic on the human side, near-still on the AI side
      const amp = p < H ? 0.016 : 0.003;
      const ph = time * (0.6 + sd) + sd * 40;
      x += Math.sin(ph) * amp;
      y += Math.cos(ph * 1.3) * amp;
      z += Math.sin(ph * 0.7) * amp;
      if (pulse < 1) {
        const r = Math.sqrt(x * x + y * y + z * z) + 0.001;
        const w = Math.exp(-(r - pr) * (r - pr) * 26) * 0.16 * (1 - pulse);
        x += (x / r) * w;
        y += (y / r) * w;
        z += (z / r) * w;
      }
      if (useRay) {
        const vx = x - ox;
        const vy = y - oy;
        const vz = z - oz;
        const t = vx * dx + vy * dy + vz * dz;
        const px = vx - dx * t;
        const py = vy - dy * t;
        const pz = vz - dz * t;
        const d2 = px * px + py * py + pz * pz;
        if (d2 < RR2) {
          const d = Math.sqrt(d2) + 0.0001;
          const f = ((1 - d / RR) * 0.2) / d;
          x += px * f;
          y += py * f;
          z += pz * f;
        }
      }
      if (eI < 1) {
        x = scat[j] + (x - scat[j]) * eI;
        y = scat[j + 1] + (y - scat[j + 1]) * eI;
        z = scat[j + 2] + (z - scat[j + 2]) * eI;
      }
      pos[j] = x;
      pos[j + 1] = y;
      pos[j + 2] = z;
    }
    posAttr.needsUpdate = true;
    settled = true;

    for (let k = 0; k < SPARKS; k++) {
      const s = sparks[k];
      s.t += dt * s.v * (reduce ? 0 : 1);
      if (s.t >= 1) {
        s.t = 0;
        s.v = 0.25 + R() * 0.5;
        s.a = Math.floor(R() * H);
        s.b = H + Math.floor(R() * H);
        if (R() < 0.5) {
          const q = s.a;
          s.a = s.b;
          s.b = q;
        }
      }
      const a = s.a * 3;
      const b = s.b * 3;
      const t = ease(s.t);
      const lift = Math.sin(s.t * Math.PI);
      sp[k * 3] = pos[a] + (pos[b] - pos[a]) * t;
      sp[k * 3 + 1] = pos[a + 1] + (pos[b + 1] - pos[a + 1]) * t + lift * 0.16;
      sp[k * 3 + 2] = pos[a + 2] + (pos[b + 2] - pos[a + 2]) * t + lift * 0.1;
      ss[k] = lift * 5.5 * eI;
    }
    spAttr.needsUpdate = true;
    ssAttr.needsUpdate = true;

    gl.render(scene, cam);
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);

  function destroy() {
    cancelAnimationFrame(raf);
    removeEventListener("resize", layout);
    bodyObserver.disconnect();
    removeEventListener("pointermove", onMove);
    canvas.removeEventListener("pointerdown", onDown);
    removeEventListener("pointerup", onUp);
    removeEventListener("pointercancel", onCancel);
    removeEventListener("blur", onCancel);
    document.documentElement.removeEventListener("pointerleave", onLeave);
    geo.dispose();
    sgeo.dispose();
    mat.dispose();
    gl.dispose();
    gl.forceContextLoss(); // free the GPU context now, not at garbage collection
    canvas.remove();
  }

  return { fire, destroy };
}
