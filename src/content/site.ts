import type { SiteContent } from "./types";

// Copy marked [NACRT] is a draft placeholder: final Serbian copy replaces it before launch.
// `grep -rn "\[NACRT\]" src/content` lists every one.

export const APP_URL = "https://app.pausalni-prihodi.com";
export const SITE_URL = "https://pausalni-prihodi.com";

export const site: SiteContent = {
  siteName: "Paušalni Prihodi",
  appUrl: APP_URL,
  contactEmail: "podrska@pausalni-prihodi.com",
  contactPhone: "+381 62 145 5633",
  metaTitle: "Paušalni Prihodi: fakture i limiti za paušalce",
  metaDescription:
    "Izdajte domaće i inostrane fakture i uvek znajte koliko vam je ostalo do limita od 6 i 8 miliona dinara. Besplatno za paušalce.",
  // The operator's legal identity. Left empty on purpose: the owner supplies the values.
  operator: {
    legalName: "",
    pib: "",
    registrationNumber: "",
    address: "",
  },
};
