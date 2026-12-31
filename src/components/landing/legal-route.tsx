import type { Metadata } from "next";

import { ReadPage } from "@/components/site/ReadPage";
import { legalPages, legalSlugs } from "@/content/legal";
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
  return (
    <ReadPage
      place="other"
      title={page.title}
      lastModified={page.lastModified}
      body={page.body}
      related={{
        title: "Pravne strane",
        links: legalSlugs.map((other) => ({
          href: `/${other}`,
          label: legalPages[other].title,
          current: other === slug,
        })),
      }}
    />
  );
}
