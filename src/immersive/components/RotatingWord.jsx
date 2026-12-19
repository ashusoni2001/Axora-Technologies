import { useEffect, useState } from "react";
import { useReducedMotion } from "../useReducedMotion";

/* The hero's rotating word: fades out, swaps word + style (serif "hu" /
   mono "ai"), fades back in every 2.6s. Frozen on the first word under
   reduced motion. Kept in its own component so the hero doesn't re-render. */
export default function RotatingWord({ words, styles }) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [out, setOut] = useState(false);

  useEffect(() => {
    if (reduce || words.length < 2) return;
    let swap = 0;
    const t = setInterval(() => {
      setOut(true);
      swap = setTimeout(() => {
        setI((p) => (p + 1) % words.length);
        setOut(false);
      }, 360);
    }, 2600);
    return () => {
      clearInterval(t);
      clearTimeout(swap);
    };
  }, [reduce, words.length]);

  const idx = reduce ? 0 : i;
  const word = words[idx];
  const style = styles[word] ?? (idx % 2 ? "ai" : "hu");
  return (
    <span id="word" className={out ? `${style} out` : style}>
      {word}
    </span>
  );
}
