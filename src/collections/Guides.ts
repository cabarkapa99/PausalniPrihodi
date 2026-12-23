import type { CollectionConfig } from "payload";

import {
  revalidateAfterDocumentChange,
  revalidateAfterDocumentDelete,
} from "../lib/revalidate.ts";

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// Guides at /vodici/<slug>. The repository copy lives in src/content/guides (metadata in index.ts,
// body in <slug>.md); the seed copies a guide here only when no guide with that slug exists.
// Only published guides are shown on the live site.
export const Guides: CollectionConfig = {
  slug: "guides",
  labels: { singular: "Vodič", plural: "Vodiči" },
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "slug", "published", "lastModified"],
  },
  defaultSort: "title",
  hooks: {
    afterChange: [revalidateAfterDocumentChange],
    afterDelete: [revalidateAfterDocumentDelete],
  },
  fields: [
    { name: "title", type: "text", required: true, label: "Naslov" },
    {
      name: "slug",
      type: "text",
      required: true,
      unique: true,
      index: true,
      label: "Adresa (slug)",
      admin: { description: "Deo adrese posle /vodici/, npr. limiti-za-pausalce." },
      validate: (value: string | null | undefined) =>
        (typeof value === "string" && SLUG_RE.test(value)) ||
        "Samo mala slova bez dijakritika, cifre i crtice (npr. kpo-knjiga).",
    },
    { name: "summary", type: "textarea", label: "Sažetak" },
    { name: "body", type: "richText", label: "Tekst" },
    {
      name: "sources",
      type: "array",
      label: "Izvori",
      labels: { singular: "Izvor", plural: "Izvori" },
      fields: [
        { name: "title", type: "text", required: true, label: "Naziv" },
        {
          name: "url",
          type: "text",
          required: true,
          label: "Adresa",
          validate: (value: string | null | undefined) =>
            (typeof value === "string" && /^https?:\/\/\S+$/.test(value)) ||
            "Adresa mora početi sa https:// ili http://",
        },
      ],
    },
    {
      name: "lastModified",
      type: "date",
      required: true,
      label: "Poslednja izmena sadržaja",
      admin: { position: "sidebar", date: { pickerAppearance: "dayOnly", displayFormat: "d. M. yyyy." } },
    },
    {
      name: "published",
      type: "checkbox",
      defaultValue: false,
      label: "Objavljeno",
      admin: { position: "sidebar", description: "Objaviti tek kada vlasnik proveri tekst." },
    },
  ],
};
