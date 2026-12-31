import { lexicalEditor } from "@payloadcms/richtext-lexical";
import type { CollectionConfig } from "payload";

import { editorFeatures } from "../lib/editor.ts";
import {
  revalidateAfterDocumentChange,
  revalidateAfterDocumentDelete,
} from "../lib/revalidate.ts";

// Legal pages at /privacy, /terms, /cookies and /refund. The repository copy lives in
// src/content/legal; the seed copies a page here only when no page with that slug exists.
export const LegalPages: CollectionConfig = {
  slug: "legal-pages",
  labels: { singular: "Pravna strana", plural: "Pravne strane" },
  admin: {
    useAsTitle: "title",
    defaultColumns: ["slug", "title", "lastModified"],
  },
  hooks: {
    afterChange: [revalidateAfterDocumentChange],
    afterDelete: [revalidateAfterDocumentDelete],
  },
  fields: [
    {
      name: "slug",
      type: "select",
      required: true,
      unique: true,
      label: "Strana",
      options: [
        { label: "Politika privatnosti (/privacy)", value: "privacy" },
        { label: "Uslovi korišćenja (/terms)", value: "terms" },
        { label: "Politika kolačića (/cookies)", value: "cookies" },
        { label: "Refundacija (/refund)", value: "refund" },
      ],
    },
    { name: "title", type: "text", required: true, label: "Naslov" },
    {
      name: "description",
      type: "textarea",
      label: "Opis za pretraživače",
      admin: { description: "Jedna ili dve rečenice o tome šta strana pokriva." },
    },
    {
      name: "lastModified",
      type: "date",
      required: true,
      label: "Poslednja izmena sadržaja",
      admin: {
        position: "sidebar",
        description: "Datum kada se tekst poslednji put suštinski promenio.",
        date: { pickerAppearance: "dayOnly", displayFormat: "d. M. yyyy." },
      },
    },
    {
      name: "content",
      type: "richText",
      required: true,
      label: "Tekst",
      editor: lexicalEditor({ features: editorFeatures }),
    },
  ],
};
