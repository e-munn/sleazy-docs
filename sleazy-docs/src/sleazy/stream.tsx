// Types the text out one letter at a time; each letter fades in from a blur.
export function Stream({ text }: { text: string }) {
  return (
    <span className="sleazy-stream" role="status">
      {[...text].map((ch, i) => (
        <span key={i} style={{ animationDelay: `${i * 3}ms` }}>{ch === " " ? "\u00a0" : ch}</span>
      ))}
    </span>
  );
}

