import type { Metadata } from "next";
import Link from "next/link";

import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { getSite, listGuides } from "@/lib/content";
import { formatCalendarDate } from "@/lib/dates";
import { absoluteUrl } from "@/lib/site";

// List of guides. Content only: the redesign gives this page its look.

export const revalidate = 43200;

const TITLE = "Vodiči za paušalce";
const DESCRIPTION =
  "Kratki vodiči o limitima, KPO knjizi, testu samostalnosti, SEF-u i sadržaju fakture za paušalne preduzetnike.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: absoluteUrl("/vodici") },
  openGraph: { title: TITLE, description: DESCRIPTION, url: absoluteUrl("/vodici") },
};

export default async function GuidesPage() {
  const [site, guides] = await Promise.all([getSite(), listGuides()]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar siteName={site.siteName} appUrl={site.appUrl} />
      <main className="container py-12">
        <h1>{TITLE}</h1>
        {guides.length === 0 ? (
          <p>Vodiči su u pripremi.</p>
        ) : (
          <ul>
            {guides.map((guide) => (
              <li key={guide.slug}>
                <h2>
                  <Link href={`/vodici/${guide.slug}`}>{guide.title}</Link>
                </h2>
                {guide.summary ? <p>{guide.summary}</p> : null}
                <p>
                  Poslednja izmena:{" "}
                  <time dateTime={guide.lastModified}>{formatCalendarDate(guide.lastModified)}</time>
                  {guide.published ? null : " · nacrt (vidljiv samo u razvoju)"}
                </p>
              </li>
            ))}
          </ul>
        )}
      </main>
      <Footer siteName={site.siteName} />
    </div>
  );
}
