import { serializeJsonLd } from "@/lib/jsonld";

/**
 * Structured data rendered into the server HTML as a plain script element (a data block: browsers
 * do not execute it, and it is not subject to the Content-Security-Policy's script-src).
 */
export function JsonLd({ data }: { data: Record<string, unknown> | null }) {
  if (!data) return null;
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />
  );
}
