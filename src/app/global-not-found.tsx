import type { Metadata } from "next";

import "./globals.css";
import { NotFoundContent } from "@/components/site/NotFoundContent";
import { SiteDocument } from "@/components/site/SiteDocument";
import { site } from "@/content/site";

// The 404 page for every URL that matches no route (experimental.globalNotFound in
// next.config.ts). The app has two root layouts (the site and Payload's admin), so without this
// Next would answer unknown URLs with its own English page. It renders outside all layouts, as a
// complete document built from the same shell as the site layout, and is prerendered: full HTML,
// readable without JavaScript, status 404.
export const metadata: Metadata = {
  title: `Stranica nije pronađena | ${site.siteName}`,
  description: site.metaDescription,
  robots: { index: false, follow: true },
};

export default function GlobalNotFound() {
  return (
    <SiteDocument>
      <NotFoundContent />
    </SiteDocument>
  );
}
