/* The stage: one canvas behind the page that draws the dots and the solid objects.

   Every page is a route of stations from top to bottom. A station is either a form made of dots or a solid
   object. While you scroll from one to the next, the same dots fly over and take the next form; where that is a
   solid object, they land on its surface and it becomes solid, and it dissolves into dots again when you move on.
   Going to another page works the same way: the dots fly to the first form of the new page.

   Scrolling decides what a picture shows. You can point at it and turn it as well (hand.js). Nothing is drawn while
   nothing moves.

   The canvas scrolls along with the page and reaches a little beyond the window, so the pictures stay exactly
   beside their words even when the browser scrolls faster than it draws. */
import { apply, createGL, pose, within } from "./gl.js";
import { rgb } from "./geometry.js";
import { createHand, still } from "./hand.js";
import { DOTS, GLASS, GLOW, PRINT, ROPE, ROPES, SHADES, SOLID, WORDS } from "./shaders.js";
import { FORMS, TILT, makeForm, reach } from "./shapes.js";
import { LIGHT, PEOPLE, SOFTWARE, glassy } from "./colours.js";
import { clamp, makeSolid, ramp, surface } from "./solids.js";

const OVER = 120; // how far the canvas reaches beyond the window, above and below (also in styles.css)
const ELEVATION = (33 * Math.PI) / 180; // solid objects are seen from this far above, standing on their corner
const CORNER = -Math.PI / 4;
const LAMP = [-0.399, 0.731, 0.554]; // from the upper left, a little in front
const BUDGET = 3.4e6; // on sharp screens, draw no more pixels than this

