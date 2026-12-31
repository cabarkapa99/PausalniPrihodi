import type { Metadata } from "next";
import Link from "next/link";

import { Footer } from "@/components/site/Footer";
import { Head } from "@/components/site/Head";
import { ArrowMark } from "@/components/site/Marks";
import { appLinks, getLanding, getSite, listGuides } from "@/lib/content";
import { formatCalendarDate } from "@/lib/dates";
import { absoluteUrl } from "@/lib/site";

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
  const [site, landing, guides] = await Promise.all([getSite(), getLanding(), listGuides()]);
  const links = appLinks(site);

  return (
    <>
      <Head place="vodici" appUrl={site.appUrl} />
      <main id="sadrzaj" className="wrap guides">
        <div className="page-head">
          <h1 className="h1">{TITLE}</h1>
          {guides.length > 0 ? <p className="lead">{DESCRIPTION}</p> : null}
        </div>
        {guides.length > 0 ? (
          <ol className="guide-list">
            {guides.map((guide) => (
              <li key={guide.slug}>
                <Link className="guide-row" href={`/vodici/${guide.slug}`}>
                  <div className="guide-row__text">
                    <h2 className="h3 guide-row__title">{guide.title}</h2>
                    {guide.summary ? <p className="guide-row__summary">{guide.summary}</p> : null}
                    <p className="guide-row__meta">
                      <span>
                        Poslednja izmena:{" "}
                        <time dateTime={guide.lastModified}>{formatCalendarDate(guide.lastModified)}</time>
                      </span>
                      {guide.published ? null : <span className="chip">Nacrt</span>}
                    </p>
                  </div>
                  <span className="guide-row__go" aria-hidden="true">
                    <ArrowMark />
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        ) : (
          <section className="panel guides-soon" aria-labelledby="uskoro">
            <h2 id="uskoro" className="h2">
              Uskoro
            </h2>
            <p className="guides-soon__text">
              Vodiče o limitima, KPO knjizi, testu samostalnosti, SEF-u i sadržaju fakture objavljujemo kada ih
              proverimo. Do tada limit možete izračunati u kalkulatoru.
            </p>
            <div className="guides-soon__actions">
              <a className="btn btn--primary" href={links.signUp}>
                {landing.primaryActionLabel}
                <ArrowMark />
              </a>
              <Link className="more" href="/kalkulator">
                {landing.secondaryActionLabel}
                <ArrowMark />
              </Link>
            </div>
            <p className="guides-soon__note">{landing.primaryActionNote}</p>
          </section>
        )}
      </main>
      <Footer site={site} />
    </>
  );
}
