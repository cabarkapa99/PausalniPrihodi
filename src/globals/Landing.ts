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
    { name: "primaryActionNote", type: "text", label: "Red ispod glavnog dugmeta" },
    { name: "secondaryActionLabel", type: "text", label: "Drugo dugme (kalkulator)" },
    { name: "signInLabel", type: "text", label: "Link za prijavu" },
    { name: "shareTitle", type: "text", label: "Naslov za deljenje (Open Graph)" },
    { name: "shareDescription", type: "textarea", label: "Opis za deljenje (Open Graph)" },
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
            description: "Stalni identifikator koji strana koristi (npr. faktura, limiti, kpo). Ne menjati.",
          },
        },
        { name: "title", type: "text", label: "Naslov" },
        {
          name: "body",
          type: "textarea",
          label: "Tekst",
          admin: {
            description: "Pasusi su odvojeni praznim redom. [tekst](/putanja) pravi link ka strani sajta.",
          },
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
        { name: "linkLabel", type: "text", label: "Link ispod sekcije: tekst" },
        {
          name: "linkHref",
          type: "text",
          label: "Link ispod sekcije: putanja",
          admin: {
            description: "Putanja na ovom sajtu, npr. /vodici/kpo-knjiga. Link ka neobjavljenom vodiču se ne prikazuje.",
          },
        },
      ],
    },
  ],
};
