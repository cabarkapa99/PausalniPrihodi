import type { GlobalConfig } from "payload";

import { revalidateAfterGlobalChange } from "../lib/revalidate.ts";

// Pricing page (/cene) and the plans on the home page. Empty fields fall back to
// src/content/pricing.ts. The price lines also feed the JSON-LD offers, so keep them equal to the
// live Paddle catalogue.
export const Pricing: GlobalConfig = {
  slug: "pricing",
  label: "Cene",
  hooks: {
    afterChange: [revalidateAfterGlobalChange],
  },
  fields: [
    { name: "heading", type: "text", label: "Naslov" },
    { name: "intro", type: "textarea", label: "Uvod" },
    {
      name: "plans",
      type: "array",
      label: "Planovi",
      labels: { singular: "Plan", plural: "Planovi" },
      fields: [
        {
          name: "key",
          type: "select",
          required: true,
          label: "Plan",
          options: [
            { label: "Starter (besplatan)", value: "free" },
            { label: "Pro", value: "pro" },
          ],
        },
        { name: "name", type: "text", label: "Naziv" },
        { name: "description", type: "textarea", label: "Kratak opis" },
        {
          name: "prices",
          type: "array",
          label: "Cene",
          labels: { singular: "Cena", plural: "Cene" },
          fields: [
            { name: "amount", type: "number", required: true, min: 0, label: "Iznos" },
            {
              name: "currency",
              type: "select",
              required: true,
              defaultValue: "EUR",
              label: "Valuta",
              options: [
                { label: "EUR", value: "EUR" },
                { label: "RSD", value: "RSD" },
              ],
            },
            {
              name: "period",
              type: "select",
              required: true,
              label: "Period",
              options: [
                { label: "Mesečno", value: "month" },
                { label: "Godišnje", value: "year" },
                { label: "Zauvek (besplatno)", value: "forever" },
              ],
            },
            { name: "note", type: "text", label: "Napomena" },
          ],
        },
        {
          name: "features",
          type: "array",
          label: "Šta plan uključuje",
          labels: { singular: "Stavka", plural: "Stavke" },
          fields: [{ name: "text", type: "text", required: true, label: "Tekst" }],
        },
        { name: "actionLabel", type: "text", label: "Tekst dugmeta" },
      ],
    },
    {
      name: "questions",
      type: "array",
      label: "Pitanja o cenama",
      labels: { singular: "Pitanje", plural: "Pitanja" },
      fields: [
        { name: "question", type: "text", required: true, label: "Pitanje" },
        { name: "answer", type: "textarea", required: true, label: "Odgovor" },
      ],
    },
  ],
};
