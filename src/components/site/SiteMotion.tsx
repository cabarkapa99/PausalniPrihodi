"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Which marked pieces have come into view. A piece is marked in the markup with data-seen="". Left
// alone it is simply visible, which is what a visitor without JavaScript, with reduced motion, or
// who can already see it gets. A piece still below the screen is set to "wait" (its start state, in
// motion.css) and to "in" when it arrives.

export function SiteMotion() {
  const pathname = usePathname();

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const pieces = Array.from(document.querySelectorAll<HTMLElement>("[data-seen]"));
    if (pieces.length === 0) return;
    const watcher = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-seen", "in");
          watcher.unobserve(entry.target);
        }
      },
      // a piece starts once its top is a little way into the screen
      { rootMargin: "0px 0px -14% 0px" },
    );
    const fold = window.innerHeight * 0.92;
    for (const piece of pieces) {
      if (piece.getAttribute("data-seen") !== "") continue;
      if (piece.getBoundingClientRect().top < fold) continue;
      piece.setAttribute("data-seen", "wait");
      watcher.observe(piece);
    }
    return () => {
      watcher.disconnect();
      // Whatever was still waiting is shown: nothing stays hidden without its watcher.
      for (const piece of pieces) if (piece.getAttribute("data-seen") === "wait") piece.setAttribute("data-seen", "");
    };
  }, [pathname]);

  return null;
}
