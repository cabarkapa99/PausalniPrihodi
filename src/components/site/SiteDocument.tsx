import type { ReactNode } from "react";

import { fontVariables } from "@/app/fonts";

import { SiteMotion } from "./SiteMotion";

/**
 * The site's <html> and <body>. Used by the site layout and by app/global-not-found.tsx, which
 * renders outside every layout (the app has two root layouts: the site and Payload's admin).
 */
export function SiteDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="sr-Latn" className={fontVariables}>
      <body>
        <SiteMotion />
        {children}
      </body>
    </html>
  );
}
