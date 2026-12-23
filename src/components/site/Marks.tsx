import { ORANGE } from "@/lib/palette";

// The bench's marks, drawn once, in one stroke weight (2 units). Decorative: each use carries its
// meaning in text next to it or in an accessible name, so the SVGs themselves are hidden.

type MarkProps = { className?: string };

const svgProps = { "aria-hidden": true as const, focusable: "false" as const };

/** Grease-pencil cross: paid. */
export function CrossMark({ className }: MarkProps) {
  return (
    <svg {...svgProps} className={className} viewBox="0 0 14 14" fill="none">
      <path
        d="M2.2 2.6c2.8 2.6 6.1 6.1 9.5 9.1M11.9 2.1C9.1 5 5.8 8.4 2.3 11.8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Folded tape flag: today, or where the visitor stopped. */
export function FlagMark({ className }: MarkProps) {
  return (
    <svg {...svgProps} className={className} viewBox="0 0 12 18">
      <path d="M0 0h8l4 4v14H0z" fill={ORANGE} />
      <path d="M8 0v4h4" fill="none" stroke="#000" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

/** A pin with its head: drafts hang from it. */
export function PinMark({ className }: MarkProps) {
  return (
    <svg {...svgProps} className={className} viewBox="0 0 12 18" fill="none">
      <path d="M6 9v8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="6" cy="5.5" r="4.4" fill="#fff" stroke="#000" strokeWidth="1.6" />
    </svg>
  );
}

/** Tape band: issued, payment awaited. */
export function TapeMark({ className }: MarkProps) {
  return (
    <svg {...svgProps} className={className} viewBox="0 0 28 10">
      <rect x="0" y="1" width="28" height="8" rx="1.5" fill={ORANGE} />
    </svg>
  );
}

/** Edge notch: an invoice to a foreign company. */
export function NotchMark({ className }: MarkProps) {
  return (
    <svg {...svgProps} className={className} viewBox="0 0 28 10">
      <path d="M0 1h28v8H0l5-4z" fill={ORANGE} />
    </svg>
  );
}

/** Punched corner: a frame that is not available yet. */
export function CornerMark({ className }: MarkProps) {
  return (
    <svg {...svgProps} className={className} viewBox="0 0 18 18">
      <rect x="0" y="0" width="18" height="18" rx="2" fill={ORANGE} />
      <path d="M3 3h8l4 4v8H3z" fill="#000" />
    </svg>
  );
}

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

/** The arrow of an action: a line with a head, like the leader's direction mark. */
export function ArrowMark({ className }: MarkProps) {
  return (
    <svg {...svgProps} className={className} viewBox="0 0 16 16" fill="none">
      <path d="M2 8h11M9 3.5 13.5 8 9 12.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** A punched round hole: the "return" of a draft to its pin. */
export function ReturnMark({ className }: MarkProps) {
  return (
    <svg {...svgProps} className={className} viewBox="0 0 14 14" fill="none">
      <path d="M4.5 5.5H9a3 3 0 0 1 0 6H5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M6.5 3 4 5.5 6.5 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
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
