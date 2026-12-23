import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";

import { CompactStrip } from "@/components/rail/CompactStrip";
import { Footer } from "@/components/site/Footer";
import { Head } from "@/components/site/Head";
import { ArrowMark, ChevronMark, PinMark } from "@/components/site/Marks";
import { Splice } from "@/components/site/Splice";
import { appLinks, getLanding, getSite, listGuides } from "@/lib/content";
import { formatCalendarDate } from "@/lib/dates";
import { belgradeDate } from "@/lib/limits";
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

const DROPS = [14, 38, 22, 46, 8];

export default async function GuidesPage() {
  const [site, landing, guides] = await Promise.all([getSite(), getLanding(), listGuides()]);
  const links = appLinks(site);

  return (
    <>
      <Head place="vodici" appUrl={site.appUrl} />
      <div className="page-strip">
        <CompactStrip referenceDate={belgradeDate(new Date())} />
      </div>
      <main id="sadrzaj" className="guides bench">
        <Splice as="h1" className="guides__head">
          {TITLE}
        </Splice>
        {guides.length > 0 ? (
          <>
            <p className="guides__intro text">{DESCRIPTION}</p>
            <ul className="guides__list">
              {guides.map((guide, index) => (
                <li
                  key={guide.slug}
                  className="guides__item"
                  style={{ "--drop": `${DROPS[index % DROPS.length]}px` } as CSSProperties}
                >
                  <PinMark className="hang__pin" />
                  <span className="hang__thread" aria-hidden="true" />
                  <Link className="window window--small guides__tag" href={`/vodici/${guide.slug}`}>
                    <h2>{guide.title}</h2>
                    {guide.summary ? <p>{guide.summary}</p> : null}
                    <p className="read__meta">
                      <span>
                        Poslednja izmena: <time dateTime={guide.lastModified}>{formatCalendarDate(guide.lastModified)}</time>
                      </span>
                      {guide.published ? null : <span className="read__draft">Nacrt</span>}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <div className="guides__soon">
              <div className="guides__empty-pins" aria-hidden="true">
                {DROPS.map((drop) => (
                  <PinMark key={drop} />
                ))}
              </div>
              <div className="window">
                <h2>Uskoro</h2>
                <p className="text">
                  Vodiče o limitima, KPO knjizi, testu samostalnosti, SEF-u i sadržaju fakture objavljujemo kada
                  ih proverimo. Do tada limit možete izračunati u kalkulatoru.
                </p>
                <p>
                  <Link className="cue" href="/kalkulator">
                    {landing.secondaryActionLabel}
                    <ChevronMark />
                  </Link>
                </p>
              </div>
            </div>
            <div className="guides__side read__side field--orange">
              <a className="action" href={links.signUp}>
                {landing.primaryActionLabel}
                <ArrowMark />
              </a>
              <p className="read__side-note">{landing.primaryActionNote}</p>
            </div>
          </>
        )}
      </main>
      <Footer site={site} />
    </>
  );
}
