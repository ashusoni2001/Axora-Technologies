/* Pointing at pictures and turning them, the same for dots and for solid objects.

   Pointing (mouse only): the picture leans a little towards the pointer, dots make way for it, and a solid object
   is lit where you point and opens a little if it is closed.
   Dragging: the picture turns along. Dots glide on when you let go and stay the way you left them; a solid object
   swings back, so its labels and its story stay right. With a finger only sideways, because up and down scrolls.

   Clicking does nothing. Scrolling stays in charge of what a picture shows; this only adds to how it stands. */
import { clamp } from "./solids.js";

const SPEED = { dots: [0.008, 0.005], solid: [0.006, 0.004] }; // radians per pixel: sideways, up and down
const NEAR = 110; // from this many pixels away, a pointer can reach the dots of a picture

/** Gets harder to move the closer it comes to `most`, and never passes it. */
const soft = (x, most) => most * Math.tanh(x / most);
const unsoft = (x, most) => most * Math.atanh(clamp(x / most, -0.98, 0.98));
const inside = (b, x, y, more) => x > b.x - more && x < b.x + b.w + more && y > b.y - more && y < b.y + b.h + more;

/** How a picture stands because of the pointer: turned, turning, and leaning (x and y from -1 to 1).
    `most` is how far a solid object can be turned either way. */
export const still = () => ({ yaw: 0, pitch: 0, vy: 0, vp: 0, x: 0, y: 0, on: false, most: 1.5 });

