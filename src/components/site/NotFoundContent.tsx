import Link from "next/link";

import { Head } from "@/components/site/Head";
import { ArrowMark } from "@/components/site/Marks";
import { appLinks } from "@/lib/content";
import { APP_URL } from "@/lib/site";

/**
 * The 404 page's content: used for unknown URLs and for pages that call notFound(). It reads no
 * CMS content, so it renders without a database.
 */
export function NotFoundContent() {
  const links = appLinks({ appUrl: APP_URL });
  return (
    <>
      <Head place="other" />
      <main id="sadrzaj" className="wrap lost">
        <div className="lost__copy">
          <h1 className="h1">Stranica nije pronađena</h1>
          <p className="lead">Link koji ste otvorili nije validan ili je sadržaj premešten.</p>
          <div className="lost__actions">
            <Link className="btn btn--primary" href="/">
              Nazad na početnu
              <ArrowMark />
            </Link>
            <a className="more" href={links.signUp}>
              Otvori aplikaciju
              <ArrowMark />
            </a>
          </div>
        </div>
        <p className="lost__code num" aria-hidden="true">
          404
        </p>
      </main>
    </>
  );
}
