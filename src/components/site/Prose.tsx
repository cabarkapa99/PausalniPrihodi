import Link from "next/link";
import type { ReactNode } from "react";

import type { RichTextState } from "@/lib/markdown";
import { slugify } from "@/lib/text";

// Rich text (Lexical JSON, from the CMS or converted from src/content/*.md) as plain semantic HTML
// for the reading window: headings with ids, paragraphs, lists, quotes, links, tables, rules.
// Server-only: no editor code reaches the browser.

type LexicalNode = {
  type?: string;
  tag?: string;
  text?: string;
  format?: number | string;
  listType?: string;
  headerState?: number;
  colSpan?: number;
  url?: string;
  fields?: { url?: string; newTab?: boolean; linkType?: string };
  children?: LexicalNode[];
};

const BOLD = 1;
const ITALIC = 2;
const STRIKE = 4;
const UNDERLINE = 8;
const CODE = 16;

const ENGLISH_PART = /\(english version\)\s*$/i;

export const nodeText = (node: LexicalNode): string =>
  typeof node.text === "string" ? node.text : (node.children ?? []).map(nodeText).join("");

const rootChildren = (state: RichTextState): LexicalNode[] =>
  ((state as unknown as { root?: { children?: LexicalNode[] } })?.root?.children ?? []) as LexicalNode[];

/** The h2 headings of a text, with the ids the renderer gives them (for a table of contents). */
export function outline(state: RichTextState): { id: string; text: string }[] {
  const seen = new Map<string, number>();
  return rootChildren(state)
    .filter((node) => node.type === "heading" && node.tag === "h2")
    .map((node) => {
      const text = nodeText(node).trim();
      return { id: uniqueId(slugify(text), seen), text };
    });
}

function uniqueId(base: string, seen: Map<string, number>) {
  const count = seen.get(base) ?? 0;
  seen.set(base, count + 1);
  return count === 0 ? base || "odeljak" : `${base}-${count + 1}`;
}

function renderText(node: LexicalNode, key: string): ReactNode {
  const format = typeof node.format === "number" ? node.format : 0;
  let content: ReactNode = node.text ?? "";
  if (format & CODE) content = <code>{content}</code>;
  if (format & STRIKE) content = <s>{content}</s>;
  if (format & UNDERLINE) content = <u>{content}</u>;
  if (format & ITALIC) content = <em>{content}</em>;
  if (format & BOLD) content = <strong>{content}</strong>;
  return <span key={key}>{content}</span>;
}

function linkHref(node: LexicalNode): string {
  return node.fields?.url ?? node.url ?? "#";
}

function renderChildren(nodes: LexicalNode[] | undefined, prefix: string, ctx: Ctx): ReactNode[] {
  return (nodes ?? []).map((child, index) => renderNode(child, `${prefix}.${index}`, ctx));
}

type Ctx = { seen: Map<string, number> };

function renderNode(node: LexicalNode, key: string, ctx: Ctx): ReactNode {
  switch (node.type) {
    case "text":
      return renderText(node, key);
    case "linebreak":
      return <br key={key} />;
    case "paragraph": {
      const children = renderChildren(node.children, key, ctx);
      return children.length ? <p key={key}>{children}</p> : null;
    }
    case "heading": {
      const tag = node.tag === "h2" || node.tag === "h3" || node.tag === "h4" ? node.tag : "h3";
      const Tag = tag;
      const id = tag === "h2" ? uniqueId(slugify(nodeText(node).trim()), ctx.seen) : undefined;
      return (
        <Tag key={key} id={id}>
          {renderChildren(node.children, key, ctx)}
        </Tag>
      );
    }
    case "list": {
      const Tag = node.listType === "number" ? "ol" : "ul";
      return <Tag key={key}>{renderChildren(node.children, key, ctx)}</Tag>;
    }
    case "listitem":
      return <li key={key}>{renderChildren(node.children, key, ctx)}</li>;
    case "quote":
      return <blockquote key={key}>{renderChildren(node.children, key, ctx)}</blockquote>;
    case "horizontalrule":
      return <hr key={key} />;
    case "link":
    case "autolink": {
      const href = linkHref(node);
      const children = renderChildren(node.children, key, ctx);
      if (href.startsWith("/")) {
        return (
          <Link key={key} href={href}>
            {children}
          </Link>
        );
      }
      return (
        <a key={key} href={href} rel="noopener noreferrer">
          {children}
        </a>
      );
    }
    case "table":
      return (
        <div key={key} className="prose__table">
          <table>
            <tbody>{renderChildren(node.children, key, ctx)}</tbody>
          </table>
        </div>
      );
    case "tablerow":
      return <tr key={key}>{renderChildren(node.children, key, ctx)}</tr>;
    case "tablecell": {
      // A cell holds paragraphs; set their content straight into the cell.
      const inner = (node.children ?? []).flatMap((child, index) =>
        child.type === "paragraph" ? renderChildren(child.children, `${key}.${index}`, ctx) : [renderNode(child, `${key}.${index}`, ctx)],
      );
      const header = (node.headerState ?? 0) > 0;
      return header ? (
        <th key={key} scope="col" colSpan={node.colSpan && node.colSpan > 1 ? node.colSpan : undefined}>
          {inner}
        </th>
      ) : (
        <td key={key} colSpan={node.colSpan && node.colSpan > 1 ? node.colSpan : undefined}>
          {inner}
        </td>
      );
    }
    default:
      return node.children ? <span key={key}>{renderChildren(node.children, key, ctx)}</span> : null;
  }
}

/**
 * The text of a guide or legal page. A heading that ends in "(English version)" starts the page's
 * English part, which is marked lang="en" (the refund page).
 */
export function Prose({ state }: { state: RichTextState }) {
  const ctx: Ctx = { seen: new Map() };
  const nodes = rootChildren(state);
  const englishAt = nodes.findIndex((node) => node.type === "heading" && ENGLISH_PART.test(nodeText(node)));
  const serbian = englishAt >= 0 ? nodes.slice(0, englishAt) : nodes;
  const english = englishAt >= 0 ? nodes.slice(englishAt) : [];
  return (
    <div className="prose">
      {serbian.map((node, index) => renderNode(node, `n${index}`, ctx))}
      {english.length ? (
        <div lang="en">{english.map((node, index) => renderNode(node, `e${index}`, ctx))}</div>
      ) : null}
    </div>
  );
}