/** A place on the page, whatever is being moved or faded there at the moment. */
function pageBox(el) {
  let [x, y] = [0, 0];
  for (let e = el; e; e = e.offsetParent) {
    x += e.offsetLeft;
    y += e.offsetTop;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

/* The page is pale, so dots and glow are laid on it like ink: light on white can't be seen. */
export function createStage(holder, extras) {
  const canvas = holder.querySelector("canvas");
  const gpu = createGL(canvas);
  if (!gpu) return null;
  const { gl } = gpu;
  const [solids, glow, print, rope, dots] = [SOLID, GLOW, PRINT, ROPE, DOTS].map((p) => gpu.program(...p));
  let glass = glassy ? gpu.program(...GLASS) : null; // null: the box is drawn like the other objects
  const small = innerWidth < 760;
  const N = small ? 7000 : 16000;

  let [W, H, VH, dpr] = [1, 1, 1, 1]; // canvas, window height, pixels per CSS pixel
  let budget = BUDGET;
  let least = 1; // and no fewer than the screen's plain resolution, unless the computer can't keep up
  let narrow = false;
  let frame = 0;
  let last = 0;
  let slow = 0;
  let dead = false;
  let empty = false; // the canvas has been cleared and nothing needs drawing

  // ---------- the dots ----------
  const dotList = gl.createVertexArray();
  {
    const about = new Float32Array(N * 4); // size, when it sets off, two random numbers
    const tints = new Uint8Array(N * 3);
    let seed = 11;
    const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const colours = [PEOPLE, SOFTWARE].map((list) => list.map(rgb));
    for (let i = 0; i < N; i++) {
      const human = i < N / 2;
      about.set([human ? 0.8 + random() * 1.6 : 1.35, random(), random(), random()], i * 4);
      const bright = 0.86 + random() * 0.14;
      tints.set(colours[human ? 0 : 1][Math.floor(random() * 3)].map((v) => v * bright), i * 3);
    }
    gl.bindVertexArray(dotList);
    gpu.buffer(about);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 0, 0);
    gpu.buffer(tints);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 3, gl.UNSIGNED_BYTE, true, 0, 0);
    gl.enableVertexAttribArray(0);
    gl.enableVertexAttribArray(1);
    gl.bindVertexArray(null);
  }
  const nothing = gl.createVertexArray(); // for programs that work out their own corners

  // ---------- forms and objects, built when they are first needed ----------
  const things = new Map();
  const pictures = new Map();
  function thing(kind, name) {
    const key = `${kind} ${name}`;
    if (things.has(key)) return things.get(key);
    let t;
    if (kind === "dots") {
      const points = makeForm(name, N);
      t = { kind, buffer: gpu.buffer(points), reach: reach(name, points), ...FORMS[name] };
    } else {
      const solid = makeSolid(name, extras);
      const list = gl.createVertexArray();
      gl.bindVertexArray(list);
      gpu.buffer(new Float32Array(solid.g.pos));
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
      gpu.buffer(new Int8Array(solid.g.nor));
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 4, gl.BYTE, true, 0, 0);
      gpu.buffer(new Uint8Array(solid.g.col));
      gl.enableVertexAttribArray(2);
      gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 0, 0);
      gpu.buffer(new Uint16Array(solid.g.idx), gl.ELEMENT_ARRAY_BUFFER);
      gl.bindVertexArray(null);
      const points = surface(solid, N, within(pose(0, 0, 0, ELEVATION, CORNER, 1), [0, 0, 1]));
      t = { kind, solid, list, buffer: gpu.buffer(points) };
      solid.g = null; // only needed for building
      for (const p of solid.prints) if (!pictures.has(p.picture())) pictures.set(p.picture(), gpu.texture(p.picture()));
    }
    things.set(key, t);
    return t;
  }

  // ---------- the route ----------
  const stations = new Set();
  let route = [];
  let words = [];
  let at = 0; // where the dots are: 2.3 = almost a third of the way from station 2 to station 3
  let entry = null; // dots on their way to the first picture of a page
  let gone = 0; // 0…1, solid objects dissolving because the page is being left
  let leaving = false;
  let before = null; // the last picture of the page that was just left
  const hand = createHand({ ask, route: () => route });

  function measure() {
    route = [];
    for (const s of stations) {
      const b = pageBox(s.el);
      if (!b.w || !b.h) continue;
      Object.assign(s, { box: b, x: b.x + b.w / 2, y: b.y + b.h / 2 });
      s.end = s.y;
      if (s.rows) {
        // the box opens next to a list: closed at the top, then each layer beside its own row
        s.list = [...document.querySelectorAll(s.rows)].map((el) => {
          const r = pageBox(el);
          return r.y + r.h / 2;
        });
        s.size = Math.min((b.w * 0.9) / 424, ((s.list[1] - s.list[0]) * 1.32) / 263);
        s.y = b.y + 196 * s.size;
        s.end = s.list[2];
      }
      route.push(s);
    }
    route.sort((a, b) => a.y - b.y);
    // from where to where in the window a station keeps its form; in between, the dots are on their way
    route.forEach((s) => {
      s.reached = s.y - VH * (s.kind === "dots" ? 0.2 : 0.28);
      s.left = s.end + VH * (s.kind === "dots" ? 0.1 : s.rows ? 0.22 : 0.3);
    });
    for (let i = 1; i < route.length; i++) {
      const [a, b] = [route[i - 1], route[i]];
      if (b.reached - a.left < VH * 0.34) {
        const c = (a.left + b.reached) / 2;
        [a.left, b.reached] = [c - VH * 0.17, c + VH * 0.17];
      }
      if (i > 1) continue;
      // whole as long as the page hasn't been scrolled, however tall the window is
      a.left = Math.max(a.left, VH * 0.53);
      b.reached = Math.max(b.reached, a.left + VH * 0.3);
    }
    // (dots may pass behind a panel made of glass, which blurs them)
    // blocks of words: everything that comes in together counts as one, unless it spans the whole page or has a
    // picture in it
    words = [...document.querySelectorAll("main .reveal, main form")].flatMap((e) => (e.matches(".wrap") || e.querySelector(".slot") ? [...e.children].filter((c) => !c.matches(glassy ? ".slot, .built" : ".slot")) : [e])).map(pageBox);
    ask();
  }
  let stale = false;
  /** Pictures came or went: look at the page again once they all have. */
  function remeasure() {
    if (stale) return;
    stale = true;
    queueMicrotask(() => {
      stale = false;
      if (!dead) measure();
    });
  }

  /** Where the dots should be for the place the page is scrolled to. */
  function target() {
    const mid = scrollY + VH / 2;
    for (let i = 0; i < route.length - 1; i++) {
      if (mid <= route[i].left) return i;
      if (mid < route[i + 1].reached) return i + (mid - route[i].left) / (route[i + 1].reached - route[i].left);
    }
    return Math.max(0, route.length - 1);
  }
  /** How far up the window something is: 0 at the bottom, 1 at the top. */
  const height = (y) => clamp(1 - (y - scrollY) / VH, -0.6, 1.6);

  /** How a station stands right now. `middle` is the page height the canvas has its middle at. */
  function standing(s, middle) {
    const t = thing(s.kind, s.name);
    const p = height(s.y);
    const x = s.x - W / 2;
    const h = s.hand;
    if (s.kind === "dots") {
      const fit = s.fit ?? 0.92;
      const size = Math.min((s.box.w * fit) / 2 / t.reach.w, (s.box.h * fit) / 2 / t.reach.h);
      return { t, p, size, m: pose(x, middle - s.y - t.reach.middle * size, 0, TILT + h.pitch + h.y * 0.1, t.yaw + (p - 0.5) * t.turn + h.yaw + h.x * 0.16, size), kind: [1, size, clamp(size / 270, 0.62, 1.05), s.bright ?? 1], lift: [0, 0, 0, 0], s };
    }
    const { solid } = t;
    const fit = s.fit ?? 0.94;
    const size = s.size ?? Math.min((s.box.w * fit) / solid.w, (s.box.h * fit) / solid.h);
    if (s.list) solid.beside(s.list.map((y) => (s.y - y) / (size * Math.cos(ELEVATION))));
    const turn = s.rows ? 0.12 : 0.26;
    const [nod, yaw] = [ELEVATION + (0.5 - clamp(p)) * 0.12 + h.pitch + h.y * 0.06, CORNER + (s.yaw ?? 0) + (clamp(p) - 0.5) * turn + h.yaw + h.x * 0.13];
    return { t, p, size, m: pose(x, middle - s.y - solid.middle * size * Math.cos(ELEVATION), 0, nod, yaw, size), kind: [0, size, 0.62, 1], lift: solid.lifts ?? [0, 0, 0, 0], s };
  }

  /** How solid station i is. */
  function solidity(i) {
    if (route[i]?.kind !== "solid") return 0;
    const d = entry ? (i === entry.to ? entry.t - 1 : -1) : at - i;
    return (d < 0 ? ramp(1 + d, 0.74, 1) : 1 - ramp(d, 0, 0.24)) * (1 - gone);
  }

  // ---------- one picture ----------
  const shadeAt = new Float32Array(SHADES * 4);
  const shadeUp = new Float32Array(SHADES * 4);
  const ropeFrom = new Float32Array(ROPES * 3);
  const ropeTo = new Float32Array(ROPES * 3);
  const ropeTint = new Float32Array(ROPES * 4);
  const wordBox = new Float32Array(WORDS * 4);

  /** Copies what has been drawn where a layer of glass is about to stand, so the glass can show it. */
  let behind = null;
  function copyBehind(now, y) {
    const side = Math.min(Math.ceil((470 * now.size * dpr) / 64) * 64, canvas.width, canvas.height);
    if (behind?.side !== side) {
      if (behind) gl.deleteTexture(behind.t);
      behind = { side, t: gl.createTexture() };
      gl.bindTexture(gl.TEXTURE_2D, behind.t);
      gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(side)) + 1, gl.RGBA8, side, side);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }
    const [wx, wy, wz] = apply(now.m, 0, y, 0);
    const w = 1 - wz / (VH * 2.836);
    const left = clamp(Math.round((wx / w + W / 2) * dpr - side / 2), 0, canvas.width - side);
    const bottom = clamp(Math.round((wy / w + H / 2) * dpr - side / 2), 0, canvas.height - side);
    gl.bindTexture(gl.TEXTURE_2D, behind.t);
    gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, left, bottom, side, side);
    gl.generateMipmap(gl.TEXTURE_2D);
    return [left, bottom, side, side];
  }
  function usable() {
    try {
      return Boolean(glass?.use());
    } catch (e) {
      console.warn("The glass could not be prepared; drawing the box without it.", e);
      glass = null;
      return false;
    }
  }

  function drawSolid(now, amount, top) {
    const { solid, list } = now.t;
    const common = { uRoot: now.m, uView: [W, H], uCam: VH * 2.836 };
    const n = Math.min(SHADES, solid.shades.length);
    solid.shades.slice(0, n).forEach(([x, z, w, d, r, y0, y1, k], i) => {
      shadeAt.set([x, z, w / 2, d / 2], i * 4);
      shadeUp.set([r, y0, y1, k], i * 4);
    });
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(list);
    const panes = solid.glass && usable() ? solid.glass : [];
    const later = new Set(panes.flatMap(([p, seam]) => [p, seam]));
    const scene = { ...common, uLamp: within(now.m, LAMP), uEye: within(now.m, [0, 0, 1]), uSolid: amount, uGrain: Math.max(1, 1.6 * dpr), uShades: n, uShadeAt: shadeAt, uShadeUp: shadeUp, uTouch: [hand.spot.x * dpr, canvas.height - (hand.spot.y - top) * dpr, 130 * dpr, hand.spot.power * 0.4] };
    solids.use().set({ ...scene, ...LIGHT });
    const part = (p, alpha) => {
      solids.set({ uPart: p.at, uTint: p.tint, uInk: p.ink, uAlpha: alpha });
      gl.drawElements(gl.TRIANGLES, p.count, gl.UNSIGNED_SHORT, p.first * 2);
    };
    for (const p of solid.parts) if (p.alpha >= 1 && !p.hide && !later.has(p)) part(p, 1);

    // glass comes after what can be seen through it, the lowest layer first, each with the light that lies on it
    for (const [p, seam, thick] of panes) {
      const y = p.at[13];
      const uFrame = copyBehind(now, y + thick / 2);
      glass.use().set({ ...scene, uPart: p.at, uBehind: 0, uFrame, uSlab: [y, thick, 150, 26], uDpr: dpr });
      gl.drawElements(gl.TRIANGLES, p.count, gl.UNSIGNED_SHORT, p.first * 2);
      if (!(seam?.alpha > 0.01)) continue;
      gl.enable(gl.BLEND);
      gl.depthMask(false);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      solids.use();
      part(seam, seam.alpha);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }
    solids.use();

    gl.enable(gl.BLEND);
    gl.depthMask(false);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    for (const p of solid.parts) if (p.alpha > 0.01 && p.alpha < 1 && !later.has(p)) part(p, p.alpha);
    gl.bindVertexArray(nothing);
    print.use().set(common);
    for (const p of solid.prints) {
      gl.bindTexture(gl.TEXTURE_2D, pictures.get(p.picture()));
      print.set({ uAt: p.at, uAcross: p.across, uDown: p.down, uPiece: p.piece, uAlpha: p.alpha * ramp(amount, 0.5, 1) });
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    const count = Math.min(ROPES, solid.ropes.length);
    if (count) {
      solid.ropes.slice(0, count).forEach(([a, b, c, dashed], i) => {
        ropeFrom.set(a, i * 3);
        ropeTo.set(b, i * 3);
        ropeTint.set([...c, dashed], i * 4);
      });
      rope.use().set({ ...common, uFrom: ropeFrom, uTo: ropeTo, uTints: ropeTint, uAlpha: amount });
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
    }
    glow.use().set(common);
    for (const g of solid.glows) {
      glow.set({ uAt: g.at, uHalf: [g.w / 2, g.d / 2], uTint: g.tint, uPower: g.power * amount });
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    gl.depthMask(true);
  }

  function drawDots(a, b, go, long, top) {
    const wide = (s) => (s.kind[0] ? clamp(s.kind[1] * 0.34, 46, 130) : 90); // how far around the pointer dots make way
    // words the dots have to keep clear of: only the ones near their way
    const left = Math.min(a.s.box.x, b.s.box.x) - 70;
    let near = words.filter((w) => w.x + w.w > left && w.y + w.h > top - 40 && w.y < top + H + 40);
    if (near.length > WORDS) {
      const y = top + H / 2;
      near = near.sort((p, q) => Math.abs(p.y + p.h / 2 - y) - Math.abs(q.y + q.h / 2 - y)).slice(0, WORDS);
    }
    near.forEach((w, i) => wordBox.set([w.x, w.y - top, w.x + w.w, w.y + w.h - top], i * 4));
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindVertexArray(dotList);
    for (const [i, t] of [[0, a.t], [1, b.t]]) {
      gl.bindBuffer(gl.ARRAY_BUFFER, t.buffer);
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 0, 0);
    }
    dots.use().set({
      uView: [W, H], uCam: VH * 2.836, uDpr: dpr, uA: a.m, uB: b.m, uKindA: a.kind, uKindB: b.kind, uLiftA: a.lift, uLiftB: b.lift,
      uGo: go, uDrift: narrow ? 120 : 240, uAir: 1 - (narrow ? 0.98 : 0.75) * long,
      uWords: near.length, uWord: wordBox, uClear: narrow ? [6, 22] : a.s.behind || b.s.behind ? [8, 54] : [5, 34],
      uTouch: [hand.spot.x - W / 2, top + H / 2 - hand.spot.y, wide(a) + (wide(b) - wide(a)) * go, hand.spot.power],
    });
    gl.drawArrays(gl.POINTS, 0, N);
  }

  /** Moves every value of a state towards its goal, never faster than its own top speed. */
  function follow(state, goal, speed, dt) {
    let moving = false;
    for (const key in goal) {
      const d = goal[key] - state[key];
      if (Math.abs(d) < 0.0006) state[key] = goal[key];
      else {
        const most = (speed[key] ?? 1) * dt;
        state[key] += clamp(d * (1 - Math.exp(-dt * 10)), -most, most);
        moving = true;
      }
    }
    return moving;
  }

  function draw(time) {
    frame = 0;
    if (dead) return;
    if (!gpu.ready()) return void (frame = requestAnimationFrame(draw));
    const gap = time - last;
    const dt = clamp(gap / 1000, 0.001, 0.05);
    last = time;
    const top = Math.round(scrollY * dpr) / dpr - OVER;
    const middle = top + H / 2;
    canvas.style.transform = `translate3d(0, ${top}px, 0)`;
    let busy = hand.step(dt, VH);

    if (entry) {
      entry.t = Math.min(1, entry.t + dt / 1.2);
      busy = true;
      if (entry.t === 1) {
        at = entry.to;
        entry = null;
      }
    } else {
      const want = leaving ? Math.round(at) : target();
      const d = want - at;
      if (Math.abs(d) < 0.0008) at = want;
      else {
        at += d * (1 - Math.exp(-dt * (leaving ? 14 : 8)));
        busy = true;
      }
    }
    if (leaving && gone < 1) {
      gone = Math.min(1, gone + dt / 0.28);
      busy = true;
    }

    const stood = new Map();
    const here = (s) => stood.get(s) ?? stood.set(s, standing(s, middle)).get(s);
    const jobs = [];

    route.forEach((s, i) => {
      if (s.kind !== "solid") return;
      const amount = solidity(i);
      if (amount <= 0 || s.y - VH * 0.6 > top + H || s.end + VH * 0.6 < top) {
        // out of sight: already in the right state for when it comes by
        const t = things.get(`solid ${s.name}`);
        if (t && !s.away) {
          s.away = true;
          Object.assign(t.solid.state, wish(s, t.solid));
          mark(s, t.solid.state);
          label(s, null);
        }
        return;
      }
      s.away = false;
      const { solid } = thing(s.kind, s.name);
      s.hand.most = solid.turn ?? 1.5;
      const now = here(s);
      const goal = wish(s, solid);
      if (s.hand.on && amount === 1) for (const key in solid.peek) goal[key] = Math.max(goal[key], solid.peek[key]);
      busy = follow(solid.state, goal, solid.speed, dt) || busy;
      solid.pose(solid.state);
      now.lift = solid.lifts ?? now.lift;
      jobs.push(() => drawSolid(now, amount, top));
      label(s, amount > 0.9 ? now : null, middle);
      mark(s, solid.state);
    });

    if (route.length) {
      at = Math.min(at, route.length - 1);
      if (entry) entry.to = Math.min(entry.to, route.length - 1);
      const i = entry ? entry.to : Math.floor(at);
      const j = entry ? i : Math.min(i + 1, route.length - 1);
      const go = entry ? entry.t : at - i;
      route.forEach((s, k) => k !== i && k !== j && hand.forget(s));
      const b = { ...here(route[j]), kind: [...here(route[j]).kind] };
      const a = entry ? arriving(b, middle) : { ...here(route[i]), kind: [...here(route[i]).kind] };
      // on a solid object the dots are only seen while it forms or dissolves
      if (!entry && route[i].kind === "solid") a.kind[3] = leaving ? gone : ramp(go, 0, 0.24);
      if (route[j].kind === "solid" && (entry || j !== i)) b.kind[3] = 1 - solidity(j);
      const low = Math.min(a.m[13], b.m[13]) - VH * 0.45;
      const high = Math.max(a.m[13], b.m[13]) + VH * 0.45;
      if (low < H / 2 && high > -H / 2 && ((go < 1 && a.kind[3] > 0.01) || (go > 0 && b.kind[3] > 0.01)))
        jobs.push(() => drawDots(a, b, go, entry ? 0 : distance(route[i], route[j]), top));
      if (leaving) {
        // remembered the way it stands in the window, so the next page can go on from there
        const s = route[Math.round(at)];
        const now = here(s);
        const y = s.y - scrollY;
        before = y > -VH * 0.3 && y < VH * 1.3 ? { ...now, kind: [now.kind[0], now.kind[1], now.kind[2], s.bright ?? 1], y, drop: now.m[13] - (middle - s.y) } : null;
      }
    }

    if (jobs.length || !empty) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    }
    for (const job of jobs) job();
    empty = !jobs.length;

    if (busy) {
      tune(gap);
      ask();
    }
  }

  /** How far it is from one station to the next, 0…1. On a long way the dots fade until they get there; in one
      column sooner, because there is text in between. */
  function distance(a, b) {
    const windows = (b.reached - a.left) / VH;
    return narrow ? clamp((windows - 0.36) / 0.12) : clamp(windows - 0.5);
  }

  /** What an object should look like at this place in the window. */
  function wish(s, solid) {
    if (s.name !== "box") return solid.goal(height(s.y));
    // the box: closed when it has come into view, open when its list is
    const from = s.y - VH * (s.list ? 0.16 : 0.2);
    const to = s.list ? Math.max(from + VH * 0.34, s.end - VH * 0.3) : s.y + VH * 0.12;
    return solid.goal(clamp((scrollY + VH / 2 - from) / (to - from)));
  }

  /** What the dots come from on a new page: the last picture of the page before, or a loose cloud. */
  function arriving(b, middle) {
    const { from } = entry;
    if (!from) {
      const size = b.t.kind === "dots" ? b.size * 1.2 : 260;
      return { t: thing("dots", "cloud"), m: pose(b.m[12], b.m[13], 0, 0, entry.t * 0.5, size), kind: [1, size, 0.8, 0], lift: [0, 0, 0, 0], s: b.s };
    }
    const m = new Float32Array(from.m);
    m[13] = middle - (scrollY + from.y) + from.drop;
    return { ...from, m };
  }

  // ---------- words on an object, and marks on the page ----------
  function label(s, now, middle) {
    if (!s.labels) return;
    const turned = Math.hypot(s.hand.yaw, s.hand.pitch * 1.6) > 0.3; // labels wait until it faces you again
    for (const l of s.labels) {
      const p = now && !turned && now.t.solid.anchors[l.at];
      const on = Boolean(p) && (l.when?.(now.t.solid.state) ?? true);
      if (on !== l.on) {
        l.on = on;
        l.el.classList.toggle("on", on);
        l.line?.classList.toggle("on", on);
      }
      if (!on) continue;
      const [wx, wy, wz] = apply(now.m, ...p);
      const w = 1 - wz / (VH * 2.836);
      const x = wx / w + W / 2 - s.box.x;
      const y = middle - wy / w - s.box.y;
      if (Math.abs(x - (l.x ?? -99)) + Math.abs(y - (l.y ?? -99)) < 0.4) continue;
      [l.x, l.y] = [x, y];
      if (l.line) {
        l.line.setAttribute("x2", x.toFixed(1));
        l.line.setAttribute("y2", y.toFixed(1));
      } else l.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, ${l.below ? "0" : "-100%"})`;
    }
  }
  /** Tells the page when an object has finished its story, so the words about it can appear. */
  function mark(s, state) {
    if (!s.done) return;
    const done = state[s.done[0]] >= s.done[1];
    if (done !== s.isDone) {
      s.isDone = done;
      s.el.closest("section").toggleAttribute("data-done", done);
    }
  }

  // ---------- keeping it light ----------
  function ask() {
    if (frame || dead) return;
    if (performance.now() - last > 120) last = performance.now() - 16;
    frame = requestAnimationFrame(draw);
  }
  /** On a slow computer: fewer pixels rather than a jerky picture. */
  function tune(gap) {
    if (gap > 250 || document.hidden) return;
    slow = slow * 0.94 + (gap > 26 ? 0.06 : 0);
    if (slow < 0.6 || budget < 4e5) return;
    slow = 0;
    least = 0.6;
    budget *= 0.62;
    resize();
  }
  function resize() {
    const [w, h] = [canvas.clientWidth, canvas.clientHeight];
    const d = Math.min(devicePixelRatio || 1, 2, Math.max(least, Math.sqrt(budget / (w * h))));
    narrow = innerWidth <= 1000;
    if (w !== W || h !== H || d !== dpr) {
      [W, H, VH, dpr] = [w, h, h - 2 * OVER, d];
      canvas.width = Math.round(w * d);
      canvas.height = Math.round(h * d);
      empty = false;
      if (last && !frame) frame = requestAnimationFrame(draw);
    }
    measure();
  }
  /** Builds what the page needs later, one thing at a time, whenever the browser has nothing to do. */
  const spare = window.requestIdleCallback ?? ((f) => setTimeout(f, 60));
  function prepare() {
    const next = !dead && route.find((s) => !things.has(`${s.kind} ${s.name}`));
    if (!next) return;
    spare(() => {
      if (dead) return;
      thing(next.kind, next.name);
      prepare();
    });
  }

  const onScroll = () => ask();
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", resize);
  const watcher = new ResizeObserver(() => resize());
  watcher.observe(holder);
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    extras.onFail?.();
  });
  resize();

  return {
    /** A station of the route. Labels are [{ at, el, line, when, below }]. */
    register(el, wish) {
      const s = { el, ...wish, hand: still() };
      stations.add(s);
      remeasure();
      const stop = hand.listen(s);
      return () => {
        stop();
        stations.delete(s);
        route = route.filter((r) => r !== s);
        el.closest("section")?.removeAttribute("data-done");
        remeasure();
      };
    },
    /** A link was pressed: solid objects dissolve, the dots stay. */
    leave() {
      leaving = true;
      ask();
    },
    /** The (new) page is in place. */
    arrive() {
      leaving = false;
      gone = 0;
      measure();
      at = Math.round(target());
      entry = route.length ? { t: 0, to: at, from: before } : null;
      before = null;
      prepare();
      ask();
    },
    measure,
    /** For checks: nothing is moving, and nothing is waiting to be drawn. */
    get resting() {
      return !frame;
    },
    look: () => ({ at, stations: route.map((s) => `${s.kind} ${s.name}`), pixels: canvas.width * canvas.height, dpr, dots: N, hand: route.map((s) => ({ ...s.hand })), spot: { ...hand.spot } }),
    draw: () => ask(),
    dispose() {
      dead = true;
      hand.dispose();
      cancelAnimationFrame(frame);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", resize);
      watcher.disconnect();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
