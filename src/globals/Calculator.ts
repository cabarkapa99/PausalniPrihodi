import type { GlobalConfig } from "payload";

import { revalidateAfterGlobalChange } from "../lib/revalidate.ts";

// Texts of the limit calculator (/kalkulator). Empty fields fall back to src/content/calculator.ts.
export const Calculator: GlobalConfig = {
  slug: "calculator",
  label: "Kalkulator limita",
  hooks: {
    afterChange: [revalidateAfterGlobalChange],
  },
  fields: [
    { name: "heading", type: "text", label: "Naslov" },
    { name: "intro", type: "textarea", label: "Uvod" },
    {
      name: "explanation",
      type: "array",
      label: "Objašnjenje",
      labels: { singular: "Blok", plural: "Blokovi" },
      fields: [
        { name: "title", type: "text", required: true, label: "Naslov" },
        { name: "body", type: "textarea", required: true, label: "Tekst" },
      ],
    },
    {
      name: "labels",
      type: "group",
      label: "Natpisi u formi",
      fields: [
        { name: "entryDate", type: "text", label: "Datum fakture" },
        { name: "entryAmount", type: "text", label: "Iznos" },
        { name: "addEntry", type: "text", label: "Dodaj fakturu" },
        { name: "calculate", type: "text", label: "Izračunaj" },
        { name: "calendarYearTotal", type: "text", label: "Zbir u kalendarskoj godini" },
        { name: "rollingTotal", type: "text", label: "Zbir u 365 dana" },
        { name: "remaining", type: "text", label: "Ostalo do limita" },
      ],
    },
    { name: "noscript", type: "textarea", label: "Poruka bez JavaScript-a" },
    { name: "disclaimer", type: "textarea", label: "Napomena" },
  ],
};
