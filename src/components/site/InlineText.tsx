import Link from "next/link";
import { Fragment, type ReactNode } from "react";

import { paragraphs } from "@/lib/text";

const LINK_RE = /\[([^\]]+)\]\((\/[^)\s]*)\)/g;

/** One line of plain CMS text; `[label](/path)` becomes a link to that page of this site. */
export function inline(text: string): ReactNode {
  const parts: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(LINK_RE)) {
    const index = match.index ?? 0;
    if (index > last) parts.push(text.slice(last, index));
    parts.push(
      <Link key={index} href={match[2]}>
        {match[1]}
      </Link>,
    );
    last = index + match[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts.map((part, index) => <Fragment key={index}>{part}</Fragment>);
}

/** Plain CMS text as paragraphs (separated by an empty line), with inline links. */
export function Paragraphs({ text, className }: { text: string; className?: string }) {
  return (
    <>
      {paragraphs(text).map((paragraph, index) => (
        <p key={index} className={className}>
          {inline(paragraph)}
        </p>
      ))}
    </>
  );
}
