import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import type { ReactNode } from "react";

import "../globals.css";
import { site } from "@/content/site";
import { SITE_URL } from "@/lib/site";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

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
    type: "website",
    images: [],
  },
  twitter: {
    card: "summary_large_image",
    title: site.metaTitle,
    description: site.metaDescription,
  },
  robots: "index, follow",
};

export default function FrontendLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="sr">
      <body
        className={`${inter.variable} ${spaceGrotesk.variable} font-sans antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
