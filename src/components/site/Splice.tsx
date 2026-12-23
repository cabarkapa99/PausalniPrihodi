import type { CSSProperties, ReactNode } from "react";

import { fitStyle } from "@/lib/fit";

/**
 * A heading set on a spliced piece of the strip: an orange band, perforated at both edges, with
 * the title in black capitals fitted to the band's width. The band's width (in frame cells, set by
 * the section's CSS) gives the heading its rank.
 */
export function Splice({
  as: Tag = "h2",
  id,
  className,
  children,
  text,
}: {
  as?: "h1" | "h2" | "h3";
  id?: string;
  className?: string;
  children?: ReactNode;
  /** The heading's words, for fitting; defaults to the children when they are a string. */
  text?: string;
}) {
  const words = text ?? (typeof children === "string" ? children : "");
  return (
    <div className={`splice fit${className ? ` ${className}` : ""}`}>
      <Tag id={id} className="splice__title display">
        <span className="fit__line" style={fitStyle(words) as CSSProperties}>
          {children ?? words}
        </span>
      </Tag>
    </div>
  );
}

/** Display capitals fitted to their container (on an orange field or in a window). */
export function Fitted({
  as: Tag = "span",
  id,
  className,
  text,
  max,
}: {
  as?: "h1" | "h2" | "h3" | "p" | "span";
  id?: string;
  className?: string;
  text: string;
  max?: string;
}) {
  const style = { ...fitStyle(text), ...(max ? { "--fit-max": max } : {}) } as CSSProperties;
  return (
    <Tag id={id} className={`display${className ? ` ${className}` : ""}`}>
      <span className="fit__line" style={style}>
        {text}
      </span>
    </Tag>
  );
}
