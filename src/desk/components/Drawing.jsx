import { useEffect, useRef } from "react";
import { PEOPLE, SOFTWARE } from "../stage/colours";
import { drawing } from "./drawings";

const REACH = 120; // how far a picture can be dragged
const clamp = (v) => Math.max(-REACH, Math.min(REACH, v));

/* One picture made of dots on a canvas of its own. The dots come from a globe the first time it is on screen, make way
   for the pointer, and trail behind when the picture is dragged. Nothing is drawn while nothing moves.
   A line of dots runs along its foot; `place` (0, 1, 2 from the left) makes it go on into the picture beside it. */
function start(canvas, name, place) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const css = getComputedStyle(canvas);
  const plate = ["--plate-person", "--plate", "--plate-found"].map((v) => css.getPropertyValue(v));
  const edge = css.getPropertyValue("--plate-edge");
  let seed = 9;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const COUNT = 1500;
  const dots = Array.from({ length: COUNT }, () => ({ x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, who: 1, r: 0.8 + random() * 0.75, k: 0.03 + random() * 0.05, a: random(), b: random() }));
  let [W, H, S, dpr] = [0, 0, 1, 1];
  let plates = [];
  let [frame, last, shown] = [0, 0, 0];
  let seen = false;
  const hand = { x: 0, y: 0, on: false };
  const pull = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, from: null };

  /** Gives every dot its place on the strokes, evenly spaced. */
  function aim() {
    const p = drawing(name);
    S = Math.min(W / 440, H / 252);
    const [ox, oy] = [(W - 400 * S) / 2, (H - 236 * S) / 2 - 4];
    const list = p.strokes.map(([a, b, c, d, who]) => [ox + a * S, oy + b * S, ox + c * S, oy + d * S, who]);
    plates = p.plates.map(([x, y, w, h, r, who]) => [ox + x * S, oy + y * S, w * S, h * S, r * S, who]);
    const foot = (x) => H - 15 + Math.sin((place + x / W) * Math.PI * 1.5) * 9;
    for (let x = 0; x < W; x += 12) list.push([x, foot(x), Math.min(W, x + 12), foot(Math.min(W, x + 12)), place ? 1 : 0]);
    let total = 0;
    const ends = list.map(([a, b, c, d]) => (total += Math.hypot(c - a, d - b)));
    let at = 0;
    dots.forEach((o, i) => {
      const along = ((i + 0.5) / COUNT) * total;
      while (at < list.length - 1 && ends[at] < along) at++;
      const [a, b, c, d, who] = list[at];
      const t = 1 - (ends[at] - along) / (Math.hypot(c - a, d - b) || 1);
      Object.assign(o, { tx: a + (c - a) * t + (o.a - 0.5) * 0.9, ty: b + (d - b) * t + (o.b - 0.5) * 0.9, who });
    });
  }
  function gather() {
    dots.forEach((o, i) => {
      const u = 1 - (2 * (i + 0.5)) / COUNT;
      const r = Math.sqrt(1 - u * u) * H * 0.44;
      Object.assign(o, { x: W / 2 + Math.cos(i * 2.39996) * r, y: H / 2 + u * H * 0.44, vx: 0, vy: 0 });
    });
  }

  /** One sixtieth of a second. Says whether anything still moves. */
  function step() {
    let busy = shown < 1;
    shown = Math.min(1, shown + 0.022);
    for (const [k, v, t] of [["x", "vx", "tx"], ["y", "vy", "ty"]]) {
      pull[v] = (pull[v] + (pull[t] - pull[k]) * 0.09) * 0.74;
      pull[k] += pull[v];
      if (Math.abs(pull[v]) > 0.02 || Math.abs(pull[t] - pull[k]) > 0.2) busy = true;
    }
    const room = 46 * Math.sqrt(S);
    for (const o of dots) {
      let [gx, gy] = [o.tx + pull.x, o.ty + pull.y];
      if (hand.on && !pull.from) {
        const [dx, dy] = [gx - hand.x, gy - hand.y];
        const d = Math.hypot(dx, dy) || 1;
        if (d < room) {
          const push = ((room - d) / room) * 26;
          gx += (dx / d) * push;
          gy += (dy / d) * push;
        }
      }
      o.vx = (o.vx + (gx - o.x) * o.k) * 0.8;
      o.vy = (o.vy + (gy - o.y) * o.k) * 0.8;
      o.x += o.vx;
      o.y += o.vy;
      if (Math.abs(o.vx) + Math.abs(o.vy) > 0.02 || Math.abs(gx - o.x) + Math.abs(gy - o.y) > 0.3) busy = true;
    }
    return busy;
  }
  function draw(time) {
    frame = 0;
    let busy = false;
    if (calm.matches) {
      shown = 1;
      Object.assign(pull, { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, from: null });
      for (const o of dots) Object.assign(o, { x: o.tx, y: o.ty, vx: 0, vy: 0 });
    } else {
      // the same speed on every screen, however often it draws
      const steps = Math.min(3, Math.floor((time - last) / 16.6));
      for (let i = 0; i < steps; i++) busy = step();
      if (steps) last = time - last > 60 ? time : last + steps * 16.6;
      else return ask();
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.globalAlpha = Math.max(0, shown * 1.6 - 0.6);
    ctx.strokeStyle = edge;
    for (const [x, y, w, h, r, who] of plates) {
      ctx.fillStyle = plate[who];
      ctx.beginPath();
      ctx.roundRect(x + pull.x, y + pull.y, w, h, r);
      ctx.fill();
      if (who < 2) ctx.stroke();
    }
    ctx.globalAlpha = 1;
    [PEOPLE[0], SOFTWARE[1]].forEach((colour, who) => {
      ctx.fillStyle = colour;
      ctx.beginPath();
      for (const o of dots) {
        if (o.who !== who) continue;
        const r = o.r * Math.sqrt(S) * 1.12;
        ctx.moveTo(o.x + r, o.y);
        ctx.arc(o.x, o.y, r, 0, 6.2832);
      }
      ctx.fill();
    });
    if (busy) ask();
  }
  function ask() {
    if (frame || !seen || !W) return;
    const now = performance.now();
    if (now - last > 120) last = now - 17;
    frame = requestAnimationFrame(draw);
  }
  function size() {
    const [w, h] = [canvas.clientWidth, canvas.clientHeight];
    if (!w || !h) return;
    const fresh = !W;
    [W, H, dpr] = [w, h, Math.min(devicePixelRatio || 1, 2)];
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    aim();
    if (fresh) gather();
    ask();
  }

  const spot = (e) => {
    const b = canvas.getBoundingClientRect();
    return [e.clientX - b.left, e.clientY - b.top];
  };
  const events = {
    pointerdown(e) {
      if (e.button || !e.isPrimary) return;
      pull.from = spot(e);
      canvas.setPointerCapture(e.pointerId);
      ask();
    },
    pointermove(e) {
      const [x, y] = spot(e);
      Object.assign(hand, { x, y, on: true });
      if (pull.from) Object.assign(pull, { tx: clamp(x - pull.from[0]), ty: clamp(y - pull.from[1]) });
      ask();
    },
    lostpointercapture(e) {
      Object.assign(pull, { tx: 0, ty: 0, from: null });
      if (e.pointerType === "touch") hand.on = false;
      ask();
    },
    pointerleave() {
      hand.on = false;
      ask();
    },
  };
  for (const type in events) canvas.addEventListener(type, events[type]);
  calm.addEventListener("change", ask);
  const room = new ResizeObserver(size);
  room.observe(canvas);
  const view = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    seen = true;
    view.disconnect();
    ask();
  }, { threshold: 0.3 });
  view.observe(canvas);
  return () => {
    cancelAnimationFrame(frame);
    room.disconnect();
    view.disconnect();
    calm.removeEventListener("change", ask);
    for (const type in events) canvas.removeEventListener(type, events[type]);
  };
}

export function Drawing({ name, place, alt }) {
  const ref = useRef(null);
  useEffect(() => start(ref.current, name, place), [name, place]);
  return <canvas ref={ref} className="drawing" role="img" aria-label={alt} />;
}
