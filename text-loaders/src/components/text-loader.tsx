"use client";

import { useEffect, useId, useState, type CSSProperties } from "react";
import "./text-loader.css";

const STEP_MS = 180;

export type Variant =
  | "dot" | "goo" | "scramble" | "block" | "underline"
  | "drop" | "typewriter" | "fill"
  | "shimmer" | "breathe" | "ripple";

// Glyph sets for variants that swap the current letter. Picked from the step, not
// Math.random, so server and client render the same glyph.
const GLYPHS: Partial<Record<Variant, string[]>> = {
  dot: ["·"],
  scramble: [..."#%&*+=?@$<>/"],
};
const SHOWS_LETTER: Variant[] = ["block"];

// Shows loading inside the text itself. Each letter keeps its width, so nothing around it moves.
// Most variants step a marker through the letters; shimmer, breathe and ripple run continuously.
export function TextLoader({ text, loading, variant = "dot" }: { text: string; loading: boolean; variant?: Variant }) {
  const [step, setStep] = useState(0);
  const filterId = `text-loader-goo-${useId().replace(/[^a-z0-9]/gi, "")}`;
  const letters = [...text];
  const goo = variant === "goo";
  const positions = letters.flatMap((char, i) => (char.trim() ? [i] : []));

  useEffect(() => {
    if (!loading) return;
    const timer = setInterval(() => setStep(s => s + 1), STEP_MS);
    return () => clearInterval(timer);
  }, [loading]);

  if (!loading || !positions.length) return <span>{text}</span>;

  const current = positions[step % positions.length];
  const previous = positions[(step + positions.length - 1) % positions.length];
  const glyphs = GLYPHS[variant];
  const style = goo ? ({ "--text-loader-goo": `url(#${filterId})` } as CSSProperties) : undefined;

  return (
    <span className={`text-loader ${variant}`} aria-busy="true" style={style}>
      <span className="text-loader-label">{text}</span>
      {letters.map((char, i) => {
        const on = i === current;
        const className = [on && "on", i === previous && "off", i > current && "ahead"].filter(Boolean).join(" ");
        const glyph = !on ? undefined : glyphs ? glyphs[(step * 7 + i) % glyphs.length] : SHOWS_LETTER.includes(variant) ? char : undefined;
        return (
          <span
            key={i}
            aria-hidden="true"
            className={className || undefined}
            data-glyph={glyph}
            style={{ "--i": i } as CSSProperties}
          >
            {goo ? <span>{char}</span> : char}
          </span>
        );
      })}
      {goo ? (
        <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
          {/* Hardens blurred edges, so overlapping soft shapes merge into one. */}
          <filter id={filterId}>
            <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" />
          </filter>
        </svg>
      ) : null}
    </span>
  );
}
