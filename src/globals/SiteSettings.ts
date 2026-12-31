import type { GlobalConfig } from "payload";

import { revalidateAfterGlobalChange } from "../lib/revalidate.ts";

// Every text field may be left empty: the page then uses the value from src/content/site.ts.
export const SiteSettings: GlobalConfig = {
  slug: "site-settings",
  label: "Podešavanja sajta",
  hooks: {
    afterChange: [revalidateAfterGlobalChange],
  },
  fields: [
    { name: "siteName", type: "text", label: "Naziv sajta" },
    { name: "appUrl", type: "text", label: "Adresa aplikacije" },
    { name: "contactEmail", type: "email", label: "Kontakt email" },
    { name: "contactPhone", type: "text", label: "Kontakt telefon" },
    { name: "metaTitle", type: "text", label: "Naslov za pretraživače (početna)" },
    { name: "metaDescription", type: "textarea", label: "Opis za pretraživače (početna)" },
    {
      name: "ogImage",
      type: "upload",
      relationTo: "media",
      label: "Slika za deljenje",
      admin: {
        description: "Ne koristi se: sajt sam pravi sliku za deljenje (src/app/(frontend)/opengraph-image.tsx).",
      },
    },
    { name: "paymentsLine", type: "text", label: "Podnožje: ko obrađuje plaćanja" },
    { name: "contentNote", type: "text", label: "Podnožje: napomena o vodičima i kalkulatoru" },
    { name: "copyrightHolder", type: "text", label: "Podnožje: nosilac autorskih prava" },
    {
      name: "operator",
      type: "group",
      label: "Pravno lice koje pruža uslugu",
      admin: {
        description: "Podaci operatera za pravne strane i strukturisane podatke. Popunjava vlasnik.",
      },
      fields: [
        { name: "legalName", type: "text", label: "Puno poslovno ime" },
        { name: "pib", type: "text", label: "PIB" },
        { name: "registrationNumber", type: "text", label: "Matični broj" },
        { name: "address", type: "text", label: "Adresa sedišta" },
      ],
    },
  ],
};
