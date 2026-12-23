import Link from "next/link";
import { RichText } from "@payloadcms/richtext-lexical/react";
import type { SerializedEditorState, SerializedLexicalNode } from "lexical";
import type { ReactNode } from "react";

import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import type { CalendarDate } from "@/content/types";
import { getSite } from "@/lib/content";
import { formatCalendarDate } from "@/lib/dates";

type LegalPageProps = {
  title: string;
  /** When the text last changed in substance; from the content, never from today's date. */
  lastModified: CalendarDate;
  content: SerializedEditorState<SerializedLexicalNode>;
};

type LexicalNodeLike = {
  type?: string;
  text?: string;
  children?: LexicalNodeLike[];
};

const SECTION_HEADING_RE = /^\d+\.\s+/;
const SUBSECTION_HEADING_RE = /^\d+\.\d+\s+/;
const LAST_MODIFIED_RE = /^Poslednja izmena:/i;
const CONTACT_LINE_RE = /^(Email|Telefon):/i;

const collectNodeText = (node: LexicalNodeLike): string => {
  if (typeof node.text === "string") {
    return node.text;
  }

  if (!Array.isArray(node.children)) {
    return "";
  }

  return node.children.map(collectNodeText).join("");
};

const extractParagraphs = (
  state: SerializedEditorState<SerializedLexicalNode>,
): string[] => {
  const root = state?.root as LexicalNodeLike | undefined;
  if (!root || !Array.isArray(root.children)) {
    return [];
  }

  return root.children
    .filter((node) => node?.type === "paragraph")
    .map((node) => collectNodeText(node).trim())
    .filter(Boolean);
};

const hasNonParagraphContent = (
  state: SerializedEditorState<SerializedLexicalNode>,
): boolean => {
  const root = state?.root as LexicalNodeLike | undefined;
  if (!root || !Array.isArray(root.children)) {
    return false;
  }

  return root.children.some((node) => node?.type !== "paragraph");
};

export async function LegalPage({ title, lastModified, content }: LegalPageProps) {
  const siteSettings = await getSite();
  const paragraphs = extractParagraphs(content);
  const useSmartFormatting =
    paragraphs.length > 0 && !hasNonParagraphContent(content);

  const formattedParagraphs: ReactNode[] = [];

  if (useSmartFormatting) {
    for (const [index, text] of paragraphs.entries()) {
      const isSectionHeading = SECTION_HEADING_RE.test(text);
      const isSubsectionHeading = SUBSECTION_HEADING_RE.test(text);
      const isLastModifiedLine = LAST_MODIFIED_RE.test(text);
      const isLeadIn = text.endsWith(":");
      const isContactLine = CONTACT_LINE_RE.test(text);

      if (isSectionHeading) {
        formattedParagraphs.push(
          <h2
            key={`heading-${index}`}
            className="mt-8 text-xl font-semibold leading-tight text-foreground first:mt-0"
          >
            {text}
          </h2>,
        );
        continue;
      }

      if (isSubsectionHeading) {
        formattedParagraphs.push(
          <h3
            key={`subheading-${index}`}
            className="mt-5 text-base font-semibold leading-tight text-foreground/90"
          >
            {text}
          </h3>,
        );
        continue;
      }

      if (isLastModifiedLine) {
        // Skip duplicated in-body "Poslednja izmena" line.
        continue;
      }

      if (isLeadIn) {
        formattedParagraphs.push(
          <p key={`lead-${index}`} className="mt-4 font-medium text-foreground/90">
            {text}
          </p>,
        );
        continue;
      }

      formattedParagraphs.push(
        <p
          key={`paragraph-${index}`}
          className={`mt-4 leading-7 text-muted-foreground ${
            isContactLine ? "font-medium text-foreground/90" : ""
          }`}
        >
          {text}
        </p>,
      );
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar siteName={siteSettings.siteName} appUrl={siteSettings.appUrl} />
      <main className="container py-12">
        <div className="mx-auto max-w-4xl rounded-2xl border bg-card p-8 shadow-sm">
          <Link href="/" className="mb-4 inline-block text-sm text-primary transition-colors hover:text-primary/80">
            ← Nazad na početnu
          </Link>
          <h1 className="text-3xl font-bold text-foreground">{title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Poslednja izmena:{" "}
            <time dateTime={lastModified}>{formatCalendarDate(lastModified)}</time>
          </p>
          <div className="mt-8">
            {useSmartFormatting ? (
              <div>{formattedParagraphs}</div>
            ) : (
              // Same look as the paragraph formatting above, for text with real headings and lists
              // (the Markdown in src/content). The redesign replaces this component.
              <div className="max-w-none [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:leading-tight [&_h2]:text-foreground [&_h2:first-child]:mt-0 [&_h3]:mt-5 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:leading-tight [&_h3]:text-foreground/90 [&_p]:mt-4 [&_p]:leading-7 [&_p]:text-muted-foreground [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-6 [&_li]:leading-7 [&_li]:text-muted-foreground [&_hr]:my-8 [&_a]:underline">
                <RichText data={content} />
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer siteName={siteSettings.siteName} />
    </div>
  );
}
