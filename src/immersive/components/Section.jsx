import { useEffect, useRef, useState } from "react";
import { useStage } from "../stageContext";

const canObserve = () => typeof IntersectionObserver !== "undefined";

/* A full-height page section. Its `form` ({ shape, s, o, center, name } from
   src/data/immersive.js) becomes the data-* attributes the 3D stage reads.
   The panel inside reveals once the section's top passes 70% of the viewport
   (works for sections taller than the screen, unlike a % threshold). */
export default function Section({ id, form, className, children, ...rest }) {
  const ref = useRef(null);
  const { failed } = useStage();
  const [seen, setSeen] = useState(() => !canObserve());

  useEffect(() => {
    const el = ref.current;
    if (!el || !canObserve()) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -30% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const cls = [className, seen || failed ? "seen" : null].filter(Boolean).join(" ");

  return (
    <section
      {...rest}
      id={id}
      ref={ref}
      className={cls || undefined}
      data-shape={form.shape}
      data-s={form.s ?? 1}
      data-o={form.o ?? 0.9}
      data-center={form.center ? "" : undefined}
      data-name={form.name}
    >
      {children}
    </section>
  );
}
