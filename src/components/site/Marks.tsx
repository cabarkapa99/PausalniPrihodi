// The site's few marks, drawn once, in one stroke weight (2 units) and in the text colour.
// Decorative: each use carries its meaning in text next to it or in an accessible name, so the
// SVGs themselves are hidden.

type MarkProps = { className?: string };

const svgProps = { "aria-hidden": true as const, focusable: "false" as const };

export function ChevronMark({ className, direction = "right" }: MarkProps & { direction?: "left" | "right" }) {
  return (
    <svg {...svgProps} className={className} viewBox="0 0 12 12" fill="none">
      <path
        d={direction === "right" ? "M4 2l4 4-4 4" : "M8 2L4 6l4 4"}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** The arrow of an action. */
export function ArrowMark({ className }: MarkProps) {
  return (
    <svg {...svgProps} className={className} viewBox="0 0 16 16" fill="none">
      <path d="M2 8h11M9 3.5 13.5 8 9 12.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** A tick: included. */
export function CheckMark({ className }: MarkProps) {
  return (
    <svg {...svgProps} className={className} viewBox="0 0 16 16" fill="none">
      <path d="M3 8.5 6.5 12 13 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** A dash: not included. */
export function DashMark({ className }: MarkProps) {
  return (
    <svg {...svgProps} className={className} viewBox="0 0 16 16" fill="none">
      <path d="M4 8h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
