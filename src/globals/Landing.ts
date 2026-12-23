import type { GlobalConfig } from "payload";

import { revalidateAfterGlobalChange } from "../lib/revalidate.ts";

// Home page copy. Empty fields fall back to src/content/landing.ts. Sections are matched to the
// repository copy by `key`, which the page uses to place them.
export const Landing: GlobalConfig = {
  slug: "landing",
  label: "Početna strana",
  hooks: {
    afterChange: [revalidateAfterGlobalChange],
  },
  fields: [
    { name: "hook", type: "text", label: "Udarna rečenica" },
    { name: "supportingLine", type: "textarea", label: "Prateća rečenica" },
    { name: "primaryActionLabel", type: "text", label: "Glavno dugme (otvaranje naloga)" },
    { name: "secondaryActionLabel", type: "text", label: "Drugo dugme (kalkulator)" },
    { name: "signInLabel", type: "text", label: "Link za prijavu" },
    {
      name: "sections",
      type: "array",
      label: "Sekcije",
      labels: { singular: "Sekcija", plural: "Sekcije" },
      admin: { initCollapsed: true },
      fields: [
        {
          name: "key",
          type: "text",
          required: true,
          label: "Ključ",
          admin: {
            description: "Stalni identifikator koji strana koristi (npr. limiti, funkcije). Ne menjati.",
          },
        },
        { name: "title", type: "text", label: "Naslov" },
        {
          name: "body",
          type: "textarea",
          label: "Tekst",
          admin: { description: "Pasusi su odvojeni praznim redom." },
        },
        {
          name: "items",
          type: "array",
          label: "Stavke",
          labels: { singular: "Stavka", plural: "Stavke" },
          fields: [
            { name: "title", type: "text", required: true, label: "Naslov" },
            { name: "text", type: "textarea", label: "Tekst" },
          ],
        },
      ],
    },
  ],
};
