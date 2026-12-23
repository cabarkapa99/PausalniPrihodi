import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { JsonLd } from "@/components/seo/JsonLd";
import { ReadPage } from "@/components/site/ReadPage";
import { getGuide, listGuides } from "@/lib/content";
import { absoluteUrl, SITE_URL } from "@/lib/site";

export const revalidate = 43200;

// Only the guides known at build time have pages; any other slug is an unknown URL and gets the
// prerendered 404 (app/global-not-found.tsx). Unpublished guides exist only where drafts are shown
// (development, or SHOW_DRAFTS=1).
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
  const guide = await getGuide(slug);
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
    <>
      <JsonLd data={articleJsonLd} />
      <ReadPage
        place="vodici"
        title={guide.title}
        summary={guide.summary}
        lastModified={guide.lastModified}
        draft={!guide.published}
        body={guide.body}
        sources={guide.sources}
        contents
      />
    </>
  );
}