export function createHand({ ask, route }) {
  const mouse = { x: 0, y: 0, here: false }; // in the window
  const spot = { x: 0, y: 0, power: 0 }; // the same on the page, following softly; power 0 = no pointer near a picture
  let held = null;

  // ---------- events ----------
  function move(e) {
    if (e.pointerType !== "touch") Object.assign(mouse, { x: e.clientX, y: e.clientY, here: true });
    if (held?.id === e.pointerId) turn(e);
    if (held?.on || spot.power || (mouse.here && route().some((s) => inside(s.box, mouse.x, mouse.y + scrollY, NEAR)))) ask();
  }
  function turn(e) {
    const { s, finger } = held;
    const h = s.hand;
    const [most, nod] = s.kind === "dots" ? [Infinity, 0.8] : [h.most, innerWidth > 1000 ? 0.3 : 0.06]; // in one column there are words right above and below
    if (!held.on) {
      if (Math.hypot(e.clientX - held.x, e.clientY - held.y) < (finger ? 6 : 3)) return;
      // from here on, so it starts without a jump
      Object.assign(held, { on: true, x: e.clientX, y: e.clientY, t: e.timeStamp, v: 0, yaw: most === Infinity ? h.yaw : unsoft(h.yaw, most), pitch: unsoft(h.pitch, nod) });
      h.vy = h.vp = 0;
      held.area.setPointerCapture(e.pointerId);
      document.documentElement.toggleAttribute("data-turning", true);
      return;
    }
    const [across, down] = SPEED[s.kind];
    const yaw = held.yaw + (e.clientX - held.x) * across;
    const before = h.yaw;
    h.yaw = most === Infinity ? yaw : soft(yaw, most);
    if (!finger) h.pitch = soft(held.pitch + (e.clientY - held.y) * down, nod);
    const dt = Math.max(1, e.timeStamp - held.t) / 1000;
    held.v += ((h.yaw - before) / dt - held.v) * 0.4;
    held.t = e.timeStamp;
  }
  function letGo(e) {
    if (!held || (e?.pointerId !== undefined && e.pointerId !== held.id)) return;
    const { s, on, v, t } = held;
    held = null;
    if (!on) return;
    document.documentElement.toggleAttribute("data-turning", false);
    // still moving when it was let go: it goes on
    if (e?.type === "pointerup" && e.timeStamp - t < 80) s.hand.vy = clamp(v, -8, 8) * (s.kind === "dots" ? 1 : 0.5);
    ask();
  }
  function leave() {
    mouse.here = false;
    ask();
  }
  const noSelecting = (e) => held && e.preventDefault();

  const events = [
    [window, "pointermove", move], [window, "pointerup", letGo], [window, "pointercancel", letGo], [window, "blur", letGo],
    [document.documentElement, "pointerleave", leave], [document, "selectstart", noSelecting], [document, "dragstart", noSelecting],
  ];
  for (const [on, name, f] of events) on.addEventListener(name, f, name === "pointermove" ? { passive: true } : undefined);

  return {
    spot,
    /** Makes the picture of a station turnable. One that lies behind words can be taken anywhere between them, but not on a card or panel. */
    listen(s) {
      const area = s.behind ? s.el.closest("section") : s.el;
      const down = (e) => {
        if (e.button || !e.isPrimary || (s.behind && e.target.closest("a, button, summary, p, h1, h2, h3, .card, .built"))) return;
        held = { s, area, id: e.pointerId, x: e.clientX, y: e.clientY, finger: e.pointerType === "touch", on: false };
      };
      area.addEventListener("pointerdown", down);
      area.toggleAttribute("data-turn", true);
      return () => {
        area.removeEventListener("pointerdown", down);
        area.toggleAttribute("data-turn", false);
        if (held?.s === s) letGo();
      };
    },
    /** Moves everything the pointer has set going one step on, and says whether there is more to come. */
    step(dt, windowHeight) {
      let moving = false;
      const [x, y] = [mouse.x, mouse.y + scrollY];
      const lean = 1 - Math.exp(-dt * 7);
      let near = false;
      for (const s of route()) {
        const { hand: h, box: b } = s;
        near ||= mouse.here && inside(b, x, y, NEAR);
        if (held?.on && held.s === s) continue;

        const over = mouse.here && inside(b, x, y, 30);
        const half = Math.min(b.h, windowHeight) / 2;
        const across = over ? (x - s.x) / (b.w / 2) : 0;
        const down = over ? (y - clamp(y, s.y, s.end)) / half : 0;
        h.on = over && Math.hypot(across / 0.9, down / 0.9) < 1;
        for (const [k, goal] of [["x", clamp(across, -1, 1)], ["y", clamp(down, -1, 1)]]) {
          if (h[k] === goal) continue;
          h[k] += (goal - h[k]) * lean;
          if (Math.abs(goal - h[k]) < 0.003) h[k] = goal;
          moving = true;
        }

        if (s.kind === "dots") {
          if (h.vy) {
            h.yaw += h.vy * dt;
            h.vy *= Math.exp(-dt * 3.4);
            if (Math.abs(h.vy) < 0.02) h.vy = 0;
            moving = true;
          }
          if (h.pitch) {
            h.pitch *= Math.exp(-dt * 2.6);
            if (Math.abs(h.pitch) < 0.001) h.pitch = 0;
            moving = true;
          }
        } else
          for (const [k, v] of [["yaw", "vy"], ["pitch", "vp"]]) {
            if (!h[k] && !h[v]) continue;
            h[v] += (-42 * h[k] - 10.5 * h[v]) * dt;
            h[k] += h[v] * dt;
            if (Math.abs(h[k]) < 0.0008 && Math.abs(h[v]) < 0.01) h[k] = h[v] = 0;
            moving = true;
          }
      }

      const power = near ? 1 : 0;
      if (!spot.power) Object.assign(spot, { x, y }); // it comes up where the pointer is, not from where it was last
      if (spot.power !== power) {
        spot.power += (power - spot.power) * (1 - Math.exp(-dt * 8));
        if (Math.abs(power - spot.power) < 0.01) spot.power = power;
        moving = true;
      }
      if (near && (spot.x !== x || spot.y !== y)) {
        const follow = 1 - Math.exp(-dt * 16);
        spot.x += (x - spot.x) * follow;
        spot.y += (y - spot.y) * follow;
        if (Math.abs(x - spot.x) + Math.abs(y - spot.y) < 0.4) Object.assign(spot, { x, y });
        moving = true;
      }
      return moving;
    },
    /** A picture that has gone from view stands the way it was made again when it comes back. */
    forget(s) {
      if (held?.s !== s) Object.assign(s.hand, { yaw: 0, pitch: 0, vy: 0, vp: 0 });
    },
    dispose() {
      letGo();
      for (const [on, name, f] of events) on.removeEventListener(name, f);
    },
  };
}
