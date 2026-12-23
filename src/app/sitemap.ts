import type { MetadataRoute } from "next";

import { legalSlugs } from "@/content/legal";
import { getLegalPage, listGuides } from "@/lib/content";
import { laterDate } from "@/lib/dates";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 43200;

// Dates of the copy that has no date of its own (landing, pricing, calculator texts, the guide list
// while no guide is published). Update when that copy changes in substance; legal pages and guides
// carry their own dates.
const CONTENT_UPDATED = {
  home: "2026-12-23",
  pricing: "2026-12-23",
  calculator: "2026-12-23",
  guides: "2026-12-23",
} as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [guides, legal] = await Promise.all([
    listGuides(),
    Promise.all(legalSlugs.map((slug) => getLegalPage(slug))),
  ]);
  const published = guides.filter((guide) => guide.published);
  const newestGuide = published.reduce<string | null>(
    (latest, guide) => (latest ? laterDate(latest, guide.lastModified) : guide.lastModified),
    null,
  );

  const entry = (
    path: string,
    lastModified: string,
    priority: number,
  ): MetadataRoute.Sitemap[number] => ({
    url: absoluteUrl(path),
    lastModified,
    priority,
  });

  return [
    entry("/", CONTENT_UPDATED.home, 1),
    entry("/cene", CONTENT_UPDATED.pricing, 0.8),
    entry("/kalkulator", CONTENT_UPDATED.calculator, 0.8),
    entry("/vodici", newestGuide ?? CONTENT_UPDATED.guides, 0.7),
    ...published.map((guide) => entry(`/vodici/${guide.slug}`, guide.lastModified, 0.7)),
    ...legal.map((page) => entry(`/${page.slug}`, page.lastModified, 0.3)),
  ];
}
