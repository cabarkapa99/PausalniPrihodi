import type { Metadata } from "next";
import type { ReactNode } from "react";

import "../globals.css";
import { SiteDocument } from "@/components/site/SiteDocument";
import { site } from "@/content/site";
import { SITE_URL } from "@/lib/site";

// Defaults in Serbian, from the repository copy (src/content/site.ts). Pages set their own title,
// description and canonical URL.
export const metadata: Metadata = {
  title: {
    default: site.metaTitle,
    template: `%s | ${site.siteName}`,
  },
  description: site.metaDescription,
  metadataBase: new URL(SITE_URL),
  openGraph: {
    title: site.metaTitle,
    description: site.metaDescription,
    siteName: site.siteName,
    url: SITE_URL,
    locale: "sr_RS",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: site.metaTitle,
    description: site.metaDescription,
  },
  robots: { index: true, follow: true },
};

export default function FrontendLayout({ children }: { children: ReactNode }) {
  return <SiteDocument>{children}</SiteDocument>;
}
