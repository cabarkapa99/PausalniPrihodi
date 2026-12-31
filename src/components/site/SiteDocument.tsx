import type { ReactNode } from "react";

import { fontVariables } from "@/app/fonts";

import { SiteMotion } from "./SiteMotion";

const SCENE_MARK =
  "try{if(location.pathname==='/'&&window.WebGL2RenderingContext)document.documentElement.setAttribute('data-scene',matchMedia('(prefers-reduced-motion: reduce)').matches?'still':'on')}catch(e){}";

/**
 * The site's <html> and <body>. Used by the site layout and by app/global-not-found.tsx, which
 * renders outside every layout (the app has two root layouts: the site and Payload's admin).
 */
export function SiteDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="sr-Latn" className={fontVariables} suppressHydrationWarning>
      <body>
        {/* The home page lays its opening out for the model of the year (stage.css) before the first
            paint (only there), where the browser can draw it: moving, or standing still for a visitor who has asked
            for less motion. */}
        <script dangerouslySetInnerHTML={{ __html: SCENE_MARK }} />
        <SiteMotion />
        {children}
      </body>
    </html>
  );
}
