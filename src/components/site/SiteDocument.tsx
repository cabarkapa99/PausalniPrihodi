import type { ReactNode } from "react";

import { inter, spaceGrotesk } from "@/app/fonts";

/**
 * The site's <html> and <body>. Used by the site layout and by app/global-not-found.tsx, which
 * renders outside every layout (the app has two root layouts: the site and Payload's admin).
 */
export function SiteDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="sr-Latn">
      <body className={`${inter.variable} ${spaceGrotesk.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
