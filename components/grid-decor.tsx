import React from "react";

interface CornerBracketsProps {
  className?: string;
  size?: "sm" | "md";
  color?: "dark" | "muted" | "light";
}

/**
 * Selective L-bracket drafting marks placed inside featured preview frames.
 */
export function CornerBrackets({
  className = "",
  size = "sm",
  color = "muted",
}: CornerBracketsProps) {
  const dim = size === "sm" ? "h-2.5 w-2.5" : "h-3.5 w-3.5";
  const borderColor =
    color === "light"
      ? "border-white/60"
      : color === "dark"
        ? "border-ink"
        : "border-[#8C8C8C]";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-2 ${className}`}
    >
      <span className={`absolute top-0 left-0 border-t border-l ${dim} ${borderColor}`} />
      <span className={`absolute top-0 right-0 border-t border-r ${dim} ${borderColor}`} />
      <span className={`absolute bottom-0 left-0 border-b border-l ${dim} ${borderColor}`} />
      <span className={`absolute bottom-0 right-0 border-b border-r ${dim} ${borderColor}`} />
    </div>
  );
}

interface SquareMarkerProps {
  tone?: "accent" | "ink";
  className?: string;
}

export function SquareMarker({
  tone = "accent",
  className = "",
}: SquareMarkerProps) {
  const bg = tone === "accent" ? "bg-accent" : "bg-ink";
  return (
    <span
      aria-hidden="true"
      className={`inline-block h-1.5 w-1.5 shrink-0 ${bg} ${className}`}
    />
  );
}

interface RailNodeProps {
  variant?: "cross" | "target";
}

/**
 * Tiny architectural junction mark used sparingly inside desktop outer rails.
 */
export function RailNode({ variant = "cross" }: RailNodeProps) {
  return (
    <span
      aria-hidden="true"
      className="flex h-7 w-7 items-center justify-center border border-grid-border bg-surface text-ink-subtle"
    >
      {variant === "cross" ? (
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
          <path d="M1 1L9 9M9 1L1 9" stroke="currentColor" strokeWidth="1" />
        </svg>
      ) : (
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
          <circle cx="5" cy="5" r="3.5" stroke="currentColor" strokeWidth="1" />
          <circle cx="5" cy="5" r="1.2" fill="currentColor" />
        </svg>
      )}
    </span>
  );
}
