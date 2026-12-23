import type { SiteContent } from "./types";

export const APP_URL = "https://app.pausalni-prihodi.com";
export const SITE_URL = "https://pausalni-prihodi.com";

export const site: SiteContent = {
  siteName: "Paušalni Prihodi",
  appUrl: APP_URL,
  contactEmail: "podrska@pausalni-prihodi.com",
  // Shown only on the legal pages, in their text. Not in the footer until the owner confirms it is a
  // support line.
  contactPhone: "+381 62 145 5633",
  metaTitle: "Paušalni Prihodi: fakture i limiti za paušalce",
  metaDescription:
    "Izdajte domaće i inostrane fakture i pratite oba limita paušalca: 6.000.000 RSD u godini i 8.000.000 RSD u 365 dana. Besplatan plan.",
  // The operator's legal identity. Left empty on purpose: the owner supplies the values. Empty
  // fields are not shown anywhere.
  operator: {
    legalName: "",
    pib: "",
    registrationNumber: "",
    address: "",
  },
  paymentsLine: "Plaćanja za Pro obrađuje Paddle.com kao ovlašćeni prodavac (Merchant of Record).",
  contentNote: "Vodiči i kalkulator su opšta informacija, ne poreski savet.",
  copyrightHolder: "UWIT DOO",
};
