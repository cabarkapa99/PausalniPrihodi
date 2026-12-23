import type { Metadata } from "next";

import { NotFoundContent } from "@/components/site/NotFoundContent";

// Shown when a page calls notFound() (for example a guide that was unpublished after the build).
// Unknown URLs are answered by app/global-not-found.tsx instead.
export const metadata: Metadata = {
  title: "Stranica nije pronađena",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return <NotFoundContent />;
}
