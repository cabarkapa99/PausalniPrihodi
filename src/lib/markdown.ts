import fs from "node:fs/promises";
import path from "node:path";
import {
  convertMarkdownToLexical,
  editorConfigFactory,
} from "@payloadcms/richtext-lexical";
import type { SerializedEditorState } from "lexical";
import type { SanitizedConfig } from "payload";

import { editorFeatures } from "./editor.ts";

// Markdown files in src/content (guides and legal pages) become Lexical rich text, the same format
// the CMS stores, so one renderer (RichText) shows both. Used by the pages' fallback path and by the
// seed. The files are read from disk at runtime; next.config.ts includes them in the standalone
// build output (outputFileTracingIncludes).

export type RichTextState = SerializedEditorState;

const CONTENT_DIR = path.join(process.cwd(), "src", "content");

export async function readContentFile(relativePath: string): Promise<string> {
  const resolved = path.resolve(CONTENT_DIR, relativePath);
  if (!resolved.startsWith(CONTENT_DIR + path.sep)) {
    throw new Error(`Content path escapes src/content: ${relativePath}`);
  }
  return fs.readFile(resolved, "utf8");
}

export async function markdownToRichText(
  markdown: string,
  config: SanitizedConfig,
): Promise<RichTextState> {
  const editorConfig = await editorConfigFactory.fromFeatures({ config, features: editorFeatures });
  return convertMarkdownToLexical({ editorConfig, markdown }) as unknown as RichTextState;
}
