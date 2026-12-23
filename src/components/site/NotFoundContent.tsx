import Link from "next/link";

import { CompactStrip } from "@/components/rail/CompactStrip";
import { Head } from "@/components/site/Head";
import { ArrowMark, ChevronMark } from "@/components/site/Marks";
import { appLinks } from "@/lib/content";
import { belgradeDate } from "@/lib/limits";
import { APP_URL } from "@/lib/site";

/**
 * The 404 page's content: used for unknown URLs and for pages that call notFound(). A frame with
 * its corner punched: not available. It reads no CMS content, so it renders without a database.
 */
export function NotFoundContent() {
  const links = appLinks({ appUrl: APP_URL });
  return (
    <>
      <Head place="other" />
      <div className="page-strip">
        <CompactStrip referenceDate={belgradeDate(new Date())} />
      </div>
      <main id="sadrzaj" className="lost bench">
        <div className="lost__code-wrap" aria-hidden="true">
          <p className="lost__code">404</p>
        </div>
        <div className="window lost__frame">
          <h1>Stranica nije pronađena</h1>
          <p className="text">Link koji ste otvorili nije validan ili je sadržaj premešten.</p>
          <div className="lost__actions">
            <Link className="action action--small action--ink" href="/">
              Nazad na početnu
              <ArrowMark />
            </Link>
            <a className="cue" href={links.signUp}>
              Otvori aplikaciju
              <ChevronMark />
            </a>
          </div>
        </div>
      </main>
    </>
  );
}
