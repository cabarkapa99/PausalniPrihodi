import Link from "next/link";
import type { ReactNode } from "react";

import { InnerRail } from "@/components/rail/InnerRail";
import { Footer } from "@/components/site/Footer";
import { Head, type Place } from "@/components/site/Head";
import { ArrowMark } from "@/components/site/Marks";
import { outline, Prose } from "@/components/site/Prose";
import type { CalendarDate, Source } from "@/content/types";
import { appLinks, getLanding, getSite } from "@/lib/content";
import { formatCalendarDate } from "@/lib/dates";
import { belgradeDate } from "@/lib/limits";
import type { RichTextState } from "@/lib/markdown";

type Props = {
  place: Place;
  title: string;
  summary?: string;
  lastModified: CalendarDate;
  draft?: boolean;
  body: RichTextState;
  sources?: Source[];
  /** Extra navigation in the side field (the other legal pages). */
  related?: { title: string; links: { href: string; label: string; current: boolean }[] };
  /** Show the contents of the text in the side field. */
  contents?: boolean;
  children?: ReactNode;
};

/**
 * A Read surface in the world: the strip at the top, the text in a white reading window, and an
 * orange field beside it with the contents, related pages and the action.
 */
export async function ReadPage(props: Props) {
  const { place, title, summary, lastModified, draft, body, sources = [], related, contents } = props;
  const [site, landing] = await Promise.all([getSite(), getLanding()]);
  const links = appLinks(site);
  const headings = contents ? outline(body) : [];

  return (
    <>
      <Head place={place} appUrl={site.appUrl} />
      <div className="page-strip">
        <InnerRail referenceDate={belgradeDate(new Date())} calculatorLabel={landing.secondaryActionLabel} />
      </div>
      <main id="sadrzaj" className="read bench">
        <article className="window read__window">
          <header className="read__header">
            <h1 className="read__title headline headline--sentence">{title}</h1>
            {summary ? <p className="read__summary">{summary}</p> : null}
            <p className="read__meta">
              <span>
                Poslednja izmena: <time dateTime={lastModified}>{formatCalendarDate(lastModified)}</time>
              </span>
              {draft ? <span className="read__draft">Nacrt · vidljiv samo u razvoju</span> : null}
            </p>
          </header>
          <Prose state={body} />
          {sources.length > 0 ? (
            <section className="read__sources" aria-labelledby="izvori">
              <h2 id="izvori">Izvori</h2>
              <ol>
                {sources.map((source) => (
                  <li key={source.url}>
                    <a href={source.url} rel="noopener noreferrer">
                      {source.title}
                    </a>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}
          {props.children}
        </article>
        <aside className="read__side field--orange" aria-label="Uz tekst">
          <div className="read__side-inner">
            {headings.length > 1 ? (
              <nav aria-labelledby="sadrzaj-teksta">
                <h2 id="sadrzaj-teksta">U ovom tekstu</h2>
                <ol>
                  {headings.map((heading) => (
                    <li key={heading.id}>
                      <a href={`#${heading.id}`}>{heading.text}</a>
                    </li>
                  ))}
                </ol>
              </nav>
            ) : null}
            {related ? (
              <nav aria-labelledby="povezano">
                <h2 id="povezano">{related.title}</h2>
                <ul>
                  {related.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} aria-current={link.current ? "page" : undefined}>
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ) : null}
            <div className="read__side-act">
              <a className="action action--plate" href={links.signUp}>
                {landing.primaryActionLabel}
                <ArrowMark />
              </a>
              <p className="read__side-note">{landing.primaryActionNote}</p>
            </div>
          </div>
        </aside>
      </main>
      <Footer site={site} />
    </>
  );
}
