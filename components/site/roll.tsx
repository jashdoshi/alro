/**
 * Hover text that rolls letter by letter. Each letter is in the DOM once; the copy that
 * rolls in is a ::after, so screen readers and search engines read the word exactly.
 * Rolls when any ancestor with .roll-host (or the link/button itself) is hovered.
 */
export function Roll({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span className={`roll ${className}`}>
      {[...text].map((c, i) => (
        <span key={i} className="roll-c" data-c={c === " " ? " " : c} style={{ "--i": i } as React.CSSProperties}>
          {c === " " ? " " : c}
        </span>
      ))}
    </span>
  );
}
