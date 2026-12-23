import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RichText } from "@payloadcms/richtext-lexical/react";
import type { SerializedEditorState, SerializedLexicalNode } from "lexical";

import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { JsonLd } from "@/components/seo/JsonLd";
import { getGuide, getSite, listGuides } from "@/lib/content";
import { formatCalendarDate } from "@/lib/dates";
import { absoluteUrl, SITE_URL } from "@/lib/site";

// One guide. Content only: the redesign gives this page its look.

export const revalidate = 43200;

// Only the guides known at build time have pages; any other slug is an unknown URL and gets the
// prerendered 404 (app/global-not-found.tsx). A guide created only in the CMS appears after the
// next deployment; editing an existing guide shows up on save.
export const dynamicParams = false;

type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await listGuides()).map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const guide = await getGuide(slug);
  if (!guide) return {};
  const canonical = absoluteUrl(`/vodici/${guide.slug}`);
  return {
    title: guide.title,
    description: guide.summary,
    alternates: { canonical },
    openGraph: {
      title: guide.title,
      description: guide.summary,
      url: canonical,
      type: "article",
      modifiedTime: guide.lastModified,
    },
    robots: guide.published ? undefined : { index: false, follow: false },
  };
}

export default async function GuidePage({ params }: Params) {
  const { slug } = await params;
  const [site, guide] = await Promise.all([getSite(), getGuide(slug)]);
  if (!guide) notFound();

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.summary,
    dateModified: guide.lastModified,
    inLanguage: "sr-Latn",
    mainEntityOfPage: absoluteUrl(`/vodici/${guide.slug}`),
    publisher: { "@id": `${SITE_URL}/#organization` },
  };

  return (
    <div className="min-h-screen bg-background">
      <JsonLd data={articleJsonLd} />
      <Navbar siteName={site.siteName} appUrl={site.appUrl} />
      <main className="container py-12">
        <article>
          <h1>{guide.title}</h1>
          {guide.summary ? <p>{guide.summary}</p> : null}
          <p>
            Poslednja izmena:{" "}
            <time dateTime={guide.lastModified}>{formatCalendarDate(guide.lastModified)}</time>
            {guide.published ? null : " · nacrt (vidljiv samo u razvoju)"}
          </p>
          <div className="prose max-w-none">
            <RichText data={guide.body as SerializedEditorState<SerializedLexicalNode>} />
          </div>
          {guide.sources.length > 0 ? (
            <section aria-labelledby="guide-sources">
              <h2 id="guide-sources">Izvori</h2>
              <ul>
                {guide.sources.map((source) => (
                  <li key={source.url}>
                    <a href={source.url} rel="noopener noreferrer">
                      {source.title}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </article>
      </main>
      <Footer siteName={site.siteName} />
    </div>
  );
}
