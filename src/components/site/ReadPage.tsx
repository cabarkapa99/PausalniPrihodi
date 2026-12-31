import Link from "next/link";
import type { ReactNode } from "react";

import { Footer } from "@/components/site/Footer";
import { Head, type Place } from "@/components/site/Head";
import { ArrowMark } from "@/components/site/Marks";
import { outline, Prose } from "@/components/site/Prose";
import type { CalendarDate, Source } from "@/content/types";
import { appLinks, getLanding, getSite } from "@/lib/content";
import { formatCalendarDate } from "@/lib/dates";
import type { RichTextState } from "@/lib/markdown";

type Props = {
  place: Place;
  title: string;
  summary?: string;
  lastModified: CalendarDate;
  draft?: boolean;
  body: RichTextState;
  sources?: Source[];
  /** Navigation beside the text (the other legal pages). */
  related?: { title: string; links: { href: string; label: string; current: boolean }[] };
  /** Show the contents of the text beside it. */
  contents?: boolean;
  children?: ReactNode;
};

/**
 * A reading page: the title, the summary and the date, then the text at a reading measure with
 * its contents (or the related pages) and the way to an account beside it. On phones the column
 * beside the text comes in reading order: the contents before the text, the action after it.
 */
export async function ReadPage(props: Props) {
  const { place, title, summary, lastModified, draft, body, sources = [], related, contents } = props;
  const [site, landing] = await Promise.all([getSite(), getLanding()]);
  const links = appLinks(site);
  const headings = contents ? outline(body) : [];

  return (
    <>
      <Head place={place} appUrl={site.appUrl} />
      <main id="sadrzaj" className="wrap read">
        <article>
          <header className="read__head">
            <h1 className="h2 read__title">{title}</h1>
            {summary ? <p className="lead read__summary">{summary}</p> : null}
            <p className="read__meta">
              <span>
                Poslednja izmena: <time dateTime={lastModified}>{formatCalendarDate(lastModified)}</time>
              </span>
              {draft ? <span className="chip">Nacrt · vidljiv samo u razvoju</span> : null}
            </p>
          </header>

          <div className="read__grid">
            {headings.length > 1 || related ? (
              <div className="read__nav">
                {headings.length > 1 ? (
                  <nav className="side-nav" aria-labelledby="sadrzaj-teksta">
                    <h2 id="sadrzaj-teksta" className="side-nav__title">
                      U ovom tekstu
                    </h2>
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
                  <nav className="side-nav" aria-labelledby="povezano">
                    <h2 id="povezano" className="side-nav__title">
                      {related.title}
                    </h2>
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
              </div>
            ) : null}

            <div className="read__body">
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
            </div>

            <aside className="read__act" aria-label="Uz tekst">
              <a className="btn btn--primary btn--small" href={links.signUp}>
                {landing.primaryActionLabel}
                <ArrowMark />
              </a>
              <p className="read__act-note">{landing.primaryActionNote}</p>
            </aside>
          </div>
        </article>
      </main>
      <Footer site={site} />
    </>
  );
}
