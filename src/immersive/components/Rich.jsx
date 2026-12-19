/* Renders a heading from data pieces: "plain text" or [text, "hu" | "ai"]. */
export default function Rich({ parts }) {
  return (
    <>
      {parts.map((p, i) =>
        typeof p === "string" ? p : (
          <span key={i} className={p[1]}>
            {p[0]}
          </span>
        )
      )}
    </>
  );
}
