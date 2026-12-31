import type { GlobalConfig } from "payload";

import { revalidateAfterGlobalChange } from "../lib/revalidate.ts";

// Frequently asked questions (home page, and the FAQPage JSON-LD). Empty fields fall back to
// src/content/faq.ts.
export const Faq: GlobalConfig = {
  slug: "faq",
  label: "Česta pitanja",
  hooks: {
    afterChange: [revalidateAfterGlobalChange],
  },
  fields: [
    { name: "heading", type: "text", label: "Naslov" },
    {
      name: "items",
      type: "array",
      label: "Pitanja",
      labels: { singular: "Pitanje", plural: "Pitanja" },
      fields: [
        { name: "question", type: "text", required: true, label: "Pitanje" },
        { name: "answer", type: "textarea", required: true, label: "Odgovor" },
      ],
    },
  ],
};
