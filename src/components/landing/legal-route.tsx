import type { Metadata } from "next";

import { LegalPage } from "@/components/landing/LegalPage";
import type { LegalSlug } from "@/content/types";
import { getLegalPage } from "@/lib/content";
import { absoluteUrl } from "@/lib/site";

// Shared by the four legal routes (/privacy, /terms, /cookies, /refund).

export async function legalPageMetadata(slug: LegalSlug): Promise<Metadata> {
  const page = await getLegalPage(slug);
  const canonical = absoluteUrl(`/${slug}`);
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical },
    openGraph: { title: page.title, description: page.description, url: canonical, type: "article" },
  };
}

export async function LegalRoute({ slug }: { slug: LegalSlug }) {
  const page = await getLegalPage(slug);
  return <LegalPage title={page.title} lastModified={page.lastModified} content={page.body} />;
}
