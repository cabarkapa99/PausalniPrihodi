import type { LegalPageMeta, LegalSlug } from "../types";

// Legal pages: metadata here, text in `<slug>.md` next to this file. `lastModified` is the date the
// text last changed in substance (not the date a seed ran); change it together with the text.
// A heading that ends in "(English version)" starts the English part of a page: the page marks it,
// and everything after it, as English (lang="en").

export const legalPages: Record<LegalSlug, LegalPageMeta> = {
  privacy: {
    slug: "privacy",
    title: "Politika privatnosti",
    description:
      "Koje podatke o ličnosti Paušalni Prihodi prikuplja, zašto i kako ih čuva, i koja su vaša prava.",
    lastModified: "2026-12-23",
  },
  terms: {
    slug: "terms",
    title: "Uslovi korišćenja",
    description:
      "Uslovi pod kojima koristite Paušalni Prihodi: nalog, prihvatljivo korišćenje, Pro pretplata i odgovornost.",
    lastModified: "2026-12-23",
  },
  cookies: {
    slug: "cookies",
    title: "Politika kolačića",
    description: "Koje kolačiće Paušalni Prihodi koristi, čemu služe i kako njima upravljate.",
    lastModified: "2026-12-23",
  },
  refund: {
    slug: "refund",
    title: "Politika refundacije i otkazivanja",
    description:
      "Kako otkazujete Pro pretplatu i u kojim rokovima dobijate novac nazad: 30 dana za prvu uplatu, 14 dana za obnovu.",
    lastModified: "2026-12-23",
  },
};

export const legalSlugs = Object.keys(legalPages) as LegalSlug[];
