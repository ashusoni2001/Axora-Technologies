import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../useReducedMotion";

/* "24+" counts up 0 → 24 once on screen and keeps the "+". Values without a
   leading number render as written. Reduced motion shows the final value. */
export default function Counter({ value }) {
  const match = /^(\d+)(.*)$/.exec(String(value));
  const to = match ? Number(match[1]) : null;
  const suffix = match ? match[2] : "";
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const [n, setN] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (to === null || reduce || !el) return;
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const tick = (now) => {
          const k = Math.min(1, (now - t0) / 1400);
          setN(Math.round(to * (1 - Math.pow(1 - k, 3))));
          if (k < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.6 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to, reduce]);

  if (to === null) return value;
  return (
    <span ref={ref} className="cnt">
      {reduce ? to : n}
      {suffix}
    </span>
  );
}
